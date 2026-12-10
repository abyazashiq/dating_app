import { ESLint } from "eslint";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: [...next, ...ts] });
const results = await eslint.lintFiles([
  "src/modules/identity/**/*.{ts,tsx}", "app/(auth)/**/*.tsx", "app/(member)/**/*.tsx",
  "app/api/v1/me/**/*.ts", "app/auth/callback/route.ts", "app/auth/confirm/route.ts",
  "components/login-form.tsx", "components/sign-up-form.tsx", "components/forgot-password-form.tsx",
  "components/logout-button.tsx", "components/update-password-form.tsx",
]);
console.log(await (await eslint.loadFormatter("stylish")).format(results));
if (results.some(r => r.errorCount)) process.exitCode = 1;
