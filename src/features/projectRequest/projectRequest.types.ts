import { t, type Static } from "elysia";
/*
CREATE TABLE requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    service_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, 
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    project_budget DECIMAL(10, 2) NOT NULL,
    project_date DATE NOT NULL,
    project_description TEXT NOT NULL,
    project_name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

export type ProjectRequestRequestStatus = "pending" | "accepted" | "declined";

export interface ProjectRequest {
	id: string;
	clientId: string;
	serviceId: string;
	status: ProjectRequestRequestStatus;
	projectBudget: number;
	projectDate: string; // ISO date string
	projectDescription: string;
	projectName: string;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
}

export const projectRequestRequestSchema = t.Object({
	clientId: t.String({ format: "uuid" }),
	serviceId: t.String({ format: "uuid" }),
	status: t.Union([
		t.Literal("pending"),
		t.Literal("accepted"),
		t.Literal("declined"),
	]),
	projectBudget: t.Number(),
	projectDate: t.String({ format: "date" }),
	projectDescription: t.String(),
	projectName: t.String(),
});

export type ProjectRequestRequestInput = Static<
	typeof projectRequestRequestSchema
>;

export const projectRequestUpdateSchema = t.Partial(
	projectRequestRequestSchema,
);
