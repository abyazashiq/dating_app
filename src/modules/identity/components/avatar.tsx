import type { Profile } from "../schemas";
const palettes = {
  sunrise: ["#e6aa7b", "#653d54", "#f8dfae"],
  tide: ["#86b9bb", "#244c62", "#e1eef0"],
  grove: ["#a4b690", "#355d52", "#e7ebc9"],
  clay: ["#c595a6", "#574d77", "#f4d8ca"],
};
/** Original abstract landscape, not a portrait or externally hosted image. */
export function FictionalAvatar({ seed }: { seed: Profile["avatar_seed"] }) {
  const colors = palettes[seed];
  return <svg viewBox="0 0 100 100" role="img" aria-label={`${seed} abstract fictional avatar`} className="h-16 w-16 rounded-full">
    <rect width="100" height="100" fill={colors[0]} />
    <circle cx="65" cy="32" r="18" fill={colors[2]} />
    <path d="M0 64 Q25 28 55 65 T100 55 V100 H0Z" fill={colors[1]} />
    <path d="M0 85 Q35 60 100 90 V100 H0Z" fill={colors[2]} />
  </svg>;
}
