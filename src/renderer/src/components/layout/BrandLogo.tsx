import React from 'react'

interface BrandLogoProps {
  size?: number
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.28),
      background: 'var(--brand-gradient)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 12px rgba(15, 118, 110, 0.28)',
      flexShrink: 0
    }}
  >
    <svg width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" fill="#ffffff" />
      <path
        d="M7.5 16.5a6.36 6.36 0 0 1 0-9"
        stroke="#fef08a"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M16.5 7.5a6.36 6.36 0 0 1 0 9"
        stroke="#fb923c"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M4.5 19.5a10.6 10.6 0 0 1 0-15"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M19.5 4.5a10.6 10.6 0 0 1 0 15"
        stroke="rgba(255,255,255,0.72)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  </div>
)
