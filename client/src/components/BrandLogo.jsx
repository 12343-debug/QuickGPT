import React from 'react'
import { useAppContext } from '../context/AppContext'

/** Matching DM mark — same weight / rounded style as the DevMate wordmark */
const BrandMark = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="url(#devMateGrad)" />
    {/* D */}
    <path
      d="M9.5 11.5h5.2c3.85 0 6.3 2.35 6.3 5.95s-2.45 5.95-6.3 5.95H9.5V11.5zm3.15 3.05v5.8h2c1.95 0 3.1-1.15 3.1-2.9s-1.15-2.9-3.1-2.9h-2z"
      fill="white"
    />
    {/* M — same stroke weight as D */}
    <path
      d="M23.2 23.4V11.5h3.35l2.55 6.55 2.55-6.55H35V23.4h-3.05v-7.35L29.2 22.2h-2.2l-2.75-6.15V23.4H23.2z"
      fill="white"
    />
    <defs>
      <linearGradient id="devMateGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0D9488" />
        <stop offset="1" stopColor="#0284C7" />
      </linearGradient>
    </defs>
  </svg>
)

const BrandLogo = ({ className = '', showWordmark = true, onClick }) => {
  const { theme } = useAppContext()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 text-left ${onClick ? 'cursor-pointer' : 'cursor-default'} ${className}`}
    >
      <BrandMark className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
      {showWordmark && (
        <span
          className={`font-[Syne] text-2xl sm:text-[1.7rem] font-bold tracking-tight ${
            isDark ? 'text-white' : 'text-[#0B1220]'
          }`}
        >
          <span className="bg-gradient-to-r from-[#0D9488] to-[#0284C7] bg-clip-text text-transparent">Dev</span>
          <span className={isDark ? 'text-white' : 'text-[#0B1220]'}>Mate</span>
        </span>
      )}
    </button>
  )
}

export default BrandLogo
