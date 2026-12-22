import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { BookRequest } from '../models/BookRequest.js';
import { User } from '../models/User.js';
import { ReadingProgress } from '../models/ReadingProgress.js';

export async function getOverviewAnalytics() {
  const [
    totalTitles,
    copyCounts,
    activeLoansCount,
    overdueLoansCount,
    returnedLoansCount,
    pendingReservationsCount,
    openBookRequestsCount,
    studentCount,
    facultyCount,
    pendingFacultyCount,
    recentLoans,
  ] = await Promise.all([
    Book.countDocuments({ status: 'active' }),
    BookCopy.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Loan.countDocuments({ status: { $in: ['Active', 'Overdue'] } }),
    Loan.countDocuments({ status: 'Overdue' }),
    Loan.countDocuments({ status: 'Returned' }),
    Reservation.countDocuments({ status: { $in: ['Waiting', 'Ready for Pickup'] } }),
    BookRequest.countDocuments({ status: { $in: ['Pending', 'Under Review'] } }),
    User.countDocuments({ role: 'student', accountStatus: 'active' }),
    User.countDocuments({ role: 'faculty', accountStatus: 'active' }),
    User.countDocuments({ role: 'faculty', accountStatus: 'pending' }),
    Loan.find().sort({ createdAt: -1 }).limit(8).populate('bookId', 'title').populate('userId', 'name memberId role'),
  ]);

  const statusMap = {};
  let totalPhysicalCopies = 0;
  for (const row of copyCounts) {
    statusMap[row._id] = row.count;
    totalPhysicalCopies += row.count;
  }

  return {
    totalTitles,
    totalPhysicalCopies,
    totalCopies: totalPhysicalCopies,
    availableCopies: statusMap.Available || 0,
    issuedCopies: statusMap.Issued || 0,
    reservedCopies: statusMap.Reserved || 0,
    damagedOrLostCopies: (statusMap.Damaged || 0) + (statusMap.Lost || 0) + (statusMap.Maintenance || 0),
    activeLoansCount,
    overdueLoansCount,
    returnedLoansCount,
    pendingReservationsCount,
    openBookRequestsCount,
    members: {
      students: studentCount,
      faculty: facultyCount,
      pendingFaculty: pendingFacultyCount,
    },
    recentActivity: recentLoans,
  };
}

export async function getBorrowingTrends() {
  const [loanAgg, resAgg, readAgg] = await Promise.all([
    Loan.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$issuedAt' } },
          physicalBorrows: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Reservation.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          reservations: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ReadingProgress.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$lastReadAt' } },
          digitalReads: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const months = new Map();
  const upsertMonth = (ym) => {
    if (!months.has(ym)) {
      const [y, m] = ym.split('-');
      const label = new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', {
        month: 'short',
        year: 'numeric',
      });
      months.set(ym, { monthKey: ym, month: label, physicalBorrows: 0, digitalReads: 0, reservations: 0 });
    }
    return months.get(ym);
  };

  loanAgg.forEach((r) => { if (r._id) upsertMonth(r._id).physicalBorrows = r.physicalBorrows; });
  resAgg.forEach((r) => { if (r._id) upsertMonth(r._id).reservations = r.reservations; });
  readAgg.forEach((r) => { if (r._id) upsertMonth(r._id).digitalReads = r.digitalReads; });

  return Array.from(months.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
}

export async function getPopularBooksReport() {
  const [books, loanAgg, resAgg] = await Promise.all([
    Book.find({ status: 'active' }).select('title author category'),
    Loan.aggregate([{ $group: { _id: '$bookId', count: { $sum: 1 } } }]),
    Reservation.aggregate([{ $group: { _id: '$bookId', count: { $sum: 1 } } }]),
  ]);

  const loanMap = new Map(loanAgg.map((r) => [r._id.toString(), r.count]));
  const resMap = new Map(resAgg.map((r) => [r._id.toString(), r.count]));

  return books
    .map((b) => {
      const id = b._id.toString();
      const loansCount = loanMap.get(id) || 0;
      const reservationsCount = resMap.get(id) || 0;
      return {
        bookId: id,
        title: b.title.length > 28 ? `${b.title.slice(0, 26)}…` : b.title,
        fullTitle: b.title,
        author: b.author,
        category: b.category,
        loans: loansCount,
        reservations: reservationsCount,
        totalDemand: loansCount + reservationsCount * 2,
      };
    })
    .sort((a, b) => b.totalDemand - a.totalDemand)
    .slice(0, 10);
}
