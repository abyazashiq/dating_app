/** Local UX estimate only. Never transmits, persists or guarantees a password. */
export function passwordGuidance(password: string): { score: number; label: string; hint: string } {
  if (!password) return { score: 0, label: "Not entered", hint: "Use at least 12 characters. A unique phrase of several unrelated words works well." };
  const normal = password.toLowerCase().replace(/[^a-z0-9]/g, "");
  const common = ["password", "qwerty", "letmein", "welcome", "iloveyou", "123456", "abcdef"]
    .some(value => normal.includes(value));
  const repeated = /^(.)\1+$/u.test(password) || /^(.{1,4})\1{2,}$/u.test(password);
  if (password.length < 12) return { score: 1, label: "Too short", hint: "Keep going—use at least 12 characters." };
  if (common || repeated) return { score: 1, label: "Easy to guess", hint: "Avoid common passwords, sequences and repeated patterns. Try unrelated words instead." };
  const variety = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter(pattern => pattern.test(password)).length;
  const score = password.length >= 20 || (password.length >= 16 && variety >= 3) ? 4
    : password.length >= 16 || (password.length >= 14 && variety >= 3) ? 3 : 2;
  return { score, label: ["", "", "Fair", "Good", "Strong"][score],
    hint: score >= 3 ? "Use it only for this account, or let your password manager generate one."
      : "A longer, unique passphrase will be harder to guess." };
}
