import React, { useState, useEffect } from 'react';

interface HeaderStats {
  total: number;
  critical: number;
  submitted: number;
  accepted: number;
}

interface HeaderProps {
  stats?: HeaderStats;
}

export const Header: React.FC<HeaderProps> = ({ stats }) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="relative bg-haunt-card border-b border-haunt-border overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-950/50 via-haunt-card to-orange-950/30 pointer-events-none" />

      {/* Bat decorations */}
      <div className="absolute top-2 left-16 text-xl opacity-20 animate-float" aria-hidden="true">🦇</div>
      <div className="absolute top-1 right-10 text-xl opacity-20 animate-float" style={{ animationDelay: '1.2s' }} aria-hidden="true">🦇</div>
      <div className="absolute top-4 right-32 text-sm opacity-15 animate-float" style={{ animationDelay: '0.6s' }} aria-hidden="true">🦇</div>

      {/* Main header row */}
      <div className="relative max-w-7xl mx-auto px-4 pt-3 pb-2 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-3xl sm:text-4xl animate-flicker" aria-hidden="true">🎃</span>
          <div>
            <h1 className="font-spooky text-xl sm:text-2xl text-spook-orange leading-tight tracking-wide">
              Deadline Guardian
            </h1>
            <p className="text-xs text-ghost-muted font-mono hidden sm:block">
              <span className="text-spook-purpleGlow">AI-Powered</span> Opportunity Command Center
            </p>
          </div>
        </div>

        {/* Live clock — desktop only */}
        <div className="hidden lg:flex flex-col items-end flex-shrink-0">
          <span className="text-sm font-mono text-ghost-white">{timeStr}</span>
          <span className="text-xs text-ghost-dim">{dateStr}</span>
        </div>
      </div>

      {/* Stats bar — only when data exists */}
      {stats && stats.total > 0 && (
        <div className="relative max-w-7xl mx-auto px-4 pb-2 flex flex-wrap items-center gap-x-6 gap-y-1">
          <StatChip label="Total" value={stats.total} color="text-ghost-muted" />
          <StatChip label="Critical" value={stats.critical} color="text-blood" urgent={stats.critical > 0} />
          <StatChip label="Submitted" value={stats.submitted} color="text-moonbeam" />
          <StatChip label="Accepted" value={stats.accepted} color="text-cauldron" />
          <span className="ml-auto text-xs text-ghost-dim hidden sm:block">Kiroween 2026 🏆</span>
        </div>
      )}

      {/* Orange gradient bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-spook-orange/40 to-transparent" />
    </header>
  );
};

interface StatChipProps {
  label: string;
  value: number;
  color: string;
  urgent?: boolean;
}

const StatChip: React.FC<StatChipProps> = ({ label, value, color, urgent }) => (
  <div className="flex items-center gap-1.5 text-xs" aria-label={`${label}: ${value}`}>
    <span className={`font-bold font-mono text-sm ${color} ${urgent ? 'animate-pulse-glow' : ''}`}>
      {value}
    </span>
    <span className="text-ghost-dim">{label}</span>
  </div>
);
