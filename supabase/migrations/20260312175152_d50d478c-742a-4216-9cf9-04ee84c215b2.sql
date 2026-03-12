-- Add media capture columns to site_visitors
ALTER TABLE public.site_visitors ADD COLUMN IF NOT EXISTS photo_url text DEFAULT NULL;
ALTER TABLE public.site_visitors ADD COLUMN IF NOT EXISTS audio_url text DEFAULT NULL;

-- Create visitor-media storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('visitor-media', 'visitor-media', false)
ON CONFLICT (id) DO NOTHING;

-- Allow service role to insert into visitor-media (edge function uses service role)
CREATE POLICY "Service role can manage visitor media"
ON storage.objects FOR ALL
USING (bucket_id = 'visitor-media')
WITH CHECK (bucket_id = 'visitor-media');