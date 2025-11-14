import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
const pool = new Pool({
  // NOTE: encode special characters in password, e.g. '@' => '%40'
  connectionString: "postgresql://postgres:Ankitkum%40123@localhost:5432/smsAnkit",
});
export const db = drizzle(pool, { schema });
