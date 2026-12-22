import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Filter,
  Star,
  MapPin,
  TabletSmartphone,
  BookOpen,
  Layers,
  Sparkles,
  FilePlus2,
  RotateCcw,
  LayoutGrid,
  List,
  ArrowUpDown,
  SlidersHorizontal,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function ExploreLibrary() {
  const base = useBasePath();
  const { books, loans, reservations, currentUser, getBookStats, borrowBook, reserveBook } =
    useLibrary();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAuthor, setSelectedAuthor] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState('All');
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'title' | 'popularity' | 'recent'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Keyboard shortcut '/' to focus catalogue search
  useEffect(() => {
    function handleKeyDown(e) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(books.map((b) => b.category)))],
    [books]
  );

  const authors = useMemo(() => {
    const primaryAuthors = books.map(
      (b) => b.author.split('&')[0].split(',')[0].trim()
    );
    return ['All', ...Array.from(new Set(primaryAuthors))];
  }, [books]);

  const filteredAndSortedBooks = useMemo(() => {
    const filtered = books.filter((book) => {
      const stats = getBookStats(book);

      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = book.title.toLowerCase().includes(q);
        const matchesAuthor = book.author.toLowerCase().includes(q);
        const matchesIsbn = book.isbn?.toLowerCase().includes(q);
        const matchesSubject = (book.subjects || []).some((s) =>
          s.toLowerCase().includes(q)
        );
        const matchesTag = (book.tags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        if (
          !matchesTitle &&
          !matchesAuthor &&
          !matchesIsbn &&
          !matchesSubject &&
          !matchesTag
        ) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'All' && book.category !== selectedCategory) {
        return false;
      }

      // Author filter
      if (
        selectedAuthor !== 'All' &&
        !book.author.toLowerCase().includes(selectedAuthor.toLowerCase())
      ) {
        return false;
      }

      // Availability filter
      if (selectedAvailability === 'Available' && !stats.isPhysicallyAvailable) {
        return false;
      }
      if (selectedAvailability === 'Unavailable' && stats.isPhysicallyAvailable) {
        return false;
      }
      if (selectedAvailability === 'Reserved') {
        const hasRes = reservations.some(
          (r) =>
            r.bookId === book.id &&
            (r.status === 'Waiting' || r.status === 'Ready for Pickup')
        );
        if (!hasRes) return false;
      }

      // Format filter
      if (selectedFormat === 'Digital' && !stats.hasDigital) {
        return false;
      }
      if (
        selectedFormat === 'FreeDigital' &&
        (!stats.hasDigital || book.digitalAccess?.accessType === 'LibConnect Plus')
      ) {
        return false;
      }
      if (selectedFormat === 'PhysicalOnly' && stats.hasDigital) {
        return false;
      }

      // Reading Level filter
      if (selectedLevel !== 'All' && book.difficulty !== selectedLevel) {
        return false;
      }

      return true;
    });

    // Sort results
    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'popularity') {
        return b.reviewCount * b.rating - a.reviewCount * a.rating;
      }
      if (sortBy === 'recent') {
        return (b.publishedYear || 0) - (a.publishedYear || 0);
      }
      return 0; // relevance (seed order)
    });
  }, [
    books,
    reservations,
    getBookStats,
    searchQuery,
    selectedCategory,
    selectedAuthor,
    selectedAvailability,
    selectedFormat,
    selectedLevel,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedAuthor('All');
    setSelectedAvailability('All');
    setSelectedFormat('All');
    setSelectedLevel('All');
    setSortBy('relevance');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedAuthor !== 'All' ||
    selectedAvailability !== 'All' ||
    selectedFormat !== 'All' ||
    selectedLevel !== 'All';

  // Helper to get distinct state badge for a book
  const getDistinctStateBadge = (book, stats) => {
    const borrowedByMe = loans.some(
      (l) =>
        l.bookId === book.id &&
        l.userId === currentUser.id &&
        (l.status === 'Active' || l.status === 'Overdue')
    );
    const reservedByMe = reservations.some(
      (r) =>
        r.bookId === book.id &&
        r.userId === currentUser.id &&
        (r.status === 'Waiting' || r.status === 'Ready for Pickup')
    );

    if (borrowedByMe) {
      return {
        label: 'Borrowed by You',
        className:
          'bg-[#DCE6DD] text-[#1B3B2B] dark:bg-sky-950/90 dark:text-sky-200 border border-blue-200/80 dark:border-sky-800',
      };
    }
    if (reservedByMe) {
      return {
        label: 'Reserved in Queue',
        className:
          'bg-[#EAE4D7] text-[#2B5B43] dark:bg-indigo-950/90 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-800',
      };
    }
    if (stats.isPhysicallyAvailable) {
      return {
        label: `Available (${stats.availableCopies}/${stats.totalCopies})`,
        className:
          'bg-[#DCE6DD] text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300',
      };
    }
    return {
      label: 'All Issued • Rescue Ready',
      className:
        'bg-[#F4E6D8] text-amber-900 dark:bg-amber-950/80 dark:text-amber-300',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header, Search, Sort & View Mode Controls */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1B3B2B] dark:text-white">
              Library Catalogue & Discovery
            </h1>
            <p className="text-xs sm:text-sm text-[#5C7463] dark:text-slate-300 mt-0.5">
              Search {books.length} academic & reference titles with live shelf coordinates, digital editions, and Rescue & Discover alternatives.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
            <Link
              to={`${base}/requests`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] text-[#1B3B2B] dark:text-slate-200"
            >
              <FilePlus2 className="w-4 h-4 text-[#2B5B43] dark:text-indigo-400" />
              Request Purchase
            </Link>
          </div>
        </div>

        {/* Search Input + Sort + Grid/List Toggle */}
        <div className="mt-5 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C7463] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, subject, ISBN (Press '/' to focus)..."
              className="w-full pl-11 pr-14 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-sm text-[#1B3B2B] dark:text-slate-100 placeholder:text-[#5C7463] focus:outline-none focus:border-[#2B5B43]"
            />
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#5C7463] hover:text-[#1B3B2B]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-3.5 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#5C7463] bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded">
                /
              </kbd>
            )}
          </div>

          {/* Sort Selector + Mobile Filter Trigger + Grid/List Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setMobileFiltersOpen((o) => !o)}
              className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#2B5B43]" />
              Filters
            </button>

            <div className="flex items-center gap-1.5 bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] rounded-xl px-3 py-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5C7463] shrink-0" />
              <span className="text-xs text-[#5C7463] hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort books"
                className="bg-transparent text-xs font-semibold text-[#1B3B2B] dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="relevance" className="bg-[#FAF8F4] dark:bg-[#14261E]">
                  Relevance
                </option>
                <option value="title" className="bg-[#FAF8F4] dark:bg-[#14261E]">
                  Title (A–Z)
                </option>
                <option value="popularity" className="bg-[#FAF8F4] dark:bg-[#14261E]">
                  Popularity
                </option>
                <option value="recent" className="bg-[#FAF8F4] dark:bg-[#14261E]">
                  Recently Added
                </option>
              </select>
            </div>

            {/* Grid / List View Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31]">
              <button
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid View"
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#FAF8F4] dark:bg-[#14261E] text-[#2B5B43] dark:text-indigo-400 shadow-2xs'
                    : 'text-[#5C7463] hover:text-[#1B3B2B]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List View"
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#FAF8F4] dark:bg-[#14261E] text-[#2B5B43] dark:text-indigo-400 shadow-2xs'
                    : 'text-[#5C7463] hover:text-[#1B3B2B]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5 Filter Controls (Desktop always visible; Mobile collapsible accordion) */}
        <div
          className={`${
            mobileFiltersOpen ? 'grid' : 'hidden md:grid'
          } mt-4 pt-4 border-t border-[#DDD6C7] dark:border-[#223E31] grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3`}
        >
          {/* 1. Category */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C7463] mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-slate-100"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Author */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C7463] mb-1">
              Author
            </label>
            <select
              value={selectedAuthor}
              onChange={(e) => setSelectedAuthor(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-slate-100"
            >
              {authors.map((auth) => (
                <option key={auth} value={auth}>
                  {auth === 'All' ? 'All Authors' : auth}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Availability */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C7463] mb-1">
              Availability
            </label>
            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-slate-100"
            >
              <option value="All">All Availability</option>
              <option value="Available">Available on Shelf</option>
              <option value="Unavailable">Borrowed / Rescue Ready</option>
              <option value="Reserved">Reserved Queue Active</option>
            </select>
          </div>

          {/* 4. Format */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C7463] mb-1">
              Format
            </label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-slate-100"
            >
              <option value="All">All Formats</option>
              <option value="Digital">Digital Access Available</option>
              <option value="FreeDigital">Free Open / Campus Digital</option>
              <option value="PhysicalOnly">Print Edition Only</option>
            </select>
          </div>

          {/* 5. Reading Level */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C7463] mb-1">
              Reading Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-slate-100"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C7463] dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="text-[#1B3B2B] dark:text-white">
              {filteredAndSortedBooks.length}
            </strong>{' '}
            of {books.length} titles
          </span>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-[#2B5B43] dark:text-indigo-400 font-semibold hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredAndSortedBooks.length === 0 ? (
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-10 text-center max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#EAE4D7] dark:bg-indigo-950 text-[#2B5B43] dark:text-indigo-300 flex items-center justify-center mx-auto mb-3">
            <Filter className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#1B3B2B] dark:text-white">
            No matching books in the catalogue
          </h2>
          <p className="text-xs sm:text-sm text-[#5C7463] dark:text-slate-300 mt-1">
            Try adjusting your filters or submit a Book Purchase Request to the librarian.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white"
            >
              Clear All Filters
            </button>
            <Link
              to={`${base}/requests`}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200"
            >
              Request Book Purchase
            </Link>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredAndSortedBooks.map((book) => {
            const stats = getBookStats(book);
            const stateBadge = getDistinctStateBadge(book, stats);

            return (
              <div
                key={book.id}
                className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] rounded-2xl p-5 shadow-2xs transition-all flex flex-col justify-between"
              >
                <div className="flex items-start gap-4">
                  <div
                    onClick={() => navigate(`${base}/book/${book.id}`)}
                    className="cursor-pointer shrink-0"
                  >
                    <BookCover book={book} size="md" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Top Row: Category + Reading Level + Rating */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2B5B43] dark:text-indigo-400">
                        {book.category}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">•</span>
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#F5F3EE] dark:bg-[#0D1B15] text-[#5C7463] dark:text-slate-300 border border-[#DDD6C7] dark:border-[#223E31]">
                        {book.difficulty}
                      </span>
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {book.rating}
                      </span>
                    </div>

                    {/* Title & Author */}
                    <Link
                      to={`${base}/book/${book.id}`}
                      className="text-base font-bold text-[#1B3B2B] dark:text-white hover:text-[#2B5B43] dark:hover:text-indigo-400 line-clamp-2 leading-snug"
                    >
                      {book.title}
                    </Link>
                    <p className="text-xs font-medium text-[#5C7463] dark:text-slate-300 mt-0.5 truncate">
                      by {book.author} ({book.publishedYear})
                    </p>

                    {/* Shelf Location */}
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5C7463] dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-[#2B5B43] shrink-0" />
                      <span className="truncate">
                        {book.location.floor} • {book.location.rack}, {book.location.shelf}
                      </span>
                    </div>

                    {/* Distinct Availability & Format Badges */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${stateBadge.className}`}
                      >
                        {stateBadge.label}
                      </span>

                      {stats.hasDigital ? (
                        <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#DCE6DD] text-[#1B3B2B] dark:bg-sky-950/80 dark:text-sky-300 flex items-center gap-1">
                          <TabletSmartphone className="w-3 h-3 text-[#2B5B43] dark:text-sky-400" />
                          {book.digitalAccess.accessType === 'LibConnect Plus'
                            ? 'Digital (Plus)'
                            : 'Digital Access'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-[#F5F3EE] text-[#5C7463] dark:bg-[#0D1B15] dark:text-slate-400">
                          Print Only
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 pt-3.5 border-t border-[#DDD6C7] dark:border-[#223E31] flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`${base}/book/${book.id}`}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] hover:bg-[#EAE4D7]/60 text-[#1B3B2B] dark:text-slate-200 border border-[#DDD6C7] dark:border-[#223E31] transition-colors"
                  >
                    Details & Copies
                  </Link>

                  <div className="flex items-center gap-2">
                    {stats.hasDigital && (
                      <button
                        onClick={() => navigate(`${base}/reader/${book.id}`)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#EAE4D7] hover:opacity-90 text-[#1B3B2B] dark:bg-indigo-950 dark:text-indigo-200 flex items-center gap-1 transition-all"
                      >
                        {book.digitalAccess.accessType === 'LibConnect Plus' && (
                          <Sparkles className="w-3 h-3 text-amber-500" />
                        )}
                        <BookOpen className="w-3.5 h-3.5 text-[#2B5B43] dark:text-indigo-400" />
                        Read Digital
                      </button>
                    )}

                    {stats.isPhysicallyAvailable ? (
                      <button
                        onClick={() => borrowBook(book.id)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white shadow-2xs transition-colors"
                      >
                        Borrow Copy
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => reserveBook(book.id)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3B2B] hover:opacity-90 text-white dark:bg-slate-700"
                        >
                          Reserve
                        </button>
                        <button
                          onClick={() => navigate(`${base}/book/${book.id}#rescue`)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4E6D8] text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800"
                        >
                          Rescue
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-3">
          {filteredAndSortedBooks.map((book) => {
            const stats = getBookStats(book);
            const stateBadge = getDistinctStateBadge(book, stats);

            return (
              <div
                key={book.id}
                className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    onClick={() => navigate(`${base}/book/${book.id}`)}
                    className="cursor-pointer shrink-0"
                  >
                    <BookCover book={book} size="sm" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase text-[#2B5B43] dark:text-indigo-400">
                        {book.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${stateBadge.className}`}
                      >
                        {stateBadge.label}
                      </span>
                      {stats.hasDigital && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#DCE6DD] text-[#1B3B2B] dark:bg-sky-950 dark:text-sky-300">
                          Digital ({book.digitalAccess.accessType})
                        </span>
                      )}
                    </div>
                    <Link
                      to={`${base}/book/${book.id}`}
                      className="text-base font-bold text-[#1B3B2B] dark:text-white hover:text-[#2B5B43] truncate block"
                    >
                      {book.title}
                    </Link>
                    <p className="text-xs text-[#5C7463] dark:text-slate-400">
                      by {book.author} • {book.difficulty} • {book.location.rack},{' '}
                      {book.location.shelf}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
                  <Link
                    to={`${base}/book/${book.id}`}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31]"
                  >
                    Details
                  </Link>
                  {stats.hasDigital && (
                    <button
                      onClick={() => navigate(`${base}/reader/${book.id}`)}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#EAE4D7] text-[#1B3B2B] dark:bg-indigo-950 dark:text-indigo-200"
                    >
                      Read Digital
                    </button>
                  )}
                  {stats.isPhysicallyAvailable ? (
                    <button
                      onClick={() => borrowBook(book.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white"
                    >
                      Borrow
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate(`${base}/book/${book.id}#rescue`)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F4E6D8] text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                    >
                      Rescue & Alternatives
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
