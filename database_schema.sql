-- MAURINEX Central Database Schema

CREATE TABLE IF NOT EXISTS maurinex_projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    source_note TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS license_keys (
    project_id TEXT NOT NULL REFERENCES maurinex_projects(id),
    code TEXT NOT NULL,
    email TEXT,
    status TEXT DEFAULT 'active',
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_at TIMESTAMPTZ,
    source_system TEXT,
    source_table TEXT,
    source_payload JSONB,
    migrated_at TIMESTAMPTZ,
    PRIMARY KEY (project_id, code)
);

CREATE TABLE IF NOT EXISTS migration_runs (
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed basic projects
INSERT INTO maurinex_projects (id, name, source_note) VALUES 
('maurair', 'MaurAIR', 'Initial seed'),
('mauricelle', 'MauricElle', 'Initial seed'),
('mmr', 'MMR', 'Initial seed'),
('mccee', 'MCCEE', 'Initial seed')
ON CONFLICT (id) DO NOTHING;

-- Record initial migration
INSERT INTO migration_runs (created_at) VALUES (NOW());
