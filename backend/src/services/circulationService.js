import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { getLibrarySettings, computeFinePaise } from './settingsService.js';
import { createNotification } from './notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function issueLoan({ targetUserId, bookId, copyId = null, actorUser }) {
  const borrowerId = targetUserId || actorUser._id;
  const borrower = await User.findById(borrowerId);
  if (!borrower) {
    throw new ApiError(404, 'Member account not found');
  }
  if (borrower.accountStatus !== 'active') {
    throw new ApiError(403, `Cannot issue books to a ${borrower.accountStatus} account`);
  }

  const book = await Book.findById(bookId);
  if (!book || book.status !== 'active') {
    throw new ApiError(404, 'Book not found or archived');
  }

  if (book.digitalAccess?.facultyOnly && !['faculty', 'librarian'].includes(borrower.role)) {
    throw new ApiError(403, 'This resource is restricted to Faculty members');
  }

  const existingLoan = await Loan.findOne({
    userId: borrower._id,
    bookId: book._id,
    status: { $in: ['Active', 'Overdue'] },
  });
  if (existingLoan) {
    throw new ApiError(409, `${borrower.name} already has an active loan for "${book.title}"`);
  }

  const settings = await getLibrarySettings();
  const maxLoans =
    borrower.role === 'faculty'
      ? settings.facultyMaxLoans
      : borrower.role === 'librarian'
      ? 15
      : settings.studentMaxLoans;

  const activeLoanCount = await Loan.countDocuments({
    userId: borrower._id,
    status: { $in: ['Active', 'Overdue'] },
  });
  if (activeLoanCount >= maxLoans) {
    throw new ApiError(
      409,
      `Borrowing limit reached (${activeLoanCount}/${maxLoans} active loans)`
    );
  }

  const overdueCount = await Loan.countDocuments({
    userId: borrower._id,
    status: 'Overdue',
  });
  if (overdueCount > 0 && actorUser.role !== 'librarian') {
    throw new ApiError(
      409,
      'Return overdue items before borrowing additional physical copies'
    );
  }

  // Check if borrower holds a Ready for Pickup reservation for this book
  const readyReservation = await Reservation.findOne({
    userId: borrower._id,
    bookId: book._id,
    status: 'Ready for Pickup',
  });

  let claimedCopy = null;

  if (readyReservation?.assignedCopyId) {
    claimedCopy = await BookCopy.findOneAndUpdate(
      {
        _id: readyReservation.assignedCopyId,
        bookId: book._id,
        status: 'Reserved',
      },
      { $set: { status: 'Issued' } },
      { new: true }
    );
  }

  if (!claimedCopy) {
    const copyFilter = copyId
      ? { _id: copyId, bookId: book._id, status: 'Available' }
      : { bookId: book._id, status: 'Available' };

    claimedCopy = await BookCopy.findOneAndUpdate(
      copyFilter,
      { $set: { status: 'Issued' } },
      { new: true, sort: { accessionNumber: 1 } }
    );
  }

  if (!claimedCopy) {
    throw new ApiError(
      409,
      'No available physical copy could be claimed. Place a reservation or check Rescue & Discover alternatives.'
    );
  }

  const loanDays =
    borrower.role === 'faculty' ? settings.facultyLoanDays : settings.studentLoanDays;
  const issuedAt = new Date();
  const dueAt = new Date(issuedAt.getTime() + loanDays * 24 * 60 * 60 * 1000);

  let loan;
  try {
    loan = await Loan.create({
      userId: borrower._id,
      bookId: book._id,
      bookCopyId: claimedCopy._id,
      accessionNumber: claimedCopy.accessionNumber,
      issuedBy: actorUser._id,
      issuedAt,
      dueAt,
      status: 'Active',
      renewalCount: 0,
      fineAmountPaise: 0,
      fineStatus: 'none',
    });
  } catch (err) {
    // Compensating rollback if loan document creation fails
    await BookCopy.findByIdAndUpdate(claimedCopy._id, {
      $set: { status: readyReservation ? 'Reserved' : 'Available' },
    });
    throw err;
  }

  // Fulfill any active reservation held by this borrower on this book
  const activeRes = await Reservation.findOne({
    userId: borrower._id,
    bookId: book._id,
    status: { $in: ['Waiting', 'Ready for Pickup'] },
  });

  if (activeRes) {
    const oldPos = activeRes.queuePosition;
    const wasWaiting = activeRes.status === 'Waiting';
    activeRes.status = 'Fulfilled';
    await activeRes.save();

    if (wasWaiting) {
      await Reservation.updateMany(
        {
          bookId: book._id,
          status: 'Waiting',
          queuePosition: { $gt: oldPos },
        },
        { $inc: { queuePosition: -1 } }
      );
    }
  }

  const dueStr = dueAt.toISOString().split('T')[0];
  await createNotification({
    userId: borrower._id,
    roleTarget: borrower.role === 'faculty' ? 'faculty' : 'student',
    type: 'loan',
    title: `Borrowed: ${book.title}`,
    message: `Copy ${claimedCopy.accessionNumber} issued. Due on ${dueStr}.`,
    relatedEntityType: 'Loan',
    relatedEntityId: loan._id,
    link: borrower.role === 'faculty' ? '/faculty/borrowing' : '/student/borrowing',
  });

  await recordAudit({
    actorUserId: actorUser._id,
    action: 'LOAN_ISSUED',
    entityType: 'Loan',
    entityId: loan._id,
    metadata: {
      borrowerId: borrower._id.toString(),
      bookId: book._id.toString(),
      accessionNumber: claimedCopy.accessionNumber,
      dueAt: dueStr,
    },
  });

  return loan;
}

