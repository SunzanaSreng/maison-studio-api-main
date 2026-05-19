import type Elysia from "elysia";
import { requireAuth } from "../../middleware/auth";
import { projectService } from "./project.service";
import {
	projectCreateSchema,
	projectUpdateSchema,
	type ProjectCreateInput,
	type ProjectUpdateInput,
} from "./project.types";

export const projectRoutes = (app: Elysia) =>
	app
		.use(requireAuth)
		// POST - Create a new project
		.post(
			"/projects",
			async ({ body, set }: { body: ProjectCreateInput; set: any }) => {
				try {
					const project = await projectService.createProject(body);
					set.status = 201;
					return {
						data: project,
						message: "Project created successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: projectCreateSchema,
			},
		)
		// GET - All projects
		.get("/projects", async ({ set }) => {
			try {
				const projects = await projectService.getAllProjects();
				return {
					data: projects,
					message: "All projects retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Single project by ID
		.get("/projects/:id", async ({ set, params: { id } }) => {
			try {
				const project = await projectService.getProjectById(id);

				if (!project) {
					set.status = 404;
					return {
						error: "Project not found",
					};
				}

				return {
					data: project,
					message: "Project retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Projects by request ID
		.get(
			"/projects/request/:requestId",
			async ({ set, params: { requestId } }) => {
				try {
					const projects =
						await projectService.getProjectsByRequestId(requestId);
					return {
						data: projects,
						message: "Projects retrieved successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		// PATCH - Update project
		.patch(
			"/projects/:id",
			async ({ body, set, params: { id } }) => {
				try {
					const project = await projectService.updateProject(
						id,
						body as ProjectUpdateInput,
					);

					return {
						data: project,
						message: "Project updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: projectUpdateSchema,
			},
		)
		// DELETE - Delete a project
		.delete("/projects/:id", async ({ set, params: { id } }) => {
			try {
				const deleted = await projectService.deleteProject(id);

				if (!deleted) {
					set.status = 404;
					return {
						error: "Project not found",
					};
				}

				return {
					message: "Project deleted successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		});
