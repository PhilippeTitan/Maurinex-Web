-- MAURINEX WEBSITE CORE SCHEMA (NEON POSTGRES)
-- Updated for Messaging, Channels, and 3-Stage Booking Flow

-- 1. Users Table (Core Identity)
CREATE TABLE IF NOT EXISTS public.users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- 2. Profiles Table (Extended User Info)
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id INTEGER PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    account_type VARCHAR(20) DEFAULT 'viewer', -- 'streamer', 'hoster', 'viewer'
    status VARCHAR(20) DEFAULT 'OFFLINE',
    bookings_count INTEGER DEFAULT 0,
    stream_hours INTEGER DEFAULT 0,
    joined_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    bio TEXT,
    social_links JSONB DEFAULT '[]'::jsonb
);

-- 3. Channels Table (Listings)
CREATE TABLE IF NOT EXISTS public.channels (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icon TEXT DEFAULT '📡',
    price NUMERIC(10, 2) DEFAULT 25.00,
    duration INTEGER DEFAULT 30,
    unit VARCHAR(10) DEFAULT 'min',
    status TEXT DEFAULT 'OFFLINE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Channel Tags (Categories/Labels)
CREATE TABLE IF NOT EXISTS public.channel_tags (
    id SERIAL PRIMARY KEY,
    channel_id INTEGER REFERENCES public.channels(id) ON DELETE CASCADE,
    tag_name TEXT NOT NULL
);

-- 5. Channel Platforms (Social Links with Stats)
CREATE TABLE IF NOT EXISTS public.channel_platforms (
    id SERIAL PRIMARY KEY,
    channel_id INTEGER REFERENCES public.channels(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL, -- 'youtube', 'twitch', 'facebook', 'tiktok'
    external_id TEXT,
    title TEXT,
    thumbnail_url TEXT,
    sub_count INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    url TEXT NOT NULL
);

-- 6. Channel Schedules (Time Slots)
CREATE TABLE IF NOT EXISTS public.channel_schedules (
    id SERIAL PRIMARY KEY,
    channel_id INTEGER REFERENCES public.channels(id) ON DELETE CASCADE,
    day_of_week VARCHAR(10) NOT NULL, -- 'Mon', 'Tue', etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'available' -- 'available', 'rented', 'private'
);

-- 7. Missions (Missions/Booking Requests)
CREATE TABLE IF NOT EXISTS public.missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    streamer_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    hoster_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    channel_id INTEGER REFERENCES public.channels(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    final_price NUMERIC(10, 2),
    status VARCHAR(20) DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Mission Slots (Selected time slots for a mission)
CREATE TABLE IF NOT EXISTS public.mission_slots (
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
    schedule_id INTEGER REFERENCES public.channel_schedules(id) ON DELETE CASCADE,
    PRIMARY KEY (mission_id, schedule_id)
);

-- 9. Messages Table (Real-time Chat / Bridge)
CREATE TABLE IF NOT EXISTS public.messages (
    id SERIAL PRIMARY KEY,
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
    sender_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    type VARCHAR(20) DEFAULT 'text', -- 'text', 'system', 'handshake'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Mission Negotiations (Counter-offers and Price history)
CREATE TABLE IF NOT EXISTS public.mission_negotiations (
    id SERIAL PRIMARY KEY,
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
    offered_by INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    price NUMERIC(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Mission Logs (Audit trail for live status changes)
CREATE TABLE IF NOT EXISTS public.mission_logs (
    id SERIAL PRIMARY KEY,
    mission_id UUID REFERENCES public.missions(id) ON DELETE CASCADE,
    action TEXT NOT NULL, -- e.g., 'STATUS_CHANGE', 'PRICE_OFFER', 'UPLINK_ESTABLISHED'
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_channels_owner ON public.channels(owner_id);
CREATE INDEX IF NOT EXISTS idx_missions_streamer ON public.missions(streamer_id);
CREATE INDEX IF NOT EXISTS idx_missions_hoster ON public.missions(hoster_id);
CREATE INDEX IF NOT EXISTS idx_messages_mission ON public.messages(mission_id);
CREATE INDEX IF NOT EXISTS idx_schedules_channel ON public.channel_schedules(channel_id);
CREATE INDEX IF NOT EXISTS idx_negotiations_mission ON public.mission_negotiations(mission_id);

-- COMMENT: These tables handle the live website data. 
-- Admin Panel logic and history are excluded as per instructions.
