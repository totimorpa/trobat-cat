"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { createReport, type FormState } from "@/app/actions";
import { CATEGORY_IDS, CUSTODY_IDS, municipi, provincia } from "@/lib/catalog";
import { CategoryIcon } from "@/components/CategoryIcon";
import { MunicipiPicker } from "@/components/MunicipiPicker";
import { LocationSearch, type Place } from "@/components/LocationSearch";
import { FieldError, FormAlert, Honeypot } from "@/components/FormBits";
import { useI18n } from "@/i18n/client";

const STEP_FIELDS: string[][] = [
  ["title", "category", "description", "privateDetails", "photo"],
  ["municipalityCode", "placeFound", "foundOn"],
  ["custodyType", "custodyName", "custodyAddress", "custodyHours", "custodyPhone"],
  ["reporterName", "reporterEmail", "reporterPhone"],
];

/** Redueix la foto al navegador (màx. 1600 px) perquè pugi ràpid des del mòbil. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("foto"))), "image/jpeg", 0.85));
}

const today = () => new Date().toISOString().slice(0, 10);
const noop = () => () => {};

export function ReportForm({ demo }: { demo: boolean }) {
  const { t, lang, href } = useI18n();
  const r = t.report;
  const e0 = t.err;
  const [state, formAction, pending] = useActionState<FormState, FormData>(createReport, {});
  const maxDate = useSyncExternalStore(noop, today, () => "");
  const [step, setStep] = useState(0);
  const [localErr, setLocalErr] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [found, setFound] = useState<Place | null>(null);
  const [muniOnly, setMuniOnly] = useState(false);
  const [muniCode, setMuniCode] = useState("");
  const [pickup, setPickup] = useState<Place | null>(null);
  const [manualAddress, setManualAddress] = useState(false);
  const [pickupText, setPickupText] = useState("");
  const [v, setV] = useState({
    title: "",
    category: "",
    description: "",
    privateDetails: "",
    placeDetail: "",
    foundOn: "",
    custodyType: "",
    custodyName: "",
    custodyAddressText: "",
    custodyHours: "",
    custodyPhone: "",
    reporterName: "",
    reporterEmail: "",
    reporterPhone: "",
  });
  const headRef = useRef<HTMLHeadingElement>(null);
  const errors = { ...(state.fields ?? {}), ...localErr };
  const code = muniOnly ? muniCode : found?.code ?? "";
  const custodyAddress = manualAddress
    ? v.custodyAddressText
    : pickup
      ? [pickup.label, pickup.detail].filter(Boolean).join(", ")
      : pickupText.trim();

  // Si el servidor torna errors, anem al primer pas que en té
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    const first = state.fields ? STEP_FIELDS.findIndex((fs) => fs.some((f) => state.fields![f])) : -1;
    if (first >= 0) setStep(first);
  }

  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) headRef.current?.focus();
    mounted.current = true;
  }, [step]);

  const set = (k: keyof typeof v) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV((x) => ({ ...x, [k]: ev.target.value }));

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (v.title.trim().length < 3) e.title = e0.title;
      if (!v.category) e.category = e0.category;
    }
    if (s === 1) {
      if (!code) e.municipalityCode = e0.place;
      if (!v.foundOn) e.foundOn = e0.date;
    }
    if (s === 2) {
      if (!v.custodyType) e.custodyType = e0.custody;
      if (v.custodyType && v.custodyType !== "particular") {
        if (v.custodyName.trim().length < 3) e.custodyName = e0.custodyName;
        if (custodyAddress.trim().length < 3) e.custodyAddress = e0.custodyAddress;
      }
    }
    if (s === 3 && v.custodyType === "particular" && !v.reporterEmail && !v.reporterPhone) {
      e.reporterEmail = e0.personalContact;
    }
    setLocalErr(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    if (step === 0 && !v.foundOn) setV((x) => ({ ...x, foundOn: today() }));
    setStep((s) => Math.min(s + 1, r.steps.length - 1));
  }

  async function onPhoto(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0];
    if (!f) return;
    setPhotoBusy(true);
    try {
      const blob = await shrink(f);
      setPhoto((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { blob, url: URL.createObjectURL(blob) };
      });
      setLocalErr((x) => ({ ...x, photo: "" }));
    } catch {
      setLocalErr((x) => ({ ...x, photo: r.photoError }));
    } finally {
      setPhotoBusy(false);
      ev.target.value = "";
    }
  }

  function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (step < r.steps.length - 1) return next();
    for (let s = 0; s < r.steps.length; s++) {
      if (!validate(s)) return setStep(s);
    }
    const fd = new FormData(ev.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("photo", new File([photo.blob], "foto.jpg", { type: "image/jpeg" }));
    fd.set("municipalityCode", code);
    fd.set("custodyAddress", custodyAddress);
    startTransition(() => formAction(fd));
  }

  const m = municipi(code);
  const inv = (k: string) => (errors[k] ? true : undefined);
  const custodyIsPlace = v.custodyType && v.custodyType !== "particular";

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ol className="flex gap-px self-start bg-ink lg:col-span-3 lg:flex-col" aria-label={r.stepsLabel}>
        {r.steps.map((s, i) => (
          <li key={s} className="flex-1">
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm lg:px-4 ${
                i === step ? "bg-signal font-semibold text-ink" : i < step ? "bg-paper hover:bg-paper-2" : "bg-paper text-muted"
              }`}
            >
              <span className="ref text-xs">{String(i + 1).padStart(2, "0")}</span>
              <span className="hidden sm:inline">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <form method="post" onSubmit={onSubmit} className="relative lg:col-span-9" noValidate>
        <Honeypot />
        <input type="hidden" name="lang" value={lang} />
        <h2 ref={headRef} tabIndex={-1} className="display text-4xl outline-none md:text-5xl">
          {r.steps[step]}
        </h2>
        <p className="mt-2 text-sm text-muted">{r.stepOf(step + 1, r.steps.length)}</p>
        {demo && <p className="mt-3 inline-block bg-signal px-2 py-1 text-sm">{r.demoNote}</p>}
        <div className="mt-6">
          <FormAlert error={state.error} />
        </div>

        {/* PAS 1 */}
        <fieldset hidden={step !== 0} className="mt-6 space-y-6">
          <div>
            <label className="field-label" htmlFor="r-title">{r.what}</label>
            <input id="r-title" name="title" value={v.title} onChange={set("title")} maxLength={90} className="input" placeholder={r.whatPh} aria-invalid={inv("title")} />
            <FieldError msg={errors.title} />
          </div>
          <fieldset>
            <legend className="field-label">{r.category}</legend>
            <div className="grid grid-cols-2 gap-px border border-ink bg-ink sm:grid-cols-5">
              {CATEGORY_IDS.map((cat) => (
                <label
                  key={cat}
                  className={`flex cursor-pointer flex-col items-start gap-3 p-3 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt ${
                    v.category === cat ? "bg-ink text-paper" : "bg-white hover:bg-paper"
                  }`}
                >
                  <input type="radio" name="category" value={cat} checked={v.category === cat} onChange={set("category")} className="sr-only" />
                  <CategoryIcon id={cat} className="h-6 w-6" />
                  {t.cat[cat]}
                </label>
              ))}
            </div>
            <FieldError msg={errors.category} />
          </fieldset>
          <div>
            <label className="field-label" htmlFor="r-desc">{r.desc}</label>
            <textarea id="r-desc" name="description" value={v.description} onChange={set("description")} maxLength={1200} className="input" placeholder={r.descPh} />
          </div>
          <div className="border-l-4 border-signal bg-white p-4">
            <label className="field-label" htmlFor="r-priv">{r.priv}</label>
            <textarea id="r-priv" name="privateDetails" value={v.privateDetails} onChange={set("privateDetails")} maxLength={1200} className="input" placeholder={r.privPh} />
            <span className="field-hint">{r.privHint}</span>
          </div>
          <div>
            <span className="field-label">{r.photo}</span>
            <div className="flex flex-wrap items-start gap-4">
              <div className="grid-bg flex h-40 w-52 items-center justify-center overflow-hidden border border-ink bg-paper-2">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.url} alt={r.photoPreview} className="h-full w-full object-cover" />
                ) : (
                  <span className="px-4 text-center text-sm text-muted">{photoBusy ? r.photoBusy : r.photoNone}</span>
                )}
              </div>
              <div className="space-y-2">
                <label className="btn btn-ghost cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cobalt">
                  {photo ? r.photoChange : r.photoAdd}
                  <input type="file" name="photo" accept="image/*" onChange={onPhoto} className="sr-only" />
                </label>
                {photo && (
                  <button type="button" className="block text-sm underline underline-offset-4" onClick={() => setPhoto(null)}>
                    {r.photoRemove}
                  </button>
                )}
                <span className="field-hint max-w-[38ch]">{r.photoHint}</span>
              </div>
            </div>
            <FieldError msg={errors.photo} />
          </div>
        </fieldset>

        {/* PAS 2 */}
        <fieldset hidden={step !== 1} className="mt-6 space-y-6">
          <div>
            <label className="field-label" htmlFor="r-loc">{r.whereFound}</label>
            {!muniOnly ? (
              <>
                <LocationSearch
                  id="r-loc"
                  invalid={!!errors.municipalityCode}
                  defaultValue={found}
                  onChange={setFound}
                  names={{ label: "placeFound", lat: "foundLat", lon: "foundLon" }}
                />
                <span className="field-hint">{r.whereHint}</span>
                <button type="button" className="mt-2 text-sm underline underline-offset-4" onClick={() => setMuniOnly(true)}>
                  {t.loc.muniFallback}
                </button>
              </>
            ) : (
              <>
                <MunicipiPicker id="r-loc" name="_muni" defaultValue={muniCode} invalid={!!errors.municipalityCode} onChange={setMuniCode} />
                <button type="button" className="mt-2 text-sm underline underline-offset-4" onClick={() => setMuniOnly(false)}>
                  {t.loc.useAddress}
                </button>
              </>
            )}
            <FieldError msg={errors.municipalityCode} />
            {m && (
              <p className="mt-2 text-sm">
                <span className="text-muted">{r.muni}:</span> <strong className="font-semibold">{m.n}</strong>{" "}
                <span className="text-muted">({provincia(m.p)})</span>
              </p>
            )}
          </div>
          <div>
            <label className="field-label" htmlFor="r-detail">{r.placeDetail}</label>
            <input id="r-detail" name="placeDetail" value={v.placeDetail} onChange={set("placeDetail")} maxLength={160} className="input" placeholder={r.placeDetailPh} />
          </div>
          <div className="max-w-xs">
            <label className="field-label" htmlFor="r-date">{r.when}</label>
            <input id="r-date" type="date" name="foundOn" value={v.foundOn} max={maxDate || undefined} onChange={set("foundOn")} className="input" aria-invalid={inv("foundOn")} />
            <FieldError msg={errors.foundOn} />
          </div>
        </fieldset>

        {/* PAS 3 */}
        <fieldset hidden={step !== 2} className="mt-6 space-y-6">
          <fieldset>
            <legend className="field-label">{r.custodyQ}</legend>
            <div className="divide-y divide-ink border border-ink bg-white">
              {CUSTODY_IDS.map((o) => (
                <label key={o} className={`flex cursor-pointer items-start gap-3 px-4 py-3.5 ${v.custodyType === o ? "bg-paper" : "hover:bg-paper"}`}>
                  <input type="radio" name="custodyType" value={o} checked={v.custodyType === o} onChange={set("custodyType")} className="mt-1 h-4 w-4 accent-ink" />
                  <span>
                    <span className="font-medium">{t.custody[o][0]}</span>
                    {o === "particular" && <span className="block text-sm text-muted">{r.custodyPrivate}</span>}
                  </span>
                </label>
              ))}
            </div>
            <FieldError msg={errors.custodyType} />
            <p className="mt-3 text-sm text-muted">{r.lawNote}</p>
          </fieldset>

          {custodyIsPlace && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="r-cn">{r.placeName}</label>
                <input id="r-cn" name="custodyName" value={v.custodyName} onChange={set("custodyName")} className="input" placeholder={r.placeNamePh} aria-invalid={inv("custodyName")} />
                <FieldError msg={errors.custodyName} />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="r-ca">{r.placeAddress}</label>
                {!manualAddress ? (
                  <>
                    <LocationSearch id="r-ca" compact invalid={!!errors.custodyAddress} defaultValue={pickup} onChange={setPickup} onText={setPickupText} names={{ lat: "custodyLat", lon: "custodyLon" }} />
                    <button type="button" className="mt-2 text-sm underline underline-offset-4" onClick={() => setManualAddress(true)}>
                      {lang === "en" ? "Type the address yourself" : lang === "es" ? "Escribe la dirección a mano" : "Escriu l'adreça a mà"}
                    </button>
                  </>
                ) : (
                  <input id="r-ca" value={v.custodyAddressText} onChange={set("custodyAddressText")} className="input" aria-invalid={inv("custodyAddress")} />
                )}
                <FieldError msg={errors.custodyAddress} />
              </div>
              <div>
                <label className="field-label" htmlFor="r-ch">{r.placeHours}</label>
                <input id="r-ch" name="custodyHours" value={v.custodyHours} onChange={set("custodyHours")} className="input" placeholder={r.placeHoursPh} />
              </div>
              <div>
                <label className="field-label" htmlFor="r-cp">{r.placePhone}</label>
                <input id="r-cp" name="custodyPhone" type="tel" value={v.custodyPhone} onChange={set("custodyPhone")} className="input" />
                <span className="field-hint">{r.placePhoneHint}</span>
              </div>
            </div>
          )}
        </fieldset>

        {/* PAS 4 */}
        <fieldset hidden={step !== 3} className="mt-6 space-y-8">
          <div>
            <h3 className="condensed text-xl font-bold">{r.contactTitle}</h3>
            <p className="mt-1 text-ink-3">{r.contactLead}</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              <div>
                <label className="field-label" htmlFor="r-rn">{r.name}</label>
                <input id="r-rn" name="reporterName" value={v.reporterName} onChange={set("reporterName")} className="input" autoComplete="name" />
              </div>
              <div>
                <label className="field-label" htmlFor="r-re">{r.email}</label>
                <input id="r-re" name="reporterEmail" type="email" value={v.reporterEmail} onChange={set("reporterEmail")} className="input" autoComplete="email" aria-invalid={inv("reporterEmail")} />
              </div>
              <div>
                <label className="field-label" htmlFor="r-rp">{r.phone}</label>
                <input id="r-rp" name="reporterPhone" type="tel" value={v.reporterPhone} onChange={set("reporterPhone")} className="input" autoComplete="tel" />
              </div>
            </div>
            <FieldError msg={errors.reporterEmail} />
          </div>

          <div className="tag-cut border border-ink bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink bg-ink px-5 py-3 text-paper">
              <h3 className="font-semibold">{r.previewTitle}</h3>
              <span className="text-sm text-paper/60">{r.previewNote}</span>
            </div>
            <div className="grid gap-6 p-5 sm:grid-cols-[12rem_1fr]">
              <div className="grid-bg flex aspect-[4/3] items-center justify-center overflow-hidden border border-ink bg-paper-2">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <CategoryIcon id={v.category} className="h-12 w-12" />
                )}
              </div>
              <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-[0.95rem]">
                <dt className="text-muted">{r.pObject}</dt><dd className="font-semibold">{v.title || "—"}</dd>
                <dt className="text-muted">{r.pCategory}</dt><dd>{v.category ? t.cat[v.category] : "—"}</dd>
                <dt className="text-muted">{r.pFoundAt}</dt>
                <dd>{[v.placeDetail, muniOnly ? m?.n : found ? [found.label, found.detail].filter(Boolean).join(", ") : ""].filter(Boolean).join(" · ") || "—"}</dd>
                <dt className="text-muted">{r.pDate}</dt><dd>{v.foundOn ? v.foundOn.split("-").reverse().join("/") : "—"}</dd>
                <dt className="text-muted">{r.pPickup}</dt>
                <dd>{v.custodyType ? (v.custodyType === "particular" ? r.pPersonal : `${v.custodyName}, ${custodyAddress}`) : "—"}</dd>
              </dl>
            </div>
          </div>
          <p className="text-sm text-muted">
            {r.terms1} <Link href={href("/privacitat")} className="link">{r.terms2}</Link>
            {r.terms3}
          </p>
        </fieldset>

        <div className="mt-10 flex items-center justify-between border-t border-ink pt-6">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)}>
              {r.back}
            </button>
          ) : (
            <span />
          )}
          {step < r.steps.length - 1 ? (
            <button type="submit" className="btn">{r.next}</button>
          ) : (
            <button type="submit" className="btn btn-signal" disabled={pending || photoBusy}>
              {pending ? r.publishing : r.publish}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
