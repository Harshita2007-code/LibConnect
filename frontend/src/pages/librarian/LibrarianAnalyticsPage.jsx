import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp, Layers, PackageSearch } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianAnalyticsPage() {
  const {
    theme,
    books,
    loans,
    reservations,
    analyticsTrendData,
    libraryMetrics,
  } = useLibrary();

  const isDark = theme === 'dark';
  const axisTextColor = isDark ? '#8F9B94' : '#5C7463';
  const gridColor = isDark ? '#223E31' : '#DDD6C7';
  const tooltipStyle = {
    backgroundColor: isDark ? '#14261E' : '#FFFFFF',
    borderColor: isDark ? '#223E31' : '#DDD6C7',
    color: isDark ? '#EAE4D7' : '#14261E',
    borderRadius: '12px',
    fontSize: '12px',
  };

  // Chart 2: Most Borrowed Categories
  const categoryDemandData = useMemo(() => {
    const map = {};
    books.forEach((b) => {
      if (!map[b.category]) {
        map[b.category] = {
          category: b.category.replace('& Management', '').replace('& Engineering', ''),
          fullCategory: b.category,
          totalCopies: 0,
          activeLoansAndHistory: 0,
        };
      }
      map[b.category].totalCopies += b.copies.length;
    });

    loans.forEach((l) => {
      const book = books.find((b) => b.id === l.bookId);
      if (book && map[book.category]) {
        map[book.category].activeLoansAndHistory += 1;
      }
    });

    return Object.values(map).sort(
      (a, b) => b.activeLoansAndHistory - a.activeLoansAndHistory
    );
  }, [books, loans]);

  // Chart 3: Most Requested & High-Demand Books
  const mostRequestedBooksData = useMemo(() => {
    return books
      .map((book) => {
        const bookLoans = loans.filter((l) => l.bookId === book.id).length;
        const bookRes = reservations.filter((r) => r.bookId === book.id).length;
        return {
          title:
            book.title.length > 26 ? book.title.slice(0, 24) + '…' : book.title,
          fullTitle: book.title,
          loans: bookLoans,
          reservations: bookRes,
          totalDemand: bookLoans + bookRes * 2,
        };
      })
      .sort((a, b) => b.totalDemand - a.totalDemand)
      .slice(0, 6);
  }, [books, loans, reservations]);

  // Chart 4: Available vs Issued Inventory Breakdown
  const inventoryPieData = useMemo(
    () => [
      {
        name: 'Available on Shelf',
        value: libraryMetrics.availableCopies,
        color: '#10B981',
      },
      {
        name: 'Issued to Members',
        value: libraryMetrics.issuedCopies,
        color: '#2B5B43',
      },
      {
        name: 'Reserved (Hold Shelf)',
        value: libraryMetrics.reservedCopies,
        color: '#B87D4B',
      },
      {
        name: 'Damaged / Repair',
        value: libraryMetrics.damagedOrLostCopies,
        color: '#F59E0B',
      },
    ],
    [libraryMetrics]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Circulation & Collection Intelligence
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Demand Analytics & Inventory Utilization
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Interactive Recharts visualizations driven by live physical holdings, circulation logs, and FIFO reservation queues.
        </p>
      </div>

      {/* Top Row: Borrowing Activity Over Time + Available vs Issued Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Borrowing Activity Over Time (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Borrowing & Digital Reading Activity Over Time (2026)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly comparison of physical checkouts, Flex digital reads, and queue reservations
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analyticsTrendData}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorDigital" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2B5B43" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2B5B43" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPhysical" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: axisTextColor, fontSize: 11 }}
                  stroke={gridColor}
                />
                <YAxis
                  tick={{ fill: axisTextColor, fontSize: 11 }}
                  stroke={gridColor}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="digitalReads"
                  name="Flex Digital Reads"
                  stroke="#2B5B43"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorDigital)"
                />
                <Area
                  type="monotone"
                  dataKey="physicalBorrows"
                  name="Physical Book Checkouts"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPhysical)"
                />
                <Area
                  type="monotone"
                  dataKey="reservations"
                  name="FIFO Reservations"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Available vs Issued Inventory (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PackageSearch className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Available vs. Issued Physical Inventory ({libraryMetrics.totalPhysicalCopies} Copies)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time distribution of physical copies across all library floors
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={inventoryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {inventoryPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Most Borrowed Categories + Most Requested Books */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 2: Most Borrowed Categories (6 Cols) */}
        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Most Borrowed Categories vs. Holdings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compares total physical copies stocked against active & historical loans per department
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryDemandData}
                margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: axisTextColor, fontSize: 10 }}
                  stroke={gridColor}
                />
                <YAxis
                  tick={{ fill: axisTextColor, fontSize: 11 }}
                  stroke={gridColor}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="totalCopies"
                  name="Total Physical Copies"
                  fill="#8F9B94"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="activeLoansAndHistory"
                  name="Recorded Loans"
                  fill="#2B5B43"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Most Requested & High-Demand Books (6 Cols) */}
        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              Most Requested & High-Demand Titles
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Titles with highest combined active loans and FIFO queue reservations
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={mostRequestedBooksData}
                margin={{ top: 5, right: 15, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                  type="number"
                  tick={{ fill: axisTextColor, fontSize: 11 }}
                  stroke={gridColor}
                />
                <YAxis
                  dataKey="title"
                  type="category"
                  width={135}
                  tick={{ fill: axisTextColor, fontSize: 11 }}
                  stroke={gridColor}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="loans"
                  name="Loans"
                  stackId="a"
                  fill="#2B5B43"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="reservations"
                  name="Queue Reservations"
                  stackId="a"
                  fill="#F59E0B"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
