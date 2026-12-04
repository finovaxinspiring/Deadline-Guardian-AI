// Core enums

export enum OpportunityType {
  JOB = 'job',
  INTERNSHIP = 'internship',
  HACKATHON = 'hackathon',
  COMPETITION = 'competition',
  SCHOLARSHIP = 'scholarship',
  FELLOWSHIP = 'fellowship',
  OTHER = 'other',
}

export enum ApplicationStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  SUBMITTED = 'submitted',
  INTERVIEW = 'interview',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export enum Priority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

// Core data model
export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  deadline: string; // ISO 8601
  type: OpportunityType;
  status: ApplicationStatus;
  priority: Priority;
  description: string;
  requiredActions: string[];
  sourceUrl?: string;
  contactEmail?: string;
  notes?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  isPriorityManual: boolean;
  isDemo?: boolean;
  source?: 'email';
}

// Storage schema
export interface StoredData {
  version: string;
  opportunities: Opportunity[];
  lastModified: string;
}

// Filter state
export type DeadlineRange = 'all' | 'week' | 'month' | 'custom';
export type SortField = 'deadline' | 'priority' | 'dateAdded' | 'organization';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  searchQuery: string;
  types: OpportunityType[];
  statuses: ApplicationStatus[];
  priorities: Priority[];
  deadlineRange: DeadlineRange;
  customStartDate?: string;
  customEndDate?: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}

// Parsed email result
export type ParsedOpportunity = Partial<Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>>;

// Parse confidence — which fields were auto-detected and how reliably
export interface FieldConfidence {
  detected: boolean;
  score: number;   // 0-100
  source: string;  // e.g. "Subject: header", "body date pattern", "From: header"
}

export interface ParseConfidence {
  overall: number;        // 0-100 weighted average
  title: FieldConfidence;
  organization: FieldConfidence;
  deadline: FieldConfidence;
  type: FieldConfidence;
  actions: FieldConfidence;
}

// Single result from the Autopilot bulk scanner
export interface AutopilotResult {
  id: string;             // temp ID for UI state
  parsed: ParsedOpportunity;
  confidence: ParseConfidence;
  isDuplicate: boolean;
  duplicateOf?: string;   // id of a saved opportunity or another result
  rawText: string;        // original segment
  selected: boolean;      // user wants to import this one
}

// Autopilot scan summary statistics
export interface AutopilotScanStats {
  totalSegments: number;
  parsed: number;
  unsupported: number;
  duplicates: number;
  lowConfidence: number;   // overall score < 50
  withDeadline: number;
  withActions: number;
}

// Display helpers
export interface CountdownInfo {
  label: string;
  isOverdue: boolean;
  daysRemaining: number;
}

// Priority display metadata
export interface PriorityMeta {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  glowClass: string;
  icon: string;
}

export interface TypeMeta {
  label: string;
  icon: string;
  color: string;
}

export interface StatusMeta {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}