export async function returnLoan({ loanId, condition = null, actorUser }) {
  const existing = await Loan.findById(loanId);
  if (!existing) {
    throw new ApiError(404, 'Loan record not found');
  }
  if (existing.status === 'Returned') {
    throw new ApiError(409, 'This loan has already been returned');
  }

  const settings = await getLibrarySettings();
  const returnedAt = new Date();
  const fineAmountPaise = computeFinePaise(existing.dueAt, returnedAt, settings);
  const fineStatus = fineAmountPaise > 0 ? 'pending' : 'none';

  const updatedLoan = await Loan.findOneAndUpdate(
    { _id: loanId, status: { $in: ['Active', 'Overdue'] } },
    {
      $set: {
        status: 'Returned',
        returnedAt,
        returnedBy: actorUser._id,
        fineAmountPaise,
        fineStatus,
      },
    },
    { new: true }
  );

  if (!updatedLoan) {
    throw new ApiError(409, 'Loan could not be returned because its status changed concurrently');
  }

  const book = await Book.findById(updatedLoan.bookId);
  const borrower = await User.findById(updatedLoan.userId);
  const isDamaged = condition === 'Damaged';

  let allocatedReservation = null;
  if (!isDamaged) {
    const nextInQueue = await Reservation.findOne({
      bookId: updatedLoan.bookId,
      status: 'Waiting',
    }).sort({ queuePosition: 1, createdAt: 1 });

    if (nextInQueue) {
      const holdHours = settings.reservationHoldHours || 48;
      const readyUntil = new Date(returnedAt.getTime() + holdHours * 60 * 60 * 1000);

      await BookCopy.findByIdAndUpdate(updatedLoan.bookCopyId, {
        $set: {
          status: 'Reserved',
          ...(condition ? { condition } : {}),
        },
      });

      nextInQueue.status = 'Ready for Pickup';
      nextInQueue.assignedCopyId = updatedLoan.bookCopyId;
      nextInQueue.readyUntil = readyUntil;
      nextInQueue.notifiedAt = returnedAt;
      await nextInQueue.save();

      await Reservation.updateMany(
        {
          bookId: updatedLoan.bookId,
          status: 'Waiting',
          _id: { $ne: nextInQueue._id },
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
        message: `"${book?.title || 'Book'}" (${updatedLoan.accessionNumber}) is now held for you until ${readyUntil
          .toISOString()
          .slice(0, 16)
          .replace('T', ' ')} UTC.`,
        relatedEntityType: 'Reservation',
        relatedEntityId: nextInQueue._id,
        link: queuedUser?.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
      });

      allocatedReservation = nextInQueue;
    } else {
      await BookCopy.findByIdAndUpdate(updatedLoan.bookCopyId, {
        $set: {
          status: 'Available',
          ...(condition ? { condition } : {}),
        },
      });
    }
  } else {
    await BookCopy.findByIdAndUpdate(updatedLoan.bookCopyId, {
      $set: { status: 'Damaged', condition: 'Damaged' },
    });
  }

  if (borrower) {
    await createNotification({
      userId: borrower._id,
      roleTarget: borrower.role === 'faculty' ? 'faculty' : 'student',
      type: 'loan',
      title: `Returned: ${book?.title || 'Book'}`,
      message:
        fineAmountPaise > 0
          ? `Copy ${updatedLoan.accessionNumber} returned with an overdue fine of ₹${(fineAmountPaise / 100).toFixed(2)}.`
          : `Copy ${updatedLoan.accessionNumber} returned on time. Thank you!`,
      relatedEntityType: 'Loan',
      relatedEntityId: updatedLoan._id,
      link: borrower.role === 'faculty' ? '/faculty/borrowing' : '/student/borrowing',
    });
  }

  await recordAudit({
    actorUserId: actorUser._id,
    action: 'LOAN_RETURNED',
    entityType: 'Loan',
    entityId: updatedLoan._id,
    metadata: {
      accessionNumber: updatedLoan.accessionNumber,
      fineAmountPaise,
      allocatedReservationId: allocatedReservation?._id?.toString() || null,
    },
  });

  return { loan: updatedLoan, allocatedReservation };
}

