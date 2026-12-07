import "server-only";
import { cookies } from "next/headers";

export const DEMO_COOKIE = "trobat_demo";

/** Mode demostració: mostra només els objectes ficticis (per a presentacions). */
export async function isDemoMode() {
  return (await cookies()).get(DEMO_COOKIE)?.value === "1";
}
