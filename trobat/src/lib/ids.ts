import { customAlphabet, nanoid } from "nanoid";
import { categoryLabel, municipi, normalize } from "./catalog";
import { LANGS } from "@/i18n/dict";

const refAlphabet = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 6);
export const newRef = () => `TRB-${refAlphabet()}`;
export const newToken = () => nanoid(32);

export function buildSearchText(i: {
  ref: string;
  title: string;
  description: string;
  category: string;
  municipalityCode: string;
  placeFound: string;
  custodyName: string;
}) {
  return normalize(
    [
      i.ref,
      i.title,
      i.description,
      ...LANGS.map((l) => categoryLabel(i.category, l)),
      municipi(i.municipalityCode)?.n ?? "",
      i.placeFound,
      i.custodyName,
    ].join(" "),
  );
}
