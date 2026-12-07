/**
 * Aplica les migracions a la base de dades de DATABASE_URL.
 * Ús: DATABASE_URL=postgres://... npm run db:migrate
 */
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("Sense DATABASE_URL: res a migrar (en local s'usa PGlite i es migra sol).");
  process.exit(0);
}
const client = postgres(url, { prepare: false, max: 1 });
await migrate(drizzle(client), { migrationsFolder: "drizzle" });
await client.end();
console.log("Migracions aplicades.");
