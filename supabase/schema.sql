-- ============================================================================
-- Padmawati Jain Saraswati Shishu Mandir (PJSSM), Noamundi
-- Supabase Postgres Schema, Storage Bucket & Hardened RLS Policies
-- ============================================================================

-- 1. Admin Allowlist Table
CREATE TABLE IF NOT EXISTS public.admin_users (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to check only their own email row (prevents public email scraping)
DROP POLICY IF EXISTS "admin_users_self_select" ON public.admin_users;
CREATE POLICY "admin_users_self_select"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2. Helper Function: is_admin()
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 3. Singleton Site Configuration Table (id = 1)
CREATE TABLE IF NOT EXISTS public.site_config (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  school_name text NOT NULL,
  short_name text NOT NULL,
  address text NOT NULL,
  udise_badge text NOT NULL,
  hero_headline text NOT NULL,
  hero_intro text NOT NULL,
  hero_image_url text,
  hero_image_path text,
  logo_url text,
  logo_path text,
  theme_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  identity_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  hero_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  about_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  academics_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  gallery_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  visibility_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  footer_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_config_public_read" ON public.site_config;
CREATE POLICY "site_config_public_read"
  ON public.site_config
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_config_admin_insert" ON public.site_config;
CREATE POLICY "site_config_admin_insert"
  ON public.site_config
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_config_admin_update" ON public.site_config;
CREATE POLICY "site_config_admin_update"
  ON public.site_config
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_config_admin_delete" ON public.site_config;
CREATE POLICY "site_config_admin_delete"
  ON public.site_config
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Events Table (Life at PJSSM)
CREATE TABLE IF NOT EXISTS public.events (
  id text PRIMARY KEY,
  title text NOT NULL,
  date text NOT NULL,
  category text NOT NULL,
  summary text NOT NULL DEFAULT '',
  description text NOT NULL,
  cover_image_url text,
  cover_image_path text,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "events_public_read" ON public.events;
CREATE POLICY "events_public_read"
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "events_admin_insert" ON public.events;
CREATE POLICY "events_admin_insert"
  ON public.events
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "events_admin_update" ON public.events;
CREATE POLICY "events_admin_update"
  ON public.events
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "events_admin_delete" ON public.events;
CREATE POLICY "events_admin_delete"
  ON public.events
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5. Notices & Downloads Table
CREATE TABLE IF NOT EXISTS public.notices (
  id text PRIMARY KEY,
  title text NOT NULL,
  date text NOT NULL,
  category text NOT NULL,
  summary text NOT NULL,
  pinned boolean NOT NULL DEFAULT false,
  file_url text,
  file_path text,
  file_name text,
  file_size bigint,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notices_public_read" ON public.notices;
CREATE POLICY "notices_public_read"
  ON public.notices
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "notices_admin_insert" ON public.notices;
CREATE POLICY "notices_admin_insert"
  ON public.notices
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "notices_admin_update" ON public.notices;
CREATE POLICY "notices_admin_update"
  ON public.notices
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "notices_admin_delete" ON public.notices;
CREATE POLICY "notices_admin_delete"
  ON public.notices
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6. Magazine Issues Table (Scholar's Voice)
CREATE TABLE IF NOT EXISTS public.magazine_issues (
  id text PRIMARY KEY,
  kicker text NOT NULL DEFAULT '',
  title text NOT NULL,
  issue_label text NOT NULL DEFAULT '',
  editor_note text NOT NULL DEFAULT '',
  summary text NOT NULL,
  editorial_text text NOT NULL,
  cover_image_url text,
  cover_image_path text,
  pdf_url text,
  pdf_path text,
  pdf_name text,
  pdf_size bigint,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.magazine_issues ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "magazine_public_read" ON public.magazine_issues;
CREATE POLICY "magazine_public_read"
  ON public.magazine_issues
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "magazine_admin_insert" ON public.magazine_issues;
CREATE POLICY "magazine_admin_insert"
  ON public.magazine_issues
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "magazine_admin_update" ON public.magazine_issues;
CREATE POLICY "magazine_admin_update"
  ON public.magazine_issues
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "magazine_admin_delete" ON public.magazine_issues;
CREATE POLICY "magazine_admin_delete"
  ON public.magazine_issues
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 7. Initial Singleton Seed for PJSSM, Noamundi
INSERT INTO public.site_config (
  id,
  school_name,
  short_name,
  address,
  udise_badge,
  hero_headline,
  hero_intro,
  theme_json,
  identity_json,
  about_json,
  academics_json
)
VALUES (
  1,
  'PADMAWATI JAIN SARASWATI SHISHU MANDIR (PJSSM)',
  'PJSSM Noamundi',
  'No. 248, Mahudi Bazar, Noamundi, Jharkhand – 833218',
  'Since 2000 | UDISE 20171700707 | Noamundi 833218',
  'Where Culture Meets Academic Excellence',
  'Rooted in the educational heritage of Mahudi Bazar, Noamundi, Padmawati Jain Saraswati Shishu Mandir nurtures curious minds across Classes 1–10 with disciplined scholarship, moral values, and community warmth.',
  '{"presetId":"pjssm-classic","primaryColor":"#1E1B4B","accentColor":"#D97706","creamColor":"#FFFBF2"}'::jsonb,
  '{"classesLabel":"Classes 1–10","establishedYear":"2000","udiseCode":"20171700707","phone":"+91 94311 00248","email":"office@pjssmnoamundi.edu.in","officeHours":"Monday – Saturday · 7:30 AM – 1:30 PM","principalMessageAttribution":"Acharya & Management Committee · Mahudi Bazar, Noamundi"}'::jsonb,
  '{"sectionKicker":"Our Heritage & Mission","heading":"Shaping Thoughtful Citizens Since 2000"}'::jsonb,
  '{"sectionKicker":"Academic Curriculum · Classes 1–10","heading":"Structured Progression From Foundation to Board Mastery"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 8. Supabase Storage Bucket ("pjssm-media") & RLS Policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('pjssm-media', 'pjssm-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "pjssm_media_public_select" ON storage.objects;
CREATE POLICY "pjssm_media_public_select"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'pjssm-media');

DROP POLICY IF EXISTS "pjssm_media_admin_insert" ON storage.objects;
CREATE POLICY "pjssm_media_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'pjssm-media' AND public.is_admin());

DROP POLICY IF EXISTS "pjssm_media_admin_update" ON storage.objects;
CREATE POLICY "pjssm_media_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'pjssm-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'pjssm-media' AND public.is_admin());

DROP POLICY IF EXISTS "pjssm_media_admin_delete" ON storage.objects;
CREATE POLICY "pjssm_media_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'pjssm-media' AND public.is_admin());

-- ============================================================================
-- 9. IMPORTANT: Add Your Admin Email Below Before Using Admin Sign In
-- First create the user in Supabase Dashboard -> Authentication -> Users,
-- then run this statement (replacing with your admin email):
--
-- INSERT INTO public.admin_users (email) VALUES ('your-email@example.com')
-- ON CONFLICT (email) DO NOTHING;
-- ============================================================================
