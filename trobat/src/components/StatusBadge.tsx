import { STATUS_TONE } from "@/lib/catalog";
import { getDict, type Lang } from "@/i18n/dict";

const TONES = {
  open: "bg-signal text-ink",
  claimed: "bg-cobalt text-white",
  done: "bg-go text-white",
  hidden: "bg-muted text-white",
};

export function StatusBadge({ status, lang = "ca", className = "" }: { status: string; lang?: Lang; className?: string }) {
  const tone = STATUS_TONE[status] ?? "open";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[0.8rem] font-semibold ${TONES[tone]} ${className}`}>
      {getDict(lang).status[status] ?? status}
    </span>
  );
}
