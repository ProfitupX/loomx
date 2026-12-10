import React from 'react';

export function AtelierSeal({
  top = 'Special Offer',
  main = '₹999',
  bottom = '₹1,199',
  className = '',
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none rounded-full border border-[#191716]/15 bg-[#FAF7F1]/95 backdrop-blur-md text-[#191716] shadow-lg ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full">
        <circle
          cx="60"
          cy="60"
          r="53"
          fill="none"
          stroke="rgba(25,23,22,0.12)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="rgba(29,185,84,0.45)"
          strokeWidth="1.2"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none px-2">
        <span className="text-[10px] font-medium text-[#15803D]">{top}</span>
        <span className="font-serif italic text-xl sm:text-2xl font-semibold tracking-tight my-0.5 text-[#191716]">
          {main}
        </span>
        <span className="text-[10px] text-[#191716]/45 line-through">{bottom}</span>
      </div>
    </div>
  );
}

export function RetroSparkle({ color = '#1DB954', className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 3 C21.2 14 26 18.8 37 20 C26 21.2 21.2 26 20 37 C18.8 26 14 21.2 3 20 C14 18.8 18.8 14 20 3 Z"
        fill={color}
      />
    </svg>
  );
}

export function FineLineFlourish({ color = '#1DB954', className = 'w-28 h-3' }) {
  return (
    <svg viewBox="0 0 160 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2 10 C38 2, 74 14, 112 6 C130 2, 146 6, 158 9"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VinylDisc({ className = 'w-24 h-24', accent = '#1DB954' }) {
  return (
    <svg viewBox="0 0 120 120" className={`animate-spin-slow ${className}`} aria-hidden="true">
      <circle cx="60" cy="60" r="57" fill="#231F1D" stroke="rgba(25,23,22,0.18)" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="27" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="18" fill={accent} />
      <circle cx="60" cy="60" r="4.5" fill="#F6F1E8" />
    </svg>
  );
}

export function RetroCassetteIllustration({
  songTitle = 'Midnight Drive',
  person = 'Favorite Person',
  className = '',
}) {
  return (
    <div
      className={`relative rounded-2xl border border-[#191716]/12 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[#191716]/10 pb-2.5 mb-3">
        <span className="text-xs font-medium text-[#191716]/65">Side A • Personal Mix</span>
        <span className="text-xs font-medium text-[#15803D] bg-[#1DB954]/12 px-2.5 py-0.5 rounded-full">
          Loomx Edition
        </span>
      </div>
      <div className="rounded-xl border border-[#191716]/10 bg-[#FAF6EE] px-4 py-3">
        <div className="font-serif italic text-xl leading-tight text-[#191716] truncate">
          {songTitle}
        </div>
        <div className="text-xs text-[#191716]/65 mt-0.5 truncate">
          Shared with {person}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2.5 bg-[#EFE8DB] rounded-lg px-3 py-2">
          <div className="w-5 h-5 rounded-full border border-[#191716]/35 flex items-center justify-center animate-spin-slow">
            <div className="w-1.5 h-1.5 rounded-full bg-[#1DB954]" />
          </div>
          <div className="flex-1 h-2 rounded-full bg-[#191716]/10 overflow-hidden flex items-center px-1 gap-1">
            {[...Array(12)].map((_, idx) => (
              <span
                key={idx}
                className="flex-1 h-1 rounded-full"
                style={{ backgroundColor: idx < 8 ? '#1DB954' : 'rgba(25,23,22,0.15)' }}
              />
            ))}
          </div>
          <div className="w-5 h-5 rounded-full border border-[#191716]/35 flex items-center justify-center animate-spin-slow">
            <div className="w-1.5 h-1.5 rounded-full bg-[#1DB954]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SoundWaveBars({ active = true, color = '#1DB954', count = 16 }) {
  const heights = [36, 72, 48, 92, 62, 100, 42, 84, 56, 94, 40, 74, 88, 50, 90, 60];
  return (
    <div className="flex items-end gap-[2.5px] h-5" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`w-[2.5px] rounded-full ${active ? 'eq-bar' : ''}`}
          style={{
            height: `${heights[i % heights.length]}%`,
            backgroundColor: color,
            animationDelay: `${(i * 0.08).toFixed(2)}s`,
            opacity: active ? 1 : 0.35,
          }}
        />
      ))}
    </div>
  );
}

export function RetroGlobeWireframe({ className = 'w-5 h-5', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.5" />
      <ellipse cx="24" cy="24" rx="9" ry="20" stroke={color} strokeWidth="1.3" />
      <line x1="4" y1="24" x2="44" y2="24" stroke={color} strokeWidth="1.3" />
      <path d="M7 15 C14 18, 34 18, 41 15" stroke={color} strokeWidth="1.2" />
      <path d="M7 33 C14 30, 34 30, 41 33" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}
