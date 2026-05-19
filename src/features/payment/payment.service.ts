import sql from "../../db/connection";
import type {
	Payment,
	PaymentCreateInput,
	PaymentUpdateInput,
} from "./payment.types";

export const paymentService = {
	async createPayment(input: PaymentCreateInput): Promise<Payment> {
		const { projectId, amount, status } = input;

		const result = await sql`
            INSERT INTO payments (project_id, amount, status)
            VALUES (${projectId}, ${amount}, ${status})
            RETURNING payment_id, project_id, amount, proof_image, status, created_at, updated_at
        `;

		if (result.length === 0) {
			throw new Error("Failed to create payment");
		}

		const payment = result[0] as any;
		return {
			paymentId: payment.payment_id,
			projectId: payment.project_id,
			amount: parseFloat(payment.amount),
			proofImage: payment.proof_image,
			status: payment.status,
			createdAt: payment.created_at.toISOString(),
			updatedAt: payment.updated_at.toISOString(),
		};
	},

	async getAllPayments(): Promise<Payment[]> {
		const result = await sql`
            SELECT payment_id, project_id, amount, proof_image, status, created_at, updated_at
            FROM payments
            ORDER BY created_at DESC
        `;

		return result.map((payment: any) => ({
			paymentId: payment.payment_id,
			projectId: payment.project_id,
			amount: parseFloat(payment.amount),
			proofImage: payment.proof_image,
			status: payment.status,
			createdAt: payment.created_at.toISOString(),
			updatedAt: payment.updated_at.toISOString(),
		}));
	},

	async getPaymentById(paymentId: number): Promise<Payment | null> {
		const result = await sql`
            SELECT payment_id, project_id, amount, proof_image, status, created_at, updated_at
            FROM payments
            WHERE payment_id = ${paymentId}
        `;

		if (result.length === 0) {
			return null;
		}

		const payment = result[0] as any;
		return {
			paymentId: payment.payment_id,
			projectId: payment.project_id,
			amount: parseFloat(payment.amount),
			proofImage: payment.proof_image,
			status: payment.status,
			createdAt: payment.created_at.toISOString(),
			updatedAt: payment.updated_at.toISOString(),
		};
	},

	async getPaymentsByProjectId(projectId: string): Promise<Payment[]> {
		const result = await sql`
            SELECT payment_id, project_id, amount, proof_image, status, created_at, updated_at
            FROM payments
            WHERE project_id = ${projectId}
            ORDER BY created_at DESC
        `;

		return result.map((payment: any) => ({
			paymentId: payment.payment_id,
			projectId: payment.project_id,
			amount: parseFloat(payment.amount),
			proofImage: payment.proof_image,
			status: payment.status,
			createdAt: payment.created_at.toISOString(),
			updatedAt: payment.updated_at.toISOString(),
		}));
	},

	async updatePayment(
		paymentId: number,
		updates: PaymentUpdateInput,
	): Promise<Payment> {
		const setClauses: string[] = [];
		const values: any[] = [];

		if (updates.amount !== undefined) {
			setClauses.push(`amount = $${setClauses.length + 1}`);
			values.push(updates.amount);
		}

		if (updates.proofImage !== undefined) {
			setClauses.push(`proof_image = $${setClauses.length + 1}`);
			values.push(updates.proofImage);
		}

		if (updates.status !== undefined) {
			setClauses.push(`status = $${setClauses.length + 1}`);
			values.push(updates.status);
		}

		if (setClauses.length === 0) {
			throw new Error("No fields to update");
		}

		setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
		values.push(paymentId);

		const query = `
			UPDATE payments
			SET ${setClauses.join(", ")}
			WHERE payment_id = $${setClauses.length}
			RETURNING payment_id, project_id, amount, proof_image, status, created_at, updated_at
		`;

		const result = await sql.unsafe(query, values);

		if (result.length === 0) {
			throw new Error("Failed to update payment");
		}

		const payment = result[0] as any;
		return {
			paymentId: payment.payment_id,
			projectId: payment.project_id,
			amount: parseFloat(payment.amount),
			proofImage: payment.proof_image,
			status: payment.status,
			createdAt: payment.created_at.toISOString(),
			updatedAt: payment.updated_at.toISOString(),
		};
	},

	async deletePayment(paymentId: number): Promise<boolean> {
		const result = await sql`
			DELETE FROM payments
			WHERE payment_id = ${paymentId}
		`;

		return result.length > 0;
	},
};
