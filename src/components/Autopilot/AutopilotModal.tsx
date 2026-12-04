import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Opportunity, AutopilotResult, AutopilotScanStats, ParsedOpportunity } from '@/types';
import { detectDuplicate, runAutopilotScan, generateActionRecommendations, toBatchOpportunity, MAX_AUTOPILOT_TEXT_LENGTH } from '@/utils/autopilot';
import { PRIORITY_META, TYPE_META, formatDeadlineDate } from '@/utils/displayHelpers';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';

interface AutopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportBatch: (items: ParsedOpportunity[]) => number;
  onImportSingle: (item: ParsedOpportunity, onSaved: (opportunity: Opportunity) => void) => void;
  onViewDashboard: () => void;
  existingOpportunities: Opportunity[];
}

type Step = 'input' | 'review' | 'done';

const SAMPLE_TEXTS = [
  {
    label: 'Google Internship',
    text: `From: Google Careers <careers@google.com>
Subject: Google SWE Internship

Hi,
The deadline to apply for the Google Software Engineering Internship is tomorrow.

Please:
- Submit application at careers.google.com
- Complete the coding challenge
- Attach your resume`,
  },
  {
    label: 'HackMIT',
    text: `From: HackMIT Team <team@hackmit.org>
Subject: HackMIT Registration

Registration for HackMIT closes in 5 days.
- Complete the application form
- Submit your GitHub profile
- Select your preferred track`,
  },
  {
    label: 'NSF Fellowship',
    text: `From: NSF GRFP <grfp@nsf.gov>
Subject: NSF Graduate Research Fellowship

The NSF GRFP application deadline is in 2 weeks.
- Write Personal Statement (3 pages)
- Write Research Statement (2 pages)
- Request 3 reference letters`,
  },
  {
    label: 'Scholarship',
    text: `From: Lantern Foundation <awards@example.org>
Subject: Lantern Foundation Scholarship

Applications are due in 10 days.
- Submit your personal statement
- Upload a transcript`,
  },
  {
    label: 'Design Contest',
    text: `From: Midnight Studio <contest@example.org>
Subject: Midnight Design Contest

Entries close in 3 weeks.
- Submit two portfolio pieces
- Complete the entry form`,
  },
];

