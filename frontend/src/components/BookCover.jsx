import React from 'react';
import { BookOpen } from 'lucide-react';

export default function BookCover({ book, size = 'md', className = '' }) {
  if (!book) return null;

  const bgGradient = book.coverTheme?.bg || 'from-indigo-600 to-slate-800';
  const badge = book.coverTheme?.badge || book.category?.toUpperCase() || 'LIBRARY';

  const dimensions = {
    xs: 'w-10 h-14 text-[8px] p-1.5 rounded',
    sm: 'w-14 h-20 text-[9px] p-2 rounded-md',
    md: 'w-24 h-34 text-xs p-3 rounded-lg',
    lg: 'w-36 h-52 text-sm p-4 rounded-xl',
    xl: 'w-44 h-64 text-base p-5 rounded-xl',
  }[size] || 'w-24 h-34 text-xs p-3 rounded-lg';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bgGradient} text-white shadow-sm border border-white/10 select-none flex flex-col justify-between shrink-0 ${dimensions} ${className}`}
    >
      {/* Book spine crease highlight */}
      <div className="absolute inset-y-0 left-0 w-1.5 bg-black/20 border-r border-white/15" />

      {/* Subtle geometric pattern */}
      <div
        className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full opacity-15 pointer-events-none"
        style={{ backgroundColor: book.coverTheme?.accent || '#fff' }}
      />

      {/* Top badge */}
      <div className="relative z-10 pl-1">
        <span className="inline-block font-semibold tracking-wider uppercase opacity-85 text-[0.65em] bg-black/25 px-1.5 py-0.5 rounded">
          {badge}
        </span>
      </div>

      {/* Title */}
      <div className="relative z-10 pl-1 my-auto py-1">
        <p className="font-serif font-bold leading-snug line-clamp-3 drop-shadow-sm">
          {book.title}
        </p>
      </div>

      {/* Author */}
      <div className="relative z-10 pl-1 pt-1 border-t border-white/15 flex items-center justify-between gap-1">
        <span className="truncate opacity-85 text-[0.75em] font-medium">
          {book.author?.split('&')[0]?.split(',')[0]}
        </span>
        <BookOpen className="w-3 h-3 opacity-60 shrink-0" />
      </div>
    </div>
  );
}
