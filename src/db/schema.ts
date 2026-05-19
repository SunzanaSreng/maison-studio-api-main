import sql from "./connection";
import { readFileSync } from "fs";
import { join } from "path";

export async function initializeDatabase() {
	try {
		// Read and execute migration files in order
		const migrations = ["20260420_initial_schema.sql"];

		for (const migrationFile of migrations) {
			const migrationPath = join(
				__dirname,
				`../../migrations/${migrationFile}`,
			);
			const migrationSQL = readFileSync(migrationPath, "utf-8");

			// Execute the migration
			await sql.unsafe(migrationSQL);
			console.log(`✓ Executed ${migrationFile}`);
		}

		console.log("✓ Database schema initialized successfully");
	} catch (error) {
		console.error("✗ Failed to initialize database schema:", error);
		throw error;
	}
}
