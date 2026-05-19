export interface User {
	id: string;
	fullName: string;
	email: string;
	phoneNumber?: string;
	role: string;
	brandName?: string;
	profileImage?: string;
	professionalBackground?: string;
	portfolios?: string[];
	socialMediaLinks?: string[];
	height?: string;
	measurements?: string;
	profession?: string;
	isVerified?: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}
