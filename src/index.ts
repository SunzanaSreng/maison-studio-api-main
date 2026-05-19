import { Elysia } from "elysia";
import cors from "@elysiajs/cors";
import "dotenv/config";
import { join } from "path";
import { initializeDatabase } from "./db/schema";
import { authMiddleware } from "./middleware/auth";
import { authRoutes } from "./features/auth/auth.routes";
import { usersRoutes } from "./features/users/users.routes";
import { projectRequestRoutes } from "./features/projectRequest/projectRequest.routes";
import { projectRoutes } from "./features/project/project.routes";
import { paymentRoutes } from "./features/payment/payment.routes";
import { messagesRoutes } from "./features/messages/messages.routes";

const PORT = parseInt(process.env.PORT || "3000");
const PUBLIC_DIR = process.env.PUBLIC_DIR || "./public";

const app = new Elysia()
	.use(cors())
	.use(authMiddleware)
	.group("/api", (app) =>
		app
			.get("/files/*", async ({ params, set }) => {
				const filePath = params["*"];
				const fullPath = join(PUBLIC_DIR, filePath);
				console.log(`📁 Serving file: ${fullPath}`);

				try {
					const file = Bun.file(fullPath);
					const exists = await file.exists();

					if (!exists) {
						console.log(`❌ File not found: ${fullPath}`);
						set.status = 404;
						return { error: `File not found: ${filePath}` };
					}

					console.log(`✓ File served: ${fullPath}`);
					return file;
				} catch (error) {
					console.error(`Error serving file: ${fullPath}`, error);
					set.status = 500;
					return { error: (error as Error).message };
				}
			})
			.use(usersRoutes)
			.use(authRoutes)
			.use(projectRequestRoutes)
			.use(projectRoutes)
			.use(paymentRoutes)
			.use(messagesRoutes),
	)
	// Also serve from root for backwards compatibility
	.get("/files/*", async ({ params, set }) => {
		const filePath = params["*"];
		const fullPath = join(PUBLIC_DIR, filePath);
		console.log(`📁 Serving file from root: ${fullPath}`);

		try {
			const file = Bun.file(fullPath);
			const exists = await file.exists();

			if (!exists) {
				console.log(`❌ File not found: ${fullPath}`);
				set.status = 404;
				return { error: `File not found: ${filePath}` };
			}

			console.log(`✓ File served: ${fullPath}`);
			return file;
		} catch (error) {
			console.error(`Error serving file: ${fullPath}`, error);
			set.status = 500;
			return { error: (error as Error).message };
		}
	})
	// Serve static files from public directory
	.get("/public/*", async ({ params }) => {
		const filePath = params["*"];
		try {
			return Bun.file(`./public/${filePath}`);
		} catch (error) {
			return new Response("Not found", { status: 404 });
		}
	})
	// Health check endpoint
	.get("/health", () => ({ status: "ok" }))
	// Test endpoint that requires auth
	.get("/test-protected", ({ user }) => {
		if (!user) {
			return { error: "Unauthorized" };
		}
		return {
			message: `Hello ${user.fullName}, you are authenticated`,
			user,
		};
	})
	.listen(PORT, async () => {
		console.log(`🚀 Server is running at http://localhost:${PORT}`);

		try {
			await initializeDatabase();
			console.log("✓ Database ready\n");
		} catch (error) {
			console.error("Failed to initialize database:", error);
			process.exit(1);
		}
	});

export type App = typeof app;
