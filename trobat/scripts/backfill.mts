/**
 * Després de la migració 0001: marca com a demostració els objectes ficticis existents
 * i els dona coordenades aproximades (centre del municipi).
 * Ús: npx tsx --env-file=.env.vercel scripts/backfill.mts
 */
import postgres from "postgres";
import { readFileSync } from "node:fs";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Falta DATABASE_URL");
const sql = postgres(url, { prepare: false, max: 1 });
const munis = JSON.parse(readFileSync("src/data/municipis.json", "utf8")) as { c: string; x: number; y: number }[];
const demo = await sql`update items set is_demo = true where reporter_name = 'Demo' returning id`;
console.log("marcats com a demo:", demo.length);
const rows = await sql`select id, municipality_code from items where found_lat is null`;
for (const r of rows) {
  const m = munis.find((x) => x.c === r.municipality_code);
  if (!m) continue;
  const j = () => (Math.random() - 0.5) * 0.012;
  await sql`update items set found_lat = ${m.y + j()}, found_lon = ${m.x + j()} where id = ${r.id}`;
}
console.log("coordenades:", rows.length);
await sql.end();
