import { t, type Static } from "elysia";

/*
CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    amount DECIMAL(10, 2) NOT NULL,
    proof_image TEXT, 
    status TEXT DEFAULT 'in_review' CHECK (status IN ('in_review', 'approved', 'rejected')), 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

export type PaymentStatus = "in_review" | "approved" | "rejected";

export interface Payment {
	paymentId: number;
	projectId: string;
	amount: number;
	proofImage?: string;
	status: PaymentStatus;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
}

export const paymentCreateSchema = t.Object({
	projectId: t.String({ format: "uuid" }),
	amount: t.Number(),
	status: t.Union([
		t.Literal("finalized"),
		t.Literal("in_review"),
		t.Literal("approved"),
		t.Literal("rejected"),
	]),
});

export type PaymentCreateInput = Static<typeof paymentCreateSchema>;

export const paymentUpdateSchema = t.Partial(
	t.Object({
		amount: t.Number(),
		proofImage: t.String(),
		status: t.Union([
			t.Literal("finalized"),
			t.Literal("in_review"),
			t.Literal("approved"),
			t.Literal("rejected"),
		]),
	}),
);

export type PaymentUpdateInput = Static<typeof paymentUpdateSchema>;

export const paymentSMSAlertSchema = t.Object({
	amount: t.Number(),
	email: t.String({ format: "email" }),
	isApproved: t.Boolean(),
});

export type PaymentSMSAlertInput = Static<typeof paymentSMSAlertSchema>;
