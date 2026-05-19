CREATE TABLE project_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, 
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    project_budget DECIMAL(10, 2) NOT NULL,
    project_date DATE NOT NULL,
    project_description TEXT NOT NULL,
    project_name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES project_requests(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'accepted' CHECK (status IN ('accepted', 'planning', 'shooting', 'editing', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    amount DECIMAL(10, 2) NOT NULL,
    proof_image TEXT, 
    status TEXT DEFAULT 'in_review' CHECK (status IN ('in_review', 'approved', 'rejected', 'finalized')), 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);