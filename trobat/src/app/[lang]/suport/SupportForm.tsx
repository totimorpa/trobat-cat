"use client";

import { useActionState } from "react";
import { sendSupport, type FormState } from "@/app/actions";
import { FieldError, FormAlert, Honeypot, SubmitButton } from "@/components/FormBits";
import { useI18n } from "@/i18n/client";

export function SupportForm({ topic, itemRef }: { topic: string; itemRef: string }) {
  const { t, lang } = useI18n();
  const s = t.support;
  const [state, action] = useActionState<FormState, FormData>(sendSupport, {});
  const e = state.fields ?? {};
  if (state.ok) {
    return (
      <div className="border border-ink bg-white p-6" role="status">
        <h2 className="condensed text-2xl font-bold">{s.sentTitle}</h2>
        <p className="mt-2 text-ink-3">{s.sent}</p>
      </div>
    );
  }
  return (
    <form action={action} className="relative space-y-5 border border-ink bg-white p-6" noValidate>
      <Honeypot />
      <input type="hidden" name="lang" value={lang} />
      <FormAlert error={state.error} />
      <fieldset>
        <legend className="field-label">{s.about}</legend>
        <div className="divide-y divide-rule border border-ink">
          {Object.entries(s.topics).map(([id, label]) => (
            <label key={id} className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-paper">
              <input type="radio" name="topic" value={id} defaultChecked={(topic || "altres") === id} className="h-4 w-4 accent-ink" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="s-name">{s.name}</label>
          <input id="s-name" name="name" className="input" autoComplete="name" aria-invalid={!!e.name || undefined} />
          <FieldError msg={e.name} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-email">{s.email}</label>
          <input id="s-email" name="email" type="email" className="input" autoComplete="email" aria-invalid={!!e.email || undefined} />
          <FieldError msg={e.email} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-ref">{s.ref}</label>
          <input id="s-ref" name="itemRef" defaultValue={itemRef} className="input ref" placeholder="TRB-XXXXXX" />
          <span className="field-hint">{s.refHint}</span>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="s-msg">{s.msg}</label>
        <textarea id="s-msg" name="message" className="input min-h-40" aria-invalid={!!e.message || undefined} placeholder={s.msgPh} />
        <FieldError msg={e.message} />
      </div>
      <SubmitButton className="btn btn-signal" pendingText={t.claim.sending}>{s.send}</SubmitButton>
    </form>
  );
}
