import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Sparkles,
  TabletSmartphone,
  GraduationCap,
  Compass,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  BarChart3,
  Sun,
  Moon,
  MapPin,
  BookMarked,
  ChevronRight,
  ArrowLeftRight,
  Briefcase,
  LogIn,
  IdCard,
} from 'lucide-react';
import { getBasePathForRole } from '../hooks/useBasePath';
import { useLibrary } from '../context/LibraryContext';
import BookCover from '../components/BookCover';
import BrandLogo from '../components/BrandLogo';

export default function LandingPage() {
  const {
    theme,
    toggleTheme,
    books,
    libraryMetrics,
    getBookStats,
    currentUser,
    subscription,
  } = useLibrary();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [heroDemoMode, setHeroDemoMode] = useState('rescue'); // 'rescue' | 'available'

  const categories = [
    'All',
    'Computer Science',
    'AI & Data Science',
    'Mathematics',
    'Electrical Eng.',
  ];

  // Public visitors must sign in first; signed-in members go straight to the
  // same page inside their own workspace (student / faculty / librarian).
  const handleEnterPortal = (targetRole, path) => {
    if (!currentUser) {
      navigate(`/login?role=${targetRole}`, { state: { from: path } });
      return;
    }
    if (currentUser.role === 'librarian') {
      navigate('/librarian/overview');
      return;
    }
    navigate(path.replace(/^\/student/, getBasePathForRole(currentUser.role)));
  };

  // Hero interactive demo book
  const rescueBook = books.find((b) => b.availableCopies === 0 || (b.copies || []).every((c) => c.status !== 'Available')) || books[1] || books[0]; // 0 copies available
  const availableBook = books.find((b) => (b.copies || []).some((c) => c.status === 'Available')) || books[0]; // copies available
  const activeHeroBook = heroDemoMode === 'rescue' ? rescueBook : availableBook;
  const activeHeroStats = getBookStats(activeHeroBook);

  // Filtered books for Live Catalogue section
  const filteredBooks = books
    .filter((book) => {
      const matchesCat =
        selectedCategory === 'All' || book.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.isbn.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
    .slice(0, 6);

  // Instant search dropdown matches in Hero
  const heroSearchMatches =
    searchQuery.trim().length > 0
      ? books
          .filter(
            (b) =>
              b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
              b.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
              b.category.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 4)
      : [];

  return (
    <div className="min-h-screen bg-[#ECE8DF] dark:bg-[#0B1612] text-[#1B3B2B] dark:text-[#F4F1EA] transition-colors overflow-x-hidden">
      {/* Top Sticky Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#1B3B2B] text-[#F5F3EE] border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo
              size="md"
              subtitle="Student • Faculty • Librarian Portal"
              badge="Connected Library"
              onDarkSurface={true}
            />
          </Link>

          {/* Center Nav Anchors */}
          <nav className="hidden xl:flex items-center gap-7 text-xs font-semibold text-[#DCE6DD]">
            <a href="#portals" className="hover:text-[#8BA88E] transition-colors">
              Portal Login
            </a>
            <a href="#innovations" className="hover:text-[#8BA88E] transition-colors">
              Core Innovations
            </a>
            <a href="#catalogue" className="hover:text-[#8BA88E] transition-colors">
              Live Catalogue ({books.length})
            </a>
            <a href="#pricing" className="hover:text-[#8BA88E] transition-colors">
              Membership
            </a>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-full bg-[#234B37] hover:bg-[#274B3C] text-[#B87D4B] border border-white/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/login"
              className="px-4 py-2 rounded-full text-xs font-bold bg-[#B87D4B] hover:bg-[#C68B59] text-white transition-all inline-flex items-center gap-1.5 shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login Portal</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
        {/* SECTION 1: WELCOME HERO + 3-ROLE PORTAL GATEWAY (STUDENT / FACULTY / LIBRARIAN) */}
        <section className="bg-parchment-grid rounded-[28px] border border-[#DDD6C7] dark:border-[#213B30] p-6 sm:p-10 lg:p-12 shadow-xs space-y-10">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left 7 Columns: Welcome Message + Live Search + Primary Login CTAs */}
            <div className="xl:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#142B1F] text-[#F5F3EE] text-[11px] font-bold tracking-[0.15em] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#B87D4B]" />
                <span>Welcome to LibConnect • Connected University Library</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal text-[#1B3B2B] dark:text-[#F5F3EE] leading-[1.08] tracking-tight">
                Welcome to your campus library &amp; connected learning hub.
              </h1>

              <p className="text-[#5C7463] dark:text-[#A9BDB3] text-base sm:text-[17px] leading-[1.68] max-w-2xl">
                Sign in to your dedicated{' '}
                <strong className="text-[#1B3B2B] dark:text-white font-semibold">
                  Student
                </strong>
                ,{' '}
                <strong className="text-[#1B3B2B] dark:text-white font-semibold">
                  Faculty / Teacher
                </strong>
                , or{' '}
                <strong className="text-[#1B3B2B] dark:text-white font-semibold">
                  Librarian Admin
                </strong>{' '}
                dashboard. Experience physical circulation seamlessly integrated with{' '}
                <strong>LibConnect Flex</strong> e-books, <strong>StudyMate</strong> exam revision, and{' '}
                <strong>Rescue &amp; Discover</strong> zero-dead-end availability.
              </p>

              {/* Live Catalogue Search Bar inside Hero */}
              <div className="relative max-w-xl">
                <div className="flex items-center bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#244537] rounded-full p-1.5 shadow-2xs focus-within:border-[#2B5B43]">
                  <Search className="w-4 h-4 text-[#5C7463] ml-3.5 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search books by title, author, ISBN, or course (e.g. CLRS, Kleppmann)..."
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-transparent text-[#1B3B2B] dark:text-white placeholder:text-[#5C7463] focus:outline-none"
                  />
                  <button
                    onClick={() =>
                      handleEnterPortal(
                        'student',
                        `/student/explore${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`
                      )
                    }
                    className="px-5 py-2.5 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold shrink-0 transition-colors"
                  >
                    Search Library
                  </button>
                </div>

                {/* Live Search Results Dropdown */}
                {heroSearchMatches.length > 0 && (
                  <div className="absolute left-0 right-0 mt-2 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#244537] rounded-2xl shadow-xl overflow-hidden z-30 divide-y divide-[#DDD6C7] dark:divide-[#244537]">
                    {heroSearchMatches.map((book) => {
                      const st = getBookStats(book);
                      return (
                        <button
                          key={book.id}
                          onClick={() => handleEnterPortal('student', `/student/book/${book.id}`)}
                          className="w-full px-4 py-3 text-left hover:bg-[#EAE4D7]/70 dark:hover:bg-[#1E392D] flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white truncate">
                              {book.title}
                            </p>
                            <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8] truncate">
                              {book.author} • {book.location.rack} ({book.location.callNumber})
                            </p>
                          </div>
                          <span
                            className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              st.isPhysicallyAvailable
                                ? 'bg-[#DCE6DD] text-[#1B3B2B]'
                                : 'bg-[#F4E6D8] text-[#1B3B2B]'
                            }`}
                          >
                            {st.isPhysicallyAvailable
                              ? `${st.availableCopies} on Shelf`
                              : 'Rescue Active'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Primary & Secondary Pill CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/login"
                  className="px-7 py-3.5 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-sm font-semibold inline-flex items-center gap-2.5 shadow-sm transition-all"
                >
                  <LogIn className="w-4 h-4 text-[#8BA88E]" />
                  <span>Login to Your Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#portals"
                  className="px-6 py-3.5 rounded-full bg-[#FAF8F4] dark:bg-[#162C23] hover:bg-[#EAE4D7] text-[#1B3B2B] dark:text-white border border-[#DDD6C7] dark:border-[#244537] text-sm font-semibold inline-flex items-center gap-2 shadow-2xs transition-all"
                >
                  <span>Choose Role (Student / Faculty / Librarian)</span>
                </a>
              </div>
            </div>

            {/* Right 5 Columns: Interactive Deep Forest Green Live Book & Rescue Showcase Card */}
            <div className="xl:col-span-5">
              <div className="bg-[#142B1F] text-[#F5F3EE] rounded-[24px] p-6 sm:p-7 shadow-xl border border-white/10 space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <span className="block text-[10px] font-bold tracking-[0.16em] uppercase text-[#8BA88E]">
                      LIVE ACCESS SIMULATOR
                    </span>
                    <p className="text-xs text-[#A3B8A8] mt-0.5">
                      See how LibConnect handles any book state
                    </p>
                  </div>
                  <div className="flex rounded-full bg-[#234B37] p-1 border border-white/10">
                    <button
                      onClick={() => setHeroDemoMode('rescue')}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                        heroDemoMode === 'rescue'
                          ? 'bg-[#B87D4B] text-white'
                          : 'text-[#B6C7B9] hover:text-white'
                      }`}
                    >
                      0 Copies (Rescue)
                    </button>
                    <button
                      onClick={() => setHeroDemoMode('available')}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                        heroDemoMode === 'available'
                          ? 'bg-[#8BA88E] text-[#1B3B2B]'
                          : 'text-[#B6C7B9] hover:text-white'
                      }`}
                    >
                      In Stock
                    </button>
                  </div>
                </div>

                {activeHeroBook ? (
  <>
    <div className="flex items-start gap-4">
      <BookCover book={activeHeroBook} size="md" />
      <div className="min-w-0 flex-1">
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
            activeHeroStats.isPhysicallyAvailable
              ? 'bg-[#8BA88E] text-[#1B3B2B]'
              : 'bg-[#B87D4B] text-white'
          }`}
        >
          {activeHeroStats.isPhysicallyAvailable
            ? `${activeHeroStats.availableCopies} of ${activeHeroStats.totalCopies} Copies on Shelf`
            : 'All Physical Copies Issued • Rescue Active'}
        </span>

        <h3 className="font-serif text-xl text-[#F5F3EE] mt-2 leading-snug">
          {activeHeroBook.title}
        </h3>

        <p className="text-xs text-[#A3B8A8] mt-1">
          {activeHeroBook.author} • {activeHeroBook.edition}
        </p>

        <div className="flex items-center gap-2 mt-2 text-[11px] text-[#DCE6DD]">
          <MapPin className="w-3.5 h-3.5 text-[#B87D4B] shrink-0" />
          <span>
            {activeHeroBook.location?.floor || 'Library'} •{' '}
            {activeHeroBook.location?.rack || 'General Shelf'} (
            {activeHeroBook.location?.callNumber || 'Available'})
          </span>
        </div>
      </div>
    </div>

    <div className="p-4 rounded-2xl bg-[#234B37]/90 border border-white/10 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#F5F3EE] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#B87D4B]" />
          {activeHeroStats.isPhysicallyAvailable
            ? 'Instant Physical + Digital Access'
            : 'Rescue & Discover Pathway Activated'}
        </span>
        <span className="text-[11px] font-semibold text-[#8BA88E]">
          Zero Dead-Ends
        </span>
      </div>

      <p className="text-xs text-[#B6C7B9] leading-relaxed">
        {activeHeroStats.isPhysicallyAvailable
          ? 'Borrow the physical copy from the circulation desk, or start reading immediately on LibConnect Flex with synced StudyMate flashcards.'
          : 'All physical copies are currently checked out. Start reading the Flex digital edition right now, join the FIFO pickup queue, or switch to an available peer book on the same rack.'}
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
      <button
        onClick={() =>
          handleEnterPortal('student', `/student/reader/${activeHeroBook.id}`)
        }
        className="px-3.5 py-2.5 rounded-xl bg-[#2B5B43] hover:bg-[#6E8B74] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <TabletSmartphone className="w-3.5 h-3.5 text-[#8BA88E]" />
        <span>Flex Reader</span>
      </button>

      <button
        onClick={() =>
          handleEnterPortal('student', `/student/studymate/${activeHeroBook.id}`)
        }
        className="px-3.5 py-2.5 rounded-xl bg-[#234B37] hover:bg-[#274B3C] text-[#F5F3EE] border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <GraduationCap className="w-3.5 h-3.5 text-[#B87D4B]" />
        <span>StudyMate</span>
      </button>

      <button
        onClick={() =>
          handleEnterPortal('student', `/student/book/${activeHeroBook.id}`)
        }
        className="px-3.5 py-2.5 rounded-xl bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <span>Book Details</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  </>
) : (
  <div className="p-6 text-center text-[#B6C7B9]">
    <BookOpen className="w-10 h-10 mx-auto mb-3 text-[#8BA88E]" />
    <p className="font-semibold text-[#F5F3EE]">
      Loading Library Catalogue...
    </p>
    <p className="text-xs mt-2">
      Books will appear here once the catalogue is available.
    </p>
  </div>
)}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <button
                    onClick={() =>
                      handleEnterPortal('student', `/student/reader/${activeHeroBook.id}`)
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#2B5B43] hover:bg-[#6E8B74] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <TabletSmartphone className="w-3.5 h-3.5 text-[#8BA88E]" />
                    <span>Flex Reader</span>
                  </button>
                  <button
                    onClick={() =>
                      handleEnterPortal('student', `/student/studymate/${activeHeroBook.id}`)
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#234B37] hover:bg-[#274B3C] text-[#F5F3EE] border border-white/10 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[#B87D4B]" />
                    <span>StudyMate</span>
                  </button>
                  <button
                    onClick={() =>
                      handleEnterPortal('student', `/student/book/${activeHeroBook.id}`)
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Book Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3-PORTAL LOGIN GATEWAY INSIDE THE WELCOME CONTAINER (STUDENT / FACULTY / LIBRARIAN) */}
          <div id="portals" className="pt-6 border-t border-[#DDD6C7] dark:border-[#213B30] space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#142B1F] text-[#B87D4B] text-[10px] font-extrabold tracking-[0.15em] uppercase">
                  Role-Based Campus Portals
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#1B3B2B] dark:text-white mt-1.5">
                  Select your dashboard to sign in.
                </h2>
              </div>
              <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8]">
                Sign in with your demo ID, Email &amp; Password on the Login Page, or launch any dashboard in one click.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* 1. Student Portal Gateway Card */}
              <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-6 flex flex-col justify-between shadow-2xs hover:border-[#2B5B43] transition-all">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-[#1E392D] text-[#142B1F] dark:text-[#8BA88E] flex items-center justify-center">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#DCE6DD] text-[#1B3B2B] text-[10px] font-extrabold uppercase tracking-wider">
                      Student Portal
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3B2B] dark:text-white">
                    Student Dashboard
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-1.5 leading-relaxed">
                    Borrow up to 5 books for 14 days, read on LibConnect Flex, revise with StudyMate flashcards &amp; quizzes, and join FIFO queues.
                  </p>

                  {/* Demo Credentials Preview */}
                  <div className="mt-4 p-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-[11px] font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Student ID:</span>
                      <strong className="text-[#1B3B2B] dark:text-[#8BA88E]">STU-2024-089</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Email:</span>
                      <span className="text-[#1B3B2B] dark:text-white">alex.sharma@univ.edu.in</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Password:</span>
                      <strong className="text-[#2B5B43] dark:text-[#B87D4B]">student123</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30] flex items-center gap-2">
                  <Link
                    to="/login?role=student"
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold text-center transition-colors"
                  >
                    Student Login
                  </Link>
                </div>
              </div>

              {/* 2. Faculty / Teacher Portal Gateway Card */}
              <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-6 flex flex-col justify-between shadow-2xs hover:border-[#2B5B43] transition-all">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-[#1E392D] text-[#142B1F] dark:text-[#B87D4B] flex items-center justify-center">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F4E6D8] text-[#1B3B2B] text-[10px] font-extrabold uppercase tracking-wider">
                      Faculty / Teacher
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#1B3B2B] dark:text-white">
                    Faculty Dashboard
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-1.5 leading-relaxed">
                    Extended 10-book borrowing privilege (28-day loan window), curate semester course reading lists, and submit priority textbook acquisition requests.
                  </p>

                  {/* Demo Credentials Preview */}
                  <div className="mt-4 p-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-[11px] font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Teacher ID:</span>
                      <strong className="text-[#1B3B2B] dark:text-[#8BA88E]">FAC-2019-014</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Email:</span>
                      <span className="text-[#1B3B2B] dark:text-white">meera.nair@univ.edu.in</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C7463]">Password:</span>
                      <strong className="text-[#2B5B43] dark:text-[#B87D4B]">faculty123</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30] flex items-center gap-2">
                  <Link
                    to="/login?role=faculty"
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold text-center transition-colors"
                  >
                    Faculty Login
                  </Link>
                </div>
              </div>

              {/* 3. Librarian Admin Portal Gateway Card */}
              <div className="bg-[#1B3B2B] text-[#F5F3EE] border border-white/10 rounded-[24px] p-6 flex flex-col justify-between shadow-md">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#234B37] border border-[#B87D4B]/35 text-[#B87D4B] flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      Librarian Admin
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#F5F3EE]">
                    Librarian Dashboard
                  </h3>
                  <p className="text-xs sm:text-sm text-[#B6C7B9] mt-1.5 leading-relaxed">
                    Monitor high-demand books, manage physical copies &amp; accession numbers, run the Issue/Return desk, and inspect Recharts circulation analytics.
                  </p>

                  {/* Demo Credentials Preview */}
                  <div className="mt-4 p-3 rounded-xl bg-[#11241C] border border-white/10 text-[11px] font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#A3B8A8]">Librarian ID:</span>
                      <strong className="text-[#8BA88E]">LIB-2016-001</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3B8A8]">Email:</span>
                      <span className="text-[#F5F3EE]">r.kulkarni@univ.edu.in</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3B8A8]">Password:</span>
                      <strong className="text-[#B87D4B]">admin123</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2">
                  <Link
                    to="/login?role=librarian"
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold text-center transition-colors"
                  >
                    Librarian Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: LIBCONNECT'S 3 SIGNATURE INNOVATIONS */}
        <section id="innovations" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-1">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#142B1F] text-[#8BA88E] text-[10px] font-extrabold tracking-[0.15em] uppercase">
                Connected Learning Architecture
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1B3B2B] dark:text-[#F5F3EE] mt-2">
                Three innovations that transform library circulation.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] max-w-md">
              Every book in LibConnect is paired with instant digital reading, active exam revision tools, and smart availability fallbacks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: LibConnect Flex */}
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-7 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-[#1E392D] text-[#142B1F] dark:text-[#B87D4B] flex items-center justify-center">
                    <TabletSmartphone className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#DCE6DD] text-[#1B3B2B] text-[10px] font-extrabold uppercase tracking-wider">
                    Digital Bridge
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-[#1B3B2B] dark:text-white">
                  LibConnect Flex Reader
                </h3>
                <p className="text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-2 leading-relaxed">
                  Read 15–30% instant chapter previews on the standard tier or unlock 100% full-book access with LibConnect Plus. Includes sepia, cream, and night themes, personal highlights, notes, and synced page progress.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#1B3B2B] dark:text-[#DCE6DD]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Instant chapter navigation &amp; typography controls</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Persistent highlights, bookmarks &amp; margin notes</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30]">
                <button
                  onClick={() => handleEnterPortal('student', '/student/reader')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
                >
                  <span>Launch LibConnect Flex Reader</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Pillar 2: StudyMate */}
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-7 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-[#1E392D] text-[#142B1F] dark:text-[#B87D4B] flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#F4E6D8] text-[#1B3B2B] text-[10px] font-extrabold uppercase tracking-wider">
                    Active Recall
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-[#1B3B2B] dark:text-white">
                  StudyMate Companion
                </h3>
                <p className="text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-2 leading-relaxed">
                  Turn passive textbook reading into active exam preparation. Every catalogue title includes curated chapter summaries, 3D interactive flashcards, auto-graded MCQ quizzes, and a step-by-step study roadmap.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#1B3B2B] dark:text-[#DCE6DD]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Interactive 3D flip flashcards &amp; custom card creator</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Auto-graded practice quizzes with rationales</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30]">
                <button
                  onClick={() => handleEnterPortal('student', '/student/studymate')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
                >
                  <span>Open StudyMate Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Pillar 3: Rescue & Discover */}
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-7 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-[#1E392D] text-[#142B1F] dark:text-[#B87D4B] flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#EAE4D7] text-[#1B3B2B] text-[10px] font-extrabold uppercase tracking-wider">
                    Zero Dead-Ends
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-[#1B3B2B] dark:text-white">
                  Rescue &amp; Discover + FIFO Queue
                </h3>
                <p className="text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-2 leading-relaxed">
                  When all physical copies of a high-demand title are checked out, LibConnect automatically surfaces the earliest return date, a FIFO reservation slot, instant Flex chapters, and available peer books on nearby shelves.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#1B3B2B] dark:text-[#DCE6DD]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Automated FIFO reservation queue on book return</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                    <span>Same-subject alternative recommendations in stock</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30]">
                <button
                  onClick={() => handleEnterPortal('student', rescueBook ? `/student/book/${rescueBook.id}#rescue` : '/student/explore')}
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
                >
                  <span>Inspect Rescue &amp; Discover on DDIA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: LIVE INTERACTIVE CATALOGUE EXPLORER */}
        <section
          id="catalogue"
          className="bg-parchment-grid rounded-[28px] border border-[#DDD6C7] dark:border-[#213B30] p-6 sm:p-10 shadow-xs space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#142B1F] text-[#F5F3EE] text-[10px] font-bold tracking-[0.15em] uppercase">
                Live Library Holdings
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1B3B2B] dark:text-[#F5F3EE] mt-2">
                Explore the live academic catalogue.
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    selectedCategory === cat
                      ? 'bg-[#142B1F] text-[#F5F3EE] shadow-2xs'
                      : 'bg-[#FAF8F4] dark:bg-[#14261E] text-[#5C7463] dark:text-[#A3B8A8] border border-[#DDD6C7] dark:border-[#244537] hover:border-[#2B5B43]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Book Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBooks.map((book) => {
              const stats = getBookStats(book);
              return (
                <div
                  key={book.id}
                  className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[22px] p-5 flex flex-col justify-between gap-4 hover:border-[#2B5B43] transition-all shadow-2xs"
                >
                  <div className="flex items-start gap-4">
                    <BookCover book={book} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            stats.isPhysicallyAvailable
                              ? 'bg-[#DCE6DD] text-[#1B3B2B]'
                              : 'bg-[#F4E6D8] text-[#1B3B2B]'
                          }`}
                        >
                          {stats.isPhysicallyAvailable
                            ? `${stats.availableCopies}/${stats.totalCopies} Available`
                            : '0 Copies • Rescue Ready'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EAE4D7] dark:bg-[#1E392D] text-[#5C7463] dark:text-[#DCE6DD] text-[10px] font-semibold">
                          {book.category}
                        </span>
                      </div>

                      <h3 className="font-serif text-lg text-[#1B3B2B] dark:text-white mt-2 leading-snug line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-0.5 truncate">
                        {book.author}
                      </p>
                      <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8] mt-1">
                        {book.location.rack} • {book.location.callNumber}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DDD6C7] dark:border-[#213B30] flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleEnterPortal('student', `/student/book/${book.id}`)}
                      className="px-3.5 py-1.5 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-semibold transition-colors"
                    >
                      {stats.isPhysicallyAvailable ? 'Borrow / View' : 'Rescue Options'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleEnterPortal('student', `/student/reader/${book.id}`)}
                        title="Read on LibConnect Flex"
                        className="px-2.5 py-1.5 rounded-full bg-[#EAE4D7] dark:bg-[#1E392D] hover:bg-[#B87D4B] text-white dark:text-[#F5F3EE] text-[11px] font-semibold transition-colors"
                      >
                        Flex Read
                      </button>
                      <button
                        onClick={() =>
                          handleEnterPortal('student', `/student/studymate/${book.id}`)
                        }
                        title="Open in StudyMate"
                        className="px-2.5 py-1.5 rounded-full bg-[#EAE4D7] dark:bg-[#1E392D] hover:bg-[#8BA88E] text-[#1B3B2B] dark:text-[#F5F3EE] text-[11px] font-semibold transition-colors"
                      >
                        StudyMate
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={() => handleEnterPortal('student', '/student/explore')}
              className="px-7 py-3 rounded-full bg-[#142B1F] hover:bg-[#234537] text-[#F5F3EE] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
            >
              <span>Browse Full Catalogue &amp; Advanced Filters</span>
              <ArrowRight className="w-4 h-4 text-[#B87D4B]" />
            </button>
          </div>
        </section>

        {/* SECTION 5: MEMBERSHIP PLANS (FREE VS LIBCONNECT PLUS) */}
        <section
          id="pricing"
          className="bg-parchment-grid rounded-[28px] border border-[#DDD6C7] dark:border-[#213B30] p-6 sm:p-10 shadow-xs space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#142B1F] text-[#8BA88E] text-[10px] font-extrabold tracking-[0.14em] uppercase">
                Student &amp; Faculty Membership Tiers
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1B3B2B] dark:text-[#F5F3EE] mt-2">
                Flexible access for every semester.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8]">
              Active Demo Plan:{' '}
              <strong className="uppercase text-[#2B5B43] dark:text-[#B87D4B]">
                {subscription.plan === 'plus' ? 'LibConnect Plus' : 'Standard Campus Free'}
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Free Tier */}
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#213B30] rounded-[24px] p-7 flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full bg-[#EAE4D7] dark:bg-[#1E392D] text-[#1B3B2B] dark:text-[#DCE6DD] text-[10px] font-bold uppercase tracking-wider">
                  Included with University ID
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <h3 className="font-serif text-3xl text-[#1B3B2B] dark:text-white">
                    Standard Campus
                  </h3>
                  <span className="text-lg font-bold text-[#2B5B43] dark:text-[#8BA88E]">
                    ₹0 / sem
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-2">
                  Essential physical circulation, Rescue &amp; Discover recommendations, and Chapter 1 sample preview online.
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-[#1B3B2B] dark:text-[#DCE6DD]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43]" />
                    <span>Up to 5 simultaneous physical loans (10 for Faculty)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43]" />
                    <span>Chapter 1 sample preview online (full book requires Plus)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2B5B43]" />
                    <span>FIFO reservation queue &amp; Rescue &amp; Discover alternatives</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-[#DDD6C7] dark:border-[#213B30]">
                <button
                  onClick={() => handleEnterPortal('student', '/student/subscription')}
                  className="w-full py-3 rounded-full bg-[#EAE4D7] hover:bg-[#DDD6C7] text-[#1B3B2B] text-xs font-bold transition-colors"
                >
                  View Standard Plan in Portal
                </button>
              </div>
            </div>

            {/* Plus Tier */}
            <div className="bg-[#142B1F] text-[#F5F3EE] border border-[#B87D4B]/40 rounded-[24px] p-7 flex flex-col justify-between shadow-md">
              <div>
                <span className="px-3 py-1 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  Premium Mode • Full Digital &amp; StudyMate Suite
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <h3 className="font-serif text-3xl text-[#F5F3EE]">LibConnect Plus</h3>
                  <span className="text-lg font-bold text-[#B87D4B]">₹199 / sem</span>
                </div>
                <p className="text-xs sm:text-sm text-[#B6C7B9] mt-2">
                  Unlocks 100% full-book reading online plus Core StudyMate Notes, Bookmarks &amp; Chapter Checkups.
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-[#F5F3EE]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#B87D4B]" />
                    <span>
                      <strong>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#8BA88E]" />
                    <span>100% full-book online reading across all LibConnect Flex titles</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#8BA88E]" />
                    <span>Full StudyMate MCQ exam bank, custom decks &amp; learning roadmaps</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10">
                <button
                  onClick={() => handleEnterPortal('student', '/student/subscription')}
                  className="w-full py-3 rounded-full bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold transition-colors"
                >
                  Test One-Click Upgrade in Portal
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#142B1F] text-[#F5F3EE] border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <BrandLogo
            size="md"
            subtitle="Smart Library Circulation, Flex Digital Reading & StudyMate Companion"
            onDarkSurface={true}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/login?role=student"
              className="px-4 py-2 rounded-full bg-[#234B37] hover:bg-[#274B3C] text-xs font-semibold text-[#F5F3EE]"
            >
              Student Login
            </Link>
            <Link
              to="/login?role=faculty"
              className="px-4 py-2 rounded-full bg-[#234B37] hover:bg-[#274B3C] text-xs font-semibold text-[#8BA88E]"
            >
              Faculty Login
            </Link>
            <Link
              to="/login?role=librarian"
              className="px-4 py-2 rounded-full bg-[#B87D4B] text-white text-xs font-bold"
            >
              Librarian Login
            </Link>
          </div>
        </div>
      </footer>

      {/* Role Switch Modal */}
    </div>
  );
}
