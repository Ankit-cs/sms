import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql", 
  schema: "./src/utils/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: "postgresql://postgres:Ankitkum@123@localhost:5432/smsAnkit", 
  },
  strict: true,
  verbose: true,
});
