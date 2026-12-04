import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-haunt-border bg-haunt-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ghost-dim">
        <div className="flex items-center gap-2">
          <span>🎃</span>
          <span>Deadline Guardian AI</span>
          <span>·</span>
          <span>Kiroween 2026 — Costume Contest</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Built with Kiro</span>
          <span className="text-spook-orange">⚡</span>
          <span>MIT License</span>
        </div>
      </div>
    </footer>
  );
};
