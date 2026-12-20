-- ==============================================================================
-- AI INSTITUTE SATANA — INTERSCHOOL AI COMPETITION 2026-27
-- Database Migration: Complete Schema & Row Level Security (RLS)
-- Target: PostgreSQL / Supabase
-- Location: Satana, Nashik District, Maharashtra, India
-- ==============================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Enumerated types
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('student', 'coordinator', 'judge', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE school_status AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE round_status AS ENUM ('upcoming', 'open', 'in_progress', 'completed', 'results_announced');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE submission_status AS ENUM ('draft', 'submitted', 'under_review', 'evaluated', 'published');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  preferred_language VARCHAR(5) NOT NULL DEFAULT 'en',
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. SCHOOLS TABLE
CREATE TABLE IF NOT EXISTS public.schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_name TEXT NOT NULL,
  village_or_town TEXT NOT NULL,
  taluka TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'Nashik',
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  verification_status school_status NOT NULL DEFAULT 'pending',
  coordinator_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  coordinator_name TEXT,
  coordinator_email TEXT,
  coordinator_phone TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. STUDENT REGISTRATIONS TABLE
CREATE TABLE IF NOT EXISTS public.student_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_number VARCHAR(64) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE RESTRICT,
  standard VARCHAR(5) NOT NULL CHECK (standard IN ('8', '9', '10')),
  village_or_town TEXT,
  parent_name TEXT NOT NULL,
  parent_contact TEXT,
  preferred_language VARCHAR(5) NOT NULL DEFAULT 'en',
  guardian_consent_status BOOLEAN NOT NULL DEFAULT false,
  guardian_consent_date TIMESTAMPTZ,
  rules_accepted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  registration_status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. COMPETITION SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.competition_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  competition_name TEXT NOT NULL,
  description TEXT NOT NULL,
  announcement_banner TEXT,
  is_announcement_active BOOLEAN NOT NULL DEFAULT true,
  registration_open TIMESTAMPTZ,
  registration_close TIMESTAMPTZ,
  theme_round_2 TEXT,
  theme_round_3 TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_address TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. COMPETITION ROUNDS TABLE
CREATE TABLE IF NOT EXISTS public.competition_rounds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  round_number SMALLINT NOT NULL UNIQUE CHECK (round_number IN (1, 2, 3)),
  title TEXT NOT NULL,
  format TEXT NOT NULL,
  focus TEXT NOT NULL,
  description TEXT NOT NULL,
  scheduled_date TEXT NOT NULL,
  result_date TEXT NOT NULL,
  deadline_at TIMESTAMPTZ,
  round_status round_status NOT NULL DEFAULT 'upcoming',
  instructions JSONB NOT NULL DEFAULT '[]'::jsonb,
  max_marks NUMERIC NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. QUIZ QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  round_id UUID NOT NULL REFERENCES public.competition_rounds(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(20) NOT NULL DEFAULT 'single',
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer JSONB NOT NULL DEFAULT '[]'::jsonb,
  marks NUMERIC NOT NULL DEFAULT 2,
  display_order INT NOT NULL DEFAULT 1,
  explanation TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. QUIZ ATTEMPTS TABLE
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  round_id UUID NOT NULL REFERENCES public.competition_rounds(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  submitted_at TIMESTAMPTZ,
  score NUMERIC NOT NULL DEFAULT 0,
  total_marks NUMERIC NOT NULL DEFAULT 0,
  attempt_status VARCHAR(20) NOT NULL DEFAULT 'in_progress',
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. IMAGE SUBMISSIONS TABLE (ROUND 2)
CREATE TABLE IF NOT EXISTS public.image_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  round_id UUID NOT NULL REFERENCES public.competition_rounds(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  ai_tool TEXT NOT NULL,
  creative_idea TEXT,
  image_url TEXT NOT NULL,
  submission_status submission_status NOT NULL DEFAULT 'submitted',
  declaration_accepted BOOLEAN NOT NULL DEFAULT false,
  score NUMERIC,
  judge_feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. CONCEPT SUBMISSIONS TABLE (ROUND 3)
CREATE TABLE IF NOT EXISTS public.concept_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  round_id UUID NOT NULL REFERENCES public.competition_rounds(id) ON DELETE CASCADE,
  project_title TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  target_community TEXT NOT NULL,
  proposed_solution TEXT NOT NULL,
  methodology TEXT NOT NULL,
  required_data TEXT,
  expected_impact TEXT NOT NULL,
  responsible_ai_notes TEXT NOT NULL,
  feasibility_notes TEXT NOT NULL,
  attachment_url TEXT,
  submission_status submission_status NOT NULL DEFAULT 'submitted',
  declaration_accepted BOOLEAN NOT NULL DEFAULT false,
  score NUMERIC,
  judge_feedback TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 12. EVALUATIONS TABLE
CREATE TABLE IF NOT EXISTS public.evaluations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  submission_id UUID NOT NULL,
  round_number SMALLINT NOT NULL CHECK (round_number IN (2, 3)),
  evaluator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  criterion_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score NUMERIC NOT NULL DEFAULT 0,
  feedback TEXT,
  evaluation_status VARCHAR(20) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 13. RESULTS TABLE
CREATE TABLE IF NOT EXISTS public.results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  round_number SMALLINT NOT NULL CHECK (round_number IN (1, 2, 3)),
  score NUMERIC NOT NULL DEFAULT 0,
  max_score NUMERIC NOT NULL DEFAULT 100,
  rank INT,
  award TEXT,
  result_status VARCHAR(20) NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 14. ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'normal',
  related_round_id UUID REFERENCES public.competition_rounds(id) ON DELETE SET NULL,
  publication_status VARCHAR(20) NOT NULL DEFAULT 'published',
  published_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 15. CERTIFICATES TABLE
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_number VARCHAR(64) UNIQUE NOT NULL,
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  certificate_type VARCHAR(32) NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  verification_status VARCHAR(20) NOT NULL DEFAULT 'valid'
);

-- 16. CONSENT & AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.student_registrations(id) ON DELETE CASCADE,
  consent_type VARCHAR(64) NOT NULL,
  consent_status BOOLEAN NOT NULL DEFAULT true,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  policy_version VARCHAR(16) NOT NULL DEFAULT '2026.1'
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- INDEXES FOR HIGH-PERFORMANCE FILTERING & SEARCHING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_schools_taluka ON public.schools (taluka);
CREATE INDEX IF NOT EXISTS idx_schools_status ON public.schools (verification_status);
CREATE INDEX IF NOT EXISTS idx_students_school ON public.student_registrations (school_id);
CREATE INDEX IF NOT EXISTS idx_students_standard ON public.student_registrations (standard);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_round ON public.quiz_questions (round_id, display_order);
CREATE INDEX IF NOT EXISTS idx_results_round ON public.results (round_number, result_status);
CREATE INDEX IF NOT EXISTS idx_certificates_num ON public.certificates (certificate_number);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concept_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Public readable tables (Settings, Rounds, Announcements, Verified Schools, Published Results)
CREATE POLICY "Public can view settings" ON public.competition_settings FOR SELECT USING (true);
CREATE POLICY "Public can view rounds" ON public.competition_rounds FOR SELECT USING (true);
CREATE POLICY "Public can view announcements" ON public.announcements FOR SELECT USING (publication_status = 'published');
CREATE POLICY "Public can view verified schools" ON public.schools FOR SELECT USING (verification_status = 'verified');
CREATE POLICY "Public can view published results" ON public.results FOR SELECT USING (result_status = 'published');
CREATE POLICY "Public can verify valid certificates" ON public.certificates FOR SELECT USING (verification_status = 'valid');

-- Student policies
CREATE POLICY "Students can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Students can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Students can view own registration" ON public.student_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Students can view own quiz attempts" ON public.quiz_attempts FOR ALL USING (
  student_id IN (SELECT id FROM public.student_registrations WHERE user_id = auth.uid())
);
CREATE POLICY "Students can view/create own image submissions" ON public.image_submissions FOR ALL USING (
  student_id IN (SELECT id FROM public.student_registrations WHERE user_id = auth.uid())
);
CREATE POLICY "Students can view/create own concept submissions" ON public.concept_submissions FOR ALL USING (
  student_id IN (SELECT id FROM public.student_registrations WHERE user_id = auth.uid())
);

-- Admin full access
CREATE POLICY "Admins have full access to all tables" ON public.profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
