import { db } from "@/utils/db/dbConfig";
import { Users } from "@/utils/db/schema";

async function main() {
  try {
    const users = await db.select().from(Users);
    console.log("Connected to PostgreSQL successfully!");
    console.log("Current users:", users);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    process.exit();
  }
}

main();
