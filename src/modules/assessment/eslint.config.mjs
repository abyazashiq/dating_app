// Isolated validation only: primary owns and must repair the root legacy FlatCompat config.
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
const config = [...nextVitals, ...nextTypescript];
export default config;
