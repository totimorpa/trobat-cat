import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/**
 * Base de dades:
 *  - Si hi ha DATABASE_URL → Postgres (Supabase, Neon, el que sigui) via postgres-js.
 *  - Si no → PGlite: un Postgres complet que corre dins Node i guarda les dades a .data/pglite.
 *    Ideal per desenvolupar sense instal·lar res. A producció cal DATABASE_URL.
 */
export type DB = PgDatabase<PgQueryResultHKT, typeof schema>;

const g = globalThis as unknown as { __trobatDb?: Promise<DB> };

async function create(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const client = postgres(url, { prepare: false, max: 5 });
    return drizzle(client, { schema }) as unknown as DB;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Falta DATABASE_URL. A producció cal una base de dades Postgres (Supabase, Neon...). Mira el README.",
    );
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = path.join(process.cwd(), ".data", "pglite");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });

  if (process.env.SEED_DEMO !== "false") {
    const { seedIfEmpty } = await import("./seed");
    await seedIfEmpty(db as unknown as DB);
  }
  return db as unknown as DB;
}

export function getDb(): Promise<DB> {
  if (!g.__trobatDb) {
    g.__trobatDb = create().catch((e) => {
      g.__trobatDb = undefined;
      throw e;
    });
  }
  return g.__trobatDb;
}

export { schema };
