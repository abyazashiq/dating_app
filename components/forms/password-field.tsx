"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { passwordGuidance } from "@/src/core/password-guidance";

type Props = {
  name: string; label: string; autoComplete: "new-password" | "current-password";
  guidance?: boolean; match?: string; value?: string; onChange?: (value: string) => void;
};
export function PasswordField({ name, label, autoComplete, guidance = false, match, value, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const [visible, setVisible] = useState(false);
  const current = value ?? draft;
  const strength = passwordGuidance(current);
  const mismatch = match !== undefined && current.length > 0 && current !== match;
  return <div className="space-y-2">
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <span className="text-xs text-muted-foreground">Required</span>
    </div>
    <div className="relative">
      <Input id={id} name={name} type={visible ? "text" : "password"} required
        minLength={autoComplete === "new-password" ? 12 : 1} maxLength={128}
        autoComplete={autoComplete} value={current} className="pr-20"
        aria-describedby={guidance || mismatch ? `${id}-help` : undefined}
        aria-invalid={mismatch || undefined}
        onChange={event => { setDraft(event.target.value); onChange?.(event.target.value); }} />
      <button type="button" className="absolute inset-y-0 right-0 min-w-16 rounded-r-md px-3 text-xs font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`} aria-controls={id}
        aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
    </div>
    {guidance && <div id={`${id}-help`} className="space-y-2 text-xs text-muted-foreground">
      <div className="flex items-center justify-between gap-3">
        <span>Password strength: <strong className="font-medium text-foreground">{strength.label}</strong></span>
        <span>12 characters minimum</span>
      </div>
      <div role="meter" aria-label="Estimated password strength" aria-valuemin={0} aria-valuemax={4}
        aria-valuenow={strength.score} aria-valuetext={strength.label} className="flex gap-1">
        {[1, 2, 3, 4].map(level => <span key={level} className={`h-1.5 flex-1 rounded-full ${level <= strength.score ? "bg-primary" : "bg-muted"}`} />)}
      </div>
      <p>{strength.hint} Strength is guidance, not a guarantee.</p>
    </div>}
    {mismatch && <p id={`${id}-help`} className="text-xs text-destructive">Passwords do not match yet.</p>}
  </div>;
}