export const AutopilotModal: React.FC<AutopilotModalProps> = ({
  isOpen,
  onClose,
  onImportBatch,
  onImportSingle,
  onViewDashboard,
  existingOpportunities,
}) => {
  const [step, setStep] = useState<Step>('input');
  const [rawText, setRawText] = useState('');
  const [results, setResults] = useState<AutopilotResult[]>([]);
  const [stats, setStats] = useState<AutopilotScanStats | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [importedIds, setImportedIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const fileReader = useRef<FileReader | null>(null);
  const pendingScan = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (pendingScan.current !== null) clearTimeout(pendingScan.current);
    fileReader.current?.abort();
  }, []);

  const remainingResults = useMemo(
    () => results.filter(result => !importedIds.includes(result.id)),
    [results, importedIds],
  );
  const recommendations = useMemo(
    () => generateActionRecommendations(remainingResults, existingOpportunities),
    [remainingResults, existingOpportunities],
  );

  const handleClose = () => {
    if (pendingScan.current !== null) clearTimeout(pendingScan.current);
    pendingScan.current = null;
    fileReader.current?.abort();
    fileReader.current = null;
    setIsReadingFile(false);
    setIsScanning(false);
    setStep('input');
    setRawText('');
    setResults([]);
    setStats(null);
    setImportedCount(0);
    setImportedIds([]);
    setError('');
    onClose();
  };

  const handleScan = () => {
    if (!rawText.trim() || pendingScan.current !== null || isReadingFile) return;
    setError('');
    setIsScanning(true);
    pendingScan.current = setTimeout(() => {
      pendingScan.current = null;
      try {
        const scan = runAutopilotScan(rawText, existingOpportunities);
        setResults(scan.results);
        setStats(scan.stats);
        setImportedIds([]);
        setStep('review');
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to scan this email text.');
      } finally {
        setIsScanning(false);
      }
    }, 0);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.(?:txt|text|eml)$/i.test(file.name) || file.size > MAX_AUTOPILOT_TEXT_LENGTH) {
      setError('Choose a .txt or .eml file no larger than 250 KB.');
      return;
    }
    setError('');
    setIsReadingFile(true);
    const reader = new FileReader();
    fileReader.current = reader;
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.trim()) setRawText(reader.result);
      else setError('This file contains no readable email text.');
    };
    reader.onerror = () => setError('Could not read the file. Try again or paste the email text.');
    reader.onloadend = () => {
      if (fileReader.current !== reader) return;
      fileReader.current = null;
      setIsReadingFile(false);
    };
    reader.readAsText(file);
  };

  const toggleSelect = (id: string) => {
    setResults(prev => prev.map(r => r.id === id && !r.isDuplicate && toBatchOpportunity(r.parsed)
      ? { ...r, selected: !r.selected }
      : r));
  };

  const selectAll = () => setResults(prev => prev.map(r => ({
    ...r,
    selected: !r.isDuplicate && !!toBatchOpportunity(r.parsed),
  })));
  const deselectAll = () => setResults(prev => prev.map(r => ({ ...r, selected: false })));

  const handleImportSelected = () => {
    const selected = remainingResults.filter(r => r.selected && !r.isDuplicate).map(r => r.parsed);
    if (selected.length === 0) return;
    setImportedCount(onImportBatch(selected));
    setStep('done');
  };

  const editResult = (result: AutopilotResult) => {
    if (result.isDuplicate) return;
    onImportSingle(result.parsed, saved => {
      setImportedIds(prev => [...prev, result.id]);
      setResults(prev => prev.map(row => {
        if (row.id === result.id || row.isDuplicate) return row;
        const duplicate = detectDuplicate(row.parsed, [saved]);
        return duplicate.isDuplicate ? { ...row, ...duplicate, selected: false } : row;
      }));
    });
  };

  const selectedCount = remainingResults.filter(r => r.selected).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Email Autopilot"
      titleIcon="⚡"
      size="xl"
    >
      {error && <p role="alert" className="mb-3 text-sm text-blood">{error}</p>}
      {step === 'input' && (
        <InputStep
          rawText={rawText}
          setRawText={setRawText}
          isScanning={isScanning}
          isReadingFile={isReadingFile}
          onScan={handleScan}
          onFileUpload={handleFileUpload}
          onClose={handleClose}
        />
      )}

      {step === 'review' && stats && (
        <ReviewStep
          results={remainingResults}
          stats={{ ...stats, duplicates: results.filter(result => result.isDuplicate).length }}
          importedCount={importedIds.length}
          recommendations={recommendations}
          selectedCount={selectedCount}
          onToggle={toggleSelect}
          onSelectAll={selectAll}
          onDeselectAll={deselectAll}
          onImport={handleImportSelected}
          onImportSingle={editResult}
          onBack={() => setStep('input')}
          onClose={handleClose}
          onViewDashboard={() => { handleClose(); onViewDashboard(); }}
        />
      )}

      {step === 'done' && (
        <DoneStep count={importedCount + importedIds.length} onClose={() => { handleClose(); onViewDashboard(); }} />
      )}
    </Modal>
  );
};

// ─── Step: Input ─────────────────────────────────────────────────────────────

interface InputStepProps {
  rawText: string;
  setRawText: React.Dispatch<React.SetStateAction<string>>;
  isScanning: boolean;
  isReadingFile: boolean;
  onScan: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClose: () => void;
}

