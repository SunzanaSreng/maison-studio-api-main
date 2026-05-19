import { get } from "node:http";
import sql from "../../db/connection";
import type {
	ProjectRequest,
	ProjectRequestRequestInput,
} from "./projectRequest.types";
export const projectRequestService = {
	async createProjectRequestRequest(
		input: ProjectRequestRequestInput,
	): Promise<ProjectRequest> {
		const {
			clientId,
			serviceId,
			status,
			projectBudget,
			projectDate,
			projectDescription,
			projectName,
		} = input;

		const result = await sql`
            INSERT INTO project_requests (client_id, service_id, status, project_budget, project_date, project_description, project_name)
            VALUES (${clientId}, ${serviceId}, ${status}, ${projectBudget}, ${projectDate}, ${projectDescription}, ${projectName})
            RETURNING id, client_id, service_id, status, project_budget, project_date, project_description, project_name, created_at, updated_at
        `;

		if (result.length === 0) {
			throw new Error("Failed to create request");
		}

		const request = result[0] as any;
		return {
			id: request.id,
			clientId: request.client_id,
			serviceId: request.service_id,
			status: request.status,
			projectBudget: parseFloat(request.project_budget),
			projectDate: request.project_date.toISOString(),
			projectDescription: request.project_description,
			projectName: request.project_name,
			createdAt: request.created_at.toISOString(),
			updatedAt: request.updated_at.toISOString(),
		};
	},
	async getAllProjectRequestsForUser(
		userId: string,
	): Promise<ProjectRequest[]> {
		const result = await sql`
            SELECT id, client_id, service_id, status, project_budget, project_date, project_description, project_name, created_at, updated_at
            FROM project_requests
            WHERE client_id = ${userId} OR service_id = ${userId}
        `;
		return result.map((request: any) => ({
			id: request.id,
			clientId: request.client_id,
			serviceId: request.service_id,
			status: request.status,
			projectBudget: parseFloat(request.project_budget),
			projectDate: request.project_date.toISOString(),
			projectDescription: request.project_description,
			projectName: request.project_name,
			createdAt: request.created_at.toISOString(),
			updatedAt: request.updated_at.toISOString(),
		}));
	},
	async getProjectRequestById(
		requestId: string,
	): Promise<ProjectRequest | null> {
		const result = await sql`
            SELECT id, client_id, service_id, status, project_budget, project_date, project_description, project_name, created_at, updated_at
            FROM project_requests
            WHERE id = ${requestId}
        `;
		if (result.length === 0) {
			return null;
		}
		const request = result[0] as any;
		return {
			id: request.id,
			clientId: request.client_id,
			serviceId: request.service_id,
			status: request.status,
			projectBudget: parseFloat(request.project_budget),
			projectDate: request.project_date.toISOString(),
			projectDescription: request.project_description,
			projectName: request.project_name,
			createdAt: request.created_at.toISOString(),
			updatedAt: request.updated_at.toISOString(),
		};
	},
	async getAllProjectRequests(): Promise<ProjectRequest[]> {
		const result = await sql`
            SELECT id, client_id, service_id, status, project_budget, project_date, project_description, project_name, created_at, updated_at
            FROM project_requests
        `;
		return result.map((request: any) => ({
			id: request.id,
			clientId: request.client_id,
			serviceId: request.service_id,
			status: request.status,
			projectBudget: parseFloat(request.project_budget),
			projectDate: request.project_date.toISOString(),
			projectDescription: request.project_description,
			projectName: request.project_name,
			createdAt: request.created_at.toISOString(),
			updatedAt: request.updated_at.toISOString(),
		}));
	},
	async updateProjectRequest(
		requestId: string,
		updates: Partial<ProjectRequestRequestInput>,
	): Promise<ProjectRequest> {
		const setClause: string[] = [];
		const values: any[] = [];
		let paramIndex = 1;

		if (updates.status !== undefined) {
			setClause.push(`status = $${paramIndex++}`);
			values.push(updates.status);
		}
		if (updates.projectBudget !== undefined) {
			setClause.push(`project_budget = $${paramIndex++}`);
			values.push(updates.projectBudget);
		}
		if (updates.projectDate !== undefined) {
			setClause.push(`project_date = $${paramIndex++}`);
			values.push(updates.projectDate);
		}
		if (updates.projectDescription !== undefined) {
			setClause.push(`project_description = $${paramIndex++}`);
			values.push(updates.projectDescription);
		}
		if (updates.projectName !== undefined) {
			setClause.push(`project_name = $${paramIndex++}`);
			values.push(updates.projectName);
		}

		if (setClause.length === 0) {
			throw new Error("No fields to update");
		}

		setClause.push(`updated_at = CURRENT_TIMESTAMP`);
		values.push(requestId);

		const query = `
			UPDATE project_requests
			SET ${setClause.join(", ")}
			WHERE id = $${paramIndex}
			RETURNING id, client_id, service_id, status, project_budget, project_date, project_description, project_name, created_at, updated_at
		`;

		const result = await sql.unsafe(query, values);

		if (result.length === 0) {
			throw new Error("Failed to update request");
		}

		const request = result[0] as any;
		return {
			id: request.id,
			clientId: request.client_id,
			serviceId: request.service_id,
			status: request.status,
			projectBudget: parseFloat(request.project_budget),
			projectDate: request.project_date.toISOString(),
			projectDescription: request.project_description,
			projectName: request.project_name,
			createdAt: request.created_at.toISOString(),
			updatedAt: request.updated_at.toISOString(),
		};
	},
	async deleteProjectRequest(requestId: string): Promise<boolean> {
		const result = await sql`
			DELETE FROM project_requests
			WHERE id = ${requestId}
		`;

		return result.length > 0;
	},
};
