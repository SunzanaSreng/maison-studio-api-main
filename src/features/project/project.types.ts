import { t, type Static } from "elysia";

/*
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES project_requests(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'accepted' CHECK (status IN ('planning', 'shooting', 'editing', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

export type ProjectStatus = "planning" | "shooting" | "editing" | "completed";

export interface Project {
	id: string;
	requestId: string;
	status: ProjectStatus;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
}

export const projectCreateSchema = t.Object({
	requestId: t.String({ format: "uuid" }),
	status: t.Union([
		t.Literal("accepted"),
		t.Literal("planning"),
		t.Literal("shooting"),
		t.Literal("editing"),
		t.Literal("completed"),
	]),
});

export type ProjectCreateInput = Static<typeof projectCreateSchema>;

export const projectUpdateSchema = t.Partial(
	t.Object({
		status: t.Union([
			t.Literal("accepted"),
			t.Literal("planning"),
			t.Literal("shooting"),
			t.Literal("editing"),
			t.Literal("completed"),
		]),
	}),
);

export type ProjectUpdateInput = Static<typeof projectUpdateSchema>;
