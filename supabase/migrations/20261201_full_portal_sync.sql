-- ==============================================================================
-- AI INSTITUTE SATANA — INTERSCHOOL AI COMPETITION 2026-27
-- Migration: Full Portal Sync (Gallery, MLA Initiatives, Multilingual & RLS)
-- Target: PostgreSQL / Supabase
-- ==============================================================================

-- 1. Add multilingual & direct display columns to existing tables
ALTER TABLE public.student_registrations
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS school_name TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT;

ALTER TABLE public.competition_rounds
  ADD COLUMN IF NOT EXISTS title_mr TEXT,
  ADD COLUMN IF NOT EXISTS title_hi TEXT;

ALTER TABLE public.quiz_questions
  ADD COLUMN IF NOT EXISTS question_text_mr TEXT,
  ADD COLUMN IF NOT EXISTS question_text_hi TEXT;

ALTER TABLE public.announcements
  ADD COLUMN IF NOT EXISTS title_mr TEXT,
  ADD COLUMN IF NOT EXISTS title_hi TEXT,
  ADD COLUMN IF NOT EXISTS content_mr TEXT,
  ADD COLUMN IF NOT EXISTS content_hi TEXT;

ALTER TABLE public.image_submissions
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS school_name TEXT,
  ADD COLUMN IF NOT EXISTS standard VARCHAR(5);

ALTER TABLE public.concept_submissions
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS school_name TEXT,
  ADD COLUMN IF NOT EXISTS standard VARCHAR(5);

ALTER TABLE public.evaluations
  ADD COLUMN IF NOT EXISTS evaluator_name TEXT;

ALTER TABLE public.results
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS school_name TEXT,
  ADD COLUMN IF NOT EXISTS standard VARCHAR(5);

ALTER TABLE public.certificates
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS school_name TEXT,
  ADD COLUMN IF NOT EXISTS standard VARCHAR(5);

-- 2. GALLERY TABLE
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  title_mr TEXT,
  title_hi TEXT,
  category TEXT NOT NULL DEFAULT 'events',
  image_url TEXT NOT NULL,
  description TEXT DEFAULT '',
  description_mr TEXT DEFAULT '',
  description_hi TEXT DEFAULT '',
  date TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_gallery_category_date ON public.gallery (category, date DESC);

-- 3. MLA INITIATIVES & YOJANA TABLE
CREATE TABLE IF NOT EXISTS public.mla_initiatives (
  id TEXT PRIMARY KEY,
  section TEXT NOT NULL CHECK (section IN ('vikasKame', 'yojana', 'newProjects')),
  sort_order INT NOT NULL DEFAULT 0,
  title_en TEXT NOT NULL,
  title_mr TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  cat_en TEXT NOT NULL DEFAULT '',
  cat_mr TEXT NOT NULL DEFAULT '',
  cat_hi TEXT NOT NULL DEFAULT '',
  desc_en TEXT NOT NULL DEFAULT '',
  desc_mr TEXT NOT NULL DEFAULT '',
  desc_hi TEXT NOT NULL DEFAULT '',
  metric_en TEXT NOT NULL DEFAULT '',
  metric_mr TEXT NOT NULL DEFAULT '',
  metric_hi TEXT NOT NULL DEFAULT '',
  status_en TEXT NOT NULL DEFAULT 'Active',
  status_mr TEXT NOT NULL DEFAULT 'सक्रिय',
  status_hi TEXT NOT NULL DEFAULT 'सक्रिय',
  image_url TEXT DEFAULT '',
  portal_url TEXT DEFAULT '',
  portal_name_en TEXT DEFAULT '',
  portal_name_mr TEXT DEFAULT '',
  portal_name_hi TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_mla_initiatives_section ON public.mla_initiatives (section, sort_order);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON public.audit_logs (timestamp DESC);

-- 4. ROW LEVEL SECURITY ON ALL PUBLIC TABLES
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mla_initiatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read access for gallery & MLA initiatives
DO $$ BEGIN
  CREATE POLICY "Public can view gallery" ON public.gallery
    FOR SELECT TO anon, authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Public can view MLA initiatives" ON public.mla_initiatives
    FOR SELECT TO anon, authenticated USING (true);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Admin policies for gallery & MLA initiatives
DO $$ BEGIN
  CREATE POLICY "Admins manage gallery" ON public.gallery
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Admins manage MLA initiatives" ON public.mla_initiatives
    FOR ALL TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'))
    WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Student consent records access
DO $$ BEGIN
  CREATE POLICY "Students view own consent records" ON public.consent_records
    FOR SELECT TO authenticated
    USING (student_id IN (SELECT id FROM public.student_registrations WHERE user_id = (SELECT auth.uid())));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Admin read audit logs
DO $$ BEGIN
  CREATE POLICY "Admins view audit logs" ON public.audit_logs
    FOR SELECT TO authenticated
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'admin'));
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 5. STORAGE POLICIES FOR PUBLIC BUCKETS (safe if storage schema is managed separately)
DO $$ BEGIN
  CREATE POLICY "Public read gallery storage" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id IN ('gallery', 'competition-artworks'));
EXCEPTION WHEN duplicate_object OR insufficient_privilege THEN null;
END $$;

-- Reload PostgREST schema cache immediately
NOTIFY pgrst, 'reload schema';
