"use client";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { birthDateFromParts } from "../birth-date";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function BirthDateField() {
  const id = useId();
  const [parts, setParts] = useState({ day: "", month: "", year: "" });
  const dob = birthDateFromParts(parts.day, parts.month, parts.year);
  const invalid = Boolean(parts.day && parts.month && parts.year.length === 4 && !dob);
  const selectStyle = "h-10 w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring";
  return <fieldset className="space-y-3" aria-describedby={`${id}-help`}>
    <legend className="text-sm font-medium">Date of birth <span className="font-normal text-muted-foreground">· Required</span></legend>
    <div className="grid grid-cols-[0.8fr_1.4fr_1fr] gap-3">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-day`} className="text-xs text-muted-foreground">Day</label>
        <select id={`${id}-day`} name="dob_day" autoComplete="bday-day" required value={parts.day}
          className={selectStyle} onChange={e => setParts({ ...parts, day: e.target.value })}>
          <option value="">Day</option>{Array.from({ length: 31 }, (_, n) => <option key={n + 1} value={n + 1}>{n + 1}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-month`} className="text-xs text-muted-foreground">Month</label>
        <select id={`${id}-month`} name="dob_month" autoComplete="bday-month" required value={parts.month}
          className={selectStyle} onChange={e => setParts({ ...parts, month: e.target.value })}>
          <option value="">Month</option>{months.map((month, n) => <option key={month} value={n + 1}>{month}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-year`} className="text-xs text-muted-foreground">Year</label>
        <Input id={`${id}-year`} name="dob_year" type="text" inputMode="numeric" pattern="[0-9]{4}"
          autoComplete="bday-year" placeholder="YYYY" required minLength={4} maxLength={4}
          value={parts.year} onChange={e => setParts({ ...parts, year: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
      </div>
    </div>
    <input name="dob" type="hidden" value={dob} />
    <p id={`${id}-help`} className="text-xs text-muted-foreground">Enter the year directly. Your full date stays private; you must be 18 or older.</p>
    {invalid && <p className="text-xs text-destructive" role="alert">That date doesn’t exist. Check the day and month.</p>}
  </fieldset>;
}
