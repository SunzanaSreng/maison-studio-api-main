import { Elysia } from "elysia";
import { getTokenFromBearer, verifyToken } from "../utils/auth";
import sql from "../db/connection";
import type { User } from "../features/users/users.types";

export interface ApiResponse<T = any> {
	data?: T;
	error?: string;
	message?: string;
}

// Helper function to safely parse JSON array fields
const parseJsonArray = (value: any): any[] => {
	if (Array.isArray(value)) return value;
	if (typeof value === "string") {
		try {
			return JSON.parse(value);
		} catch {
			return [];
		}
	}
	return [];
};

export const authMiddleware = (app: Elysia) =>
	app.derive(async ({ headers }) => {
		const authHeader = headers.authorization;

		if (!authHeader) {
			return { user: undefined as User | undefined };
		}

		const token = getTokenFromBearer(authHeader);

		if (!token) {
			return { user: undefined as User | undefined };
		}

		const decoded = verifyToken(token);

		if (!decoded) {
			return { user: undefined as User | undefined };
		}

		// Get user from database
		try {
			const result = await sql`
        SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements
        FROM users 
        WHERE id = ${decoded.userId}
        LIMIT 1
      `;

			if (result.length > 0) {
				const user = result[0] as any;
				return {
					user: {
						id: user.id,
						email: user.email,
						fullName: user.full_name,
						phoneNumber: user.phone_number,
						role: user.role,
						brandName: user.brand_name,
						profileImage: user.profile_image,
						portfolios: parseJsonArray(user.portfolios),
						socialMediaLinks: parseJsonArray(
							user.social_media_links,
						),
						professionalBackground: user.professional_background,
						height: user.height,
						measurements: user.measurements,
					} as User,
				};
			}

			return { user: undefined as User | undefined };
		} catch (error) {
			console.error("Auth middleware error:", error);
			return { user: undefined as User | undefined };
		}
	});

export const requireAuth = (app: Elysia) =>
	app.derive(async ({ headers, set }) => {
		const authHeader = headers.authorization;

		if (!authHeader) {
			set.status = 401;
			throw new Error("Missing authorization header");
		}

		const token = getTokenFromBearer(authHeader);

		if (!token) {
			set.status = 401;
			throw new Error("Invalid token format");
		}

		const decoded = verifyToken(token);

		if (!decoded) {
			set.status = 401;
			throw new Error("Invalid or expired token");
		}

		// Get user from database
		try {
			const result = await sql`
        SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements
        FROM users 
        WHERE id = ${decoded.userId}
        LIMIT 1
      `;

			if (result.length === 0) {
				set.status = 401;
				throw new Error("User not found");
			}

			const user = result[0] as any;
			return {
				user: {
					id: user.id,
					email: user.email,
					fullName: user.full_name,
					phoneNumber: user.phone_number,
					role: user.role,
					brandName: user.brand_name,
					profileImage: user.profile_image,
					portfolios: parseJsonArray(user.portfolios),
					socialMediaLinks: parseJsonArray(user.social_media_links),
					professionalBackground: user.professional_background,
					height: user.height,
					measurements: user.measurements,
				} as User,
			};
		} catch (error) {
			set.status = 401;
			throw new Error("Authentication failed");
		}
	});
