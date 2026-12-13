export function birthDateFromParts(day: string, month: string, year: string): string {
  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return "";
  const value = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : "";
}
export function birthDateError(dob: string, today = new Date().toISOString().slice(0, 10)): string | null {
  const [year, month, day] = dob.split("-");
  if (!year || birthDateFromParts(day ?? "", month ?? "", year) !== dob) return "Choose a valid day, month and year.";
  const now = new Date(`${today}T00:00:00Z`);
  if (!Number.isFinite(now.getTime())) return "Your date of birth could not be checked. Please reload.";
  function cutoff(years: number) {
    const y = now.getUTCFullYear() - years, m = now.getUTCMonth();
    const d = Math.min(now.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate());
    return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  }
  if (dob > cutoff(18)) return "You must be at least 18 to join.";
  if (dob < cutoff(120)) return "Check your birth year. Your date of birth must be within the last 120 years.";
  return null;
}
