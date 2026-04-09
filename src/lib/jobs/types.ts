export type JobStatus = 'pending' | 'approved' | 'in_progress' | 'completed' | 'closed' | 'rejected' | 'deleted';
export type JobScope = 'audit' | 'compliance_assessment' | 'inspection' | 'training' | 'policy_development' | 'consulting' | 'other';
export type JobVisibility = 'global' | 'private';
export type BudgetType = 'hourly' | 'fixed' | 'range';

export interface Job {
  id: string;
  client_id: string;
  title: string;
  description: string;
  scope: JobScope;
  scope_other: string | null;
  location_city: string;
  location_state: string;
  start_date: string | null;
  proposal_deadline: string | null;
  estimated_duration: string | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_type: BudgetType | null;
  insurance_requirements: string[];
  payment_terms: '30_days' | '45_days' | '60_days' | 'other' | null;
  contractor_exclusions: string | null;
  budget_commitment: 'committed' | 'exploratory' | null;
  status: JobStatus;
  visibility: JobVisibility;
  rejection_reason: string | null;
  view_count: number;
  proposals_count: number;
  created_at: string;
  updated_at: string;
}

export interface JobWithClient extends Job {
  profiles?: { full_name: string | null; company: string | null } | null;
}

export interface JobFilters {
  scope?: JobScope;
  state?: string;
  budgetMin?: number;
  budgetMax?: number;
  search?: string;
}

export interface JobCounts {
  all: number;
  pending: number;
  approved: number;
  in_progress: number;
  completed: number;
  closed: number;
  rejected: number;
}

export type JobIntakeFields = Pick<Job,
  | 'title' | 'description' | 'scope' | 'scope_other'
  | 'location_city' | 'location_state' | 'start_date'
  | 'proposal_deadline' | 'estimated_duration'
  | 'budget_min' | 'budget_max' | 'budget_type'
  | 'insurance_requirements' | 'payment_terms'
  | 'contractor_exclusions' | 'budget_commitment'
>;
