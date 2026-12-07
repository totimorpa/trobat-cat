"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createClaim, type FormState } from "@/app/actions";
import { FieldError, FormAlert, Honeypot, SubmitButton } from "@/components/FormBits";
import { useI18n } from "@/i18n/client";

export function ClaimForm({ itemRef, personal }: { itemRef: string; personal: boolean }) {
  const { t, lang, href } = useI18n();
  const c = t.claim;
  const [state, action] = useActionState<FormState, FormData>(createClaim.bind(null, itemRef), {});
  const e = state.fields ?? {};

  if (state.ok) {
    return (
      <div className="border border-ink bg-white p-6" role="status">
        <h3 className="condensed text-2xl font-bold">{c.sentTitle}</h3>
        <p className="mt-2 text-ink-3">{personal ? c.sentPersonal : c.sentOffice}</p>
        <p className="mt-3 text-sm text-muted">
          {c.refNote} <span className="ref">{itemRef}</span>. {c.refNote2}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="relative space-y-5 border border-ink bg-white p-6" noValidate>
      <Honeypot />
      <input type="hidden" name="lang" value={lang} />
      <FormAlert error={state.error} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="c-name">{c.name}</label>
          <input id="c-name" name="name" className="input" autoComplete="name" aria-invalid={!!e.name || undefined} />
          <FieldError msg={e.name} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-email">{c.email}</label>
          <input id="c-email" name="email" type="email" className="input" autoComplete="email" aria-invalid={!!e.email || undefined} />
          <FieldError msg={e.email} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-phone">{c.phone}</label>
          <input id="c-phone" name="phone" type="tel" className="input" autoComplete="tel" />
          <span className="field-hint">{c.contactHint}</span>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="c-proof">{c.proof}</label>
          <textarea id="c-proof" name="proof" className="input" aria-invalid={!!e.proof || undefined} aria-describedby="c-proof-hint" placeholder={c.proofPh} />
          <span id="c-proof-hint" className="field-hint">{c.proofHint}</span>
          <FieldError msg={e.proof} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-lost">{c.lostOn}</label>
          <input id="c-lost" name="lostOn" type="date" className="input" />
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-ink" aria-invalid={!!e.consent || undefined} />
        <span>
          {c.consent} <Link href={href("/privacitat")} className="link">{c.privacy}</Link>
        </span>
      </label>
      <FieldError msg={e.consent} />
      <SubmitButton className="btn btn-signal w-full sm:w-auto" pendingText={c.sending}>{c.send}</SubmitButton>
    </form>
  );
}
