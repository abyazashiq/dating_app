"use client";

import { useState } from "react";

export function AgeRange({ minimum, maximum }: { minimum: number; maximum: number }) {
  const [minAge, setMinAge] = useState(minimum);
  const [maxAge, setMaxAge] = useState(maximum);
  return <fieldset className="rounded-2xl bg-muted/40 p-5">
    <legend className="px-2 text-sm font-medium">Age range <span className="text-xs text-muted-foreground">· Required</span></legend>
    <div className="mb-5 flex items-baseline justify-between gap-3">
      <p className="text-sm text-muted-foreground" id="age-range-help">Drag either slider, or use the arrow keys.</p>
      <output className="shrink-0 font-serif text-2xl tabular-nums" aria-live="polite">{minAge}–{maxAge}</output>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium">Minimum age <span className="float-right tabular-nums">{minAge}</span>
        <input className="mt-2 block h-11 w-full cursor-pointer accent-primary" name="min_age" type="range"
          min={18} max={120} step={1} value={minAge} aria-describedby="age-range-help" aria-valuetext={`${minAge} years`}
          onChange={event => { const value = Number(event.target.value); setMinAge(value); setMaxAge(current => Math.max(current, value)); }} />
      </label>
      <label className="text-sm font-medium">Maximum age <span className="float-right tabular-nums">{maxAge}</span>
        <input className="mt-2 block h-11 w-full cursor-pointer accent-primary" name="max_age" type="range"
          min={18} max={120} step={1} value={maxAge} aria-describedby="age-range-help" aria-valuetext={`${maxAge} years`}
          onChange={event => { const value = Number(event.target.value); setMaxAge(value); setMinAge(current => Math.min(current, value)); }} />
      </label>
    </div>
    <p className="mt-2 text-xs text-muted-foreground">Inclusive ages, from 18 to 120. Moving past the other limit adjusts both.</p>
  </fieldset>;
}
