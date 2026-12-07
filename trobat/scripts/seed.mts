/**
 * Carrega els objectes de DEMOSTRACIÓ a la base de dades de DATABASE_URL (si és buida).
 * Ús: DATABASE_URL=postgres://... npm run db:seed
 */
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/lib/db/schema.ts";
import { seedIfEmpty } from "../src/lib/db/seed.ts";
import type { DB } from "../src/lib/db";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("Sense DATABASE_URL: en local les dades de demostració es carreguen soles.");
  process.exit(0);
}
const client = postgres(url, { prepare: false, max: 1 });
await seedIfEmpty(drizzle(client, { schema }) as unknown as DB);
await client.end();
