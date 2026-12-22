import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Info,
  Lock,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function SubscriptionPage() {
  const { subscription, updateSubscription } = useLibrary();
  const [billingCycle, setBillingCycle] = useState(
    subscription.billingCycle || 'yearly'
  );

  const isPlus = subscription.plan === 'plus';

  const handlePlanSwitch = (targetPlan) => {
    updateSubscription(targetPlan, billingCycle);
  };

  const comparisonRows = [
    {
      feature: 'Search Physical Library Catalogue & Shelf Coordinates',
      free: 'Included (Unlimited)',
      plus: 'Included (Unlimited)',
    },
    {
      feature: 'Physical Book Borrowing, Renewals & Due-Date Reminders',
      free: 'Included',
      plus: 'Included',
    },
    {
      feature: 'Deterministic FIFO Queue Reservations',
      free: 'Included',
      plus: 'Included',
    },
    {
      feature: 'Rescue & Discover Alternative Book Recommendations',
      free: 'Included',
      plus: 'Included',
    },
    {
      feature: 'Book Purchase Requests to Librarian',
      free: 'Included',
      plus: 'Included',
    },
    {
      feature: 'Online Book Reading on LibConnect Flex',
      free: 'Sample Preview Only (Ch. 1 — Cannot Read Whole Book)',
      plus: '100% Full-Book Online Reading Unlocked',
      highlight: true,
    },
    {
      feature: 'Core StudyMate Notes, Bookmarks & Chapter Checkups',
      free: '— (Premium Mode Only)',
      plus: 'Included (Full Access)',
      highlight: true,
    },
    {
      feature: 'Expanded Licensed Publisher Digital Collections (e.g., O’Reilly / Systems)',
      free: 'Preview & Physical Borrow Only',
      plus: 'Full Digital Reader Access',
      highlight: true,
    },
    {
      feature: 'Advanced StudyMate Mastery Quiz Packs',
      free: '— (Premium Mode Only)',
      plus: 'Full Mastery Packs Unlocked',
      highlight: true,
    },
    {
      feature: 'Curated Multi-Book Learning Roadmaps & Study Tracks',
      free: '— (Premium Mode Only)',
      plus: 'Included',
      highlight: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Demo Notice Banner */}
      <div className="bg-[#DCE6DD]/70 dark:bg-[#1B3B2B]/60 border border-[#8BA88E] dark:border-[#2B5B43] rounded-2xl p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#2B5B43] dark:text-[#8BA88E] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#1B3B2B] dark:text-[#F5F3EE] leading-relaxed">
          <strong>Demo Subscription — No Payment Processed:</strong> Use the controls below to freely toggle between the <strong>Free</strong> and{' '}
          <strong>LibConnect Plus (Premium Mode)</strong> states. Free users can only read a Chapter 1 sample preview online, while <strong>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups</strong> and <strong>Full-Book Online Reading</strong> are unlocked exclusively in Premium Mode.
        </div>
      </div>

      {/* Header & Billing Cycle Toggle */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2B5B43] dark:text-[#8BA88E]">
              Membership &amp; Digital Learning Tier
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                isPlus
                  ? 'bg-[#B87D4B] text-white'
                  : 'bg-[#DCE6DD] text-[#1B3B2B]'
              }`}
            >
              Current Demo State: {isPlus ? 'LibConnect Plus (Premium)' : 'Free Plan'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1B3B2B] dark:text-white mt-1">
            Free vs. LibConnect Plus (Premium Mode)
          </h1>
          <p className="text-xs sm:text-sm text-[#5C7463] dark:text-[#A3B8A8] mt-0.5">
            Physical borrowing is always free; full-book online reading and StudyMate Notes, Bookmarks &amp; Chapter Checkups require Premium Mode.
          </p>
        </div>

        {/* Billing Cycle Selector */}
        <div className="inline-flex items-center p-1 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] self-start md:self-center">
          <button
            onClick={() => {
              setBillingCycle('monthly');
              if (isPlus) updateSubscription('plus', 'monthly');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              billingCycle === 'monthly'
                ? 'bg-[#FAF8F4] dark:bg-[#1B3B2B] text-[#1B3B2B] dark:text-white shadow-2xs'
                : 'text-[#5C7463] dark:text-[#A3B8A8]'
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => {
              setBillingCycle('yearly');
              if (isPlus) updateSubscription('plus', 'yearly');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              billingCycle === 'yearly'
                ? 'bg-[#FAF8F4] dark:bg-[#1B3B2B] text-[#1B3B2B] dark:text-white shadow-2xs'
                : 'text-[#5C7463] dark:text-[#A3B8A8]'
            }`}
          >
            <span>Academic Yearly</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#DCE6DD] text-[#1B3B2B]">
              Save 35%
            </span>
          </button>
        </div>
      </div>

      {/* Two Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free Plan */}
        <div
          className={`bg-[#FAF8F4] dark:bg-[#14261E] rounded-2xl p-6 border transition-all flex flex-col justify-between ${
            !isPlus
              ? 'border-[#2B5B43] ring-1 ring-[#2B5B43] shadow-sm'
              : 'border-[#DDD6C7] dark:border-[#223E31]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#EAE4D7] text-[#1B3B2B] dark:bg-[#234B37] dark:text-[#F5F3EE]">
                Standard Campus Plan
              </span>
              {!isPlus && (
                <span className="text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E]">
                  ✓ Active Demo Plan
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-[#1B3B2B] dark:text-white mt-4">
              LibConnect Free
            </h2>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-[#1B3B2B] dark:text-white">
                ₹0
              </span>
              <span className="text-xs text-[#5C7463] dark:text-[#A3B8A8]">
                / forever for students &amp; faculty
              </span>
            </div>
            <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-2">
              Complete access to physical library borrowing, FIFO reservations, Rescue &amp; Discover, and Chapter 1 sample previews.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-[#1B3B2B] dark:text-[#DCE6DD]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                Full physical catalogue search, rack/shelf lookup &amp; borrowing
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                FIFO reservation queue &amp; due-date notifications
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                Rescue &amp; Discover alternative recommendations &amp; Book Requests
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E] shrink-0" />
                Chapter 1 sample preview online (full book online is locked for Free users)
              </li>
              <li className="flex items-center gap-2 opacity-65">
                <Lock className="w-4 h-4 text-[#B87D4B] shrink-0" />
                <span>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups require Premium</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-[#DDD6C7] dark:border-[#223E31]">
            <button
              onClick={() => handlePlanSwitch('free')}
              disabled={!isPlus}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                !isPlus
                  ? 'bg-[#EAE4D7] dark:bg-[#0D1B15] text-[#5C7463] cursor-default'
                  : 'bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] text-[#1B3B2B] dark:text-white'
              }`}
            >
              {!isPlus ? 'Currently on Free Plan' : 'Switch Demo to Free Plan'}
            </button>
          </div>
        </div>

        {/* LibConnect Plus Plan */}
        <div
          className={`bg-[#1B3B2B] text-[#F5F3EE] rounded-2xl p-6 border transition-all flex flex-col justify-between ${
            isPlus
              ? 'border-[#B87D4B] ring-2 ring-[#B87D4B] shadow-md'
              : 'border-[#B87D4B]/50'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#B87D4B] text-white flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Premium Mode • LibConnect Plus
              </span>
              {isPlus && (
                <span className="text-xs font-bold text-[#8BA88E]">
                  ✓ Active Demo Plan
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-white mt-4">
              LibConnect Plus (Premium Mode)
            </h2>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-[#B87D4B]">
                {billingCycle === 'yearly' ? '₹149' : '₹229'}
              </span>
              <span className="text-xs text-[#A3B8A8]">
                / month {billingCycle === 'yearly' ? '(billed annually in demo)' : ''}
              </span>
            </div>
            <p className="text-xs text-[#DCE6DD] mt-2">
              Unlocks 100% full-book online reading across all LibConnect Flex editions plus Core StudyMate Notes, Bookmarks &amp; Chapter Checkups.
            </p>

            <ul className="mt-5 space-y-2.5 text-xs text-[#F5F3EE]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B87D4B] shrink-0" />
                <span>
                  <strong>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups</strong> (Premium Exclusive)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8BA88E] shrink-0" />
                <span>
                  <strong>100% Full-Book Online Reading:</strong> Read all chapters of any digital book online
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8BA88E] shrink-0" />
                <span>
                  <strong>Advanced StudyMate Tools:</strong> Full mastery quiz packs, rationales &amp; custom flashcards
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8BA88E] shrink-0" />
                <span>
                  <strong>Custom Learning Roadmaps:</strong> Multi-book guided study tracks
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <button
              onClick={() => handlePlanSwitch(isPlus ? 'free' : 'plus')}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                isPlus
                  ? 'bg-[#2B5B43] hover:bg-[#234B37] text-white'
                  : 'bg-[#B87D4B] hover:bg-[#C68B59] text-white shadow-xs'
              }`}
            >
              {isPlus
                ? 'LibConnect Plus Active (Click to Switch Back to Free)'
                : 'Upgrade to LibConnect Plus (Instant Demo Switch)'}
            </button>
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6 overflow-x-auto">
        <h3 className="text-base font-bold text-[#1B3B2B] dark:text-white mb-4">
          Detailed Feature Comparison
        </h3>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#DDD6C7] dark:border-[#223E31] text-[#5C7463] uppercase tracking-wider text-[11px]">
              <th className="py-3 px-3">Platform Capability</th>
              <th className="py-3 px-3">LibConnect Free</th>
              <th className="py-3 px-3 text-[#B87D4B]">
                LibConnect Plus (Premium Mode)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD6C7]/60 dark:divide-[#223E31]">
            {comparisonRows.map((row, idx) => (
              <tr
                key={idx}
                className={
                  row.highlight
                    ? 'bg-[#F4E6D8]/35 dark:bg-[#1B3B2B]/40'
                    : ''
                }
              >
                <td className="py-3 px-3 font-medium text-[#1B3B2B] dark:text-[#F5F3EE]">
                  {row.feature}
                </td>
                <td className="py-3 px-3 text-[#5C7463] dark:text-[#A3B8A8]">
                  {row.free}
                </td>
                <td className="py-3 px-3 font-bold text-[#2B5B43] dark:text-[#8BA88E]">
                  {row.plus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
