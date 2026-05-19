import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { hash, compare } from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export async function hashPassword(password: string): Promise<string> {
	return hash(password, 10);
}

export async function comparePasswords(
	password: string,
	passwordHash: string,
): Promise<boolean> {
	return compare(password, passwordHash);
}

export function generateToken(
	userId: string,
	expiresIn: number = 604800, // 7 days in seconds
): string {
	return jwt.sign({ userId }, JWT_SECRET as string, {
		expiresIn,
	});
}

export function verifyToken(token: string): { userId: string } | null {
	try {
		return jwt.verify(token, JWT_SECRET as string) as { userId: string };
	} catch {
		return null;
	}
}

export function getTokenFromBearer(authHeader: string): string | null {
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return null;
	}
	return authHeader.slice(7);
}
