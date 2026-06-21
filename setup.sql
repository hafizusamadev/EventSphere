-- Create the users table
CREATE TABLE IF NOT EXISTS public.users (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text,
  avatar_url text,
  role text DEFAULT 'user',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (id)
);

-- Turn on Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow users to read all rows (Needed for Admin Dashboard, or you can restrict reading to only admins securely)
CREATE POLICY "Enable read access for all users / admins" ON public.users FOR SELECT USING (true);

-- Allow admins to update roles
CREATE POLICY "Enable update access for admins" ON public.users FOR UPDATE USING (true);

-- Allow insertion on signup
CREATE POLICY "Enable insert for authenticated users" ON public.users FOR INSERT WITH CHECK (true);

-- Note: In a production environment, you should secure these policies further by verifying the requestor's role natively via auth.jwt() instead of "USING (true)".

-- Create the events table
CREATE TABLE IF NOT EXISTS public.events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  category text NOT NULL,
  date timestamp with time zone NOT NULL,
  location text NOT NULL,
  price numeric DEFAULT 0,
  available_seats integer DEFAULT 0,
  image_url text,
  website text,
  created_by uuid REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
-- Read-only for users
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Enable update/insert for all" ON public.events FOR ALL USING (true);


-- Create the bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  event_id uuid REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  status text DEFAULT 'confirmed'
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
-- Allow insert only for authenticated users
CREATE POLICY "User can create booking" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
-- User can only see their own bookings or if they are an admin
CREATE POLICY "User can view own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Admin policies
CREATE POLICY "Admin can update bookings" ON public.bookings FOR UPDATE USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admin can delete bookings" ON public.bookings FOR DELETE USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- RPC Function: book_event
create or replace function book_event(p_user_id uuid, p_event_id uuid)
returns void as $$
begin
  -- Check if already booked
  if exists (select 1 from bookings where user_id = p_user_id and event_id = p_event_id and status = 'confirmed') then
    raise exception 'You have already booked this event.';
  end if;

  -- Check availability
  if (select available_seats from events where id = p_event_id) <= 0 then
    raise exception 'No seats available';
  end if;

  -- Insert booking
  insert into bookings(user_id, event_id, status, created_at)
  values (p_user_id, p_event_id, 'confirmed', now());

  -- Decrease seat count
  update events
  set available_seats = available_seats - 1
  where id = p_event_id;
end;
$$ language plpgsql;

-- RPC Function: increase_seat
create or replace function increase_seat(event_id uuid)
returns void as $$
begin
  update events
  set available_seats = available_seats + 1
  where id = event_id;
end;
$$ language plpgsql;


-- Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE, -- null means broadcast to all
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL, -- 'NEW_EVENT', 'EVENT_REMINDER', 'EVENT_UPDATE'
  event_id uuid REFERENCES public.events(id) ON DELETE CASCADE,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their notifications"
ON public.notifications FOR SELECT
USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can update their notifications"
ON public.notifications FOR UPDATE
USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Admins can create notifications"
ON public.notifications FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Trigger to auto-create notification on new event
CREATE OR REPLACE FUNCTION handle_new_event_notification()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.notifications (title, message, type, event_id)
  VALUES (
    'New Event Added: ' || NEW.title,
    'Check out the new event happening on ' || to_char(NEW.date, 'Mon DD, YYYY') || '!',
    'NEW_EVENT',
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_event_created ON public.events;
CREATE TRIGGER on_event_created
  AFTER INSERT ON public.events
  FOR EACH ROW EXECUTE FUNCTION handle_new_event_notification();


-- Insert the new bucket for user profile images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user_profiles', 'user_profiles', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for the user_profiles bucket
-- Allow public read access to the avatars
CREATE POLICY "Public Read for Profile Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'user_profiles');

-- Allow authenticated users to upload/update their own profile images
CREATE POLICY "Authorized Upload for Profile Images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'user_profiles' 
  AND auth.uid() = owner
);

CREATE POLICY "Authorized Update for Profile Images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'user_profiles' 
  AND auth.uid() = owner
);

-- Insert the event_images bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('event_images', 'event_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for event_images
CREATE POLICY "Public Read for Event Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'event_images');

-- Allow admin role to upload images
-- Notice: We are simply allowing authenticated users here for simplicity, 
-- but you should ideally constrain this to admins via a query on the users table.
CREATE POLICY "Authorized Upload for Event Images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'event_images' 
  AND auth.uid() = owner
);

CREATE POLICY "Authorized Update for Event Images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'event_images' 
  AND auth.uid() = owner
);

-- Very Important: Refresh PostgREST API schema cache 
-- so it recognizes new columns (e.g. avatar_url) instantly!
NOTIFY pgrst, 'reload_schema';

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  message text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User can view own chat messages" ON public.chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User can insert own chat messages" ON public.chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);
