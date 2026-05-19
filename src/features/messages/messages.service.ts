import sql from "../../db/connection";
import type { Message, MessageRequestInput } from "./messages.types";

export const messagesService = {
	async getAllMessages(): Promise<Message[]> {
		const result = await sql`
            SELECT id, project_id, sender_id, content, created_at
            FROM messages
            ORDER BY created_at ASC
        `;
		return result.map((msg: any) => ({
			id: msg.id,
			projectId: msg.project_id,
			senderId: msg.sender_id,
			content: msg.content,
			createdAt: msg.created_at.toISOString(),
		}));
	},
	async createMessage(input: MessageRequestInput): Promise<Message> {
		const { projectId, senderId, content } = input;

		const result = await sql`
            INSERT INTO messages (project_id, sender_id, content)
            VALUES (${projectId}, ${senderId}, ${content})
            RETURNING id, project_id, sender_id, content, created_at
        `;

		if (result.length === 0) {
			throw new Error("Failed to create message");
		}

		const msg = result[0] as any;
		return {
			id: msg.id,
			projectId: msg.project_id,
			senderId: msg.sender_id,
			content: msg.content,
			createdAt: msg.created_at.toISOString(),
		};
	},
	async getMessagesByProjectId(projectId: string): Promise<Message[]> {
		const result = await sql`
            SELECT id, project_id, sender_id, content, created_at
            FROM messages
            WHERE project_id = ${projectId}
            ORDER BY created_at ASC
        `;
		return result.map((msg: any) => ({
			id: msg.id,
			projectId: msg.project_id,
			senderId: msg.sender_id,
			content: msg.content,
			createdAt: msg.created_at.toISOString(),
		}));
	},
	async getMessageById(messageId: string): Promise<Message | null> {
		const result = await sql`
            SELECT id, project_id, sender_id, content, created_at
            FROM messages
            WHERE id = ${messageId}
        `;
		if (result.length === 0) {
			return null;
		}
		const msg = result[0] as any;
		return {
			id: msg.id,
			projectId: msg.project_id,
			senderId: msg.sender_id,
			content: msg.content,
			createdAt: msg.created_at.toISOString(),
		};
	},
	async updateMessage(
		messageId: string,
		updates: Partial<MessageRequestInput>,
	): Promise<Message> {
		const setClause: string[] = [];
		const values: any[] = [];
		let paramIndex = 1;

		if (updates.projectId !== undefined) {
			setClause.push(`project_id = $${paramIndex++}`);
			values.push(updates.projectId);
		}
		if (updates.senderId !== undefined) {
			setClause.push(`sender_id = $${paramIndex++}`);
			values.push(updates.senderId);
		}
		if (updates.content !== undefined) {
			setClause.push(`content = $${paramIndex++}`);
			values.push(updates.content);
		}

		if (setClause.length === 0) {
			throw new Error("No fields to update");
		}

		values.push(messageId);

		const query = `
			UPDATE messages
			SET ${setClause.join(", ")}
			WHERE id = $${paramIndex}
			RETURNING id, project_id, sender_id, content, created_at
		`;

		const result = await sql.unsafe(query, values);

		if (result.length === 0) {
			throw new Error("Failed to update message");
		}

		const msg = result[0] as any;
		return {
			id: msg.id,
			projectId: msg.project_id,
			senderId: msg.sender_id,
			content: msg.content,
			createdAt: msg.created_at.toISOString(),
		};
	},
	async deleteMessage(messageId: string): Promise<boolean> {
		const result = await sql`
			DELETE FROM messages
			WHERE id = ${messageId}
		`;

		return result.length > 0;
	},
};
