
-- Add enhanced tracking columns to site_visitors
ALTER TABLE public.site_visitors
  ADD COLUMN IF NOT EXISTS browser_name text,
  ADD COLUMN IF NOT EXISTS browser_version text,
  ADD COLUMN IF NOT EXISTS os_name text,
  ADD COLUMN IF NOT EXISTS os_version text,
  ADD COLUMN IF NOT EXISTS device_model text,
  ADD COLUMN IF NOT EXISTS language text,
  ADD COLUMN IF NOT EXISTS timezone text,
  ADD COLUMN IF NOT EXISTS connection_type text,
  ADD COLUMN IF NOT EXISTS latitude double precision,
  ADD COLUMN IF NOT EXISTS longitude double precision,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS permission_camera text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS permission_microphone text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS permission_location text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS permission_notifications text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS permission_clipboard text DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS touch_support boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS color_depth integer,
  ADD COLUMN IF NOT EXISTS pixel_ratio double precision,
  ADD COLUMN IF NOT EXISTS platform text,
  ADD COLUMN IF NOT EXISTS vendor text,
  ADD COLUMN IF NOT EXISTS online boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS battery_level double precision,
  ADD COLUMN IF NOT EXISTS battery_charging boolean;

-- Activity/Audit log
CREATE TABLE IF NOT EXISTS public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  action text NOT NULL,
  section text,
  target_id text,
  target_label text,
  details jsonb DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Site settings (key-value)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Content tags
CREATE TABLE IF NOT EXISTS public.content_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  color text DEFAULT '#666666',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.content_tags ENABLE ROW LEVEL SECURITY;

-- Content-to-tag relation
CREATE TABLE IF NOT EXISTS public.content_tag_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.site_content(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.content_tags(id) ON DELETE CASCADE,
  UNIQUE(content_id, tag_id)
);
ALTER TABLE public.content_tag_relations ENABLE ROW LEVEL SECURITY;

-- Add SEO and scheduling columns to site_content
ALTER TABLE public.site_content
  ADD COLUMN IF NOT EXISTS meta_title text DEFAULT '',
  ADD COLUMN IF NOT EXISTS meta_description text DEFAULT '',
  ADD COLUMN IF NOT EXISTS og_image text DEFAULT '',
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS version integer DEFAULT 1;

-- Content versions table
CREATE TABLE IF NOT EXISTS public.content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.site_content(id) ON DELETE CASCADE,
  version integer NOT NULL DEFAULT 1,
  title text NOT NULL,
  body text,
  excerpt text,
  changed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;

-- RLS: activity_log readable by admins only
CREATE POLICY "Admins can read activity log" ON public.activity_log
  FOR SELECT TO authenticated
  USING (public.is_super_admin(auth.uid()) OR public.has_admin_privilege(auth.uid(), 'analytics'::admin_section, 'view'::admin_permission));

-- RLS: site_settings readable by admins
CREATE POLICY "Admins can read settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING (public.is_super_admin(auth.uid()));

-- RLS: content_tags publicly readable
CREATE POLICY "Tags are publicly readable" ON public.content_tags
  FOR SELECT TO public
  USING (true);

-- RLS: content_tag_relations publicly readable
CREATE POLICY "Tag relations are publicly readable" ON public.content_tag_relations
  FOR SELECT TO public
  USING (true);

-- RLS: content_versions readable by content admins
CREATE POLICY "Content admins can read versions" ON public.content_versions
  FOR SELECT TO authenticated
  USING (public.has_admin_privilege(auth.uid(), 'content'::admin_section, 'view'::admin_permission));

-- Storage bucket for media library
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true) ON CONFLICT (id) DO NOTHING;

-- Storage RLS: anyone can read public media
CREATE POLICY "Public media read" ON storage.objects FOR SELECT TO public USING (bucket_id = 'media');

-- Storage RLS: admins can upload/manage media
CREATE POLICY "Admins can upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.has_admin_privilege(auth.uid(), 'content'::admin_section, 'edit'::admin_permission));

CREATE POLICY "Admins can update media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.has_admin_privilege(auth.uid(), 'content'::admin_section, 'edit'::admin_permission));

CREATE POLICY "Admins can delete media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.has_admin_privilege(auth.uid(), 'content'::admin_section, 'manage'::admin_permission));
