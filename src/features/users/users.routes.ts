import { Elysia } from "elysia";
import { userService } from "./users.service";
import { requireAuth, type ApiResponse } from "../../middleware/auth";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";

const PUBLIC_DIR = process.env.PUBLIC_DIR || "./public";

export const usersRoutes = (app: Elysia) =>
	app
		.get("/users", async ({ set, query }): Promise<ApiResponse> => {
			try {
				const role = (query as any)?.role || undefined;
				const users = await userService.getAll(role);
				return {
					data: users,
					message: "Users retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		.get("/users/:id", async ({ params, set }): Promise<ApiResponse> => {
			try {
				const user = await userService.getById(params.id);
				if (!user) {
					set.status = 404;
					return {
						error: "User not found",
					};
				}
				return {
					data: user,
					message: "User retrieved successfully",
				};
			} catch (error) {
				set.status = 500;
				return {
					error: (error as Error).message,
				};
			}
		})
		.post(
			"/users/:id/portfolios",
			async ({ params, body, set }): Promise<ApiResponse> => {
				try {
					const portfolioUrls: string[] = [];
					const data = body as any;

					// Get the portfolios array - Elysia gives us the FormData fields directly
					const files = Array.isArray(data.portfolios)
						? data.portfolios
						: data.portfolios
							? [data.portfolios]
							: [];

					console.log(
						`📸 Uploading ${files.length} portfolio files for user ${params.id}`,
					);

					// Ensure portfolios directory exists
					const portfoliosDir = join(PUBLIC_DIR, "portfolios");
					try {
						mkdirSync(portfoliosDir, { recursive: true });
					} catch (err: any) {
						if (err.code !== "EEXIST") throw err;
					}
					console.log(`📁 Portfolio dir: ${portfoliosDir}`);

					// Process each file
					for (const file of files) {
						if (file && typeof file === "object") {
							// Get file extension from name property or default to jpg
							const originalName = (file as any).name || "";
							const ext = originalName.split(".").pop() || "jpg";
							const fileName = `${randomUUID()}.${ext}`;
							const filePath = join(portfoliosDir, fileName);

							// Get buffer from file
							const buffer =
								file instanceof Uint8Array
									? file
									: (await (file as any).arrayBuffer?.())
										? Buffer.from(
												await (
													file as any
												).arrayBuffer(),
											)
										: Buffer.from(file);

							writeFileSync(filePath, buffer);
							console.log(
								`✓ Saved file: ${filePath} (${buffer.length} bytes)`,
							);

							portfolioUrls.push(`/files/portfolios/${fileName}`);
						}
					}

					console.log(`Stored URLs:`, portfolioUrls);
					const updatedPortfolios = await userService.addPortfolios(
						params.id,
						portfolioUrls,
					);

					return {
						data: updatedPortfolios,
						message: "Portfolios added successfully",
					};
				} catch (error) {
					console.error("Portfolio upload error:", error);
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		.post(
			"/users/:id/profile-image",
			async ({ params, body, set }): Promise<ApiResponse> => {
				try {
					const data = body as any;
					const file = data.profileImage;

					if (!file) {
						set.status = 400;
						return {
							error: "No file provided",
						};
					}

					// Ensure profile directory exists
					const profileDir = join(PUBLIC_DIR, "profile");
					try {
						mkdirSync(profileDir, { recursive: true });
					} catch (err: any) {
						if (err.code !== "EEXIST") throw err;
					}

					const originalName = (file as any).name || "profile.jpg";
					const ext = originalName.split(".").pop() || "jpg";
					const fileName = `${randomUUID()}.${ext}`;
					const filePath = join(profileDir, fileName);

					// Get buffer from file
					const buffer =
						file instanceof Uint8Array
							? file
							: (await (file as any).arrayBuffer?.())
								? Buffer.from(await (file as any).arrayBuffer())
								: Buffer.from(file);

					writeFileSync(filePath, buffer);

					const profileImageUrl = `/files/profile/${fileName}`;
					const updatedProfileImage =
						await userService.replaceProfileImage(
							params.id,
							profileImageUrl,
						);

					return {
						data: { profileImage: updatedProfileImage },
						message: "Profile image updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		.delete(
			"/users/:id/portfolios",
			async ({ params, body, set }): Promise<ApiResponse> => {
				try {
					const { portfolios } = body as { portfolios: string[] };

					if (!Array.isArray(portfolios)) {
						set.status = 400;
						return {
							error: "portfolios must be an array",
						};
					}

					const updatedPortfolios =
						await userService.removePortfolios(
							params.id,
							portfolios,
						);

					return {
						data: updatedPortfolios,
						message: "Portfolios removed successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		)
		.patch(
			"/users/:id",
			async ({ params, body, set }): Promise<ApiResponse> => {
				try {
					const updates = body as any;

					const updatedUser = await userService.update(
						params.id,
						updates,
					);

					return {
						data: { user: updatedUser },
						message: "Profile updated successfully",
					};
				} catch (error) {
					set.status = 500;
					return {
						error: (error as Error).message,
					};
				}
			},
		);
