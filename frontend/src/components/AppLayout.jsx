import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  BookMarked,
  Clock,
  TabletSmartphone,
  GraduationCap,
  ListChecks,
  FilePlus2,
  Bell,
  Sparkles,
  PackageSearch,
  ArrowLeftRight,
  BarChart3,
  Megaphone,
  Users,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  UserCircle2,
  LogOut,
} from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';
import BrandLogo from './BrandLogo';

export default function AppLayout({ role = 'student', children }) {
  const {
    theme,
    toggleTheme,
    currentUser,
    dataLoading,
    books,
    loans,
    reservations,
    notifications,
    subscription,
    libraryMetrics,
    markNotificationRead,
    markAllNotificationsRead,
    getBookStats,
    logout,
  } = useLibrary();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const mainScrollRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setMobileDrawerOpen(false);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const userId = currentUser?.id;

  const userActiveLoans = loans.filter(
    (l) => l.userId === userId && (l.status === 'Active' || l.status === 'Overdue')
  ).length;

  const userActiveReservations = reservations.filter(
    (r) =>
      r.userId === userId &&
      (r.status === 'Waiting' || r.status === 'Ready for Pickup')
  ).length;

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const basePath = role === 'librarian' ? '/librarian' : role === 'faculty' ? '/faculty' : '/student';

  const studentNavItems = [
    { to: '/student/overview', label: 'Student Dashboard', icon: LayoutDashboard },
    { to: '/student/explore', label: 'Explore Library', icon: Compass },
    {
      to: '/student/borrowing',
      label: 'My Borrowing',
      icon: BookMarked,
      badge: userActiveLoans || null,
    },
    {
      to: '/student/reservations',
      label: 'Reservations',
      icon: Clock,
      badge: userActiveReservations || null,
    },
    { to: '/student/reader', label: 'LibConnect Flex', icon: TabletSmartphone },
    { to: '/student/studymate', label: 'StudyMate', icon: GraduationCap },
    { to: '/student/lists', label: 'Reading Lists', icon: ListChecks },
    { to: '/student/requests', label: 'Book Requests', icon: FilePlus2 },
    {
      to: '/student/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifCount || null,
    },
    {
      to: '/student/subscription',
      label: 'Membership',
      icon: Sparkles,
      pill: subscription.plan === 'plus' ? 'PLUS' : 'FREE',
    },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle2 },
  ];

  const facultyNavItems = [
    { to: '/faculty/overview', label: 'Faculty Dashboard', icon: LayoutDashboard },
    { to: '/faculty/explore', label: 'Explore Library', icon: Compass },
    {
      to: '/faculty/borrowing',
      label: 'My Borrowing',
      icon: BookMarked,
      badge: userActiveLoans || null,
    },
    {
      to: '/faculty/reservations',
      label: 'Reservations',
      icon: Clock,
      badge: userActiveReservations || null,
    },
    { to: '/faculty/reader', label: 'Digital Library', icon: TabletSmartphone },
    { to: '/faculty/studymate', label: 'StudyMate', icon: GraduationCap },
    { to: '/faculty/lists', label: 'Course Reading Lists', icon: ListChecks },
    { to: '/faculty/requests', label: 'Book Requests', icon: FilePlus2 },
    {
      to: '/faculty/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifCount || null,
    },
    {
      to: '/faculty/subscription',
      label: 'Membership',
      icon: Sparkles,
      pill: subscription.plan === 'plus' ? 'PLUS' : 'FREE',
    },
    { to: '/faculty/profile', label: 'My Profile', icon: UserCircle2 },
  ];

  const librarianNavItems = [
    { to: '/librarian/overview', label: 'Admin Dashboard', icon: LayoutDashboard },
    {
      to: '/librarian/inventory',
      label: 'Inventory',
      icon: PackageSearch,
      badge: libraryMetrics.totalTitles || null,
    },
    {
      to: '/librarian/issue-return',
      label: 'Issue / Return',
      icon: ArrowLeftRight,
      badge: libraryMetrics.overdueLoansCount > 0 ? `${libraryMetrics.overdueLoansCount}!` : null,
    },
    {
      to: '/librarian/reservations',
      label: 'Reservations',
      icon: Clock,
      badge: libraryMetrics.pendingReservationsCount || null,
    },
    {
      to: '/librarian/requests',
      label: 'Book Requests',
      icon: FilePlus2,
      badge: libraryMetrics.openBookRequestsCount || null,
    },
    { to: '/librarian/analytics', label: 'Demand Analytics', icon: BarChart3 },
    { to: '/librarian/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/librarian/users', label: 'User Management', icon: Users },
    { to: '/librarian/settings', label: 'Settings', icon: Settings },
    { to: '/librarian/profile', label: 'My Profile', icon: UserCircle2 },
  ];

  const navItems =
    role === 'librarian'
      ? librarianNavItems
      : role === 'faculty'
      ? facultyNavItems
      : studentNavItems;

  const mobileBottomItems =
    role === 'librarian'
      ? [
          { to: '/librarian/overview', label: 'Admin', icon: LayoutDashboard },
          { to: '/librarian/inventory', label: 'Inventory', icon: PackageSearch },
          { to: '/librarian/issue-return', label: 'Desk', icon: ArrowLeftRight },
          { to: '/librarian/reservations', label: 'Queue', icon: Clock },
          { to: '/librarian/analytics', label: 'Analytics', icon: BarChart3 },
        ]
      : [
          { to: `${basePath}/overview`, label: 'Home', icon: LayoutDashboard },
          { to: `${basePath}/explore`, label: 'Library', icon: Compass },
          { to: `${basePath}/reader`, label: 'Flex Read', icon: TabletSmartphone },
          { to: `${basePath}/lists`, label: 'Lists', icon: ListChecks },
          { to: `${basePath}/borrowing`, label: 'Loans', icon: BookMarked },
        ];

  const currentNavMatch = navItems.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = location.pathname.includes('/book/')
    ? 'Book Details & Access'
    : currentNavMatch?.label ||
      (role === 'librarian'
        ? 'Admin Dashboard'
        : role === 'faculty'
        ? 'Faculty Dashboard'
        : 'Student Dashboard');

  const quickSearchResults =
    quickSearch.trim().length > 0
      ? books
          .filter(
            (b) =>
              b.status !== 'archived' &&
              (b.title.toLowerCase().includes(quickSearch.toLowerCase()) ||
                b.author.toLowerCase().includes(quickSearch.toLowerCase()) ||
                b.category.toLowerCase().includes(quickSearch.toLowerCase()) ||
                (b.isbn || '').toLowerCase().includes(quickSearch.toLowerCase()))
          )
          .slice(0, 5)
      : [];

  const handleQuickResultClick = (bookId) => {
    setQuickSearch('');
    setSearchFocused(false);
    if (role === 'librarian') {
      navigate(`/librarian/inventory?bookId=${bookId}`);
    } else {
      navigate(`${basePath}/book/${bookId}`);
    }
  };

  const handleSignOut = async () => {
    setProfileDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="h-screen overflow-hidden flex bg-[#ECE8DF] dark:bg-[#0B1612] text-[#1B3B2B] dark:text-[#F4F1EA] transition-colors">
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Deep Forest Green Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 h-screen shrink-0 bg-[#1B3B2B] text-[#F5F3EE] border-r border-white/10 flex flex-col transition-all duration-200 select-none ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-[268px]'
        } ${
          mobileDrawerOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between">
            <Link to="/" className="min-w-0">
              <BrandLogo
                size="md"
                showText={!sidebarCollapsed}
                subtitle="Library management portal"
                onDarkSurface={true}
              />
            </Link>

            <button
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close drawer"
              className="lg:hidden p-1.5 rounded-lg text-[#8BA88E] hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#8BA88E] text-[#1B3B2B] text-[10px] font-extrabold tracking-[0.14em] uppercase">
                {role === 'librarian'
                  ? 'Admin Mode'
                  : role === 'faculty'
                  ? 'Faculty Mode'
                  : 'Student Mode'}
              </span>
              <span className="text-[11px] font-mono text-[#A3B8A8]">
                {currentUser?.memberId}
              </span>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3.5 px-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#234537] text-white font-semibold border border-[#8BA88E]/25 shadow-2xs'
                      : 'text-[#B6C7B9] hover:bg-[#214433] hover:text-white border border-transparent'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-[#234B37] text-[#DCE6DD] flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!sidebarCollapsed && item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      String(item.badge).includes('!')
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                        : 'bg-[#234B37] text-[#8BA88E]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {!sidebarCollapsed && item.pill && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      item.pill === 'PLUS'
                        ? 'bg-[#B87D4B] text-white'
                        : 'bg-[#234B37] text-[#A3B8A8]'
                    }`}
                  >
                    {item.pill}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/10 space-y-2">
          {!sidebarCollapsed ? (
            <button
              onClick={handleSignOut}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#B87D4B] hover:bg-[#C68B59] text-white font-bold text-xs sm:text-sm flex items-center justify-between transition-all shadow-xs"
            >
              <span className="flex items-center gap-2 truncate">
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="truncate">Sign Out</span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="w-full p-2.5 rounded-xl bg-[#B87D4B] text-white flex items-center justify-center"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <div className="hidden lg:flex items-center justify-between px-1 pt-1">
            {!sidebarCollapsed && (
              <span className="text-[11px] text-[#A3B8A8] truncate">
                {currentUser?.name}
              </span>
            )}
            <button
              onClick={() => setSidebarCollapsed((c) => !c)}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-lg text-[#A3B8A8] hover:text-white hover:bg-white/10 ml-auto"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Content Column */}
      <div
        ref={mainScrollRef}
        className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto pb-16 lg:pb-0"
      >
        <header className="sticky top-0 z-30 h-16 shrink-0 bg-[#F5F3EE]/95 dark:bg-[#11221B]/95 backdrop-blur-xs border-b border-[#DDD6C7] dark:border-[#213B30] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#1B3B2B] dark:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#214433]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="font-serif font-medium text-[#1B3B2B] dark:text-white truncate text-base sm:text-xl block">
                {pageTitle}
              </span>
              {dataLoading && (
                <span className="inline-block w-3.5 h-3.5 border-2 border-[#2B5B43] border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          </div>

          <div ref={searchRef} className="relative hidden md:block w-72 lg:w-96">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5C7463] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={quickSearch}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuickSearch(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search books, authors, ISBN..."
                className="w-full pl-9 pr-14 py-1.5 text-xs sm:text-sm rounded-full bg-[#FAF8F4] dark:bg-[#162C23] border border-[#DDD6C7] dark:border-[#244537] text-[#1B3B2B] dark:text-white placeholder:text-[#5C7463] focus:outline-none focus:border-[#2B5B43]"
              />
              {quickSearch ? (
                <button
                  onClick={() => setQuickSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C7463] hover:text-[#1B3B2B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden lg:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#5C7463] bg-[#EAE4D7] dark:bg-[#1E392D] rounded">
                  ⌘K
                </kbd>
              )}
            </div>

            {searchFocused && quickSearch.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-[#FAF8F4] dark:bg-[#162C23] border border-[#DDD6C7] dark:border-[#244537] rounded-2xl shadow-xl overflow-hidden z-50">
                {quickSearchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#5C7463]">
                    No matching books found for "{quickSearch}".
                  </div>
                ) : (
                  <div className="divide-y divide-[#DDD6C7] dark:divide-[#244537]">
                    {quickSearchResults.map((book) => {
                      const stats = getBookStats(book);
                      return (
                        <button
                          key={book.id}
                          onClick={() => handleQuickResultClick(book.id)}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#EAE4D7]/60 dark:hover:bg-[#1E392D] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#1B3B2B] dark:text-white truncate">
                              {book.title}
                            </p>
                            <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8] truncate">
                              {book.author} • {book.category}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              stats.isPhysicallyAvailable
                                ? 'bg-[#DCE6DD] text-[#1B3B2B] dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-[#F4E6D8] text-amber-950 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {stats.isPhysicallyAvailable
                              ? `${stats.availableCopies} Avail`
                              : 'Rescue Ready'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-full border border-[#DDD6C7] dark:border-[#244537] bg-[#FAF8F4] dark:bg-[#162C23] text-[#1B3B2B] dark:text-[#B87D4B] hover:border-[#2B5B43] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#B87D4B]" />
              ) : (
                <Moon className="w-4 h-4 text-[#1B3B2B]" />
              )}
            </button>

            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotifDropdownOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-full border border-[#DDD6C7] dark:border-[#244537] bg-[#FAF8F4] dark:bg-[#162C23] text-[#1B3B2B] dark:text-[#F4F1EA] hover:border-[#2B5B43] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#2B5B43] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FAF8F4] dark:bg-[#162C23] border border-[#DDD6C7] dark:border-[#244537] rounded-2xl shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#DDD6C7] dark:border-[#244537] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] dark:text-white">
                      Notifications ({unreadNotifCount} unread)
                    </span>
                    {unreadNotifCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#DDD6C7] dark:divide-[#244537]">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#5C7463]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifDropdownOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`p-3.5 cursor-pointer hover:bg-[#EAE4D7]/60 dark:hover:bg-[#1E392D] transition-colors ${
                            !n.read ? 'bg-[#EAE4D7]/45 dark:bg-[#1E392D]/50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-[#1B3B2B] dark:text-white">
                              {n.title}
                            </p>
                            {!n.read && (
                              <span className="w-2 h-2 rounded-full bg-[#2B5B43] shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1 leading-relaxed">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-[#5C7463] mt-1">{n.createdAt}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileDropdownOpen((o) => !o)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-[#DDD6C7] dark:border-[#244537] bg-[#FAF8F4] dark:bg-[#162C23] hover:border-[#2B5B43] transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-[#142B1F] text-[#B87D4B] flex items-center justify-center text-xs font-bold">
                  {currentUser?.avatarInitials || 'U'}
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-bold text-[#1B3B2B] dark:text-white leading-none">
                    {currentUser?.name}
                  </p>
                  <p className="text-[10px] text-[#5C7463] dark:text-[#A3B8A8] mt-0.5 leading-none">
                    {currentUser?.memberId}
                  </p>
                </div>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#FAF8F4] dark:bg-[#162C23] border border-[#DDD6C7] dark:border-[#244537] rounded-2xl shadow-xl p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-[#DDD6C7] dark:border-[#244537]">
                    <p className="text-sm font-bold text-[#1B3B2B] dark:text-white">
                      {currentUser?.name}
                    </p>
                    <p className="text-xs text-[#2B5B43] dark:text-[#8BA88E] font-semibold">
                      {currentUser?.roleLabel}
                    </p>
                    <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8] mt-0.5">
                      {currentUser?.email}
                    </p>
                  </div>
                  <div className="py-1 space-y-0.5">
                    <Link
                      to={`${basePath}/profile`}
                      onClick={() => setProfileDropdownOpen(false)}
                      className="w-full px-3 py-2 text-left text-xs font-medium text-[#1B3B2B] dark:text-white hover:bg-[#EAE4D7] dark:hover:bg-[#1E392D] rounded-lg flex items-center gap-2"
                    >
                      <UserCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
                      Profile &amp; Password Settings
                    </Link>

                    {role !== 'librarian' && (
                      <Link
                        to={`${basePath}/subscription`}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="w-full px-3 py-2 text-left text-xs font-medium text-[#1B3B2B] dark:text-white hover:bg-[#EAE4D7] dark:hover:bg-[#1E392D] rounded-lg flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#B87D4B]" />
                          Membership Plan
                        </span>
                        <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8BA88E] text-[#1B3B2B]">
                          {subscription.plan}
                        </span>
                      </Link>
                    )}

                    <button
                      onClick={handleSignOut}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-7xl w-full mx-auto">
          <div className="bg-parchment-grid rounded-[28px] border border-[#DDD6C7] dark:border-[#213B30] p-4 sm:p-6 lg:p-8 shadow-2xs">
            {children}
          </div>
        </main>
      </div>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[#1B3B2B] text-[#F5F3EE] border-t border-white/10 px-2 flex items-center justify-around">
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-1.5 px-2.5 rounded-xl text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#8BA88E] font-bold' : 'text-[#A3B8A8]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
