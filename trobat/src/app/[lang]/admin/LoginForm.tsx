"use client";

import { useActionState } from "react";
import { adminLogin, type FormState } from "@/app/actions";
import { FormAlert, SubmitButton } from "@/components/FormBits";

export function LoginForm({ devHint, lang }: { devHint: boolean; lang: string }) {
  const [state, action] = useActionState<FormState, FormData>(adminLogin, {});
  return (
    <form action={action} className="mt-8 max-w-md space-y-5 border border-ink bg-white p-6">
      <FormAlert error={state.error} />
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="pw" className="field-label">Contrasenya</label>
        <input id="pw" name="password" type="password" className="input" autoComplete="current-password" required />
        {devHint && (
          <span className="field-hint">
            En local, sense ADMIN_PASSWORD, la contrasenya és <span className="ref">trobat-admin</span>.
          </span>
        )}
      </div>
      <SubmitButton className="btn">Entrar</SubmitButton>
    </form>
  );
}
