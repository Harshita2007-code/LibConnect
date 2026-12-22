import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { User } from '../models/User.js';
import { getLibrarySettings } from './settingsService.js';
import { createNotification } from './notificationService.js';

export async function runMaintenanceTick(now = new Date()) {
  const settings = await getLibrarySettings();

  // 1. Mark overdue loans and send idempotent notifications
  const newlyOverdueLoans = await Loan.find({
    status: 'Active',
    dueAt: { $lt: now },
  });

  let overdueMarked = 0;
  for (const loan of newlyOverdueLoans) {
    const updated = await Loan.findOneAndUpdate(
      { _id: loan._id, status: 'Active' },
      { $set: { status: 'Overdue' } },
      { new: true }
    );
    if (updated) {
      overdueMarked += 1;
      const [book, borrower] = await Promise.all([
        Book.findById(updated.bookId),
        User.findById(updated.userId),
      ]);
      if (borrower) {
        await createNotification({
          userId: borrower._id,
          roleTarget: borrower.role === 'faculty' ? 'faculty' : 'student',
          type: 'due',
          title: `Overdue Loan: ${book?.title || 'Book'}`,
          message: `Copy ${updated.accessionNumber} passed its due date (${updated.dueAt.toISOString().split('T')[0]}). Please return or renew promptly.`,
          relatedEntityType: 'Loan',
          relatedEntityId: updated._id,
          link: borrower.role === 'faculty' ? '/faculty/borrowing' : '/student/borrowing',
          dedupeKey: `overdue:${updated._id.toString()}`,
        });
      }
    }
  }

  // 2. Due-soon reminders (within 48h)
  const soonCutoff = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const dueSoonLoans = await Loan.find({
    status: 'Active',
    dueAt: { $gte: now, $lte: soonCutoff },
  });

  let remindersCreated = 0;
  for (const loan of dueSoonLoans) {
    const dueStr = loan.dueAt.toISOString().split('T')[0];
    const [book, borrower] = await Promise.all([
      Book.findById(loan.bookId),
      User.findById(loan.userId),
    ]);
    if (borrower) {
      await createNotification({
        userId: borrower._id,
        roleTarget: borrower.role === 'faculty' ? 'faculty' : 'student',
        type: 'due',
        title: `Upcoming Due Date: ${book?.title || 'Book'}`,
        message: `Copy ${loan.accessionNumber} is due on ${dueStr}.`,
        relatedEntityType: 'Loan',
        relatedEntityId: loan._id,
        link: borrower.role === 'faculty' ? '/faculty/borrowing' : '/student/borrowing',
        dedupeKey: `dueSoon:${loan._id.toString()}:${dueStr}`,
      });
      remindersCreated += 1;
    }
  }

  // 3. Expire uncollected Ready for Pickup reservations and advance queue
  const expiredReady = await Reservation.find({
    status: 'Ready for Pickup',
    readyUntil: { $ne: null, $lt: now },
  });

  let expiredReservations = 0;
  for (const res of expiredReady) {
    const updatedRes = await Reservation.findOneAndUpdate(
      { _id: res._id, status: 'Ready for Pickup' },
      { $set: { status: 'Expired' } },
      { new: true }
    );
    if (!updatedRes) continue;
    expiredReservations += 1;

    const expiredUser = await User.findById(updatedRes.userId);
    const book = await Book.findById(updatedRes.bookId);
    if (expiredUser) {
      await createNotification({
        userId: expiredUser._id,
        roleTarget: expiredUser.role === 'faculty' ? 'faculty' : 'student',
        type: 'reservation',
        title: `Reservation Hold Expired: ${book?.title || 'Book'}`,
        message: 'Your pickup window expired and the copy was released to the queue.',
        relatedEntityType: 'Reservation',
        relatedEntityId: updatedRes._id,
        link: expiredUser.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
        dedupeKey: `resExpired:${updatedRes._id.toString()}`,
      });
    }

    if (updatedRes.assignedCopyId) {
      const nextInQueue = await Reservation.findOne({
        bookId: updatedRes.bookId,
        status: 'Waiting',
      }).sort({ queuePosition: 1, createdAt: 1 });

      if (nextInQueue) {
        const readyUntil = new Date(
          now.getTime() + (settings.reservationHoldHours || 48) * 60 * 60 * 1000
        );
        nextInQueue.status = 'Ready for Pickup';
        nextInQueue.assignedCopyId = updatedRes.assignedCopyId;
        nextInQueue.readyUntil = readyUntil;
        nextInQueue.notifiedAt = now;
        await nextInQueue.save();

        await Reservation.updateMany(
          {
            bookId: updatedRes.bookId,
            status: 'Waiting',
            queuePosition: { $gt: nextInQueue.queuePosition },
          },
          { $inc: { queuePosition: -1 } }
        );

        const nextUser = await User.findById(nextInQueue.userId);
        if (nextUser) {
          await createNotification({
            userId: nextUser._id,
            roleTarget: nextUser.role === 'faculty' ? 'faculty' : 'student',
            type: 'reservation',
            title: 'Reserved Copy Ready for Pickup!',
            message: `"${book?.title || 'Book'}" is now held for you.`,
            relatedEntityType: 'Reservation',
            relatedEntityId: nextInQueue._id,
            link: nextUser.role === 'faculty' ? '/faculty/reservations' : '/student/reservations',
            dedupeKey: `resReady:${nextInQueue._id.toString()}`,
          });
        }
      } else {
        await BookCopy.findByIdAndUpdate(updatedRes.assignedCopyId, {
          $set: { status: 'Available' },
        });
      }
    }
  }

  return { overdueMarked, remindersCreated, expiredReservations };
}
