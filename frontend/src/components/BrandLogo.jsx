import React from 'react';
import { useLibrary } from '../context/LibraryContext';

/**
 * Renders the official LibConnect circular emblem:
 * - Light mode: green circle logo (/logo-green.png)
 * - Dark mode: white/paper circle logo (/logo-white.png)
 */
export default function BrandLogo({
  size = 'md',
  showText = true,
  subtitle = 'Connected Library Portal',
  badge = null,
  onDarkSurface = false,
}) {
  const { theme } = useLibrary();
  const isDark = theme === 'dark';

  // Green logo on light mode, white logo on dark mode
  const logoSrc = isDark ? '/logo-white.png' : '/logo-green.png';

  const imgSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-13 h-13',
  }[size] || 'w-11 h-11';

  const titleSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-[28px]',
  }[size] || 'text-2xl';

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`${imgSizes} rounded-full shrink-0 overflow-hidden ring-2 ring-[#B87D4B]/60 shadow-xs bg-transparent flex items-center justify-center`}
      >
        <img
          src={logoSrc}
          alt="LibConnect official logo"
          className="w-full h-full object-contain select-none"
        />
      </div>

      {showText && (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`font-serif ${titleSizes} leading-none tracking-tight font-bold flex items-baseline`}
            >
              <span
                className={
                  onDarkSurface
                    ? 'text-[#F5F3EE]'
                    : 'text-[#1B3B2B] dark:text-[#F5F3EE]'
                }
              >
                lib
              </span>
              <span
                className={
                  onDarkSurface
                    ? 'text-[#8BA88E]'
                    : 'text-[#6E8B74] dark:text-[#8BA88E]'
                }
              >
                connect
              </span>
            </span>

            {badge && (
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#B87D4B]/20 border border-[#B87D4B]/45 text-[#B87D4B] dark:text-[#D9A773] text-[10px] font-extrabold tracking-[0.12em] uppercase">
                {badge}
              </span>
            )}
          </div>

          {subtitle && (
            <span
              className={`text-[11px] block mt-0.5 truncate ${
                onDarkSurface
                  ? 'text-[#A3B8A8]'
                  : 'text-[#5C7463] dark:text-[#A3B8A8]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
