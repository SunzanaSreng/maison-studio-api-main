import type Elysia from "elysia";
import { requireAuth } from "../../middleware/auth";
import { projectRequestService } from "./projectRequest.service";
import {
	projectRequestRequestSchema,
	projectRequestUpdateSchema,
	type ProjectRequestRequestInput,
} from "./projectRequest.types";

export const projectRequestRoutes = (app: Elysia) =>
	app
		.use(requireAuth)
		// POST - Create a new project request
		.post(
			"/project-requests",
			async ({
				body,
				set,
			}: {
				body: ProjectRequestRequestInput;
				set: any;
			}) => {
				try {
					const request =
						await projectRequestService.createProjectRequestRequest(
							body,
						);
					set.status = 201;
					return {
						data: request,
						message: "Project request created successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: projectRequestRequestSchema,
			},
		)
		// GET - All project requests (admin view)
		.get("/project-requests", async ({ set }) => {
			try {
				const requests =
					await projectRequestService.getAllProjectRequests();
				return {
					data: requests,
					message: "All project requests retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Single project request by ID
		.get("/project-requests/:id", async ({ set, params: { id } }) => {
			try {
				const request =
					await projectRequestService.getProjectRequestById(id);

				if (!request) {
					set.status = 404;
					return {
						error: "Project request not found",
					};
				}

				return {
					data: request,
					message: "Project request retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Project requests for a specific user (client or service provider)
		.get(
			"/project-requests/user/:userId",
			async ({ set, params: { userId } }) => {
				try {
					const requests =
						await projectRequestService.getAllProjectRequestsForUser(
							userId,
						);

					return {
						data: requests,
						message:
							"Project requests for user retrieved successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		// PATCH - Update project request status or details
		.patch(
			"/project-requests/:id",
			async ({ body, set, params: { id } }) => {
				try {
					const request =
						await projectRequestService.updateProjectRequest(
							id,
							body as Partial<ProjectRequestRequestInput>,
						);

					return {
						data: request,
						message: "Project request updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: projectRequestUpdateSchema,
			},
		)
		// DELETE - Delete a project request
		.delete("/project-requests/:id", async ({ set, params: { id } }) => {
			try {
				const deleted =
					await projectRequestService.deleteProjectRequest(id);

				if (!deleted) {
					set.status = 404;
					return {
						error: "Project request not found",
					};
				}

				return {
					message: "Project request deleted successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		});
