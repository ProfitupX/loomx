import React from 'react';

export function AfterglowAsterisk({ color = '#F451A4', className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <path
        d="M50 6 C54 6, 56 26, 54 41 C65 29, 80 16, 86 22 C92 28, 76 42, 60 48 C77 50, 94 52, 94 58 C94 65, 76 64, 59 58 C73 70, 84 84, 78 90 C72 95, 58 80, 52 63 C50 80, 48 94, 42 94 C36 94, 38 78, 44 62 C31 75, 16 86, 11 80 C6 74, 21 59, 39 54 C22 52, 6 49, 6 43 C6 37, 23 39, 40 44 C26 32, 16 17, 22 12 C28 7, 42 22, 47 39 C46 22, 46 6, 50 6 Z"
        fill={color}
      />
    </svg>
  );
}

export function AcidSquiggleRibbon({ color = '#D2F836', className = 'w-32 h-24' }) {
  return (
    <svg viewBox="0 0 160 120" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 16 C52 6, 98 18, 108 32 C116 44, 44 58, 36 72 C28 86, 128 78, 144 98"
        stroke={color}
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NewDropCircularSticker({
  top = 'NEW',
  bottom = 'DROP',
  price = '₹999',
  bg = '#D2F836',
  className = 'w-20 h-20',
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shadow-md select-none ${className}`}
      style={{ backgroundColor: bg, color: '#141218' }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full animate-spin-slow" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(20,18,24,0.16)" strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span className="text-[9px] font-bold uppercase tracking-wider">{top}</span>
        <span className="font-serif italic text-xl font-bold my-0.5">{price}</span>
        <span className="text-[8px] font-bold uppercase tracking-widest opacity-70">{bottom}</span>
      </div>
    </div>
  );
}

export function AtelierSeal({
  top = 'Offer',
  main = '₹999',
  bottom = '₹1,199',
  className = '',
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none rounded-full border border-[#141218]/10 bg-[#D2F836] text-[#141218] shadow-lg ${className}`}
    >
      <div className="flex flex-col items-center justify-center text-center leading-none px-2">
        <span className="text-[10px] font-bold uppercase tracking-wider">{top}</span>
        <span className="font-serif italic text-xl sm:text-2xl font-bold tracking-tight my-0.5">
          {main}
        </span>
        <span className="text-[10px] text-[#141218]/60 line-through font-medium">{bottom}</span>
      </div>
    </div>
  );
}

export function RetroSparkle({ color = '#5E33B8', className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 3 C21.2 14 26 18.8 37 20 C26 21.2 21.2 26 20 37 C18.8 26 14 21.2 3 20 C14 18.8 18.8 14 20 3 Z"
        fill={color}
      />
    </svg>
  );
}

export function FineLineFlourish({ color = '#5E33B8', className = 'w-28 h-3' }) {
  return (
    <svg viewBox="0 0 160 16" fill="none" className={className} aria-hidden="true">
      <path
        d="M2 10 C38 2, 74 14, 112 6 C130 2, 146 6, 158 9"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VinylDisc({ className = 'w-24 h-24', accent = '#D2F836' }) {
  return (
    <svg viewBox="0 0 120 120" className={`animate-spin-slow ${className}`} aria-hidden="true">
      <circle cx="60" cy="60" r="57" fill="#1E1829" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="27" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <circle cx="60" cy="60" r="18" fill={accent} />
      <circle cx="60" cy="60" r="4.5" fill="#1E1829" />
    </svg>
  );
}

export function RetroCassetteIllustration({
  songTitle = 'Kanimaa (Retro)',
  person = 'Favorite Person',
  className = '',
}) {
  return (
    <div
      className={`relative rounded-2xl border border-[#141218]/10 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[#141218]/10 pb-2.5 mb-3">
        <span className="text-xs font-medium text-[#141218]/65">Side A • Personal Mix</span>
        <span className="text-xs font-semibold text-[#5E33B8] bg-[#EFE7FA] px-2.5 py-0.5 rounded-full">
          Loomx Mix
        </span>
      </div>
      <div className="rounded-xl border border-[#141218]/10 bg-[#FAF6F0] px-4 py-3">
        <div className="font-serif italic text-xl leading-tight text-[#141218] truncate">
          {songTitle}
        </div>
        <div className="text-xs text-[#141218]/65 mt-0.5 truncate">
          Shared with {person}
        </div>
        <div className="mt-3 flex items-center justify-between gap-2.5 bg-[#EFE7FA] rounded-lg px-3 py-2">
          <div className="w-5 h-5 rounded-full border border-[#5E33B8]/40 flex items-center justify-center animate-spin-slow">
            <div className="w-1.5 h-1.5 rounded-full bg-[#5E33B8]" />
          </div>
          <div className="flex-1 h-2 rounded-full bg-[#5E33B8]/15 overflow-hidden flex items-center px-1 gap-1">
            {[...Array(12)].map((_, idx) => (
              <span
                key={idx}
                className="flex-1 h-1 rounded-full"
                style={{ backgroundColor: idx < 8 ? '#5E33B8' : 'rgba(94,51,184,0.2)' }}
              />
            ))}
          </div>
          <div className="w-5 h-5 rounded-full border border-[#5E33B8]/40 flex items-center justify-center animate-spin-slow">
            <div className="w-1.5 h-1.5 rounded-full bg-[#5E33B8]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SoundWaveBars({ active = true, color = '#5E33B8', count = 16 }) {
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

export function WearablePulseBadge({ className = 'w-14 h-14', accent = '#5E33B8', lime = '#D2F836' }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <circle cx="36" cy="36" r="32" stroke={accent} strokeWidth="1.5" strokeDasharray="5 4" />
      <circle cx="36" cy="36" r="22" stroke={accent} strokeWidth="1.5" opacity="0.55" />
      <circle cx="36" cy="36" r="10" fill={lime} stroke="#141218" strokeWidth="1.5" />
      <path d="M36 4 V14 M36 58 V68 M4 36 H14 M58 36 H68" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function OpticPrismGraphic({ className = 'w-14 h-14', stroke = '#141218', accent = '#D2F836' }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <path d="M10 36 C18 20, 54 20, 62 36 C54 52, 18 52, 10 36 Z" stroke={stroke} strokeWidth="2" />
      <polygon points="36,18 50,36 36,54 22,36" fill={accent} stroke={stroke} strokeWidth="1.8" />
      <circle cx="36" cy="36" r="5" fill={stroke} />
    </svg>
  );
}

export function NeuralThreadMark({ className = 'w-14 h-14', stroke = '#5E33B8', dot = '#F451A4' }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <path d="M12 18 C28 18, 44 54, 60 54" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 54 C28 54, 44 18, 60 18" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 36 H60" stroke={stroke} strokeWidth="1.4" strokeDasharray="3 3" />
      <circle cx="36" cy="36" r="5" fill={dot} />
      <circle cx="12" cy="18" r="3" fill={stroke} />
      <circle cx="60" cy="54" r="3" fill={stroke} />
      <circle cx="12" cy="54" r="3" fill={stroke} />
      <circle cx="60" cy="18" r="3" fill={stroke} />
    </svg>
  );
}

export function ChromeStarburstStamp({ className = 'w-14 h-14', fill = '#D2F836' }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <path
        d="M36 4 L42 30 L68 36 L42 42 L36 68 L30 42 L4 36 L30 30 Z"
        fill={fill}
        stroke="#141218"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="36" r="4" fill="#141218" />
    </svg>
  );
}
