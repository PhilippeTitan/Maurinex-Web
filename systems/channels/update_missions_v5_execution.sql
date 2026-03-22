-- Execution setup metadata for Core/Manual flows
CREATE TABLE IF NOT EXISTS public.mission_core_prefs (
  mission_id BIGINT PRIMARY KEY REFERENCES public.missions(id) ON DELETE CASCADE,
  streamer_mode TEXT,
  hoster_mode TEXT,
  streamer_consented BOOLEAN DEFAULT FALSE,
  hoster_consented BOOLEAN DEFAULT FALSE,
  streamer_wants_core BOOLEAN DEFAULT FALSE,
  hoster_wants_core BOOLEAN DEFAULT FALSE,
  rtmp_url TEXT,
  rtmp_key TEXT,
  rtmp_set_by INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
  rtmp_updated_at TIMESTAMP,
  streamer_setup_done BOOLEAN DEFAULT FALSE,
  hoster_setup_done BOOLEAN DEFAULT FALSE,
  core_session_done BOOLEAN DEFAULT FALSE,
  scope_version TEXT DEFAULT 'v1',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS streamer_wants_core BOOLEAN DEFAULT FALSE;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS hoster_wants_core BOOLEAN DEFAULT FALSE;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_url TEXT;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_key TEXT;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_set_by INTEGER REFERENCES public.users(id) ON DELETE SET NULL;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS rtmp_updated_at TIMESTAMP;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS streamer_setup_done BOOLEAN DEFAULT FALSE;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS hoster_setup_done BOOLEAN DEFAULT FALSE;
ALTER TABLE public.mission_core_prefs ADD COLUMN IF NOT EXISTS core_session_done BOOLEAN DEFAULT FALSE;

