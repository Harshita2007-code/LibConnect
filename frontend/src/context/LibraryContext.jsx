import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  authService,
  bookService,
  userService,
  loanService,
  requestService,
  reservationService,
  announcementService,
  notificationService,
  analyticsService,
  readingService,
  settingsService,
} from '../services/libraryServices';

import { fetchAllPages } from '../services/pagination';

const LibraryContext = createContext(null);

const ALL_WORKSPACE_SCOPES = [
  'books',
  'loans',
  'reservations',
  'requests',
  'announcements',
  'notifications',
  'settings',
  'reading',
  'users',
  'analytics',
];

const DEFAULT_LOAN_POLICY = {
  studentLoanDays: 14,
  facultyLoanDays: 28,
  studentMaxLoans: 5,
  facultyMaxLoans: 10,
  maxRenewals: 2,
  renewalExtensionDays: 7,
  reservationHoldHours: 48,
  overdueFinePerDay: 5,
  requireFacultyApproval: true,
};

const DEFAULT_WEEKLY_READING = [
  { day: 'Mon', minutes: 42, pages: 28 },
  { day: 'Tue', minutes: 55, pages: 36 },
  { day: 'Wed', minutes: 30, pages: 19 },
  { day: 'Thu', minutes: 68, pages: 44 },
  { day: 'Fri', minutes: 48, pages: 31 },
  { day: 'Sat', minutes: 85, pages: 54 },
  { day: 'Sun', minutes: 62, pages: 40 },
];

function extractId(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val.id || val._id || '';
}

function normalizeBook(book) {
  if (!book) return null;
  const id = extractId(book);
  return {
    ...book,
    id,
    copies: (book.copies || []).map((c) => ({
      ...c,
      id: extractId(c),
      copyId: c.copyId || extractId(c),
    })),
  };
}

function normalizeLoan(loan) {
  const id = extractId(loan);
  const bookObj = typeof loan.bookId === 'object' ? loan.bookId : null;
  const userObj = typeof loan.userId === 'object' ? loan.userId : null;
  return {
    ...loan,
    id,
    bookId: extractId(loan.bookId),
    userId: extractId(loan.userId),
    bookDetails: bookObj,
    userDetails: userObj,
    copyId: extractId(loan.bookCopyId || loan.copyId),
    issueDate: loan.issueDate || (loan.issuedAt ? String(loan.issuedAt).split('T')[0] : ''),
    dueDate: loan.dueDate || (loan.dueAt ? String(loan.dueAt).split('T')[0] : ''),
    returnDate: loan.returnDate || (loan.returnedAt ? String(loan.returnedAt).split('T')[0] : null),
    renewalsUsed: loan.renewalsUsed ?? loan.renewalCount ?? 0,
  };
}

function normalizeReservation(res) {
  const id = extractId(res);
  const bookObj = typeof res.bookId === 'object' ? res.bookId : null;
  const userObj = typeof res.userId === 'object' ? res.userId : null;
  return {
    ...res,
    id,
    bookId: extractId(res.bookId),
    userId: extractId(res.userId),
    bookDetails: bookObj,
    userDetails: userObj,
    requestDate: res.requestDate || (res.createdAt ? String(res.createdAt).split('T')[0] : ''),
    pickupDeadline:
      res.pickupDeadline ||
      (res.readyUntil ? new Date(res.readyUntil).toISOString().slice(0, 16).replace('T', ' ') : null),
  };
}

function normalizeBookRequest(req) {
  const id = extractId(req);
  const userObj = typeof req.userId === 'object' ? req.userId : null;
  return {
    ...req,
    id,
    userId: extractId(req.userId),
    userName: req.userName || userObj?.name || 'Member',
    userRole: req.userRole || userObj?.roleLabel || userObj?.role || 'Member',
    librarianNote: req.librarianNote ?? req.reviewNote ?? '',
    createdAt: req.createdAt ? String(req.createdAt).split('T')[0] : '',
    updatedAt: req.updatedAt ? String(req.updatedAt).split('T')[0] : '',
  };
}

function normalizeAnnouncement(ann) {
  const id = extractId(ann);
  return {
    ...ann,
    id,
    content: ann.content || ann.body || '',
    body: ann.body || ann.content || '',
    author: ann.author || ann.authorName || 'Library Administration',
    active: ann.active !== undefined ? ann.active : ann.status === 'published',
    createdAt: ann.createdAtDate || (ann.createdAt ? String(ann.createdAt).split('T')[0] : ''),
  };
}

