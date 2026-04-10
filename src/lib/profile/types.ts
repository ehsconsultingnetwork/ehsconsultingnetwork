// src/lib/profile/types.ts

export type ApprovalStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected';

export interface ConsultantProfile {
  id: string;
  approval_status: ApprovalStatus;
  rejection_reason: string | null;
  admin_notes: string | null;
  submitted_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  years_of_experience: number | null;
  education: string | null;
  bio: string | null;
  willing_to_travel: boolean;
  travel_distance_miles: number | null;
  languages: string[];
  industries_served: string[];
  service_locations: string[];
  profile_photo_url: string | null;
  exp_osha_1910: boolean;
  exp_osha_1926: boolean;
  exp_osha_1917: boolean;
  exp_iso_14001: boolean;
  exp_iso_45001: boolean;
  exp_psm: boolean;
  exp_industrial_hygiene: boolean;
  exp_ergonomics: boolean;
  exp_fire_protection: boolean;
  exp_hazmat: boolean;
  exp_environmental_permitting: boolean;
  exp_contractor_safety: boolean;
  exp_training: boolean;
  exp_incident_investigation: boolean;
  exp_compliance_assessment: boolean;
  exp_auditing: boolean;
  expertise_other: string[];
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: string;
  consultant_id: string;
  name: string;
  issuing_authority: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  file_url: string | null;
  file_name: string | null;
  created_at: string;
}

export interface Insurance {
  consultant_id: string;
  has_professional_liability: boolean;
  pl_provider: string | null;
  pl_policy_number: string | null;
  pl_coverage_amount: number | null;
  pl_certificate_url: string | null;
  pl_certificate_name: string | null;
  has_general_liability: boolean;
  gl_provider: string | null;
  gl_policy_number: string | null;
  gl_coverage_amount: number | null;
  gl_certificate_url: string | null;
  gl_certificate_name: string | null;
  has_workers_comp: boolean;
  updated_at: string;
}

export interface ProfileCompletion {
  percentage: number;
  sections: {
    name: string;
    complete: boolean;
    weight: number;
  }[];
  canSubmit: boolean;
}

export const EXPERTISE_FLAGS = [
  { key: 'exp_osha_1910',               label: 'OSHA 1910 — General Industry',    group: 'Regulations' },
  { key: 'exp_osha_1926',               label: 'OSHA 1926 — Construction',        group: 'Regulations' },
  { key: 'exp_osha_1917',               label: 'OSHA 1917 — Maritime',            group: 'Regulations' },
  { key: 'exp_iso_14001',               label: 'ISO 14001',                        group: 'Regulations' },
  { key: 'exp_iso_45001',               label: 'ISO 45001',                        group: 'Regulations' },
  { key: 'exp_psm',                     label: 'PSM (Process Safety Management)', group: 'Regulations' },
  { key: 'exp_industrial_hygiene',      label: 'Industrial Hygiene',              group: 'Disciplines' },
  { key: 'exp_ergonomics',              label: 'Ergonomics',                      group: 'Disciplines' },
  { key: 'exp_fire_protection',         label: 'Fire Protection',                 group: 'Disciplines' },
  { key: 'exp_hazmat',                  label: 'Hazardous Materials',             group: 'Disciplines' },
  { key: 'exp_environmental_permitting',label: 'Environmental Permitting',        group: 'Disciplines' },
  { key: 'exp_contractor_safety',       label: 'Contractor Safety',               group: 'Services' },
  { key: 'exp_training',                label: 'Training & Development',          group: 'Services' },
  { key: 'exp_incident_investigation',  label: 'Incident Investigation',          group: 'Services' },
  { key: 'exp_compliance_assessment',   label: 'Compliance Assessment',           group: 'Services' },
  { key: 'exp_auditing',                label: 'Auditing',                        group: 'Services' },
] as const;

export const INDUSTRIES = [
  'Construction', 'Manufacturing', 'Logistics', 'Energy', 'Facilities',
  'Insurance', 'Automotive', 'Healthcare', 'Mining', 'Government', 'Other',
] as const;

export const EDUCATION_OPTIONS = [
  'High School / GED',
  'Associate Degree',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate',
  'Professional Certification',
  'Other',
] as const;

// Fields collected by the AI onboarding conversation
export type OnboardingFields = {
  // base profile (profiles table)
  full_name?: string;
  phone?: string;
  company?: string;
  // consultant profile (consultant_profiles table)
  bio?: string;
  years_of_experience?: number;
  education?: string;
  willing_to_travel?: boolean;
  travel_distance_miles?: number;
  languages?: string[];
  industries_served?: string[];
  service_locations?: string[];
  // expertise flags
  exp_osha_1910?: boolean;
  exp_osha_1926?: boolean;
  exp_osha_1917?: boolean;
  exp_iso_14001?: boolean;
  exp_iso_45001?: boolean;
  exp_psm?: boolean;
  exp_industrial_hygiene?: boolean;
  exp_ergonomics?: boolean;
  exp_fire_protection?: boolean;
  exp_hazmat?: boolean;
  exp_environmental_permitting?: boolean;
  exp_contractor_safety?: boolean;
  exp_training?: boolean;
  exp_incident_investigation?: boolean;
  exp_compliance_assessment?: boolean;
  exp_auditing?: boolean;
  expertise_other?: string[];
  certification_names?: string[];
};
