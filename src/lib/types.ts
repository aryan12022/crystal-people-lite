export type Role = 'manager' | 'employee';

export interface Employee {
  id: string;
  name: string;
  role: Role;
  title: string;
  department: string;
  manager_id: string | null;
}

export interface Review {
  id: string;
  employee_id: string;
  manager_id: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1..5
  attendance: number; // 1..5
  teamwork: number; // 1..5
  comment: string;
  created_at: string;
}

export interface RefinedFeedbackResponse {
  alignment_warning: string | null;
  improved_comment: string;
  next_month_focus: string;
  source: 'ai' | 'fallback';
}

export interface GrowthSummaryResponse {
  strengths: string[];
  watch_out: string;
  next_month_action: string;
  source: 'ai' | 'fallback';
}
