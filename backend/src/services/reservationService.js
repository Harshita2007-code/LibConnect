import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { getLibrarySettings } from './settingsService.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function createReservation({ bookId, userId }) {
  const user = await User.findById(userId);
  if (!user || user.accountStatus !== 'active') {
    throw new ApiError(403, 'Active member account required to place a reservation');
  }

  const book = await Book.findById(bookId);
  if (!book || book.status !== 'active') {
    throw new ApiError(404, 'Book not found or archived');
  }

  const activeLoan = await Loan.exists({
    bookId: book._id,
    userId: user._id,
    status: { $in: ['Active', 'Overdue'] },
  });
  if (activeLoan) {
    throw new ApiError(409, 'You already have an active loan for this book');
  }

  const existingRes = await Reservation.findOne({
    bookId: book._id,
    userId: user._id,
    status: { $in: ['Waiting', 'Ready for Pickup'] },
  });
  if (existingRes) {
    throw new ApiError(
      409,
      `You already hold Queue Position #${existingRes.queuePosition} for "${book.title}"`
    );
  }

  const waitingCount = await Reservation.countDocuments({
    bookId: book._id,
    status: 'Waiting',
  });
  const queuePosition = waitingCount + 1;

  const reservation = await Reservation.create({
    userId: user._id,
    bookId: book._id,
    queuePosition,
    status: 'Waiting',
  });

  await createNotification({
    userId: user._id,
    roleTarget: user.role === 'faculty' ? 'faculty' : 'student',
    type: 'reservation',
    title: `Reservation Confirmed (#${queuePosition} in Queue)`,
    message: `You are #${queuePosition} in the FIFO queue for "${book.title}".`,
    relatedEntityType: 'Reservation',
    relatedEntityId: reservation._id,
    link: user.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
  });

  return reservation;
}

export async function cancelReservation({ reservationId, actorUser }) {
  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found');
  }

  if (
    actorUser.role !== 'librarian' &&
    reservation.userId.toString() !== actorUser._id.toString()
  ) {
    throw new ApiError(403, 'You can only cancel your own reservations');
  }

  if (!['Waiting', 'Ready for Pickup'].includes(reservation.status)) {
    throw new ApiError(409, `Cannot cancel a reservation with status "${reservation.status}"`);
  }

  const wasReady = reservation.status === 'Ready for Pickup';
  const wasWaiting = reservation.status === 'Waiting';
  const oldPosition = reservation.queuePosition;
  const releasedCopyId = reservation.assignedCopyId;

  reservation.status = 'Cancelled';
  reservation.readyUntil = null;
  await reservation.save();

  if (wasWaiting) {
    await Reservation.updateMany(
      {
        bookId: reservation.bookId,
        status: 'Waiting',
        queuePosition: { $gt: oldPosition },
      },
      { $inc: { queuePosition: -1 } }
    );
  }

  if (wasReady && releasedCopyId) {
    // Re-allocate released copy to next Waiting member if one exists
    const nextInQueue = await Reservation.findOne({
      bookId: reservation.bookId,
      status: 'Waiting',
    }).sort({ queuePosition: 1, createdAt: 1 });

    if (nextInQueue) {
      const settings = await getLibrarySettings();
      const now = new Date();
      const readyUntil = new Date(
        now.getTime() + (settings.reservationHoldHours || 48) * 60 * 60 * 1000
      );

      nextInQueue.status = 'Ready for Pickup';
      nextInQueue.assignedCopyId = releasedCopyId;
      nextInQueue.readyUntil = readyUntil;
      nextInQueue.notifiedAt = now;
      await nextInQueue.save();

      await Reservation.updateMany(
        {
          bookId: reservation.bookId,
          status: 'Waiting',
          queuePosition: { $gt: nextInQueue.queuePosition },
        },
        { $inc: { queuePosition: -1 } }
      );

      const nextUser = await User.findById(nextInQueue.userId);
      const book = await Book.findById(reservation.bookId);
      await createNotification({
        userId: nextInQueue.userId,
        roleTarget: nextUser?.role === 'faculty' ? 'faculty' : 'student',
        type: 'reservation',
        title: 'Reserved Copy Ready for Pickup!',
        message: `A copy of "${book?.title || 'Book'}" is now held for you.`,
        relatedEntityType: 'Reservation',
        relatedEntityId: nextInQueue._id,
        link: nextUser?.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
      });
    } else {
      await BookCopy.findByIdAndUpdate(releasedCopyId, { $set: { status: 'Available' } });
    }
  }

  await recordAudit({
    actorUserId: actorUser._id,
    action: 'RESERVATION_CANCELLED',
    entityType: 'Reservation',
    entityId: reservation._id,
  });

  return reservation;
}

export async function allocateNextReservation({ bookId, actorUser }) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  const nextInQueue = await Reservation.findOne({
    bookId: book._id,
    status: 'Waiting',
  }).sort({ queuePosition: 1, createdAt: 1 });

  if (!nextInQueue) {
    throw new ApiError(404, 'No waiting reservations in queue for this book');
  }

  const claimedCopy = await BookCopy.findOneAndUpdate(
    { bookId: book._id, status: 'Available' },
    { $set: { status: 'Reserved' } },
    { new: true, sort: { accessionNumber: 1 } }
  );

  if (!claimedCopy) {
    throw new ApiError(409, 'No available copy on shelf to allocate right now');
  }

  const settings = await getLibrarySettings();
  const now = new Date();
  const readyUntil = new Date(
    now.getTime() + (settings.reservationHoldHours || 48) * 60 * 60 * 1000
  );

  nextInQueue.status = 'Ready for Pickup';
  nextInQueue.assignedCopyId = claimedCopy._id;
  nextInQueue.readyUntil = readyUntil;
  nextInQueue.notifiedAt = now;
  await nextInQueue.save();

  await Reservation.updateMany(
    {
      bookId: book._id,
      status: 'Waiting',
      queuePosition: { $gt: nextInQueue.queuePosition },
    },
    { $inc: { queuePosition: -1 } }
  );

  const queuedUser = await User.findById(nextInQueue.userId);
  await createNotification({
    userId: nextInQueue.userId,
    roleTarget: queuedUser?.role === 'faculty' ? 'faculty' : 'student',
    type: 'reservation',
    title: 'Reserved Copy Ready for Pickup!',
    message: `Copy ${claimedCopy.accessionNumber} of "${book.title}" is ready at Desk 1.`,
    relatedEntityType: 'Reservation',
    relatedEntityId: nextInQueue._id,
    link: queuedUser?.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
  });

  await recordAudit({
    actorUserId: actorUser._id,
    action: 'RESERVATION_ALLOCATED',
    entityType: 'Reservation',
    entityId: nextInQueue._id,
    metadata: { copyId: claimedCopy._id.toString(), accessionNumber: claimedCopy.accessionNumber },
  });

  return nextInQueue;
}

/**
 * Cancels every open reservation (Waiting or Ready for Pickup) of a member.
 * Used when an account is suspended so their held copies go back on the shelf
 * or to the next person in the queue.
 */
export async function cancelOpenReservationsForUser({ userId, actorUser }) {
  const open = await Reservation.find({
    userId,
    status: { $in: ['Waiting', 'Ready for Pickup'] },
  }).sort({ createdAt: 1 });

  let cancelled = 0;
  for (const reservation of open) {
    try {
      await cancelReservation({ reservationId: reservation._id, actorUser });
      cancelled += 1;
    } catch (err) {
      // Another request may have changed it first; keep going with the rest.
      if (err?.statusCode !== 409 && err?.status !== 409) throw err;
    }
  }
  return cancelled;
}
