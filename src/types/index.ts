export type UserRole = 'student' | 'coordinator' | 'judge' | 'admin';
export type Language = 'en' | 'mr' | 'hi';

export type RoundStatus = 'upcoming' | 'open' | 'in_progress' | 'completed' | 'results_announced';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type SubmissionStatus = 'draft' | 'submitted' | 'under_review' | 'evaluated' | 'published';

export interface UserProfile {
  id: string;
  email?: string;
  full_name: string;
  role: UserRole;
  preferred_language: Language;
  phone?: string;
  school_id?: string;
  created_at: string;
  updated_at: string;
}

export interface School {
  id: string;
  school_name: string;
  village_or_town: string;
  taluka: string;
  district: string;
  state: string;
  verification_status: VerificationStatus;
  coordinator_user_id?: string | null;
  coordinator_name?: string | null;
  coordinator_email?: string | null;
  coordinator_phone?: string | null;
  logo_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentRegistration {
  id: string;
  registration_number: string; // e.g. AIS-2026-8012
  user_id: string;
  full_name: string;
  school_id: string;
  school_name?: string;
  standard: '8' | '9' | '10';
  village_or_town?: string;
  parent_name: string;
  parent_contact?: string;
  email?: string;
  preferred_language: Language;
  guardian_consent_status: boolean;
  guardian_consent_date?: string;
  rules_accepted_at: string;
  registration_status: 'active' | 'pending' | 'disqualified';
  created_at: string;
  updated_at: string;
}

export interface CompetitionSettings {
  id: string;
  competition_name: string;
  description: string;
  announcement_banner: string;
  is_announcement_active: boolean;
  registration_open: string;
  registration_close: string;
  theme_round_2: string;
  theme_round_3: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  updated_at: string;
}

export interface CompetitionRound {
  id: string;
  round_number: 1 | 2 | 3;
  title: string;
  title_mr?: string;
  title_hi?: string;
  format: string;
  focus: string;
  description: string;
  scheduled_date: string;
  result_date: string;
  deadline_at: string;
  round_status: RoundStatus;
  instructions: string[];
  max_marks: number;
}

export interface QuizQuestion {
  id: string;
  round_id: string;
  question_text: string;
  question_text_mr?: string;
  question_text_hi?: string;
  question_type: 'single' | 'multiple';
  options: { id: string; text: string; text_mr?: string; text_hi?: string }[];
  correct_answer: string[]; // option ids
  marks: number;
  display_order: number;
  explanation?: string;
  is_published: boolean;
}

export interface QuizAttempt {
  id: string;
  student_id: string;
  student_name: string;
  round_id: string;
  started_at: string;
  submitted_at?: string;
  score: number;
  total_marks: number;
  attempt_status: 'in_progress' | 'submitted' | 'timed_out';
  answers: Record<string, string[]>; // questionId -> selected option ids
}

export interface ImageSubmission {
  id: string;
  student_id: string;
  student_name: string;
  school_name: string;
  standard: string;
  round_id: string;
  title: string;
  description: string;
  prompt_text: string;
  ai_tool: string;
  creative_idea?: string;
  image_url: string;
  submission_status: SubmissionStatus;
  declaration_accepted: boolean;
  submitted_at: string;
  score?: number;
  judge_feedback?: string;
}

export interface ConceptSubmission {
  id: string;
  student_id: string;
  student_name: string;
  school_name: string;
  standard: string;
  round_id: string;
  project_title: string;
  problem_statement: string;
  target_community: string;
  proposed_solution: string;
  methodology: string;
  required_data: string;
  expected_impact: string;
  responsible_ai_notes: string;
  feasibility_notes: string;
  attachment_url?: string;
  declaration_accepted: boolean;
  submission_status: SubmissionStatus;
  submitted_at: string;
  score?: number;
  judge_feedback?: string;
}

export interface EvaluationCriterion {
  id: string;
  name: string;
  description: string;
  max_score: number;
  weight: number;
}

export interface Evaluation {
  id: string;
  submission_id: string;
  round_number: 2 | 3;
  evaluator_id: string;
  evaluator_name: string;
  criterion_scores: Record<string, number>;
  total_score: number;
  feedback: string;
  evaluation_status: 'draft' | 'finalized';
  created_at: string;
  updated_at: string;
}

export interface CompetitionResult {
  id: string;
  student_id: string;
  student_name: string;
  school_name: string;
  standard: string;
  round_number: 1 | 2 | 3;
  score: number;
  max_score: number;
  rank?: number;
  award?: string; // e.g. "Gold Winner", "Finalist", "District Top Performer", "Participant"
  result_status: 'draft' | 'published';
  published_at?: string;
}

export interface Announcement {
  id: string;
  title: string;
  title_mr?: string;
  title_hi?: string;
  content: string;
  content_mr?: string;
  content_hi?: string;
  priority: 'normal' | 'important' | 'urgent';
  related_round_id?: string;
  publication_status: 'draft' | 'published' | 'archived';
  published_at: string;
  created_at: string;
}

export interface Certificate {
  id: string;
  certificate_number: string; // e.g. AIS-CERT-2026-9042
  student_id: string;
  student_name: string;
  school_name: string;
  standard: string;
  certificate_type: 'participation' | 'round_1_qualifier' | 'round_2_qualifier' | 'finalist' | 'winner';
  title: string;
  description: string;
  issued_at: string;
  verification_status: 'valid' | 'revoked';
}

export interface AuditLog {
  id: string;
  actor_user_id: string;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: string;
  timestamp: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  title_mr?: string;
  title_hi?: string;
  category: string;
  image_url: string;
  description?: string;
  description_mr?: string;
  description_hi?: string;
  date?: string;
  created_at?: string;
}