function normalizeNotification(n) {
  const id = extractId(n);
  return {
    ...n,
    id,
    read: Boolean(n.read || n.readAt),
    createdAt: n.createdAt ? new Date(n.createdAt).toLocaleString() : '',
  };
}

export function LibraryProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('libconnect_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      ) {
        return 'dark';
      }
      return 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('libconnect_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [readingProgress, setReadingProgress] = useState({});
  const [notes, setNotes] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [readingLists, setReadingLists] = useState([]);
  const [bookRequests, setBookRequests] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loanPolicy, setLoanPolicy] = useState(DEFAULT_LOAN_POLICY);
  const [analyticsTrendData, setAnalyticsTrendData] = useState([]);
  const [overviewAnalytics, setOverviewAnalytics] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((title, type = 'success', description = '') => {
    const id = 'tst-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, title, type, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const subscription = useMemo(
    () => ({
      plan: currentUser?.subscriptionPlan || 'free',
      billingCycle: currentUser?.subscriptionBillingCycle || 'yearly',
      updatedAt: currentUser?.updatedAt ? String(currentUser.updatedAt).split('T')[0] : '',
    }),
    [currentUser]
  );

  // Load public catalogue for LandingPage & Explore
  const loadPublicBooks = useCallback(async () => {
    try {
      const res = await fetchAllPages((page, limit) => bookService.list({ page, limit }));
      setBooks((res.items || []).map(normalizeBook));
    } catch (err) {
      setApiError(err.message);
    }
  }, []);

  // Each scope is one slice of data. A full load fetches everything (sign-in, page
  // reload); after an action only the slices it can have changed are re-fetched,
  // which keeps the number of API calls (and rate-limit use) small.
  const loadWorkspaceData = useCallback(
    async (user, scopes = ALL_WORKSPACE_SCOPES) => {
      if (!user) return;
      const want = new Set(scopes);
      const isFullLoad = want.size === ALL_WORKSPACE_SCOPES.length;
      const isLibrarian = user.role === 'librarian';
      if (isFullLoad) {
        setDataLoading(true);
        setApiError('');
      }

      const loaders = {
        books: async () => {
          const res = await fetchAllPages((page, limit) =>
            bookService.list({ page, limit, ...(isLibrarian ? { includeArchived: 'true' } : {}) })
          );
          setBooks((res.items || []).map(normalizeBook));
        },
        loans: async () => {
          const res = await fetchAllPages((page, limit) =>
            isLibrarian ? loanService.listAll({ page, limit }) : loanService.mine({ page, limit })
          );
          setLoans((res.items || []).map(normalizeLoan));
        },
        reservations: async () => {
          const res = await fetchAllPages((page, limit) =>
            isLibrarian
              ? reservationService.listAll({ page, limit })
              : reservationService.mine({ page, limit })
          );
          setReservations((res.items || []).map(normalizeReservation));
        },
        requests: async () => {
          const res = await fetchAllPages((page, limit) =>
            isLibrarian ? requestService.listAll({ page, limit }) : requestService.mine({ page, limit })
          );
          setBookRequests((res.items || []).map(normalizeBookRequest));
        },
        announcements: async () => {
          const res = await announcementService.list();
          setAnnouncements((res.items || []).map(normalizeAnnouncement));
        },
        notifications: async () => {
          const res = await notificationService.list({ limit: 50 });
          setNotifications((res.items || []).map(normalizeNotification));
        },
        settings: async () => {
          const res = await settingsService.get();
          if (res?.settings) setLoanPolicy({ ...DEFAULT_LOAN_POLICY, ...res.settings });
        },
        reading: async () => {
          const [listsRes, progRes, notesRes, cardsRes, quizzesRes] = await Promise.all([
            readingService.listReadingLists(),
            readingService.getAllProgress(),
            readingService.listNotes(),
            readingService.listFlashcards(),
            readingService.listQuizzes(),
          ]);
          setReadingLists(
            (listsRes.items || []).map((l) => ({
              ...l,
              id: extractId(l),
              updatedAt: l.updatedDate || (l.updatedAt ? String(l.updatedAt).split('T')[0] : ''),
            }))
          );
          const progMap = {};
          (progRes.items || []).forEach((p) => {
            const bId = extractId(p.bookId);
            progMap[bId] = { ...p, id: extractId(p), bookId: bId };
          });
          setReadingProgress(progMap);
          setNotes(
            (notesRes.items || []).map((n) => ({
              ...n,
              id: extractId(n),
              bookId: extractId(n.bookId),
              updatedAt: n.updatedAt ? String(n.updatedAt).split('T')[0] : '',
            }))
          );
          setFlashcards(
            (cardsRes.items || []).map((fc) => ({
              ...fc,
              id: extractId(fc),
              bookId: extractId(fc.bookId),
            }))
          );
          setQuizzes((quizzesRes.items || []).map((q) => ({ ...q, id: extractId(q) })));
        },
        users: async () => {
          if (!isLibrarian) {
            setUsers([]);
            return;
          }
          const res = await fetchAllPages((page, limit) => userService.list({ page, limit }));
          setUsers((res.items || []).map((u) => ({ ...u, id: extractId(u) })));
        },
        analytics: async () => {
          if (!isLibrarian) {
            setOverviewAnalytics(null);
            setAnalyticsTrendData([]);
            return;
          }
          const [overviewRes, trendsRes] = await Promise.all([
            analyticsService.overview(),
            analyticsService.borrowing(),
          ]);
          setOverviewAnalytics(overviewRes?.metrics || null);
          setAnalyticsTrendData(trendsRes?.items || []);
        },
      };

      try {
        await Promise.all(
          ALL_WORKSPACE_SCOPES.filter((scope) => want.has(scope)).map((scope) => loaders[scope]())
        );
      } catch (err) {
        setApiError(err.message);
        addToast('Sync Error', 'error', err.message);
      } finally {
        if (isFullLoad) setDataLoading(false);
      }
    },
    [addToast]
  );

  // Initial session hydration
  useEffect(() => {
    let mounted = true;
    async function init() {
      setAuthLoading(true);
      try {
        const meRes = await authService.me();
        if (mounted && meRes?.user) {
          const normalizedUser = { ...meRes.user, id: extractId(meRes.user) };
          setCurrentUser(normalizedUser);
          await loadWorkspaceData(normalizedUser);
        }
      } catch {
        if (mounted) {
          setCurrentUser(null);
          await loadPublicBooks();
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [loadPublicBooks, loadWorkspaceData]);

  // scopes: which slices to re-fetch (default: everything). See loadWorkspaceData.
  const refreshWorkspace = useCallback(async (scopes) => {
    if (currentUser) {
      await loadWorkspaceData(currentUser, scopes);
    } else {
      await loadPublicBooks();
    }
  }, [currentUser, loadPublicBooks, loadWorkspaceData]);

  // Authentication methods
  const loginWithCredentials = useCallback(
    async ({ role, memberId, email, password }) => {
      try {
        const res = await authService.login({ role, memberId, email, password });
        const user = { ...res.user, id: extractId(res.user) };
        setCurrentUser(user);
        await loadWorkspaceData(user);
        addToast(
          `Welcome back, ${user.name}!`,
          'success',
          `Authenticated via ${user.memberId} (${user.roleLabel})`
        );
        return { success: true, user };
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [addToast, loadWorkspaceData]
  );

  const registerMember = useCallback(
    async (payload) => {
      try {
        const res = await authService.register(payload);
        if (res.requiresApproval) {
          addToast(
            'Registration Submitted',
            'info',
            'Your Faculty account is pending Librarian approval before first sign-in.'
          );
          return { success: true, requiresApproval: true, user: res.user };
        }
        const user = { ...res.user, id: extractId(res.user) };
        setCurrentUser(user);
        await loadWorkspaceData(user);
        addToast('Welcome to LibConnect!', 'success', `Member ID assigned: ${user.memberId}`);
        return { success: true, requiresApproval: false, user };
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [addToast, loadWorkspaceData]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local state regardless
    }
    setCurrentUser(null);
    setUsers([]);
    setLoans([]);
    setReservations([]);
    setBookRequests([]);
    setNotifications([]);
    setReadingLists([]);
    setReadingProgress({});
    setNotes([]);
    addToast('Signed Out', 'info', 'Your session has been securely closed.');
    await loadPublicBooks();
  }, [addToast, loadPublicBooks]);

  const forgotPassword = useCallback((email) => authService.forgotPassword(email), []);
  const resetPassword = useCallback((payload) => authService.resetPassword(payload), []);
  const changePassword = useCallback((payload) => authService.changePassword(payload), []);

  const updateProfile = useCallback(
    async (updates) => {
      try {
        const res = await userService.updateMe(updates);
        const updated = { ...res.user, id: extractId(res.user) };
        setCurrentUser(updated);
        addToast('Profile Updated', 'success');
        return { success: true, user: updated };
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
        return { success: false, error: err.message };
      }
    },
    [addToast]
  );

  // Helpers
  const getBookStats = useCallback(
    (book) => {
      if (!book) {
        return {
          totalCopies: 0,
          availableCopies: 0,
          issuedCopies: 0,
          reservedCopies: 0,
          damagedCopies: 0,
          isPhysicallyAvailable: false,
          hasDigital: false,
          canReadDigitally: false,
          requiresPlusForDigital: false,
        };
      }
      const copies = book.copies || [];
      const summary = book.availabilitySummary;
      const totalCopies = summary?.totalCopies ?? copies.length;
      const availableCopies =
        summary?.availableCopies ?? copies.filter((c) => c.status === 'Available').length;
      const issuedCopies =
        summary?.issuedCopies ?? copies.filter((c) => c.status === 'Issued').length;
      const reservedCopies =
        summary?.reservedCopies ?? copies.filter((c) => c.status === 'Reserved').length;
      const damagedCopies =
        summary?.damagedCopies ??
        copies.filter((c) => ['Damaged', 'Lost', 'Maintenance'].includes(c.status)).length;

      const hasDigital = Boolean(book.digitalAccess?.hasDigital);
      const requiresPlusForDigital =
        hasDigital && book.digitalAccess?.accessType === 'LibConnect Plus';
      const canReadDigitally =
        hasDigital && (!requiresPlusForDigital || subscription.plan === 'plus');

      return {
        totalCopies,
        availableCopies,
        issuedCopies,
        reservedCopies,
        damagedCopies,
        isPhysicallyAvailable: availableCopies > 0,
        hasDigital,
        canReadDigitally,
        requiresPlusForDigital,
      };
    },
    [subscription.plan]
  );

  const getRescueAlternatives = useCallback(
    (targetBook, limit = 4) => {
      if (!targetBook) return [];
      const candidates = books.filter((b) => b.id !== targetBook.id && b.status !== 'archived');

      const scored = candidates.map((candidate) => {
        let score = 0;
        const reasons = [];

        if (candidate.category === targetBook.category) {
          score += 30;
          reasons.push(`Same category (${candidate.category})`);
        }
        const sharedSubjects = (candidate.subjects || []).filter((s) =>
          (targetBook.subjects || []).includes(s)
        );
        if (sharedSubjects.length > 0) {
          score += sharedSubjects.length * 22;
          reasons.push(`Same subject: ${sharedSubjects.slice(0, 2).join(', ')}`);
        }
        const sharedTopics = (candidate.relatedTopics || []).filter((t) =>
          (targetBook.relatedTopics || []).includes(t)
        );
        if (sharedTopics.length > 0) {
          score += sharedTopics.length * 16;
          if (reasons.length < 2) reasons.push(`Related topic: ${sharedTopics[0]}`);
        }
        const sharedTags = (candidate.tags || []).filter((tg) =>
          (targetBook.tags || []).includes(tg)
        );
        if (sharedTags.length > 0) {
          score += sharedTags.length * 12;
          if (reasons.length < 2) reasons.push(`Covers #${sharedTags[0]}`);
        }
        if (candidate.difficulty === targetBook.difficulty) {
          score += 10;
          reasons.push(`Matching difficulty (${candidate.difficulty})`);
        }
        const stats = getBookStats(candidate);
        if (stats.availableCopies > 0) score += 28;
        if (stats.hasDigital) score += 14;

        return { book: candidate, score, reasons: reasons.slice(0, 3), stats };
      });

      return scored
        .filter((item) => item.score >= 25)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
    },
    [books, getBookStats]
  );

  // Circulation actions
  const borrowBook = useCallback(
    async (bookId, targetUserId = null, specifiedCopyId = null) => {
      try {
        const res =
          currentUser?.role === 'librarian'
            ? await loanService.issue({
                userId: targetUserId || currentUser.id,
                bookId,
                copyId: specifiedCopyId || null,
              })
            : await loanService.checkout({ bookId, copyId: specifiedCopyId || null });

        await refreshWorkspace(['books','loans','reservations','notifications','analytics']);
        addToast('Book Issued Successfully', 'success', `Due date: ${res.loan?.dueDate || ''}`);
        return { success: true, loan: normalizeLoan(res.loan) };
      } catch (err) {
        addToast('Borrowing Unavailable', 'error', err.message);
        return { success: false, error: err.message };
      }
    },
    [currentUser, refreshWorkspace, addToast]
  );

  const returnLoan = useCallback(
    async (loanId, condition = undefined) => {
      try {
        const res = await loanService.returnLoan(loanId, condition);
        await refreshWorkspace(['books','loans','reservations','notifications','analytics']);
        if (res.allocatedReservation) {
          addToast(
            'Returned & Allocated to Queue #1',
            'success',
            'Copy held for next member in reservation queue.'
          );
        } else {
          addToast('Book Returned to Shelf', 'success');
        }
        return { success: true };
      } catch (err) {
        addToast('Return Failed', 'error', err.message);
        return { success: false };
      }
    },
    [refreshWorkspace, addToast]
  );

  const renewLoan = useCallback(
    async (loanId) => {
      try {
        const res = await loanService.renewLoan(loanId);
        await refreshWorkspace(['loans','notifications']);
        addToast('Loan Renewed', 'success', `New due date: ${res.loan?.dueDate}`);
        return { success: true };
      } catch (err) {
        addToast('Renewal Blocked', 'error', err.message);
        return { success: false };
      }
    },
    [refreshWorkspace, addToast]
  );

  const settleLoanFine = useCallback(
    async (loanId, fineStatus, note = '') => {
      try {
        await loanService.settleFine(loanId, { fineStatus, note });
        await refreshWorkspace(['loans','analytics']);
        addToast(`Fine marked ${fineStatus}`, 'success');
      } catch (err) {
        addToast('Fine Update Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const reserveBook = useCallback(
    async (bookId) => {
      try {
        const res = await reservationService.create(bookId);
        await refreshWorkspace(['books','reservations','notifications']);
        addToast(
          'Reservation Placed',
          'success',
          `Added to FIFO queue (#${res.reservation?.queuePosition}).`
        );
        return { success: true };
      } catch (err) {
        addToast('Reservation Failed', 'warning', err.message);
        return { success: false };
      }
    },
    [refreshWorkspace, addToast]
  );

  const cancelReservation = useCallback(
    async (reservationId) => {
      try {
        await reservationService.cancel(reservationId);
        await refreshWorkspace(['books','reservations','notifications']);
        addToast('Reservation Cancelled', 'info');
      } catch (err) {
        addToast('Cancellation Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const processNextReservationInQueue = useCallback(
    async (bookId) => {
      try {
        await reservationService.allocateNext(bookId);
        await refreshWorkspace(['books','reservations','notifications']);
        addToast('FIFO Queue Processed', 'success', 'Copy allocated to Queue #1.');
      } catch (err) {
        addToast('Allocation Notice', 'warning', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  // Digital Reader & StudyMate
  const requestDigitalAccess = useCallback(
    (bookId) => readingService.requestDigitalAccess(bookId),
    []
  );

  const updateReadingProgress = useCallback(async (bookId, updates) => {
    try {
      const res = await readingService.upsertProgress({ bookId, ...updates });
      const prog = res.progress;
      setReadingProgress((prev) => ({
        ...prev,
        [bookId]: { ...prog, id: extractId(prog), bookId },
      }));
    } catch (err) {
      addToast('Progress Save Error', 'error', err.message);
    }
  }, [addToast]);

  const toggleBookmark = useCallback(
    async (bookId, chapterIndex, chapterTitle, snippet) => {
      try {
        const res = await readingService.upsertProgress({
          bookId,
          toggleBookmark: { chapterIndex, chapterTitle, snippet },
        });
        const prog = res.progress;
        setReadingProgress((prev) => ({
          ...prev,
          [bookId]: { ...prog, id: extractId(prog), bookId },
        }));
        addToast('Bookmark Updated', 'success', chapterTitle);
      } catch (err) {
        addToast('Bookmark Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const addNote = useCallback(
    async (payload) => {
      try {
        const res = await readingService.createNote(payload);
        const created = {
          ...res.note,
          id: extractId(res.note),
          bookId: extractId(res.note.bookId),
          updatedAt: res.note.updatedAt ? String(res.note.updatedAt).split('T')[0] : '',
        };
        setNotes((prev) => [created, ...prev]);
        addToast('Study Note Saved', 'success', `"${created.title}" saved.`);
        return created;
      } catch (err) {
        addToast('Save Failed', 'error', err.message);
        return null;
      }
    },
    [addToast]
  );

  const updateNote = useCallback(
    async (noteId, updates) => {
      try {
        const res = await readingService.updateNote(noteId, updates);
        const updated = {
          ...res.note,
          id: extractId(res.note),
          bookId: extractId(res.note.bookId),
          updatedAt: res.note.updatedAt ? String(res.note.updatedAt).split('T')[0] : '',
        };
        setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
        addToast('Note Updated', 'success');
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      try {
        await readingService.deleteNote(noteId);
        setNotes((prev) => prev.filter((n) => n.id !== noteId));
        addToast('Note Deleted', 'info');
      } catch (err) {
        addToast('Delete Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const updateFlashcardStatus = useCallback(
    async (cardId, status) => {
      try {
        await readingService.updateFlashcardStatus(cardId, status);
        setFlashcards((prev) =>
          prev.map((fc) => (fc.id === cardId ? { ...fc, status } : fc))
        );
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const addFlashcard = useCallback(
    async (payload) => {
      try {
        const res = await readingService.createFlashcard(payload);
        const card = {
          ...res.flashcard,
          id: extractId(res.flashcard),
          bookId: extractId(res.flashcard.bookId),
        };
        setFlashcards((prev) => [...prev, card]);
        addToast('Flashcard Added', 'success');
      } catch (err) {
        addToast('Add Flashcard Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const submitQuizAttempt = useCallback(
    async (quizId, answersObj) => {
      try {
        const res = await readingService.submitQuizAttempt(quizId, answersObj);
        setQuizzes((prev) =>
          prev.map((q) =>
            q.id === quizId
              ? { ...q, lastScore: res.scorePercent, attempts: (q.attempts || 0) + 1 }
              : q
          )
        );
        addToast(
          'Quiz Completed!',
          'success',
          `Scored ${res.scorePercent}% (${res.correctCount}/${res.totalCount}).`
        );
        return res;
      } catch (err) {
        addToast('Quiz Submission Failed', 'error', err.message);
        return null;
      }
    },
    [addToast]
  );

  // Reading lists & goals
  const toggleBookInList = useCallback(
    async (listId, bookId) => {
      try {
        const res = await readingService.updateReadingList(listId, { toggleBookId: bookId });
        const updated = { ...res.list, id: extractId(res.list) };
        setReadingLists((prev) => prev.map((l) => (l.id === listId ? updated : l)));
        addToast('Reading List Updated', 'info');
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const createReadingList = useCallback(
    async (name, description, visibility = 'private') => {
      try {
        const res = await readingService.createReadingList({ name, description, visibility });
        const created = { ...res.list, id: extractId(res.list) };
        setReadingLists((prev) => [created, ...prev]);
        addToast('Reading List Created', 'success', `"${name}" is ready.`);
        return created;
      } catch (err) {
        addToast('Creation Failed', 'error', err.message);
        return null;
      }
    },
    [addToast]
  );

  const deleteReadingList = useCallback(
    async (listId) => {
      try {
        await readingService.deleteReadingList(listId);
        setReadingLists((prev) => prev.filter((l) => l.id !== listId));
        addToast('Reading List Deleted', 'info');
      } catch (err) {
        addToast('Delete Failed', 'error', err.message);
      }
    },
    [addToast]
  );

  const updateYearlyGoal = useCallback(
    (newGoal) => updateProfile({ yearlyGoal: Math.max(1, Math.min(200, Number(newGoal) || 12)) }),
    [updateProfile]
  );

  const updateSubscription = useCallback(
    async (plan, billingCycle = subscription.billingCycle) => {
      const res = await updateProfile({
        subscriptionPlan: plan,
        subscriptionBillingCycle: billingCycle,
      });
      if (res.success) {
        addToast(
          plan === 'plus' ? 'Switched to LibConnect Plus' : 'Switched to Free Plan',
          'success'
        );
      }
    },
    [subscription.billingCycle, updateProfile, addToast]
  );

  // Book Requests
  const submitBookRequest = useCallback(
    async (payload) => {
      try {
        const res = await requestService.create(payload);
        await refreshWorkspace(['requests','notifications']);
        addToast('Book Request Submitted', 'success', `"${res.request?.title}" sent to Librarian.`);
        return normalizeBookRequest(res.request);
      } catch (err) {
        addToast('Request Failed', 'error', err.message);
        return null;
      }
    },
    [refreshWorkspace, addToast]
  );

  const updateBookRequestStatus = useCallback(
    async (reqId, status, reviewNote) => {
      try {
        await requestService.review(reqId, { status, reviewNote });
        await refreshWorkspace(['requests','notifications']);
        addToast(`Request Marked "${status}"`, 'success');
      } catch (err) {
        addToast('Review Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  // Librarian Inventory
  const addBook = useCallback(
    async (bookData) => {
      try {
        const res = await bookService.create(bookData);
        await refreshWorkspace(['books','analytics']);
        addToast('Book Added to Inventory', 'success', `"${res.book?.title}"`);
        return normalizeBook(res.book);
      } catch (err) {
        addToast('Create Book Failed', 'error', err.message);
        return null;
      }
    },
    [refreshWorkspace, addToast]
  );

  const updateBook = useCallback(
    async (bookId, updates) => {
      try {
        await bookService.update(bookId, updates);
        await refreshWorkspace(['books','analytics']);
        addToast('Book Record Updated', 'success');
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const archiveBook = useCallback(
    async (bookId) => {
      try {
        await bookService.archive(bookId);
        await refreshWorkspace(['books','analytics']);
        addToast('Book Archived', 'info');
      } catch (err) {
        addToast('Archive Blocked', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const addPhysicalCopy = useCallback(
    async (bookId, payload) => {
      try {
        const res = await bookService.addCopy(bookId, payload);
        await refreshWorkspace(['books','analytics']);
        addToast(
          'Physical Copy Added',
          'success',
          res?.copy?.accessionNumber || payload.accessionNumber || ''
        );
        return true;
      } catch (err) {
        addToast('Copy Creation Failed', 'error', err.message);
        return false;
      }
    },
    [refreshWorkspace, addToast]
  );

  const updatePhysicalCopy = useCallback(
    async (bookId, copyId, updates) => {
      try {
        await bookService.updateCopy(copyId, updates);
        await refreshWorkspace(['books','analytics']);
        addToast('Copy Status Updated', 'success');
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  // Librarian User Status
  const updateUserStatus = useCallback(
    async (userId, accountStatus) => {
      try {
        await userService.updateStatus(userId, accountStatus);
        await refreshWorkspace(['users','reservations','notifications']);
        addToast(`Account marked "${accountStatus}"`, 'success');
      } catch (err) {
        addToast('Status Update Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  // Announcements
  const addAnnouncement = useCallback(
    async (payload) => {
      try {
        await announcementService.create({
          ...payload,
          body: payload.body || payload.content,
        });
        await refreshWorkspace(['announcements']);
        addToast('Announcement Published', 'success');
      } catch (err) {
        addToast('Publish Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const updateAnnouncement = useCallback(
    async (id, updates) => {
      try {
        await announcementService.update(id, updates);
        await refreshWorkspace(['announcements']);
        addToast('Announcement Updated', 'success');
      } catch (err) {
        addToast('Update Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  const deleteAnnouncement = useCallback(
    async (id) => {
      try {
        await announcementService.remove(id);
        await refreshWorkspace(['announcements']);
        addToast('Announcement Deleted', 'info');
      } catch (err) {
        addToast('Delete Failed', 'error', err.message);
      }
    },
    [refreshWorkspace, addToast]
  );

  // Notifications
  const markNotificationRead = useCallback(async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {}
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      addToast('All Notifications Marked Read', 'info');
    } catch {}
  }, [addToast]);

  // Settings
  const saveLoanPolicy = useCallback(
    async (updates) => {
      try {
        const res = await settingsService.update(updates);
        setLoanPolicy({ ...DEFAULT_LOAN_POLICY, ...res.settings });
        addToast('Circulation Policy Saved', 'success');
        return true;
      } catch (err) {
        addToast('Save Settings Failed', 'error', err.message);
        return false;
      }
    },
    [addToast]
  );

  const runMaintenance = useCallback(async () => {
    try {
      const res = await settingsService.runMaintenance();
      await refreshWorkspace(['books','loans','reservations','notifications','analytics']);
      addToast(
        'Maintenance Completed',
        'success',
        `Overdue marked: ${res.summary?.overdueMarked || 0}, Reminders: ${res.summary?.remindersCreated || 0}, Expired holds: ${res.summary?.expiredReservations || 0}`
      );
    } catch (err) {
      addToast('Maintenance Failed', 'error', err.message);
    }
  }, [refreshWorkspace, addToast]);

  const libraryMetrics = useMemo(() => {
    if (overviewAnalytics) return overviewAnalytics;

    let totalPhysicalCopies = 0;
    let availableCopies = 0;
    let issuedCopies = 0;
    let reservedCopies = 0;
    let damagedOrLostCopies = 0;

    books
      .filter((b) => b.status !== 'archived')
      .forEach((b) => {
        (b.copies || []).forEach((c) => {
          totalPhysicalCopies += 1;
          if (c.status === 'Available') availableCopies += 1;
          else if (c.status === 'Issued') issuedCopies += 1;
          else if (c.status === 'Reserved') reservedCopies += 1;
          else damagedOrLostCopies += 1;
        });
      });

    const activeLoansCount = loans.filter(
      (l) => l.status === 'Active' || l.status === 'Overdue'
    ).length;
    const overdueLoansCount = loans.filter((l) => l.status === 'Overdue').length;
    const pendingReservationsCount = reservations.filter(
      (r) => r.status === 'Waiting' || r.status === 'Ready for Pickup'
    ).length;
    const openBookRequestsCount = bookRequests.filter(
      (r) => r.status === 'Pending' || r.status === 'Under Review'
    ).length;

    return {
      totalTitles: books.filter((b) => b.status !== 'archived').length,
      totalPhysicalCopies,
      totalCopies: totalPhysicalCopies,
      availableCopies,
      issuedCopies,
      reservedCopies,
      damagedOrLostCopies,
      activeLoansCount,
      overdueLoansCount,
      pendingReservationsCount,
      openBookRequestsCount,
    };
  }, [overviewAnalytics, books, loans, reservations, bookRequests]);

  const value = {
    theme,
    setTheme: setThemeState,
    toggleTheme,
    currentUser,
    isAuthenticated: Boolean(currentUser),
    authLoading,
    dataLoading,
    apiError,
    refreshWorkspace,
    loginWithCredentials,
    registerMember,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    updateProfile,
    users,
    books,
    loans,
    reservations,
    readingProgress,
    notes,
    flashcards,
    quizzes,
    readingLists,
    bookRequests,
    announcements,
    notifications,
    subscription,
    loanPolicy,
    saveLoanPolicy,
    runMaintenance,
    analyticsTrendData,
    weeklyReadingData: DEFAULT_WEEKLY_READING,
    libraryMetrics,
    getBookStats,
    getRescueAlternatives,
    borrowBook,
    returnLoan,
    renewLoan,
    settleLoanFine,
    reserveBook,
    cancelReservation,
    processNextReservationInQueue,
    requestDigitalAccess,
    updateReadingProgress,
    toggleBookmark,
    addNote,
    updateNote,
    deleteNote,
    updateFlashcardStatus,
    addFlashcard,
    submitQuizAttempt,
    toggleBookInList,
    createReadingList,
    deleteReadingList,
    updateYearlyGoal,
    submitBookRequest,
    updateBookRequestStatus,
    addBook,
    updateBook,
    archiveBook,
    addPhysicalCopy,
    updatePhysicalCopy,
    updateUserStatus,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    markNotificationRead,
    markAllNotificationsRead,
    updateSubscription,
    toasts,
    addToast,
    dismissToast,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}