export async function renewLoan({ loanId, actorUser }) {
  const loan = await Loan.findById(loanId);
  if (!loan) {
    throw new ApiError(404, 'Loan record not found');
  }

  if (actorUser.role !== 'librarian' && loan.userId.toString() !== actorUser._id.toString()) {
    throw new ApiError(403, 'You can only renew your own loans');
  }

  if (loan.status !== 'Active' && loan.status !== 'Overdue') {
    throw new ApiError(409, 'Only active loans can be renewed');
  }

  const settings = await getLibrarySettings();
  if (loan.renewalCount >= settings.maxRenewals) {
    throw new ApiError(
      409,
      `Maximum renewals reached (${loan.renewalCount}/${settings.maxRenewals})`
    );
  }

  const hasWaitingQueue = await Reservation.exists({
    bookId: loan.bookId,
    status: 'Waiting',
  });
  if (hasWaitingQueue) {
    throw new ApiError(
      409,
      'Renewal blocked because another member is waiting in the reservation queue'
    );
  }

  const now = new Date();
  const baseDate = loan.dueAt > now ? loan.dueAt : now;
  const extensionDays = settings.renewalExtensionDays || 7;
  const newDueAt = new Date(baseDate.getTime() + extensionDays * 24 * 60 * 60 * 1000);

  loan.dueAt = newDueAt;
  loan.status = 'Active';
  loan.renewalCount += 1;
  await loan.save();

  await recordAudit({
    actorUserId: actorUser._id,
    action: 'LOAN_RENEWED',
    entityType: 'Loan',
    entityId: loan._id,
    metadata: { renewalCount: loan.renewalCount, newDueAt: newDueAt.toISOString() },
  });

  const book = await Book.findById(loan.bookId);
  await createNotification({
    userId: loan.userId,
    roleTarget: actorUser.role === 'faculty' ? 'faculty' : 'student',
    type: 'due',
    title: `Loan Renewed: ${book?.title || 'Book'}`,
    message: `New due date is ${newDueAt.toISOString().split('T')[0]}.`,
    relatedEntityType: 'Loan',
    relatedEntityId: loan._id,
    link: actorUser.role === 'faculty' ? '/faculty/borrowing' : '/student/borrowing',
  });

  return loan;
}

export async function settleLoanFine({ loanId, fineStatus, note = '', actorUser }) {
  const loan = await Loan.findById(loanId);
  if (!loan) {
    throw new ApiError(404, 'Loan record not found');
  }
  if (loan.fineAmountPaise <= 0) {
    throw new ApiError(400, 'This loan has no overdue fine');
  }

  loan.fineStatus = fineStatus;
  loan.fineNote = note.trim();
  await loan.save();

  await recordAudit({
    actorUserId: actorUser._id,
    action: fineStatus === 'waived' ? 'FINE_WAIVED' : 'FINE_PAID',
    entityType: 'Loan',
    entityId: loan._id,
    metadata: { fineAmountPaise: loan.fineAmountPaise, note: loan.fineNote },
  });

  return loan;
}
