import sql from "../../db/connection";
import type { User } from "./users.types";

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

export const userService = {
	async getAll(role?: string): Promise<User[]> {
		let query = sql`
      SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified, created_at, updated_at
      FROM users `;

		if (role) {
			query = sql`
      SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified, created_at, updated_at
      FROM users
      WHERE role = ${role}
      ORDER BY created_at DESC
    `;
		} else {
			query = sql`
      SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified, created_at, updated_at
      FROM users
      ORDER BY created_at DESC
    `;
		}

		const result = await query;
		return (result as any[]).map((user) => ({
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
			profession: user.profession,
			isVerified: user.is_verified,
			createdAt: user.created_at ? new Date(user.created_at) : undefined,
			updatedAt: user.updated_at ? new Date(user.updated_at) : undefined,
		}));
	},

	async getById(id: string): Promise<User | null> {
		const result = await sql`
      SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified, created_at, updated_at
      FROM users 
      WHERE id = ${id}
      LIMIT 1
    `;

		if (result.length === 0) {
			return null;
		}

		const user = result[0] as any;
		return {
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
			profession: user.profession,
			isVerified: user.is_verified,
			createdAt: user.created_at ? new Date(user.created_at) : undefined,
			updatedAt: user.updated_at ? new Date(user.updated_at) : undefined,
		};
	},

	async addPortfolios(
		userId: string,
		portfolioUrls: string[],
	): Promise<string[]> {
		const result = await sql`
      SELECT portfolios FROM users WHERE id = ${userId}
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		const existingPortfolios = parseJsonArray(
			(result[0] as any).portfolios,
		);
		const updatedPortfolios = [...existingPortfolios, ...portfolioUrls];

		// Use postgres jsonb operator to properly handle array concatenation
		await sql`
      UPDATE users 
      SET portfolios = ${updatedPortfolios}::jsonb
      WHERE id = ${userId}
    `;

		return updatedPortfolios;
	},

	async replaceProfileImage(
		userId: string,
		profileImageUrl: string,
	): Promise<string> {
		const result = await sql`
      SELECT id FROM users WHERE id = ${userId}
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		await sql`
      UPDATE users 
      SET profile_image = ${profileImageUrl}
      WHERE id = ${userId}
    `;

		return profileImageUrl;
	},

	async removePortfolios(
		userId: string,
		portfoliosToKeep: string[],
	): Promise<string[]> {
		const result = await sql`
      SELECT portfolios FROM users WHERE id = ${userId}
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		const currentPortfolios = parseJsonArray((result[0] as any).portfolios);
		const updatedPortfolios = currentPortfolios.filter((p: string) =>
			portfoliosToKeep.includes(p),
		);

		await sql`
      UPDATE users 
      SET portfolios = ${JSON.stringify(updatedPortfolios)}::jsonb
      WHERE id = ${userId}
    `;

		return updatedPortfolios;
	},

	async update(userId: string, updates: Partial<User>): Promise<User> {
		const result = await sql`
      SELECT id FROM users WHERE id = ${userId}
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		// Update each field individually if provided
		if (updates.fullName !== undefined) {
			await sql`
        UPDATE users 
        SET full_name = ${updates.fullName}
        WHERE id = ${userId}
      `;
		}

		if (updates.email !== undefined) {
			await sql`
        UPDATE users 
        SET email = ${updates.email}
        WHERE id = ${userId}
      `;
		}

		if (updates.phoneNumber !== undefined) {
			await sql`
        UPDATE users 
        SET phone_number = ${updates.phoneNumber}
        WHERE id = ${userId}
      `;
		}

		if (updates.brandName !== undefined) {
			await sql`
        UPDATE users 
        SET brand_name = ${updates.brandName}
        WHERE id = ${userId}
      `;
		}

		if (updates.professionalBackground !== undefined) {
			await sql`
        UPDATE users 
        SET professional_background = ${updates.professionalBackground}
        WHERE id = ${userId}
      `;
		}

		if (updates.socialMediaLinks !== undefined) {
			await sql`
        UPDATE users 
        SET social_media_links = ${JSON.stringify(updates.socialMediaLinks)}::jsonb
        WHERE id = ${userId}
      `;
		}

		if (updates.height !== undefined) {
			await sql`
        UPDATE users 
        SET height = ${updates.height}
        WHERE id = ${userId}
      `;
		}

		if (updates.measurements !== undefined) {
			await sql`
        UPDATE users 
        SET measurements = ${updates.measurements}
        WHERE id = ${userId}
      `;
		}

		const updatedUser = await this.getById(userId);
		if (!updatedUser) {
			throw new Error("Failed to retrieve updated user");
		}

		return updatedUser;
	},
};
