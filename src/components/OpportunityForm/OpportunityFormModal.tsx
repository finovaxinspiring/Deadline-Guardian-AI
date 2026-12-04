import React, { useState, useEffect } from 'react';
import { Opportunity, OpportunityType, ApplicationStatus, Priority, ParsedOpportunity } from '@/types';
import { calculatePriority } from '@/utils/priorityCalculator';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';

interface OpportunityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>) => void | string;
  initial?: Opportunity | ParsedOpportunity | null;
  mode: 'create' | 'edit' | 'import';
}

const EMPTY_FORM = {
  title: '',
  organization: '',
  deadline: '',
  type: OpportunityType.OTHER,
  status: ApplicationStatus.NOT_STARTED,
  priority: Priority.LOW,
  isPriorityManual: false,
  description: '',
  requiredActions: [] as string[],
  sourceUrl: '',
  contactEmail: '',
  notes: '',
};

type FormData = typeof EMPTY_FORM;

export const OpportunityFormModal: React.FC<OpportunityFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initial,
  mode,
}) => {
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [newAction, setNewAction] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [saveError, setSaveError] = useState('');

  // Populate form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (initial) {
      // Convert ISO deadline to datetime-local format
      const dl = initial.deadline ? new Date(initial.deadline) : null;
      const deadlineLocal = dl && !isNaN(dl.getTime())
        ? new Date(dl.getTime() - dl.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
        : '';

      setForm({
        title: initial.title ?? '',
        organization: initial.organization ?? '',
        deadline: deadlineLocal,
        type: initial.type ?? OpportunityType.OTHER,
        status: initial.status ?? ApplicationStatus.NOT_STARTED,
        priority: initial.priority ?? Priority.LOW,
        isPriorityManual: initial.isPriorityManual ?? false,
        description: initial.description ?? '',
        requiredActions: Array.isArray(initial.requiredActions) ? [...initial.requiredActions] : [],
        sourceUrl: (initial as Opportunity).sourceUrl ?? '',
        contactEmail: (initial as Opportunity).contactEmail ?? '',
        notes: (initial as Opportunity).notes ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
    setNewAction('');
    setSaveError('');
  }, [isOpen, initial]);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm(prev => {
      const updated = { ...prev, [key]: value };
      // Auto-recalculate priority on deadline change
      if (key === 'deadline' && !updated.isPriorityManual && value) {
        updated.priority = calculatePriority(updated.deadline);
      }
      return updated;
    });
    setErrors(prev => ({ ...prev, [key]: undefined }));
    setSaveError('');
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.organization.trim()) e.organization = 'Organization is required';
    if (!form.deadline) e.deadline = 'Deadline is required';
    else if (!Number.isFinite(Date.parse(form.deadline))) e.deadline = 'Enter a valid deadline';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const isoDeadline = new Date(form.deadline).toISOString();
    const error = onSave({
      title: form.title.trim(),
      organization: form.organization.trim(),
      deadline: isoDeadline,
      type: form.type,
      status: form.status,
      priority: form.isPriorityManual ? form.priority : calculatePriority(isoDeadline),
      isPriorityManual: form.isPriorityManual,
      description: form.description.trim(),
      requiredActions: form.requiredActions.filter(a => a.trim()),
      sourceUrl: form.sourceUrl?.trim() || undefined,
      contactEmail: form.contactEmail?.trim() || undefined,
      notes: form.notes?.trim() || undefined,
    });
    if (error) setSaveError(error);
    else onClose();
  };

  const addAction = () => {
    if (!newAction.trim()) return;
    set('requiredActions', [...form.requiredActions, newAction.trim()]);
    setNewAction('');
  };

  const removeAction = (i: number) => {
    set('requiredActions', form.requiredActions.filter((_, idx) => idx !== i));
  };

  const TITLE_MAP = {
    create: 'Add Opportunity',
    edit: 'Edit Opportunity',
    import: 'Review Imported Opportunity',
  };

  const ICON_MAP = { create: '✨', edit: '✏️', import: '📧' };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={TITLE_MAP[mode]}
      titleIcon={ICON_MAP[mode]}
      size="lg"
    >
      <div className="space-y-5">
        {saveError && <p role="alert" className="text-sm text-blood">{saveError}</p>}
        {mode === 'import' && (
          <div className="bg-spook-orange/10 border border-spook-orange/30 rounded-lg p-3 text-xs text-ghost-muted">
            🧙 Auto-parsed from email. Review and edit before saving.
          </div>
        )}

        {/* Title */}
        <FormField label="Title *" inputId="opportunity-title" error={errors.title}>
          <input
            id="opportunity-title"
            type="text"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="e.g. Google Summer of Code 2026"
            className={INPUT_CLASS + (errors.title ? ' border-blood' : '')}
          />
        </FormField>

        {/* Organization */}
        <FormField label="Organization *" inputId="opportunity-organization" error={errors.organization}>
          <input
            id="opportunity-organization"
            type="text"
            value={form.organization}
            onChange={e => set('organization', e.target.value)}
            placeholder="e.g. Google, MIT, MLH"
            className={INPUT_CLASS + (errors.organization ? ' border-blood' : '')}
          />
        </FormField>

        {/* Deadline */}
        <FormField label="Deadline *" inputId="opportunity-deadline" error={errors.deadline}>
          <input
            id="opportunity-deadline"
            type="datetime-local"
            value={form.deadline}
            onChange={e => set('deadline', e.target.value)}
            className={INPUT_CLASS + ' [color-scheme:dark]' + (errors.deadline ? ' border-blood' : '')}
          />
        </FormField>

        {/* Type + Status */}
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Type">
            <select value={form.type} onChange={e => set('type', e.target.value as OpportunityType)} className={SELECT_CLASS}>
              <option value="job">💼 Job</option>
              <option value="internship">🎓 Internship</option>
              <option value="hackathon">⚡ Hackathon</option>
              <option value="competition">🏆 Competition</option>
              <option value="scholarship">📚 Scholarship</option>
              <option value="fellowship">🔬 Fellowship</option>
              <option value="other">📌 Other</option>
            </select>
          </FormField>

          <FormField label="Status">
            <select value={form.status} onChange={e => set('status', e.target.value as ApplicationStatus)} className={SELECT_CLASS}>
              <option value="not_started">⬜ Not Started</option>
              <option value="in_progress">🔄 In Progress</option>
              <option value="submitted">📤 Submitted</option>
              <option value="interview">🎙️ Interview</option>
              <option value="accepted">✅ Accepted</option>
              <option value="rejected">❌ Rejected</option>
              <option value="withdrawn">🚫 Withdrawn</option>
            </select>
          </FormField>
        </div>

        {/* Priority */}
        <FormField label="Priority">
          <div className="flex items-center gap-3">
            <select
              value={form.priority}
              onChange={e => { set('isPriorityManual', true); set('priority', e.target.value as Priority); }}
              className={SELECT_CLASS + ' flex-1'}
            >
              <option value="critical">🎃 Critical</option>
              <option value="high">🔥 High</option>
              <option value="medium">🌕 Medium</option>
              <option value="low">🕸️ Low</option>
            </select>
            {form.isPriorityManual && (
              <button
                onClick={() => {
                  set('isPriorityManual', false);
                  if (form.deadline) {
                    set('priority', calculatePriority(new Date(form.deadline).toISOString()));
                  }
                }}
                className="text-xs text-ghost-dim hover:text-spook-orange transition-colors whitespace-nowrap"
              >
                ↺ Auto
              </button>
            )}
          </div>
          {!form.isPriorityManual && (
            <p className="text-xs text-ghost-dim mt-1">Auto-calculated from deadline</p>
          )}
        </FormField>

        {/* Description */}
        <FormField label="Description">
          <textarea
            value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Describe the opportunity…"
            rows={3}
            className={INPUT_CLASS + ' resize-none'}
          />
        </FormField>

        {/* Required actions */}
        <FormField label="Required Actions">
          <div className="space-y-2">
            {form.requiredActions.map((action, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-spook-orange text-xs">▸</span>
                <span className="text-ghost-muted text-xs flex-1">{action}</span>
                <button
                  onClick={() => removeAction(i)}
                  className="text-blood hover:text-blood text-xs opacity-60 hover:opacity-100"
                  aria-label={`Remove action: ${action}`}
                >
                  ✕
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                type="text"
                value={newAction}
                onChange={e => setNewAction(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addAction(); } }}
                placeholder="Add required action…"
                className={INPUT_CLASS + ' flex-1 text-xs'}
              />
              <Button variant="outline" size="sm" onClick={addAction}>+ Add</Button>
            </div>
          </div>
        </FormField>

        {/* Optional fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Source URL">
            <input
              type="url"
              value={form.sourceUrl}
              onChange={e => set('sourceUrl', e.target.value)}
              placeholder="https://…"
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField label="Contact Email">
            <input
              type="email"
              value={form.contactEmail}
              onChange={e => set('contactEmail', e.target.value)}
              placeholder="recruiter@company.com"
              className={INPUT_CLASS}
            />
          </FormField>
        </div>

        {/* Notes */}
        <FormField label="Notes">
          <textarea
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            placeholder="Private notes (not visible to others)…"
            rows={2}
            className={INPUT_CLASS + ' resize-none'}
          />
        </FormField>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2 border-t border-haunt-border">
          <Button variant="primary" onClick={handleSave} icon="💾">
            {mode === 'edit' ? 'Save Changes' : 'Add Opportunity'}
          </Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  );
};

// Reusable form field wrapper
const FormField: React.FC<{ label: string; inputId?: string; error?: string; children: React.ReactNode }> = ({
  label, inputId, error, children,
}) => (
  <div>
    <label htmlFor={inputId} className="block text-xs font-semibold text-ghost-muted uppercase tracking-wider mb-1.5">
      {label}
    </label>
    {children}
    {error && <p className="text-blood text-xs mt-1">{error}</p>}
  </div>
);

const INPUT_CLASS =
  'w-full bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg px-3 py-2 text-sm ' +
  'placeholder:text-ghost-dim focus:outline-none focus:border-spook-orange transition-colors';

const SELECT_CLASS =
  'w-full bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg px-3 py-2 text-sm ' +
  'focus:outline-none focus:border-spook-orange transition-colors';
