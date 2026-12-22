import { User } from '../models/User.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';
import { createNotification } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';
import { cancelOpenReservationsForUser } from '../services/reservationService.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const filter = {};
  if (req.query.role && req.query.role !== 'All') filter.role = req.query.role;
  if (req.query.accountStatus && req.query.accountStatus !== 'All') {
    filter.accountStatus = req.query.accountStatus;
  }
  if (req.query.q && req.query.q.trim()) {
    const q = req.query.q.trim();
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
      { memberId: { $regex: q, $options: 'i' } },
      { department: { $regex: q, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const [loanCounts, resCounts] = await Promise.all([
    Loan.aggregate([
      { $match: { userId: { $in: userIds }, status: { $in: ['Active', 'Overdue'] } } },
      {
        $group: {
          _id: '$userId',
          activeLoans: { $sum: 1 },
          overdueLoans: { $sum: { $cond: [{ $eq: ['$status', 'Overdue'] }, 1, 0] } },
        },
      },
    ]),
    Reservation.aggregate([
      { $match: { userId: { $in: userIds }, status: { $in: ['Waiting', 'Ready for Pickup'] } } },
      { $group: { _id: '$userId', activeReservations: { $sum: 1 } } },
    ]),
  ]);

  const loanMap = new Map(loanCounts.map((r) => [r._id.toString(), r]));
  const resMap = new Map(resCounts.map((r) => [r._id.toString(), r]));

  const items = users.map((u) => {
    const lStats = loanMap.get(u._id.toString()) || { activeLoans: 0, overdueLoans: 0 };
    const rStats = resMap.get(u._id.toString()) || { activeReservations: 0 };
    return {
      ...u.toJSON(),
      activeLoansCount: lStats.activeLoans,
      overdueLoansCount: lStats.overdueLoans,
      activeReservationsCount: rStats.activeReservations,
    };
  });

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const targetId = req.params.userId;
  if (req.user.role !== 'librarian' && req.user._id.toString() !== targetId) {
    throw new ApiError(403, 'You can only view your own profile');
  }
  const user = await User.findById(targetId);
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, user });
});

export const getMyProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = {};
  if (req.body.name !== undefined) allowedUpdates.name = req.body.name;
  if (req.body.department !== undefined) allowedUpdates.department = req.body.department;
  if (req.body.yearlyGoal !== undefined) allowedUpdates.yearlyGoal = req.body.yearlyGoal;
  if (req.body.subscriptionPlan !== undefined) {
    allowedUpdates.subscriptionPlan = req.body.subscriptionPlan;
  }
  if (req.body.subscriptionBillingCycle !== undefined) {
    allowedUpdates.subscriptionBillingCycle = req.body.subscriptionBillingCycle;
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
});

export const updateUserById = asyncHandler(async (req, res) => {
  const targetId = req.params.userId;
  if (req.user.role !== 'librarian' && req.user._id.toString() !== targetId) {
    throw new ApiError(403, 'You can only edit your own profile');
  }

  const allowedUpdates = {};
  if (req.body.name !== undefined) allowedUpdates.name = req.body.name;
  if (req.body.department !== undefined) allowedUpdates.department = req.body.department;
  if (req.body.yearlyGoal !== undefined) allowedUpdates.yearlyGoal = req.body.yearlyGoal;
  if (req.body.subscriptionPlan !== undefined) {
    allowedUpdates.subscriptionPlan = req.body.subscriptionPlan;
  }
  if (req.body.subscriptionBillingCycle !== undefined) {
    allowedUpdates.subscriptionBillingCycle = req.body.subscriptionBillingCycle;
  }

  const user = await User.findByIdAndUpdate(
    targetId,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');

  res.json({ success: true, user });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.userId);
  if (!target) throw new ApiError(404, 'User not found');

  if (target._id.toString() === req.user._id.toString() && req.body.accountStatus !== 'active') {
    throw new ApiError(400, 'You cannot suspend your own librarian account');
  }

  const prevStatus = target.accountStatus;
  target.accountStatus = req.body.accountStatus;
  await target.save();

  let cancelledReservations = 0;
  if (target.accountStatus === 'suspended' && prevStatus !== 'suspended') {
    // Sign the member out everywhere: old refresh tokens must not work after reactivation.
    await User.updateOne({ _id: target._id }, { $set: { refreshTokens: [] } });
    cancelledReservations = await cancelOpenReservationsForUser({
      userId: target._id,
      actorUser: req.user,
    });
  }

  await createNotification({
    userId: target._id,
    roleTarget: target.role === 'librarian' ? 'librarian' : target.role,
    type: 'account',
    title: `Account Status Updated: ${target.accountStatus}`,
    message:
      target.accountStatus === 'active'
        ? 'Your LibConnect account is now active.'
        : `Your LibConnect account status changed to ${target.accountStatus}.`,
    relatedEntityType: 'User',
    relatedEntityId: target._id,
    link: target.role === 'faculty' ? '/faculty/overview' : '/student/overview',
  });

  await recordAudit({
    actorUserId: req.user._id,
    action: 'USER_STATUS_CHANGED',
    entityType: 'User',
    entityId: target._id,
    metadata: { from: prevStatus, to: target.accountStatus, cancelledReservations },
  });

  res.json({ success: true, user: target });
});
