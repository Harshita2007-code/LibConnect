import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LibraryProvider } from './context/LibraryContext';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

// Shared member pages (Student + Faculty reuse the same components)
import StudentOverview from './pages/student/StudentOverview';
import ExploreLibrary from './pages/student/ExploreLibrary';
import BookDetailsPage from './pages/student/BookDetailsPage';
import StudentBorrowingPage from './pages/student/StudentBorrowingPage';
import StudentReservationsPage from './pages/student/StudentReservationsPage';
import DigitalReaderPage from './pages/student/DigitalReaderPage';
import StudyMatePage from './pages/student/StudyMatePage';
import StudentReadingListsPage from './pages/student/StudentReadingListsPage';
import StudentRequestsPage from './pages/student/StudentRequestsPage';
import StudentNotificationsPage from './pages/student/StudentNotificationsPage';
import SubscriptionPage from './pages/student/SubscriptionPage';
import ProfilePage from './pages/shared/ProfilePage';

// Faculty Pages
import FacultyOverview from './pages/faculty/FacultyOverview';

// Librarian Pages
import LibrarianOverview from './pages/librarian/LibrarianOverview';
import LibrarianInventoryPage from './pages/librarian/LibrarianInventoryPage';
import LibrarianIssueReturnPage from './pages/librarian/LibrarianIssueReturnPage';
import LibrarianReservationsPage from './pages/librarian/LibrarianReservationsPage';
import LibrarianRequestsPage from './pages/librarian/LibrarianRequestsPage';
import LibrarianAnalyticsPage from './pages/librarian/LibrarianAnalyticsPage';
import LibrarianAnnouncementsPage from './pages/librarian/LibrarianAnnouncementsPage';
import LibrarianUsersPage from './pages/librarian/LibrarianUsersPage';
import LibrarianSettingsPage from './pages/librarian/LibrarianSettingsPage';

// Relative path -> page, for the pages Students and Faculty share.
// Only the dashboard differs between the two roles.
const sharedMemberPages = [
  ['explore', <ExploreLibrary />],
  ['book/:bookId', <BookDetailsPage />],
  ['borrowing', <StudentBorrowingPage />],
  ['reservations', <StudentReservationsPage />],
  ['reader', <DigitalReaderPage />],
  ['reader/:bookId', <DigitalReaderPage />],
  ['studymate', <StudyMatePage />],
  ['studymate/:bookId', <StudyMatePage />],
  ['lists', <StudentReadingListsPage />],
  ['requests', <StudentRequestsPage />],
  ['notifications', <StudentNotificationsPage />],
  ['subscription', <SubscriptionPage />],
  ['profile', <ProfilePage />],
];

const librarianPages = [
  ['overview', <LibrarianOverview />],
  ['inventory', <LibrarianInventoryPage />],
  ['issue-return', <LibrarianIssueReturnPage />],
  ['reservations', <LibrarianReservationsPage />],
  ['requests', <LibrarianRequestsPage />],
  ['analytics', <LibrarianAnalyticsPage />],
  ['announcements', <LibrarianAnnouncementsPage />],
  ['users', <LibrarianUsersPage />],
  ['settings', <LibrarianSettingsPage />],
  ['profile', <ProfilePage />],
];

function guarded(role, page) {
  return (
    <ProtectedRoute allowedRoles={[role]}>
      <AppLayout role={role}>{page}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Student */}
          <Route path="/student" element={<Navigate to="/student/overview" replace />} />
          <Route path="/student/overview" element={guarded('student', <StudentOverview />)} />
          {sharedMemberPages.map(([path, page]) => (
            <Route key={`student-${path}`} path={`/student/${path}`} element={guarded('student', page)} />
          ))}

          {/* Faculty */}
          <Route path="/faculty" element={<Navigate to="/faculty/overview" replace />} />
          <Route path="/faculty/overview" element={guarded('faculty', <FacultyOverview />)} />
          {sharedMemberPages.map(([path, page]) => (
            <Route key={`faculty-${path}`} path={`/faculty/${path}`} element={guarded('faculty', page)} />
          ))}

          {/* Librarian */}
          <Route path="/librarian" element={<Navigate to="/librarian/overview" replace />} />
          {librarianPages.map(([path, page]) => (
            <Route key={`librarian-${path}`} path={`/librarian/${path}`} element={guarded('librarian', page)} />
          ))}

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global Non-Blocking Toast Container */}
        <ToastContainer />
      </BrowserRouter>
    </LibraryProvider>
  );
}
