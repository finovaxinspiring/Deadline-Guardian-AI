import React, { useMemo } from 'react';
import { Opportunity } from '@/types';
import { computeAnalytics } from '@/utils/analytics';
import { PRIORITY_META, TYPE_META, STATUS_META } from '@/utils/displayHelpers';

interface AnalyticsPanelProps {
  opportunities: Opportunity[];
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ opportunities }) => {
  const stats = useMemo(() => computeAnalytics(opportunities), [opportunities]);

  if (opportunities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4 animate-float">🔮</div>
        <p className="text-ghost-muted text-sm">Add some opportunities to see analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total" value={stats.total} icon="📋" color="text-ghost-white" />
        <KpiCard label="Active" value={stats.activeCount} icon="🔥" color="text-pumpkin" />
        <KpiCard label="Submitted" value={stats.submittedCount} icon="📤" color="text-moonbeam" />
        <KpiCard label="Accepted" value={stats.acceptedCount} icon="✅" color="text-cauldron" />
      </div>

      {/* Success rate + overdue */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Success rate arc */}
        <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
          <p className="text-xs text-ghost-muted uppercase tracking-wider font-semibold mb-3">Success Rate</p>
          <div className="flex items-center gap-4">
            <SuccessArc pct={stats.successRate} />
            <div className="text-xs text-ghost-dim space-y-1">
              <p><span className="text-moonbeam">{stats.submittedCount}</span> submitted</p>
              <p><span className="text-spook-purpleGlow">{stats.interviewCount}</span> interviewing</p>
              <p><span className="text-cauldron">{stats.acceptedCount}</span> accepted</p>
              <p className="text-ghost-dim mt-2 italic">
                {stats.successRate > 0 ? `${stats.successRate}% acceptance` : 'No decisions yet'}
              </p>
            </div>
          </div>
        </div>

        {/* Deadline windows */}
        <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
          <p className="text-xs text-ghost-muted uppercase tracking-wider font-semibold mb-3">Deadline Distribution</p>
          <div className="space-y-2">
            {stats.deadlineWindows.map(w => {
              const barPct = stats.total > 0 ? Math.round((w.count / stats.total) * 100) : 0;
              const isUrgent = w.label === 'Overdue' || w.label === '1-3 days';
              return (
                <div key={w.label} className="flex items-center gap-2 text-xs">
                  <span className="text-ghost-dim w-16 flex-shrink-0">{w.label}</span>
                  <div className="flex-1 bg-haunt-bg rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isUrgent ? 'bg-blood' : 'bg-spook-orange'
                      }`}
                      style={{ width: `${barPct}%` }}
                      role="progressbar"
                      aria-valuenow={w.count}
                      aria-valuemin={0}
                      aria-valuemax={stats.total}
                      aria-label={`${w.label}: ${w.count} opportunities`}
                    />
                  </div>
                  <span className={`w-5 text-right ${isUrgent ? 'text-blood' : 'text-ghost-muted'}`}>
                    {w.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Priority breakdown */}
      <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
        <p className="text-xs text-ghost-muted uppercase tracking-wider font-semibold mb-3">Priority Breakdown</p>
        <div className="space-y-3">
          {stats.priorityBreakdown.map(({ priority, count, pct }) => {
            const meta = PRIORITY_META[priority];
            return (
              <div key={priority} className="flex items-center gap-3">
                <span className="text-sm w-4">{meta.icon}</span>
                <span className={`text-xs w-16 ${meta.color}`}>{meta.label}</span>
                <div className="flex-1 bg-haunt-bg rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      priority === 'critical' ? 'bg-blood' :
                      priority === 'high' ? 'bg-pumpkin' :
                      priority === 'medium' ? 'bg-moonbeam' : 'bg-cauldron'
                    }`}
                    style={{ width: `${pct}%` }}
                    role="progressbar"
                    aria-valuenow={count}
                    aria-valuemin={0}
                    aria-valuemax={stats.total}
                    aria-label={`${meta.label}: ${count} opportunities, ${pct}%`}
                  />
                </div>
                <span className="text-xs text-ghost-dim w-8 text-right">{count}</span>
                <span className="text-xs text-ghost-dim w-8">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Type + Status side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* By type */}
        <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
          <p className="text-xs text-ghost-muted uppercase tracking-wider font-semibold mb-3">By Type</p>
          {stats.typeBreakdown.length === 0 ? (
            <p className="text-ghost-dim text-xs">No data</p>
          ) : (
            <div className="space-y-2">
              {stats.typeBreakdown.map(({ type, count, pct }) => {
                const meta = TYPE_META[type];
                return (
                  <div key={type} className="flex items-center gap-2 text-xs">
                    <span className="w-4">{meta.icon}</span>
                    <span className={`w-20 flex-shrink-0 ${meta.color}`}>{meta.label}</span>
                    <div className="flex-1 bg-haunt-bg rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-spook-orange rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-ghost-dim w-5 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* By status */}
        <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
          <p className="text-xs text-ghost-muted uppercase tracking-wider font-semibold mb-3">By Status</p>
          <div className="space-y-2">
            {stats.statusBreakdown
              .filter(s => s.count > 0)
              .map(({ status, count, pct }) => {
                const meta = STATUS_META[status];
                return (
                  <div key={status} className="flex items-center gap-2 text-xs">
                    <span className="w-4">{meta.icon}</span>
                    <span className={`w-20 flex-shrink-0 ${meta.color}`}>{meta.label}</span>
                    <div className="flex-1 bg-haunt-bg rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-spook-purpleGlow rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-ghost-dim w-5 text-right">{count}</span>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

interface KpiCardProps {
  label: string;
  value: number;
  icon: string;
  color: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, icon, color }) => (
  <div className="bg-haunt-card border border-haunt-border rounded-xl p-4 flex flex-col items-center gap-1">
    <span className="text-2xl" aria-hidden="true">{icon}</span>
    <span className={`text-2xl font-bold font-mono ${color}`}>{value}</span>
    <span className="text-xs text-ghost-dim">{label}</span>
  </div>
);

interface SuccessArcProps { pct: number }

const SuccessArc: React.FC<SuccessArcProps> = ({ pct }) => {
  // SVG arc: circle r=30, circumference ≈ 188.5
  const r = 30;
  const circ = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;

  return (
    <div className="relative w-20 h-20 flex-shrink-0" aria-label={`Success rate: ${pct}%`}>
      <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90" aria-hidden="true">
        {/* Background track */}
        <circle cx="40" cy="40" r={r} fill="none" stroke="#2d1f52" strokeWidth="8" />
        {/* Filled arc */}
        <circle
          cx="40" cy="40" r={r}
          fill="none"
          stroke="#4ade80"
          strokeWidth="8"
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold text-cauldron font-mono">{pct}%</span>
      </div>
    </div>
  );
};
