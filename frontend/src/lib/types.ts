export interface CandidateProfile {
  skills: string[];
  experience_years: number;
  education: string[];
  projects: string[];
  preferred_roles: string[];
  keywords: string[];
  summary: string;
}

export interface Job {
  id?: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source: string;
  salary_range?: string;
  is_remote: boolean;
  posted_at?: string;
}

export interface SkillMatch {
  matched: string[];
  missing: string[];
}

export interface JobMatch {
  job: Job;
  score: number;
  skill_match: SkillMatch;
  experience_match: boolean;
  role_match: boolean;
  summary: string;
  salary_estimate?: string;
}

export type ApplicationStatus = "saved" | "applied" | "interview" | "rejected" | "offer";

export interface Application {
  id?: string;
  user_id: string;
  job: Job;
  status: ApplicationStatus;
  match_score?: number;
  cover_letter?: string;
  notes?: string;
  created_at?: string;
}
