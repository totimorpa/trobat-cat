import { isDemoMode } from "@/lib/demo";
import { setDemoMode } from "@/app/actions";
import { getDict, type Lang } from "@/i18n/dict";

/** Franja superior només visible en mode demostració. */
export async function DemoBanner({ lang }: { lang: Lang }) {
  if (!(await isDemoMode())) return null;
  const t = getDict(lang);
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-signal px-5 py-1.5 text-center text-[0.85rem] text-ink">
      <span>{t.demo.banner}</span>
      <form action={setDemoMode.bind(null, false)}>
        <button className="font-semibold underline underline-offset-4">{t.demo.exit}</button>
      </form>
    </div>
  );
}

/** Interruptor discret al peu de pàgina per entrar i sortir del mode demostració. */
export async function DemoToggle({ lang }: { lang: Lang }) {
  const on = await isDemoMode();
  const t = getDict(lang);
  return (
    <form action={setDemoMode.bind(null, !on)}>
      <button className="ref text-[0.7rem] text-paper/25 hover:text-paper/70" title={on ? t.demo.toggleOff : t.demo.toggleOn}>
        {on ? t.demo.toggleOff.toLowerCase() : t.demo.toggleOn.toLowerCase()}
      </button>
    </form>
  );
}
