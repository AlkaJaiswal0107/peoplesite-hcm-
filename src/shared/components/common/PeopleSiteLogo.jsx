import React from 'react';
import { cn } from '../../../utils/cn';

/**
 * PeopleSite brand mark combining a client-site location pin with people silhouettes.
 */
export const PeopleSiteMark = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0', className)}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="peoplesite_bg" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6355F5" />
        <stop offset="55%" stopColor="#5145E5" />
        <stop offset="100%" stopColor="#2639C8" />
      </linearGradient>
      <linearGradient id="peoplesite_pin" x1="12" y1="6" x2="28" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCEBFF" />
      </linearGradient>
    </defs>

    <rect x="1" y="1" width="38" height="38" rx="11" fill="url(#peoplesite_bg)" />
    <rect
      x="1.5"
      y="1.5"
      width="37"
      height="37"
      rx="10.5"
      stroke="white"
      strokeOpacity="0.22"
    />

    {/* Subtle site pin silhouette */}
    <path
      d="M20 7C14.477 7 10 11.39 10 16.806c0 6.84 7.77 13.73 9.486 15.164a.8.8 0 0 0 1.028 0C22.23 30.536 30 23.646 30 16.806 30 11.39 25.523 7 20 7Z"
      fill="url(#peoplesite_pin)"
      fillOpacity="0.18"
      stroke="white"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />

    {/* Primary person + secondary teammate */}
    <circle cx="17.5" cy="14.5" r="3" fill="#FFFFFF" />
    <path
      d="M12.5 22.2c0-2.3 2.2-3.9 5-3.9s5 1.6 5 3.9"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="24.2" cy="15.3" r="2.15" fill="#A8C9FF" />
    <path
      d="M22.2 21.8c.6-1.3 1.8-2 3.2-2 1.2 0 2.3.6 2.9 1.6"
      stroke="#A8C9FF"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    {/* Live site pulse dot */}
    <circle cx="30.5" cy="9.5" r="3" fill="#34D399" stroke="#2639C8" strokeWidth="1.4" />
  </svg>
);

const PeopleSiteLogo = ({
  size = 36,
  showWordmark = true,
  className = '',
  textClassName = 'text-slate-900 dark:text-white',
  accentClassName = 'text-[#5145E5] dark:text-indigo-400',
  subtitle = '',
}) => (
  <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
    <PeopleSiteMark size={size} />
    {showWordmark && (
      <div className="flex flex-col leading-none text-left">
        <span className={cn('font-extrabold tracking-tight', textClassName)}>
          People<span className={accentClassName}>Site</span>
        </span>
        {subtitle && (
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
            {subtitle}
          </span>
        )}
      </div>
    )}
  </div>
);

export default PeopleSiteLogo;
