import type Elysia from "elysia";
import { requireAuth, type ApiResponse } from "../../middleware/auth";
import { paymentService } from "./payment.service";
import {
	paymentCreateSchema,
	paymentSMSAlertSchema,
	paymentUpdateSchema,
	type PaymentCreateInput,
	type PaymentSMSAlertInput,
	type PaymentUpdateInput,
} from "./payment.types";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";
import {
	getPaymentRejectedEmailTemplate,
	getPaymentVerifiedEmailTemplate,
	sendEmail,
} from "../../utils/email";

const PUBLIC_DIR = process.env.PUBLIC_DIR || "./public";

export const paymentRoutes = (app: Elysia) =>
	app
		.use(requireAuth)
		// POST - Create a new payment
		.post(
			"/payments",
			async ({ body, set }: { body: PaymentCreateInput; set: any }) => {
				try {
					const payment = await paymentService.createPayment(body);
					set.status = 201;
					return {
						data: payment,
						message: "Payment created successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: paymentCreateSchema,
			},
		)
		// GET - All payments
		.get("/payments", async ({ set }) => {
			try {
				const payments = await paymentService.getAllPayments();
				return {
					data: payments,
					message: "All payments retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Single payment by ID
		.get("/payments/:id", async ({ set, params: { id } }) => {
			try {
				const payment = await paymentService.getPaymentById(
					parseInt(id),
				);

				if (!payment) {
					set.status = 404;
					return {
						error: "Payment not found",
					};
				}

				return {
					data: payment,
					message: "Payment retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		// GET - Payments by project ID
		.get(
			"/payments/project/:projectId",
			async ({ set, params: { projectId } }) => {
				try {
					const payments =
						await paymentService.getPaymentsByProjectId(projectId);
					return {
						data: payments,
						message: "Payments retrieved successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		// PATCH - Update payment
		.patch(
			"/payments/:id",
			async ({ body, set, params: { id } }) => {
				try {
					const payment = await paymentService.updatePayment(
						parseInt(id),
						body as PaymentUpdateInput,
					);

					return {
						data: payment,
						message: "Payment updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
			{
				body: paymentUpdateSchema,
			},
		)
		// POST - Upload proof image for payment
		.post(
			"/payments/:id/proof-image",
			async ({ params, body, set }): Promise<any> => {
				try {
					const paymentId = parseInt(params.id);
					const data = body as any;

					// Get the proof image file
					const file = data.proofImage;

					if (!file) {
						set.status = 400;
						return {
							error: "No proof image provided",
						};
					}

					console.log(
						`📸 Uploading proof image for payment ${paymentId}`,
					);

					// Ensure payment proofs directory exists
					const proofsDir = join(PUBLIC_DIR, "payment-proofs");
					try {
						mkdirSync(proofsDir, { recursive: true });
					} catch (err: any) {
						if (err.code !== "EEXIST") throw err;
					}
					console.log(`📁 Payment proofs dir: ${proofsDir}`);

					// Process file
					if (file && typeof file === "object") {
						// Get file extension from name property or default to jpg
						const originalName = (file as any).name || "";
						const ext = originalName.split(".").pop() || "jpg";
						const fileName = `${randomUUID()}.${ext}`;
						const filePath = join(proofsDir, fileName);

						// Get buffer from file
						const buffer =
							file instanceof Uint8Array
								? file
								: (await (file as any).arrayBuffer?.())
									? Buffer.from(
											await (file as any).arrayBuffer(),
										)
									: Buffer.from(file);

						writeFileSync(filePath, buffer);
						console.log(
							`✓ Saved file: ${filePath} (${buffer.length} bytes)`,
						);

						const proofImageUrl = `/files/payment-proofs/${fileName}`;

						// Update payment with proof image URL
						const updatedPayment =
							await paymentService.updatePayment(paymentId, {
								proofImage: proofImageUrl,
							});

						return {
							data: updatedPayment,
							message: "Proof image uploaded successfully",
						};
					}

					set.status = 400;
					return {
						error: "Invalid file format",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		.post(
			"/payments/sms-alert",
			async ({ body, set }: { body: PaymentSMSAlertInput; set: any }) => {
				try {
					// Send verification email
					const verificationTemplate = body.isApproved
						? getPaymentVerifiedEmailTemplate(
								body.email,
								body.amount.toFixed(2),
							)
						: getPaymentRejectedEmailTemplate(
								body.email,
								body.amount.toFixed(2),
							);

					await sendEmail(
						body.email,
						body.isApproved
							? "Payment Approved - Maison Studio"
							: "Payment Rejected - Maison Studio",
						verificationTemplate,
					);

					return {
						data: null,
						message: "Payment email sent.",
					} as ApiResponse;
				} catch (error) {
					set.status = 400;
					return {
						error: (error as Error).message,
					} as ApiResponse;
				}
			},
			{
				body: paymentSMSAlertSchema,
			},
		)
		// DELETE - Delete a payment
		.delete("/payments/:id", async ({ set, params: { id } }) => {
			try {
				const deleted = await paymentService.deletePayment(
					parseInt(id),
				);

				if (!deleted) {
					set.status = 404;
					return {
						error: "Payment not found",
					};
				}

				return {
					message: "Payment deleted successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		});