const InputStep: React.FC<InputStepProps> = ({ rawText, setRawText, isScanning, isReadingFile, onScan, onFileUpload, onClose }) => (
  <div className="space-y-4">
    {/* Explanation */}
    <div className="bg-haunt-bg border border-haunt-border rounded-lg p-3 text-xs text-ghost-muted space-y-2">
      <p className="text-ghost-white font-semibold">⚡ Autopilot scans your email text and extracts all opportunities at once.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
        <p>✓ Paste one or multiple emails</p>
        <p>✓ Upload a plain-text .txt or .eml file</p>
        <p>✓ Confidence scoring per field</p>
        <p>✓ Duplicate detection</p>
        <p>✓ Deadline priority analysis</p>
        <p>✓ Required action extraction</p>
      </div>
      <p className="text-spook-orange/80">⚠️ All processing is local — no network calls.</p>
    </div>

    {/* File upload */}
    <div className="flex flex-wrap items-center gap-3">
      <label className="cursor-pointer">
        <input
          type="file"
          accept=".txt,.eml,.text"
          onChange={onFileUpload}
          disabled={isScanning || isReadingFile}
          className="sr-only peer"
          aria-label="Upload .txt or .eml file"
        />
        <span className="inline-flex items-center gap-2 px-3 py-2 bg-haunt-bg border border-haunt-border hover:border-spook-orange text-ghost-muted hover:text-ghost-white text-xs rounded-lg transition-all cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-spook-orange">
          {isReadingFile ? 'Reading file…' : '📎 Upload .txt / .eml file'}
        </span>
      </label>
      <span className="text-ghost-dim text-xs">or paste below</span>
      <div className="flex flex-wrap gap-2 sm:ml-auto" aria-label="Synthetic sample emails">
        {SAMPLE_TEXTS.map(s => (
          <button
            key={s.label}
            disabled={isScanning || isReadingFile}
            onClick={() => setRawText(prev => prev ? prev + '\n\n' + s.text : s.text)}
            className="text-xs text-ghost-dim hover:text-spook-orange transition-colors px-2 py-1 rounded border border-haunt-border hover:border-spook-orange"
          >
            + {s.label}
          </button>
        ))}
      </div>
    </div>

    {/* Textarea */}
    <div>
      <div className="flex items-center justify-between mb-1">
        <label htmlFor="autopilot-email-text" className="text-xs font-semibold text-ghost-muted uppercase tracking-wider">
          Email text to scan
        </label>
        {rawText && (
          <button onClick={() => setRawText('')} className="text-xs text-ghost-dim hover:text-blood transition-colors">
            🗑️ Clear
          </button>
        )}
      </div>
      <textarea
        id="autopilot-email-text"
        disabled={isScanning || isReadingFile}
        value={rawText}
        onChange={e => setRawText(e.target.value)}
        placeholder={'Paste email text here — multiple emails work too.\n\nFrom: recruiter@company.com\nSubject: Exciting Opportunity…'}
        rows={10}
        className="w-full bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg px-3 py-2 text-sm
          placeholder:text-ghost-dim resize-none font-mono
          focus:outline-none focus:border-spook-orange transition-colors"
        aria-describedby="autopilot-text-limit"
      />
      <p id="autopilot-text-limit" className="text-xs text-ghost-dim mt-1">
        {rawText.length.toLocaleString()} / 250,000 characters · Up to 100 emails
      </p>
    </div>

    <div className="flex items-center gap-3 pt-2 border-t border-haunt-border">
      <Button
        variant="primary"
        onClick={onScan}
        loading={isScanning}
        disabled={!rawText.trim() || isReadingFile}
        icon="⚡"
        className="w-full sm:w-auto"
      >
        {isScanning ? 'Scanning…' : 'Scan for Opportunities'}
      </Button>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
    </div>
  </div>
);

// ─── Step: Review ─────────────────────────────────────────────────────────────

interface ReviewStepProps {
  results: AutopilotResult[];
  stats: AutopilotScanStats;
  importedCount: number;
  recommendations: string[];
  selectedCount: number;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onImport: () => void;
  onImportSingle: (item: AutopilotResult) => void;
  onBack: () => void;
  onClose: () => void;
  onViewDashboard: () => void;
}

