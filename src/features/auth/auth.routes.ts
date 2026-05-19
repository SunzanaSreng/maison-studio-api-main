import { Elysia, type Static } from "elysia";
import { authService } from "./auth.service";
import { requireAuth, type ApiResponse } from "../../middleware/auth";
import { registerSchema, loginSchema, verifyAccountSchema } from "./auth.types";
import {
	sendEmail,
	getAccountVerifiedEmailTemplate,
	getAccountRejectedEmailTemplate,
} from "../../utils/email";

type RegisterPayload = Static<typeof registerSchema>;
type LoginPayload = Static<typeof loginSchema>;
type VerifyAccountPayload = Static<typeof verifyAccountSchema>;

export const authRoutes = (app: Elysia) =>
	app
		.post(
			"/auth/register",
			async ({ body, set }: { body: RegisterPayload; set: any }) => {
				try {
					const result = await authService.register(body);
					set.status = 201;
					return {
						data: result,
						message: "Registration successful",
					} as ApiResponse;
				} catch (error) {
					set.status = 400;
					return {
						error: (error as Error).message,
					} as ApiResponse;
				}
			},
			{
				body: registerSchema,
			},
		)
		.post(
			"/auth/login",
			async ({ body, set }: { body: LoginPayload; set: any }) => {
				try {
					const result = await authService.login(body);
					return {
						data: result,
						message: "Login successful",
					} as ApiResponse;
				} catch (error) {
					set.status = 401;
					return {
						error: (error as Error).message,
					} as ApiResponse;
				}
			},
			{
				body: loginSchema,
			},
		)
		.post("/auth/logout", async () => {
			return { message: "Logged out successfully" };
		})
		.post(
			"/auth/verify-account",
			async ({ body, set }: { body: VerifyAccountPayload; set: any }) => {
				try {
					const verifiedUser = await authService.verifyAccount(
						body.userId,
					);

					// Send verification email
					const verificationTemplate =
						getAccountVerifiedEmailTemplate(verifiedUser.email);

					await sendEmail(
						verifiedUser.email,
						"Account Verified - Maison Studio",
						verificationTemplate,
					);

					return {
						data: verifiedUser,
						message:
							"Account verified successfully. Verification email sent.",
					} as ApiResponse;
				} catch (error) {
					set.status = 400;
					return {
						error: (error as Error).message,
					} as ApiResponse;
				}
			},
			{
				body: verifyAccountSchema,
			},
		)
		.post(
			"/auth/reject-user",
			async ({ body, set }: { body: VerifyAccountPayload; set: any }) => {
				try {
					const result = await authService.rejectUser(body.userId);

					// Send rejection email
					const rejectionTemplate = getAccountRejectedEmailTemplate(
						result.email,
					);

					await sendEmail(
						result.email,
						"Application Status Update - Maison Studio",
						rejectionTemplate,
					);

					return {
						data: { email: result.email },
						message:
							"User rejected successfully. Rejection email sent.",
					} as ApiResponse;
				} catch (error) {
					set.status = 400;
					return {
						error: (error as Error).message,
					} as ApiResponse;
				}
			},
			{
				body: verifyAccountSchema,
			},
		)
		.use(requireAuth)
		.get("/auth/me", async ({ user }) => {
			return {
				data: user,
				message: "User retrieved successfully",
			} as ApiResponse;
		})
		.post(
			"/auth/ping",
			async ({
				user,
			}): Promise<ApiResponse<{ pong: string; userId: string }>> => {
				return {
					data: {
						pong: "pong",
						userId: user!.id,
					},
					message: "Ping successful",
				};
			},
		);
