import sql from "../../db/connection";
import type {
	Project,
	ProjectCreateInput,
	ProjectUpdateInput,
} from "./project.types";

export const projectService = {
	async createProject(input: ProjectCreateInput): Promise<Project> {
		const { requestId, status } = input;

		const result = await sql`
            INSERT INTO projects (request_id, status)
            VALUES (${requestId}, ${status})
            RETURNING id, request_id, status, created_at, updated_at
        `;

		if (result.length === 0) {
			throw new Error("Failed to create project");
		}

		const project = result[0] as any;
		return {
			id: project.id,
			requestId: project.request_id,
			status: project.status,
			createdAt: project.created_at.toISOString(),
			updatedAt: project.updated_at.toISOString(),
		};
	},

	async getAllProjects(): Promise<Project[]> {
		const result = await sql`
            SELECT id, request_id, status, created_at, updated_at
            FROM projects
            ORDER BY created_at DESC
        `;

		return result.map((project: any) => ({
			id: project.id,
			requestId: project.request_id,
			status: project.status,
			createdAt: project.created_at.toISOString(),
			updatedAt: project.updated_at.toISOString(),
		}));
	},

	async getProjectById(projectId: string): Promise<Project | null> {
		const result = await sql`
            SELECT id, request_id, status, created_at, updated_at
            FROM projects
            WHERE id = ${projectId}
        `;

		if (result.length === 0) {
			return null;
		}

		const project = result[0] as any;
		return {
			id: project.id,
			requestId: project.request_id,
			status: project.status,
			createdAt: project.created_at.toISOString(),
			updatedAt: project.updated_at.toISOString(),
		};
	},

	async getProjectsByRequestId(requestId: string): Promise<Project[]> {
		const result = await sql`
            SELECT id, request_id, status, created_at, updated_at
            FROM projects
            WHERE request_id = ${requestId}
            ORDER BY created_at DESC
        `;

		return result.map((project: any) => ({
			id: project.id,
			requestId: project.request_id,
			status: project.status,
			createdAt: project.created_at.toISOString(),
			updatedAt: project.updated_at.toISOString(),
		}));
	},

	async updateProject(
		projectId: string,
		updates: ProjectUpdateInput,
	): Promise<Project> {
		const setClauses: string[] = [];
		const values: any[] = [];

		if (updates.status !== undefined) {
			setClauses.push(`status = $${setClauses.length + 1}`);
			values.push(updates.status);
		}

		if (setClauses.length === 0) {
			throw new Error("No fields to update");
		}

		setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
		values.push(projectId);

		const query = `
			UPDATE projects
			SET ${setClauses.join(", ")}
			WHERE id = $${setClauses.length}
			RETURNING id, request_id, status, created_at, updated_at
		`;

		const result = await sql.unsafe(query, values);

		if (result.length === 0) {
			throw new Error("Failed to update project");
		}

		const project = result[0] as any;
		return {
			id: project.id,
			requestId: project.request_id,
			status: project.status,
			createdAt: project.created_at.toISOString(),
			updatedAt: project.updated_at.toISOString(),
		};
	},

	async deleteProject(projectId: string): Promise<boolean> {
		const result = await sql`
			DELETE FROM projects
			WHERE id = ${projectId}
		`;

		return result.length > 0;
	},
};
