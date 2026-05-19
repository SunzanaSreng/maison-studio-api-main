import {
	hashPassword,
	comparePasswords,
	generateToken,
} from "../../utils/auth";
import sql from "../../db/connection";
import type { LoginInput, LoginResponse, RegisterInput } from "./auth.types";
import type { User } from "../users/users.types";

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

export const authService = {
	async register(input: RegisterInput): Promise<LoginResponse> {
		const {
			email,
			password,
			fullName,
			role = "designer",
			phoneNumber,
			brandName,
			profileImage,
			portfolios,
			socialMediaLinks,
			professionalBackground,
			height,
			measurements,
			profession,
		} = input;

		// Check if user already exists
		const existingUser = await sql`
      SELECT id FROM users WHERE email = ${email}
    `;

		if (existingUser.length > 0) {
			throw new Error("User already exists");
		}

		// Hash password
		const passwordHash = await hashPassword(password);

		// Create user with is_verified set to false
		const result = await sql`
      INSERT INTO users (email, full_name, password, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified)
      VALUES (${email}, ${fullName}, ${passwordHash}, ${phoneNumber || null}, ${role}, ${brandName || null}, ${profileImage || null}, ${JSON.stringify(portfolios || [])}, ${JSON.stringify(socialMediaLinks || [])}, ${professionalBackground || null}, ${height || null}, ${measurements || null}, ${profession || null}, false)
      RETURNING id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, is_verified
    `;

		if (result.length === 0) {
			throw new Error("Failed to create user");
		}

		const user = result[0] as any;
		const token = generateToken(user.id);

		return {
			user: {
				id: user.id,
				fullName: user.full_name,
				email: user.email,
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
			} as User,
			token,
		};
	},

	async login(input: LoginInput): Promise<LoginResponse> {
		const { email, password } = input;

		// Find user by email
		const result = await sql`
      SELECT id, email, full_name, phone_number, password, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

		if (result.length === 0) {
			throw new Error("Invalid email or password");
		}

		const user = result[0] as any;
		console.log(JSON.stringify(user, null, 2)); // Debugging line to check user data

		// Check if account is verified (skip for admin)
		if (user.role !== "admin" && !user.is_verified) {
			throw new Error(
				"Account not verified. Please check your email to verify your account.",
			);
		}

		// Verify password
		const isValid = await comparePasswords(password, user.password);

		if (!isValid) {
			throw new Error("Invalid email or password");
		}

		// Generate token
		const token = generateToken(user.id);

		return {
			user: {
				id: user.id,
				fullName: user.full_name,
				email: user.email,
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
			} as User,
			token,
		};
	},

	async verifyAccount(userId: string): Promise<User> {
		// Get user to verify
		const result = await sql`
      SELECT id, email, full_name, phone_number, role, brand_name, profile_image, portfolios, social_media_links, professional_background, height, measurements, profession, is_verified
      FROM users
      WHERE id = ${userId}
      LIMIT 1
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		const user = result[0] as any;

		// Update is_verified to true
		await sql`
      UPDATE users
      SET is_verified = true
      WHERE id = ${userId}
    `;

		// Return updated user
		return {
			id: user.id,
			fullName: user.full_name,
			email: user.email,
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
			isVerified: true,
		};
	},

	async rejectUser(
		userId: string,
	): Promise<{ email: string; message: string }> {
		// Get user email before deletion
		const result = await sql`
      SELECT id, email
      FROM users
      WHERE id = ${userId}
      LIMIT 1
    `;

		if (result.length === 0) {
			throw new Error("User not found");
		}

		const user = result[0] as any;
		const userEmail = user.email;

		// Delete user from database
		await sql`
      DELETE FROM users
      WHERE id = ${userId}
    `;

		return {
			email: userEmail,
			message: "User has been rejected and removed from the system",
		};
	},
};
