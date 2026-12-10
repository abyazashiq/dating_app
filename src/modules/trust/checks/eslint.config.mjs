// Isolated fallback while primary migrates the starter's legacy FlatCompat config.
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
const config = [...nextVitals, ...nextTypescript];
export default config;