const ReviewStep: React.FC<ReviewStepProps> = ({
  results, stats, importedCount, recommendations, selectedCount,
  onToggle, onSelectAll, onDeselectAll, onImport, onImportSingle, onBack, onClose, onViewDashboard,
}) => (
  <div className="space-y-4">
    {/* Scan stats */}
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
      {[
        { label: 'Found', value: stats.totalSegments, color: 'text-ghost-white' },
        { label: 'Parsed', value: stats.parsed, color: 'text-spook-orange' },
        { label: 'Duplicates', value: stats.duplicates, color: 'text-blood' },
        { label: 'With Deadline', value: stats.withDeadline, color: 'text-moonbeam' },
        { label: 'With Actions', value: stats.withActions, color: 'text-cauldron' },
        { label: 'Low Conf.', value: stats.lowConfidence, color: 'text-ghost-dim' },
      ].map(s => (
        <div key={s.label} className="bg-haunt-bg border border-haunt-border rounded-lg p-2 text-center">
          <p className={`text-lg font-bold font-mono ${s.color}`}>{s.value}</p>
          <p className="text-xs text-ghost-dim leading-tight">{s.label}</p>
        </div>
      ))}
    </div>

    {stats.unsupported > 0 && (
      <p role="status" className="text-xs text-moonbeam">
        Skipped {stats.unsupported} encoded, multipart, or non-plain-text email{stats.unsupported !== 1 ? 's' : ''}.
        Paste the readable message text to scan {stats.unsupported === 1 ? 'it' : 'them'}.
      </p>
    )}
    {stats.parsed === 0 && <p role="status" className="text-sm text-ghost-muted">No opportunity details found. Go back to review your email text.</p>}
    {importedCount > 0 && <p role="status" className="text-sm text-cauldron">{importedCount} imported individually.</p>}

    {/* Recommendations */}
    {recommendations.length > 0 && (
      <div className="bg-spook-orange/10 border border-spook-orange/30 rounded-lg p-3 space-y-1">
        <p className="text-xs font-semibold text-spook-orange mb-1">🎯 Prioritized Actions</p>
        {recommendations.map((rec, i) => (
          <p key={i} className="text-xs text-ghost-muted flex items-start gap-1.5">
            <span className="text-spook-orange flex-shrink-0">{i + 1}.</span> {rec}
          </p>
        ))}
      </div>
    )}

    {/* Select controls */}
    {results.length > 0 && <div className="flex flex-wrap items-center gap-3">
      <p role="status" className="text-xs text-ghost-muted">
        <span className="text-ghost-white font-semibold">{selectedCount}</span> selected for import
      </p>
      <button onClick={onSelectAll} className="text-xs text-ghost-dim hover:text-spook-orange transition-colors">Select all ready</button>
      <button onClick={onDeselectAll} className="text-xs text-ghost-dim hover:text-blood transition-colors">Deselect all</button>
    </div>}

    {/* Results list */}
    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
      {results.map(result => (
        <AutopilotResultCard
          key={result.id}
          result={result}
          onToggle={() => onToggle(result.id)}
          onImportSingle={() => onImportSingle(result)}
        />
      ))}
    </div>

    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-haunt-border">
      <Button
        variant="primary"
        onClick={onImport}
        disabled={selectedCount === 0}
        icon="✅"
      >
        Import {selectedCount > 0 ? `${selectedCount} ` : ''}Selected
      </Button>
      {importedCount > 0 && <Button variant="secondary" onClick={onViewDashboard}>View Dashboard</Button>}
      <Button variant="secondary" onClick={onBack}>← Back</Button>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
    </div>
  </div>
);

// ─── Result Card ──────────────────────────────────────────────────────────────

interface AutopilotResultCardProps {
  result: AutopilotResult;
  onToggle: () => void;
  onImportSingle: () => void;
}

