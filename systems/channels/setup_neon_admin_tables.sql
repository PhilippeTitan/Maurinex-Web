-- MAURINEX ADMIN PANEL: SPECIFIC BACKEND SCHEMA (NEON POSTGRES)
-- This schema handles the internal state of the Admin Panel (Agentic IDE, Rewind System, Terminal History)

-- 1. Admin Edit History (The "Rewind System" for individual fields)
-- This allows persistent undo/redo across browser sessions
CREATE TABLE IF NOT EXISTS admin_edit_history (
    id SERIAL PRIMARY KEY,
    field_key TEXT NOT NULL, -- e.g., 'serviceDetails.en[0].name'
    field_value TEXT, -- The value at this point in history
    version_index INTEGER NOT NULL, -- 0-based index for undo/redo tracking
    session_id UUID DEFAULT gen_random_uuid(), -- Groups edits in a single work session
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Terminal & Chat History (The "Agentic IDE" Memory)
-- Replaces localStorage for terminal logs and AI conversations
CREATE TABLE IF NOT EXISTS admin_terminal_logs (
    id SERIAL PRIMARY KEY,
    source VARCHAR(50) NOT NULL, -- 'system', 'agent', 'user', 'terminal'
    content TEXT NOT NULL,
    level VARCHAR(20) DEFAULT 'info', -- 'info', 'warn', 'error', 'cmd'
    metadata JSONB, -- Stores command exit codes, tool results, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Staged Changes (The "Proposal Queue")
-- Stores changes before they are committed to translations/all.js
CREATE TABLE IF NOT EXISTS admin_staged_changes (
    id SERIAL PRIMARY KEY,
    field_key TEXT UNIQUE NOT NULL,
    original_value TEXT,
    staged_value TEXT,
    status VARCHAR(20) DEFAULT 'staged', -- 'staged', 'committed', 'discarded'
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Translation Task Queue (For Gemini refactor flow)
-- 1. User reviews -> 2. System translates -> 3. Gemini refines -> 4. User approves
CREATE TABLE IF NOT EXISTS translation_workflow (
    id SERIAL PRIMARY KEY,
    batch_id UUID DEFAULT gen_random_uuid(),
    field_key TEXT NOT NULL,
    source_text TEXT,
    target_lang VARCHAR(10),
    machine_translation TEXT,
    ai_refined_translation TEXT,
    current_step INTEGER DEFAULT 1, -- 1: Review, 2: Translate, 3: AI Refine, 4: Final Approval
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Admin Session State
-- Persists UI state (which tab was open, which card was selected)
CREATE TABLE IF NOT EXISTS admin_ui_state (
    user_id INTEGER PRIMARY KEY, -- Assuming 1 for now, or link to admin_users
    last_tab VARCHAR(50),
    selected_item_key TEXT,
    theme VARCHAR(20) DEFAULT 'dark',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_edit_history_key ON admin_edit_history(field_key);
CREATE INDEX IF NOT EXISTS idx_terminal_logs_time ON admin_terminal_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_workflow_batch ON translation_workflow(batch_id);

-- COMMENT: These tables enable the "Agentic IDE" to have a persistent memory 
-- and the "Rewind System" to function across multiple devices/sessions.
