"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONSENT_VERSION } from "../schemas";
import { PasswordField } from "@/components/forms/password-field";
import { BirthDateField } from "./birth-date-field";
import { birthDateError } from "../birth-date";

type Mode = "login" | "signup" | "forgot-password" | "verify";
export function IdentityAuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [password, setPassword] = useState("");
  const configured = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const title = { login: "Welcome back", signup: "A thoughtful beginning", "forgot-password": "Reset your password", verify: "Check your email" }[mode];
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage(""); setFailed(false);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      if (!configured) throw new Error("The evaluation backend is not configured. Ask the project operator to connect Supabase.");
      const db = createClient();
      const callback = `${window.location.origin}/auth/callback`;
      if (mode === "signup") {
        if (password !== form.get("repeat_password")) throw new Error("Passwords do not match.");
        const dob = String(form.get("dob"));
         const invalidDate = birthDateError(dob);
         if (invalidDate) throw new Error(invalidDate);
        const { data, error } = await db.auth.signUp({
          email, password, options: {
            emailRedirectTo: callback,
            data: {
              invite_code: String(form.get("invite_code") ?? "").trim(), dob,
              adult_attestation: form.get("adult") === "on",
              terms_version: form.get("terms") === "on" ? CONSENT_VERSION : "",
              privacy_version: form.get("privacy") === "on" ? CONSENT_VERSION : "",
            },
          },
        });
        if (error) throw new Error("Signup was not completed. Check your invitation: it may be expired or fully used. Confirm you are 18+ and try again, or ask the operator.");
        if (data.session) { router.replace("/onboarding"); router.refresh(); return; }
        setMessage("If this address can be registered, a confirmation email will arrive. Follow its link before signing in.");
      } else if (mode === "login") {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw new Error("Could not sign in. Check your email/password and confirm your email if required.");
        router.replace("/onboarding"); router.refresh(); return;
      } else if (mode === "forgot-password") {
        const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${callback}?next=reset` });
        if (error) throw new Error("Password recovery could not be requested. Try again later or contact the operator.");
        setMessage("If this address has an account, a recovery link will arrive when email delivery is configured.");
      } else {
        const { error } = await db.auth.resend({ type: "signup", email, options: { emailRedirectTo: callback } });
        if (error) throw new Error("Confirmation could not be requested. Wait a moment and try again.");
        setMessage("If confirmation is needed, check your inbox for a new link.");
      }
    } catch (error) {
      setFailed(true); setMessage(error instanceof Error ? error.message : "Please try again.");
    } finally { setBusy(false); }
  }
  return <section className="mx-auto w-full max-w-md space-y-6 rounded-2xl border bg-card p-6 sm:p-8">
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Common Ground</p>
      <h1 className="font-serif text-3xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{{
        login: "Sign in to pick up where you left off.",
        signup: "Start with your account details. Your story comes next.",
        "forgot-password": "Enter your account email to request a recovery link.",
        verify: "Enter your email to request a fresh confirmation link.",
      }[mode]}</p>
    </header>
    {!configured && <p role="status" className="rounded-lg border p-3 text-sm">The evaluation backend is not configured. Authentication is unavailable until the operator connects Supabase.</p>}
    <form onSubmit={submit} className="space-y-4">
      <p className="text-xs text-muted-foreground">All fields in this form are required.</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3"><label htmlFor={`auth-email-${mode}`} className="text-sm font-medium">Email</label><span className="text-xs text-muted-foreground">Required</span></div>
        <Input id={`auth-email-${mode}`} name="email" type="email" autoComplete="email" required maxLength={254} />
      </div>
      {(mode === "login" || mode === "signup") && <PasswordField name="password" label="Password"
        autoComplete={mode === "signup" ? "new-password" : "current-password"}
        guidance={mode === "signup"} value={password} onChange={setPassword} />}
      {mode === "signup" && <>
        <PasswordField name="repeat_password" label="Repeat password" autoComplete="new-password" match={password} />
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3"><label htmlFor="invitation-code" className="text-sm font-medium">Invitation code</label><span className="text-xs text-muted-foreground">Required</span></div>
          <Input id="invitation-code" name="invite_code" autoComplete="off" required maxLength={200} />
        </div>
        <BirthDateField />
        <p className="text-sm text-muted-foreground">We use your private responses to help you reflect and assess compatibility. Matches see only an allowed profile and disclosure-safe explanations, never your private answers. You can correct your profile and request deletion in settings. Age attestation is not identity verification.</p>
        <label className="flex items-start gap-3 text-sm"><input name="adult" type="checkbox" required className="mt-1" />I am at least 18 and understand this is a fictional evaluation network.</label>
        <label className="flex items-start gap-3 text-sm"><input name="terms" type="checkbox" required className="mt-1" /><span>I accept the <Link className="underline" href="/legal/terms">terms</Link> ({CONSENT_VERSION}).</span></label>
        <label className="flex items-start gap-3 text-sm"><input name="privacy" type="checkbox" required className="mt-1" /><span>I consent to the core processing described in the <Link className="underline" href="/legal/privacy">privacy notice</Link> ({CONSENT_VERSION}). Research is separate and off by default.</span></label>
      </>}
      {message && <p role={failed ? "alert" : "status"} className="rounded-lg border p-3 text-sm">{message}</p>}
      <Button type="submit" disabled={busy || !configured} className="w-full">{busy ? "Please wait…" : { login: "Sign in", signup: "Create account", "forgot-password": "Send recovery link", verify: "Resend confirmation" }[mode]}</Button>
    </form>
    <nav className="flex flex-wrap gap-4 text-sm underline" aria-label="Account help">
      <Link href="/auth/login">Sign in</Link><Link href="/auth/sign-up">Create account</Link>
      <Link href="/auth/forgot-password">Forgot password?</Link><Link href="/verify">Confirm email</Link>
    </nav>
  </section>;
}
