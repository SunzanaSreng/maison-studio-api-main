import { t, type Static } from "elysia";
import type { User } from "../users/users.types";

// Single source of truth for register schema
export const registerSchema = t.Object({
	email: t.String({ format: "email" }),
	password: t.String({ minLength: 6 }),
	fullName: t.String({ minLength: 1 }),
	role: t.Optional(
		t.Union([
			t.Literal("admin"),
			t.Literal("designer"),
			t.Literal("personnel"),
		]),
	),
	phoneNumber: t.Optional(t.String()),
	brandName: t.Optional(t.String()),
	profileImage: t.Optional(t.String()),
	socialMediaLinks: t.Optional(t.Array(t.String())),
	portfolios: t.Optional(t.Array(t.String())),
	professionalBackground: t.Optional(t.String()),
	height: t.Optional(t.String()),
	measurements: t.Optional(t.String()),
	profession: t.Optional(
		t.Union([
			t.Literal("model"),
			t.Literal("photographer"),
			t.Literal("stylist"),
		]),
	),
});

export const verifyAccountSchema = t.Object({
	userId: t.String(),
});

export type RegisterInput = Static<typeof registerSchema>;
export type VerifyAccountInput = Static<typeof verifyAccountSchema>;

export const loginSchema = t.Object({
	email: t.String({ format: "email" }),
	password: t.String(),
});

export type LoginInput = Static<typeof loginSchema>;

export interface LoginResponse {
	user: User;
	token: string;
}
