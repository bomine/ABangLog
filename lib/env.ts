import "server-only";
import { z } from "zod";

const authEnvSchema = z.object({
  ADMIN_PIN_HASH: z.string().min(1),
  SESSION_SECRET: z.string().min(32)
});

const sheetsEnvSchema = authEnvSchema.extend({
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().min(1),
  THEME_LIST_SPREADSHEET_ID: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().email(),
  GOOGLE_PRIVATE_KEY: z.string().min(1)
});

export function getAuthEnv() {
  const parsed = authEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Missing or invalid environment variables: ${keys}`);
  }

  return parsed.data;
}

export function getEnv() {
  const parsed = sheetsEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Missing or invalid environment variables: ${keys}`);
  }

  return {
    ...parsed.data,
    GOOGLE_PRIVATE_KEY: parsed.data.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n")
  };
}
