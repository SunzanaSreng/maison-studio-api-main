import Postgres from "postgres";
import "dotenv/config";

const sql = Postgres(process.env.DATABASE_URL!);

export default sql;
