
-- Add ip_address to guestbook for linking visitors with guestbook entries
ALTER TABLE public.guestbook ADD COLUMN IF NOT EXISTS ip_address text DEFAULT NULL;

-- Add video_url column to site_visitors for video recordings
ALTER TABLE public.site_visitors ADD COLUMN IF NOT EXISTS video_url text DEFAULT NULL;
