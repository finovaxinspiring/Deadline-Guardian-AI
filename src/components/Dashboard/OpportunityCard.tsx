import React, { useState } from 'react';
import { Opportunity } from '@/types';
import { PRIORITY_META, TYPE_META, STATUS_META, formatDeadlineDate } from '@/utils/displayHelpers';
import { useCountdown } from '@/hooks/useCountdown';
import { Button } from '@/components/common/Button';

interface OpportunityCardProps {
  opportunity: Opportunity;
  onEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Opportunity['status']) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opportunity,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const [expanded, setExpanded] = useState(false);
  const countdown = useCountdown(opportunity.deadline);
  const priorityMeta = PRIORITY_META[opportunity.priority];
  const typeMeta = TYPE_META[opportunity.type];
  const statusMeta = STATUS_META[opportunity.status];

  const handleDelete = () => {
    if (window.confirm(`Delete "${opportunity.title}"? This cannot be undone.`)) {
      onDelete(opportunity.id);
    }
  };

  return (
    <article
      className={`
        relative bg-haunt-card border rounded-xl p-4
        transition-all duration-300 hover:-translate-y-0.5
        hover:shadow-card-hover animate-fade-in
        ${priorityMeta.borderColor} border
        ${countdown.isOverdue ? 'opacity-75' : ''}
      `}
    >
      {/* Priority glow on critical/high */}
      {(opportunity.priority === 'critical' || opportunity.priority === 'high') && (
        <div
          className={`absolute inset-0 rounded-xl opacity-5 pointer-events-none ${
            opportunity.priority === 'critical' ? 'bg-blood' : 'bg-pumpkin'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Demo badge */}
      {opportunity.isDemo && (
        <span className="absolute top-2 right-2 text-xs bg-haunt-bg text-ghost-dim px-1.5 py-0.5 rounded font-mono">
          demo
        </span>
      )}

      {/* Top badges row */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {opportunity.source === 'email' && (
          <span className="text-xs px-2 py-0.5 rounded-full border border-haunt-border text-ghost-muted">From email</span>
        )}
        {/* Priority */}
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${priorityMeta.color} ${priorityMeta.bgColor} ${priorityMeta.borderColor}`}
          aria-label={`Priority: ${priorityMeta.label}`}
        >
          {priorityMeta.icon} {priorityMeta.label}
        </span>

        {/* Type */}
        <span className={`text-xs px-2 py-0.5 rounded-full bg-haunt-bg border border-haunt-border ${typeMeta.color}`}>
          {typeMeta.icon} {typeMeta.label}
        </span>

        {/* Status */}
        <span className={`text-xs px-2 py-0.5 rounded-full border border-haunt-border ${statusMeta.bgColor} ${statusMeta.color}`}>
          {statusMeta.icon} {statusMeta.label}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-ghost-white font-semibold text-sm leading-snug mb-1 pr-6">
        {opportunity.title}
      </h3>

      {/* Organization */}
      <p className="text-ghost-muted text-xs mb-3">
        🏢 {opportunity.organization}
      </p>

      {/* Countdown */}
      <div
        className={`flex items-center gap-2 text-xs font-mono mb-3 ${
          countdown.isOverdue
            ? 'text-blood'
            : opportunity.priority === 'critical'
            ? 'text-blood animate-pulse-glow'
            : opportunity.priority === 'high'
            ? 'text-pumpkin'
            : 'text-moonbeam'
        }`}
        aria-live="polite"
        aria-label={`Deadline: ${countdown.label}`}
      >
        <span>⏰</span>
        <span>{countdown.label}</span>
        <span className="text-ghost-dim ml-auto">{formatDeadlineDate(opportunity.deadline)}</span>
      </div>

      {/* Quick status change */}
      <div className="mb-3">
        <select
          value={opportunity.status}
          onChange={e => onStatusChange(opportunity.id, e.target.value as Opportunity['status'])}
          className="w-full text-xs bg-haunt-bg border border-haunt-border text-ghost-muted rounded px-2 py-1 focus:outline-none focus:border-spook-orange"
          aria-label="Update application status"
        >
          <option value="not_started">⬜ Not Started</option>
          <option value="in_progress">🔄 In Progress</option>
          <option value="submitted">📤 Submitted</option>
          <option value="interview">🎙️ Interview</option>
          <option value="accepted">✅ Accepted</option>
          <option value="rejected">❌ Rejected</option>
          <option value="withdrawn">🚫 Withdrawn</option>
        </select>
      </div>

      {/* Expandable details */}
      {(opportunity.requiredActions.length > 0 || opportunity.description) && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-ghost-dim hover:text-spook-orange transition-colors mb-2 flex items-center gap-1"
          aria-expanded={expanded}
        >
          <span>{expanded ? '▾' : '▸'}</span>
          <span>{expanded ? 'Hide details' : `Show details (${opportunity.requiredActions.length} actions)`}</span>
        </button>
      )}

      {expanded && (
        <div className="border-t border-haunt-border pt-3 mt-1 space-y-3 animate-fade-in">
          {opportunity.description && (
            <p className="text-xs text-ghost-muted leading-relaxed line-clamp-4">
              {opportunity.description}
            </p>
          )}

          {opportunity.requiredActions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-ghost-white mb-1">📋 Required Actions</p>
              <ul className="space-y-1">
                {opportunity.requiredActions.map((action, i) => (
                  <li key={i} className="text-xs text-ghost-muted flex items-start gap-1.5">
                    <span className="text-spook-orange mt-0.5">▸</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {opportunity.notes && (
            <div className="bg-haunt-bg rounded p-2">
              <p className="text-xs text-ghost-dim italic">{opportunity.notes}</p>
            </div>
          )}

          {opportunity.sourceUrl && (
            <a
              href={opportunity.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-spook-orange hover:text-spook-orangeLight underline flex items-center gap-1"
              aria-label="Open opportunity link in new tab"
            >
              🔗 Visit opportunity
            </a>
          )}
        </div>
      )}

      {/* Card actions */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-haunt-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(opportunity)}
          icon="✏️"
          aria-label={`Edit ${opportunity.title}`}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          icon="🗑️"
          aria-label={`Delete ${opportunity.title}`}
          className="text-blood hover:text-blood hover:bg-red-950"
        >
          Delete
        </Button>
      </div>
    </article>
  );
};
