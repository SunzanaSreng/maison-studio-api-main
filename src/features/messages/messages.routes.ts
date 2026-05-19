import type Elysia from "elysia";
import { requireAuth } from "../../middleware/auth";
import { messagesService } from "./messages.service";
import {
	messageRequestSchema,
	messageUpdateSchema,
	type MessageRequestInput,
} from "./messages.types";

export const messagesRoutes = (app: Elysia) =>
	app
		.use(requireAuth)
		// POST - Create a new message
		.post(
			"/messages",
			async ({ body, set }: { body: MessageRequestInput; set: any }) => {
				try {
					const message = await messagesService.createMessage(body);
					set.status = 201;
					return {
						data: message,
						message: "Message created successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: messageRequestSchema,
			},
		)
		.get("/messages", async ({ set }) => {
			try {
				const messages = await messagesService.getAllMessages();
				return {
					data: messages,
					message: "Messages retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Messages for a specific project
		.get(
			"/messages/project/:projectId",
			async ({ set, params: { projectId } }) => {
				try {
					const messages =
						await messagesService.getMessagesByProjectId(projectId);
					return {
						data: messages,
						message: "Messages retrieved successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		// GET - Single message by ID
		.get("/messages/:id", async ({ set, params: { id } }) => {
			try {
				const message = await messagesService.getMessageById(id);

				if (!message) {
					set.status = 404;
					return {
						error: "Message not found",
					};
				}

				return {
					data: message,
					message: "Message retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// PATCH - Update a message
		.patch(
			"/messages/:id",
			async ({ body, set, params: { id } }) => {
				try {
					const message = await messagesService.updateMessage(
						id,
						body as Partial<MessageRequestInput>,
					);

					return {
						data: message,
						message: "Message updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: messageUpdateSchema,
			},
		)
		// DELETE - Delete a message
		.delete("/messages/:id", async ({ set, params: { id } }) => {
			try {
				const deleted = await messagesService.deleteMessage(id);

				if (!deleted) {
					set.status = 404;
					return {
						error: "Message not found",
					};
				}

				return {
					message: "Message deleted successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		});
