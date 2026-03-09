
-- Visitor analytics tracking
CREATE TABLE public.site_visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  ip_address text,
  user_agent text,
  device_type text,
  screen_width integer,
  screen_height integer,
  referrer text,
  page_path text NOT NULL,
  duration_seconds integer DEFAULT 0,
  scroll_depth integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_visitors ENABLE ROW LEVEL SECURITY;

-- Admin profiles
CREATE TABLE public.admin_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name text NOT NULL,
  is_super_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON public.admin_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Admin privileges per section
CREATE TYPE public.admin_section AS ENUM ('guestbook', 'analytics', 'users', 'newsletter', 'content');
CREATE TYPE public.admin_permission AS ENUM ('view', 'edit', 'manage');

CREATE TABLE public.admin_privileges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  section admin_section NOT NULL,
  permission admin_permission NOT NULL DEFAULT 'view',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, section)
);
ALTER TABLE public.admin_privileges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own privileges" ON public.admin_privileges
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Site content (headless CMS)
CREATE TABLE public.site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL DEFAULT 'post',
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  body text DEFAULT '',
  excerpt text DEFAULT '',
  cover_image text DEFAULT '',
  metadata jsonb DEFAULT '{}',
  published boolean NOT NULL DEFAULT false,
  author_id uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published content is public" ON public.site_content
  FOR SELECT USING (published = true);

-- Helper function to check admin privileges
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE user_id = _user_id AND is_super_admin = true
  )
$$;

CREATE OR REPLACE FUNCTION public.has_admin_privilege(_user_id uuid, _section admin_section, _min_permission admin_permission)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_super_admin(_user_id) OR EXISTS (
    SELECT 1 FROM public.admin_privileges
    WHERE user_id = _user_id
      AND section = _section
      AND (
        (_min_permission = 'view') OR
        (_min_permission = 'edit' AND permission IN ('edit', 'manage')) OR
        (_min_permission = 'manage' AND permission = 'manage')
      )
  )
$$;
