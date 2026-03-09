ALTER TABLE public.guestbook
  ADD CONSTRAINT guestbook_name_length CHECK (char_length(name) BETWEEN 1 AND 50),
  ADD CONSTRAINT guestbook_message_length CHECK (char_length(message) BETWEEN 1 AND 280);