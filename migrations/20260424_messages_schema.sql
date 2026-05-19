CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), 
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE, 
    sender_id UUID REFERENCES users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
); 