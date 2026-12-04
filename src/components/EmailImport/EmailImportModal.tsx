import React, { useState } from 'react';
import { ParsedOpportunity } from '@/types';
import { parseEmailText } from '@/utils/emailParser';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { PRIORITY_META, TYPE_META, STATUS_META, formatDeadlineDate } from '@/utils/displayHelpers';

interface EmailImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (parsed: ParsedOpportunity) => void;
}

const SAMPLE_EMAIL = `From: Google Careers <no-reply@google.com>
Subject: Google Software Engineer Internship — Application Deadline Approaching

Hi there,

We wanted to remind you that the application deadline for the Google Summer Internship Program is December 15, 2024.

This is an exciting opportunity to join Google as a software engineering intern for 12 weeks.

To apply, please:
- Submit your application at careers.google.com
- Attach your resume and GitHub profile
- Complete the online coding assessment
- Request two letters of recommendation

If you have questions, contact campus@google.com.

Best,
Google University Programs Team`;

export const EmailImportModal: React.FC<EmailImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [emailText, setEmailText] = useState('');
  const [parsed, setParsed] = useState<ParsedOpportunity | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseWarning, setParseWarning] = useState('');

  const handleClose = () => {
    setEmailText('');
    setParsed(null);
    setParseWarning('');
    onClose();
  };

  const handleParse = () => {
    if (!emailText.trim()) return;
    setIsParsing(true);
    setParseWarning('');

    // Run synchronously (no actual network calls)
    const result = parseEmailText(emailText);
    setParsed(result);

    const warnings: string[] = [];
    if (!result.title) warnings.push('title');
    if (!result.organization) warnings.push('organization');
    if (!result.deadline) warnings.push('deadline');
    if (warnings.length > 0) {
      setParseWarning(`Couldn't auto-detect: ${warnings.join(', ')}. Please fill in manually.`);
    }

    setIsParsing(false);
  };

  const handleImport = () => {
    if (!parsed) return;
    onImport(parsed);
    handleClose();
  };

  const loadSample = () => {
    setEmailText(SAMPLE_EMAIL);
    setParsed(null);
    setParseWarning('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import from Email"
      titleIcon="📧"
      size="lg"
    >
      <div className="space-y-5">
        {/* Instructions */}
        <div className="bg-haunt-bg border border-haunt-border rounded-lg p-3 text-xs text-ghost-muted space-y-1">
          <p className="font-semibold text-ghost-white">📋 How to use:</p>
          <ol className="list-decimal list-inside space-y-0.5">
            <li>Open an opportunity email in your mail client</li>
            <li>Select all and copy the text (Ctrl+A, Ctrl+C)</li>
            <li>Paste it into the box below</li>
            <li>Click "Parse Email" — we'll extract the details</li>
            <li>Review and edit before saving</li>
          </ol>
          <p className="text-spook-orange/80 mt-2">
            ⚠️ No real email access is used. All parsing is done locally.
          </p>
        </div>

        {/* Textarea */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-ghost-muted uppercase tracking-wider">
              Paste Email Text
            </label>
            <button
              onClick={loadSample}
              className="text-xs text-ghost-dim hover:text-spook-orange transition-colors"
            >
              Load sample email ↗
            </button>
          </div>
          <textarea
            value={emailText}
            onChange={e => { setEmailText(e.target.value); setParsed(null); }}
            placeholder="Paste email text here…&#10;&#10;From: recruiter@company.com&#10;Subject: Job Opportunity…"
            rows={8}
            className="w-full bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg px-3 py-2 text-sm
              placeholder:text-ghost-dim resize-none
              focus:outline-none focus:border-spook-orange transition-colors font-mono"
            aria-label="Email text input"
          />
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-ghost-dim">{emailText.length} characters</span>
            {emailText && (
              <button
                onClick={() => { setEmailText(''); setParsed(null); }}
                className="text-xs text-ghost-dim hover:text-blood transition-colors"
              >
                🗑️ Clear
              </button>
            )}
          </div>
        </div>

        {/* Parse button */}
        <Button
          variant="primary"
          size="md"
          onClick={handleParse}
          loading={isParsing}
          disabled={!emailText.trim()}
          icon="🧙"
          className="w-full"
        >
          Parse Email
        </Button>

        {/* Parse warning */}
        {parseWarning && (
          <div className="bg-yellow-950/50 border border-moonbeam/30 rounded-lg p-3 text-xs text-moonbeam">
            ⚠️ {parseWarning}
          </div>
        )}

        {/* Parsed preview */}
        {parsed && (
          <div className="border border-haunt-borderLight rounded-lg overflow-hidden animate-fade-in">
            <div className="bg-haunt-bg px-4 py-2 border-b border-haunt-border">
              <p className="text-xs font-semibold text-ghost-white">✅ Parsed Results — Review before importing</p>
            </div>
            <div className="p-4 space-y-3">
              <ParsedField label="Title" value={parsed.title} required />
              <ParsedField label="Organization" value={parsed.organization} required />
              <ParsedField
                label="Deadline"
                value={parsed.deadline ? formatDeadlineDate(parsed.deadline) : ''}
                required
              />

              <div className="flex flex-wrap gap-4">
                <div>
                  <span className="text-xs text-ghost-dim">Type: </span>
                  {parsed.type ? (
                    <span className={`text-xs ${TYPE_META[parsed.type].color}`}>
                      {TYPE_META[parsed.type].icon} {TYPE_META[parsed.type].label}
                    </span>
                  ) : (
                    <span className="text-xs text-ghost-dim">—</span>
                  )}
                </div>
                <div>
                  <span className="text-xs text-ghost-dim">Priority: </span>
                  {parsed.priority ? (
                    <span className={`text-xs ${PRIORITY_META[parsed.priority].color}`}>
                      {PRIORITY_META[parsed.priority].icon} {PRIORITY_META[parsed.priority].label}
                    </span>
                  ) : (
                    <span className="text-xs text-ghost-dim">—</span>
                  )}
                </div>
                <div>
                  <span className="text-xs text-ghost-dim">Status: </span>
                  {parsed.status ? (
                    <span className={`text-xs ${STATUS_META[parsed.status].color}`}>
                      {STATUS_META[parsed.status].icon} {STATUS_META[parsed.status].label}
                    </span>
                  ) : (
                    <span className="text-xs text-ghost-dim">—</span>
                  )}
                </div>
              </div>

              {Array.isArray(parsed.requiredActions) && parsed.requiredActions.length > 0 && (
                <div>
                  <p className="text-xs text-ghost-dim mb-1">Actions detected:</p>
                  <ul className="space-y-0.5">
                    {parsed.requiredActions.map((a, i) => (
                      <li key={i} className="text-xs text-ghost-muted flex items-start gap-1.5">
                        <span className="text-spook-orange">▸</span> {a}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2 border-t border-haunt-border">
          {parsed && (
            <Button variant="primary" onClick={handleImport} icon="✅">
              Import and Edit
            </Button>
          )}
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  );
};

const ParsedField: React.FC<{ label: string; value?: string; required?: boolean }> = ({
  label,
  value,
  required,
}) => (
  <div className="flex items-start gap-2">
    <span className="text-xs text-ghost-dim w-20 flex-shrink-0 mt-0.5">{label}:</span>
    {value ? (
      <span className="text-xs text-ghost-white">{value}</span>
    ) : (
      <span className={`text-xs ${required ? 'text-blood' : 'text-ghost-dim'}`}>
        {required ? '⚠️ Not detected' : '—'}
      </span>
    )}
  </div>
);
