'use client'

interface IconProps {
  className?: string
  size?: number
}

export function GoalIcon({ className, size = 56 }: IconProps) {
  return (
    <svg
      viewBox="0 0 56 56"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Target rings */}
      <circle cx="28" cy="28" r="22" stroke="#14162E" strokeWidth="2.5" opacity="0.3" />
      <circle cx="28" cy="28" r="15" stroke="#14162E" strokeWidth="2.5" opacity="0.5" />
      <circle cx="28" cy="28" r="8" stroke="#00DB4D" strokeWidth="2.5" />
      <circle cx="28" cy="28" r="3" fill="#00DB4D" />
      {/* Arrow */}
      <line x1="40" y1="16" x2="30" y2="26" stroke="#14162E" strokeWidth="2" strokeLinecap="round" />
      <polyline points="36,14 42,14 42,20" stroke="#14162E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function Test3kmIcon({ className, size = 56 }: IconProps) {
  return (
    <svg
      viewBox="0 0 56 56"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Stopwatch body */}
      <circle cx="24" cy="32" r="16" stroke="#14162E" strokeWidth="2.5" fill="none" />
      {/* Top button */}
      <rect x="21" y="10" width="6" height="5" rx="1.5" stroke="#14162E" strokeWidth="2" fill="none" />
      {/* Clock hands */}
      <line x1="24" y1="32" x2="24" y2="23" stroke="#14162E" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="24" y1="32" x2="31" y2="35" stroke="#00DB4D" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="32" r="2" fill="#00DB4D" />
      {/* 3km badge */}
      <circle cx="42" cy="40" r="11" fill="#14162E" />
      <text x="42" y="44" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#00DB4D" fontFamily="sans-serif">3K</text>
    </svg>
  )
}
