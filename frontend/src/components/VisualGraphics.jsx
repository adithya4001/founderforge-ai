import React from 'react';

/** Atmospheric Hero Banner Illustration (inspired by editorial landscape banner, mapped to dark indigo/emerald) */
export function HeroAtmosphereBanner({ startupName, companyType, mission, onStartChat, onOpenCompare }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-950 p-8 md:p-10 shadow-2xl">
      {/* Subtle Concentric Orbits & Neural Constellation SVG Artwork */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        viewBox="0 0 900 360"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="glowIndigo" cx="78%" cy="32%" r="48%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="glowEmerald" cx="20%" cy="85%" r="45%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="900" height="360" fill="url(#glowIndigo)" />
        <rect width="900" height="360" fill="url(#glowEmerald)" />
        <circle cx="720" cy="140" r="95" stroke="#818cf8" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="720" cy="140" r="155" stroke="#818cf8" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="720" cy="140" r="220" stroke="#34d399" strokeOpacity="0.09" strokeWidth="1" />
        {/* Constellation nodes */}
        <path d="M580 230 L660 155 L745 125 L815 170" stroke="#818cf8" strokeOpacity="0.3" strokeWidth="1" />
        <path d="M660 155 L710 75 L780 95" stroke="#34d399" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="580" cy="230" r="3.5" fill="#818cf8" fillOpacity="0.7" />
        <circle cx="660" cy="155" r="5" fill="#6366f1" />
        <circle cx="745" cy="125" r="4" fill="#34d399" />
        <circle cx="815" cy="170" r="3" fill="#818cf8" fillOpacity="0.6" />
        <circle cx="710" cy="75" r="3" fill="#34d399" fillOpacity="0.6" />
        <circle cx="780" cy="95" r="2.5" fill="#fbbf24" fillOpacity="0.65" />
      </svg>

      <div className="relative z-10 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-indigo-300/90">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          {companyType || 'B2B Startup'} · Persistent Hindsight Workspace
        </div>
        <h1 className="font-editorial text-4xl md:text-5xl text-slate-100 leading-[1.12] font-normal">
          A clearer path for <span className="text-indigo-300 italic">{startupName}</span>.
        </h1>
        <p className="text-sm text-slate-300/90 leading-relaxed max-w-xl font-light">
          {mission || 'Bring your vision, architecture constraints, and team skills together. Build step by step with an AI technical co-founder that never forgets.'}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={onStartChat}
            className="px-5 py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs font-medium tracking-wide transition shadow-lg shadow-indigo-950/60"
          >
            Chat with mentor →
          </button>
          <button
            onClick={onOpenCompare}
            className="px-5 py-2.5 rounded-full bg-slate-900/70 hover:bg-slate-800/80 border border-slate-700/80 text-slate-200 text-xs font-normal tracking-wide transition"
          >
            Compare Stateless vs. Hindsight
          </button>
        </div>
      </div>
    </div>
  );
}

/** Interactive SVG Donut Ring Gauge (inspired by 02:30 AQI ring) */
export function ReadinessRing({ score = 84, label = 'Readiness' }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={radius} stroke="#1e293b" strokeWidth="6" fill="none" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="url(#ringGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-editorial text-2xl text-slate-100 leading-none">{score}</span>
        <span className="text-[9px] uppercase tracking-[0.12em] text-slate-400 mt-1">{label}</span>
      </div>
    </div>
  );
}

/** Subtle Memory Pulse Sparkline Chart (inspired by 02:13 smooth trend lines) */
export function MemorySparkline({ count = 5 }) {
  return (
    <svg className="w-full h-14 overflow-visible" viewBox="0 0 240 56" fill="none">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M4 44 C 36 42, 54 28, 86 30 C 118 32, 142 16, 174 18 C 200 20, 218 8, 236 10 L 236 54 L 4 54 Z"
        fill="url(#sparkFill)"
      />
      <path
        d="M4 44 C 36 42, 54 28, 86 30 C 118 32, 142 16, 174 18 C 200 20, 218 8, 236 10"
        stroke="#818cf8"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="86" cy="30" r="2.5" fill="#818cf8" />
      <circle cx="174" cy="18" r="2.5" fill="#34d399" />
      <circle cx="236" cy="10" r="3.5" fill="#34d399" />
      <text x="4" y="12" fill="#94a3b8" fontSize="9" fontFamily="Inter, sans-serif">
        {count} active memory nodes synced
      </text>
    </svg>
  );
}

/** Minimalist Vector Illustration for Auth Left Panel */
export function AuthEditorialBackdrop() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-60" viewBox="0 0 600 700" fill="none" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="authGlow1" cx="25%" cy="20%" r="55%">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="authGlow2" cx="80%" cy="80%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="700" fill="url(#authGlow1)" />
      <rect width="600" height="700" fill="url(#authGlow2)" />
      <circle cx="140" cy="560" r="110" stroke="#818cf8" strokeOpacity="0.12" strokeWidth="1" />
      <circle cx="140" cy="560" r="180" stroke="#818cf8" strokeOpacity="0.09" strokeWidth="1" />
      <circle cx="140" cy="560" r="250" stroke="#34d399" strokeOpacity="0.07" strokeWidth="1" />
      <circle cx="140" cy="560" r="320" stroke="#818cf8" strokeOpacity="0.05" strokeWidth="1" />
    </svg>
  );
}
