-- MAURINEX ADMIN PANEL: AGENTIC IDE & REWIND SYSTEM SCHEMA (NEON POSTGRES)

-- 1. Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email VARCHAR(255) UNIQUE,
    role VARCHAR(20) DEFAULT 'editor', -- 'admin', 'editor', 'viewer'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- 2. Agent Sessions (Persistent contexts for Gemini)
CREATE TABLE IF NOT EXISTS agent_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id INTEGER REFERENCES admin_users(id),
    title TEXT DEFAULT 'New Session',
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'archived', 'deleted'
    context_summary TEXT, -- Brief summary of the current project state for the agent
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Agent Messages (History for the "Agentic IDE")
CREATE TABLE IF NOT EXISTS agent_messages (
    id SERIAL PRIMARY KEY,
    session_id UUID REFERENCES agent_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user', 'assistant', 'system', 'tool'
    content TEXT,
    tool_calls JSONB, -- Stores Gemini tool call objects
    tool_results JSONB, -- Stores the output from executed tools
    tokens_used INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. File History (The "Rewind System")
CREATE TABLE IF NOT EXISTS file_history (
    id SERIAL PRIMARY KEY,
    file_path TEXT NOT NULL,
    content TEXT NOT NULL, -- The full content at that point (or diffs, but full content is safer for "Rewind")
    version_label VARCHAR(100), -- e.g., "Before bulk translation", "Pre-refactor"
    user_id INTEGER REFERENCES admin_users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Translation Proposals (Advanced Workflow)
CREATE TABLE IF NOT EXISTS translation_proposals (
    id SERIAL PRIMARY KEY,
    key_path TEXT NOT NULL, -- e.g., "translations.en.welcome_msg"
    source_text TEXT NOT NULL,
    target_lang VARCHAR(10) NOT NULL,
    proposed_text TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    ai_refined BOOLEAN DEFAULT FALSE, -- If Gemini polished the translation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by INTEGER REFERENCES admin_users(id)
);

-- 6. System Settings
CREATE TABLE IF NOT EXISTS system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed initial settings
INSERT INTO system_settings (key, value) VALUES 
('gemini_config', '{"model": "gemini-2.0-flash-exp", "temperature": 0.7, "max_tokens": 8192}')
ON CONFLICT (key) DO NOTHING;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_messages_session ON agent_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_file_history_path ON file_history(file_path);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON translation_proposals(status);