const AutopilotResultCard: React.FC<AutopilotResultCardProps> = ({ result, onToggle, onImportSingle }) => {
  const { parsed, confidence, isDuplicate, selected } = result;
  const needsEdit = !toBatchOpportunity(parsed);
  const overall = confidence.overall;
  const confColor = overall >= 70 ? 'text-cauldron' : overall >= 40 ? 'text-moonbeam' : 'text-blood';
  const confLabel = overall >= 70 ? 'High' : overall >= 40 ? 'Medium' : 'Low';

  return (
    <div
      className={`
        relative border rounded-lg p-3 transition-all duration-150
        ${selected ? 'border-spook-orange bg-spook-orange/5' : 'border-haunt-border bg-haunt-bg'}
        ${isDuplicate ? 'opacity-60' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          disabled={isDuplicate || needsEdit}
          className="mt-1 w-4 h-4 accent-orange-500 flex-shrink-0"
          aria-label={`Select ${parsed.title ?? 'opportunity'} for import`}
        />

        <div className="flex-1 min-w-0 space-y-1">
          {/* Title */}
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-ghost-white truncate">
              {parsed.title || <span className="text-ghost-dim italic">Title not detected</span>}
            </p>
            {/* Confidence badge */}
            <span className={`text-xs flex-shrink-0 font-mono ${confColor}`} aria-label={`Parse confidence: ${overall}%`}>
              {overall}% {confLabel}
            </span>
          </div>

          {/* Org + deadline */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-ghost-dim">
            {parsed.organization && <span>🏢 {parsed.organization}</span>}
            {parsed.deadline && (
              <span className="text-moonbeam">⏰ {formatDeadlineDate(parsed.deadline)}</span>
            )}
            {!parsed.deadline && <span className="text-blood">⏰ No deadline detected</span>}
          </div>

          {/* Type + priority badges */}
          <div className="flex flex-wrap items-center gap-2">
            {parsed.type && (
              <span className={`text-xs px-1.5 py-0.5 rounded bg-haunt-card border border-haunt-border ${TYPE_META[parsed.type].color}`}>
                {TYPE_META[parsed.type].icon} {TYPE_META[parsed.type].label}
              </span>
            )}
            {parsed.priority && (
              <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_META[parsed.priority].bgColor} ${PRIORITY_META[parsed.priority].color} border ${PRIORITY_META[parsed.priority].borderColor}`}>
                {PRIORITY_META[parsed.priority].icon} {PRIORITY_META[parsed.priority].label}
              </span>
            )}
            {isDuplicate && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-red-950 border border-blood text-blood">
                ⚠️ Likely duplicate
              </span>
            )}
            {!isDuplicate && needsEdit && <span className="text-xs text-moonbeam">Edit required fields to import</span>}
          </div>

          {/* Confidence detail pills */}
          <div className="flex flex-wrap gap-1 mt-1">
            {[
              { label: 'Title', f: confidence.title },
              { label: 'Org', f: confidence.organization },
              { label: 'Deadline', f: confidence.deadline },
              { label: 'Actions', f: confidence.actions },
            ].map(({ label, f }) => (
              <span
                key={label}
                className={`text-xs px-1.5 py-0.5 rounded-full border ${
                  f.detected ? 'border-haunt-border text-ghost-dim' : 'border-blood/40 text-blood/60'
                }`}
                title={`${label}: ${f.source} (${f.score}%)`}
              >
                {f.detected ? '✓' : '✗'} {label}
              </span>
            ))}
          </div>

          {/* Actions preview */}
          {parsed.requiredActions && parsed.requiredActions.length > 0 && (
            <details className="text-xs text-ghost-muted">
              <summary className="cursor-pointer">📋 {parsed.requiredActions.length} action{parsed.requiredActions.length !== 1 ? 's' : ''} detected</summary>
              <ul className="list-disc pl-5 break-words">
                {parsed.requiredActions.map(action => <li key={action}>{action}</li>)}
              </ul>
            </details>
          )}
        </div>

        {/* Import single button */}
        {!isDuplicate && <button
          onClick={onImportSingle}
          className="flex-shrink-0 text-xs text-ghost-dim hover:text-spook-orange transition-colors p-1 rounded"
          aria-label={`Edit and import ${parsed.title || 'opportunity'}`}
          title="Import and edit individually"
        >
          ✏️
        </button>}
      </div>
    </div>
  );
};

// ─── Step: Done ───────────────────────────────────────────────────────────────

const DoneStep: React.FC<{ count: number; onClose: () => void }> = ({ count, onClose }) => (
  <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
    <div className="text-5xl animate-float">🎃</div>
    <div>
      <p className="text-lg font-semibold text-ghost-white">
        {count > 0 ? `${count} opportunit${count !== 1 ? 'ies' : 'y'} imported!` : 'No new opportunities imported'}
      </p>
      {count > 0 && <p className="text-xs text-ghost-dim mt-1">Your imported opportunities are on the dashboard.</p>}
    </div>
    <Button variant="primary" onClick={onClose}>View Dashboard</Button>
  </div>
);
