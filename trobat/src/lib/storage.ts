import "server-only";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { nanoid } from "nanoid";
import { getDict, type Lang } from "@/i18n/dict";

export const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

/**
 * Desa una foto i en retorna l'URL pública.
 *  - Amb BLOB_READ_WRITE_TOKEN → Vercel Blob (producció).
 *  - Sense → disc local (.data/uploads), servit per /api/fitxers/[nom].
 */
export async function saveImage(file: File, lang: Lang = "ca"): Promise<string> {
  const e = getDict(lang).err;
  const ext = TYPES[file.type];
  if (!ext) throw new Error(e.photoType);
  if (file.size > MAX_IMAGE_BYTES) throw new Error(e.photoSize);
  const name = `${nanoid(16)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`objectes/${name}`, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) {
    throw new Error("Falta configurar l'emmagatzematge de fotos (BLOB_READ_WRITE_TOKEN).");
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/api/fitxers/${name}`;
}

/** Esborra la foto d'un objecte (només si és a Vercel Blob o al disc local). */
export async function deleteImage(url: string | null) {
  if (!url) return;
  try {
    if (url.includes(".blob.vercel-storage.com") && process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(url);
    } else if (url.startsWith("/api/fitxers/")) {
      const { unlink } = await import("node:fs/promises");
      await unlink(path.join(UPLOAD_DIR, path.basename(url)));
    }
  } catch {
    // si no es pot esborrar la foto, no bloquegem l'esborrat de l'objecte
  }
}
