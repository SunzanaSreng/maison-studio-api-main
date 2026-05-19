import { t, type Static } from "elysia";

export interface Message {
	id: string;
	projectId: string;
	senderId: string;
	content: string;
	createdAt: string; // ISO date string
}

export const messageRequestSchema = t.Object({
	projectId: t.String({ format: "uuid" }),
	senderId: t.String({ format: "uuid" }),
	content: t.String(),
});

export type MessageRequestInput = Static<typeof messageRequestSchema>;

export const messageUpdateSchema = t.Partial(messageRequestSchema);
