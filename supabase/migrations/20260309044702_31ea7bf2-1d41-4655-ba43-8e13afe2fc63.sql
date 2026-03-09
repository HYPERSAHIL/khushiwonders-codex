-- Create guestbook table for visitor messages
CREATE TABLE public.guestbook (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.guestbook ENABLE ROW LEVEL SECURITY;

-- Anyone can view guestbook entries
CREATE POLICY "Guestbook entries are publicly viewable"
  ON public.guestbook FOR SELECT
  USING (true);

-- Anyone can insert a guestbook entry (no auth required)
CREATE POLICY "Anyone can add guestbook entry"
  ON public.guestbook FOR INSERT
  WITH CHECK (true);