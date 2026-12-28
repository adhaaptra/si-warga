import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 tidak membaca .env sendiri.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
