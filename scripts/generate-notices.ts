/** Offline license inventory from the actual lockfile and installed package files. */
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

interface LockedPackage { version?: string; license?: string; resolved?: string }
interface PackageMetadata {
  name?: string; version?: string; license?: string;
  repository?: string | { url?: string };
}
const root = resolve(__dirname, "..");
const escape = (text: string): string => text.replaceAll("|", "\\|").replaceAll("\n", " ");
// Reviewed exact-version fallbacks only. A README saying "MIT" alone is not a
// substitute for the required complete license/copyright text.
const noticeSupplements: Record<string, { version: string; file: string; source: string; extract?: (text: string) => string }> = {
  "node_modules/@esbuild/win32-x64": {
    version: "0.28.2", file: "docs/licenses/esbuild-0.28.2.txt",
    source: "https://raw.githubusercontent.com/evanw/esbuild/609683d892977362a0f99026cb74b96263d728a9/LICENSE.md (npm 0.28.2 gitHead; retrieved 2026-12-11)",
  },
  "node_modules/imurmurhash": {
    version: "0.1.4", file: "node_modules/imurmurhash/README.md",
    source: "Exact installed imurmurhash@0.1.4 README embedded complete MIT notice",
    extract: text => text.includes("License (MIT)") ? text.slice(text.indexOf("License (MIT)")) : "",
  },
  "node_modules/esrecurse": {
    version: "4.3.0", file: "node_modules/esrecurse/esrecurse.js",
    source: "Exact installed esrecurse@4.3.0 leading copyright/BSD notice",
    extract: text => text.match(/^\/\*[\s\S]*?\*\//)?.[0] ?? "",
  },
  "node_modules/@humanfs/types": {
    version: "0.15.0", file: "docs/licenses/humanfs-types-0.15.0.txt",
    source: "npm gitHead 85069f193cbacc371c3beb649ce746f8c5a493be monorepo Apache-2.0 license; recovered-sources.json records evidence",
  },
  "node_modules/@types/json5": {
    version: "0.0.29", file: "docs/licenses/types-json5-0.0.29.txt",
    source: "DefinitelyTyped 337587de8c13868283993bfacdcdd1a0f3291e7f; normalized exact definition match and full contributor MIT terms",
  },
  "node_modules/@unrs/resolver-binding-win32-x64-msvc": {
    version: "1.13.0", file: "docs/licenses/unrs-resolver-1.13.0.txt",
    source: "Official unrs/unrs-resolver v1.13.0 LICENSE; recovered-sources.json",
  },
  "node_modules/natural-compare": {
    version: "1.4.0", file: "docs/licenses/natural-compare-1.4.0.txt",
    source: "Full author license linked by installed README, original 2012-2015 attribution retained; recovered-sources.json",
  },
  "node_modules/language-tags": {
    version: "1.0.9", file: "docs/licenses/language-tags-1.0.9.txt",
    source: "Author-linked full MIT terms plus original installed 2013 copyright; recovered-sources.json",
  },
  "node_modules/language-subtag-registry": {
    version: "0.3.23", file: "docs/licenses/language-subtag-registry-0.3.23.txt",
    source: "Full official CC0 legal code explicitly linked by installed README; recovered-sources.json",
  },
  "node_modules/keyv": {
    version: "4.5.4", file: "docs/licenses/keyv-4.5.4.txt",
    source: "Official pre-release immutable repository notice e02ef9b9271fe48d8e1da6561f18e055995bfb1f; original attribution retained",
  },
  "node_modules/client-only": {
    version: "0.0.1", file: "docs/licenses/client-only-0.0.1.txt",
    source: "Package-declared React project MIT notice f1338f8080abd1386454a10bbf93d67bfe37ce85; original npm source commit not asserted",
  },
  "node_modules/server-only": {
    version: "0.0.1", file: "docs/licenses/server-only-0.0.1.txt",
    source: "Package-declared React project MIT notice f1338f8080abd1386454a10bbf93d67bfe37ce85; original npm source commit not asserted",
  },
};

async function main(): Promise<void> {
  const lockText = await readFile(resolve(root, "package-lock.json"), "utf8");
  const lock = JSON.parse(lockText) as { packages: Record<string, LockedPackage> };
  const rows: string[] = [];
  const licenses = new Map<string, { text: string; paths: string[] }>();
  // Primary may install its dev dependency before this worktree receives its lock.
  const inventory = { ...lock.packages };
  const integrationPath = "node_modules/@electric-sql/pglite";
  let integrationNote = "";
  if (!inventory[integrationPath]) {
    try {
      const installed = JSON.parse(await readFile(resolve(root, integrationPath, "package.json"), "utf8")) as PackageMetadata;
      inventory[integrationPath] = {
        version: installed.version, license: installed.license,
        resolved: `https://registry.npmjs.org/@electric-sql/pglite/-/pglite-${installed.version}.tgz`,
      };
      integrationNote = `Integration supplement: \`@electric-sql/pglite@${installed.version}\` is present in shared installed packages but absent from this isolated worktree's lockfile. Primary reports it as a pinned dev-only smoke dependency; regenerate after integrating its lockfile. Not a runtime app dependency.\n`;
    } catch { /* Not yet installed here. */ }
  }
  let missing = 0;
  for (const [path, entry] of Object.entries(inventory).sort(([a], [b]) => a.localeCompare(b))) {
    if (!path || !entry.version) continue;
    let metadata: PackageMetadata | undefined;
    try {
      metadata = JSON.parse(await readFile(resolve(root, path, "package.json"), "utf8")) as PackageMetadata;
    } catch { /* Platform-specific optional packages may be absent. */ }
    const installed = metadata?.version === entry.version;
    const repository = typeof metadata?.repository === "string" ? metadata.repository : metadata?.repository?.url;
    const sources = [entry.resolved, ...(installed && repository ? [repository] : [])].filter(Boolean).join("; ");
    const license = entry.license ?? (installed ? metadata?.license : undefined) ?? "UNRESOLVED";
    const files: string[] = [];
    if (installed) {
      for (const file of await readdir(resolve(root, path))) {
        if (!/^(licen[sc]e|copying|notice)([._-].*)?$/i.test(file)) continue;
        try {
          const text = await readFile(resolve(root, path, file), "utf8");
          const hash = createHash("sha256").update(text).digest("hex");
          const sourcePath = `${path}/${file}`;
          files.push(sourcePath);
          const previous = licenses.get(hash);
          if (previous) previous.paths.push(sourcePath);
          else licenses.set(hash, { text, paths: [sourcePath] });
        } catch { /* Some packages use a directory instead of a file. */ }
      }
      if (!files.length) {
        const supplement = noticeSupplements[path];
        if (supplement?.version === entry.version) {
          try {
            const content = await readFile(resolve(root, supplement.file), "utf8");
            const text = supplement.extract ? supplement.extract(content) : content;
            if ((text.includes("Copyright") || text.includes("CC0 1.0 Universal")) && text.length > 500) {
              const hash = createHash("sha256").update(text).digest("hex");
              const sourcePath = `${supplement.file} — ${supplement.source}`;
              files.push(sourcePath);
              const previous = licenses.get(hash);
              if (previous) previous.paths.push(sourcePath);
              else licenses.set(hash, { text, paths: [sourcePath] });
            }
          } catch { /* Remains an explicit unresolved gap, never permission. */ }
        }
        if (!files.length) missing++;
      }
    }
    const evidence = installed ? "exact installed" : "not installed at locked version";
    rows.push(`| ${escape(path)} | ${escape(entry.version)} | ${escape(license)} | ${escape(sources || "No source in lockfile")} | ${lock.packages[path] ? evidence : `integration supplement; ${evidence}`} | ${files.length ? files.map(f => `\`${f}\``).join(", ") : "No installed root notice; inspect package source before redistribution"} |`);
  }
  const snapshots: string[] = [];
  const copiedFiles = [
    "proxy.ts", "lib/utils.ts",
    ...["client", "server", "proxy"].map(name => `lib/supabase/${name}.ts`),
    ...["login-form", "forgot-password-form", "update-password-form", "auth-button",
      "logout-button", "theme-switcher", "env-var-warning", "hero", "deploy-button",
      "next-logo", "supabase-logo"].map(name => `components/${name}.tsx`),
  ];
  for (const directory of ["components/ui", "components/tutorial"]) {
    try {
      for (const file of await readdir(resolve(root, directory))) {
        if (file.endsWith(".tsx")) copiedFiles.push(`${directory}/${file}`);
      }
    } catch { /* Later modules may remove unused starter directories. */ }
  }
  for (const file of copiedFiles) {
    try {
      snapshots.push(`| \`${file}\` | \`${createHash("sha256").update(await readFile(resolve(root, file))).digest("hex")}\` |`);
    } catch { /* A later module may remove an unused starter file. */ }
  }
  const shadcnLicense = `MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;
  licenses.set(createHash("sha256").update(shadcnLicense).digest("hex"), {
    text: shadcnLicense,
    paths: ["https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md (retrieved 2026-12-11; upstream file revision not pinned)"],
  });
  const header = `# Third-party notices

Generated offline by \`npm exec -- tsx scripts/generate-notices.ts\`.
Lockfile SHA-256: \`${createHash("sha256").update(lockText).digest("hex")}\`.
This is an inventory of this lockfile, not a claim that every optional package is
installed or shipped to browsers. Runtime/dev/nested packages are all included.
Rerun after primary integrates dependency changes. ${missing} exact-installed packages
had neither a readable root LICENSE/COPYING/NOTICE nor a reviewed exact-version
supplement; this is a disclosure gap, not permission. Complete embedded notices and
the pinned esbuild supplement are retained; bare README license labels do not count.
${integrationNote}
The bundled Next.js distribution may contain additional compiled dependencies;
retain its upstream package and all notices when redistributing, not just this summary.

## Reuse and provenance register

| Component | Source / exact revision | License | Files reused | Modification / attribution | Reviewer |
|---|---|---|---|---|---|
| Next.js with-supabase starter | https://github.com/vercel/next.js/tree/canary/examples/with-supabase ; create-next-app 16.5.1, local original snapshot Git commit f1ccb7e; upstream example commit was not recorded (installed Next version is not proof of template revision) | Next.js MIT; exact upstream example revision remains a provenance limitation | \`lib/supabase/*\`, \`proxy.ts\`, \`components/{update-password-form,logout-button,theme-switcher}.tsx\`, retained auth recovery routes/configuration | Cookie/auth and scaffold patterns adapted. Unused starter tutorials, product logos, deploy prompts and obsolete forms were removed. Preserve upstream MIT notices. | Primary integrated-source review; hosted behavior not asserted |
| shadcn/ui source primitives | https://github.com/shadcn-ui/ui ; exact registry snapshot not retained | MIT; copied-source revision verification pending | \`components/ui/{badge,button,card,checkbox,dropdown-menu,input,label}.tsx\`, \`lib/utils.ts\` | Editable primitives restyled by project; Radix, CVA, clsx and Tailwind Merge are separately inventoried below. Preserve shadcn MIT notice on distribution. | Primary must verify copied snapshot |
| Lucide icons | https://github.com/lucide-icons/lucide ; exact installed version below | ISC (code) / applicable icon attribution as upstream license states | \`node_modules/lucide-react/**\`; imports in application components | No claim to original icon authorship; retain installed LICENSE text below. | M12 |
| Supabase JS and SSR SDK | https://github.com/supabase/supabase-js ; https://github.com/supabase/ssr ; exact versions below | MIT SDKs; hosted service terms are separate | \`node_modules/@supabase/**\` | SDK imports, not copied Supabase platform or chat example product source. | M12 |
| PGlite disposable PostgreSQL smoke infrastructure | https://github.com/electric-sql/pglite ; observed installed 0.6.3, source https://registry.npmjs.org/@electric-sql/pglite/-/pglite-0.6.3.tgz ; exact lock entry below (or explicitly marked supplement) | Apache-2.0 wrapper; bundled PostgreSQL/extensions retain applicable upstream terms | \`node_modules/@electric-sql/pglite/**\`; primary's \`scripts/smoke-db.ts\` imports | Dev-only actual local PostgreSQL/WASM smoke, not hosted Supabase proof, no M12 modifications. Preserve installed LICENSE and bundled upstream notices on redistribution. | M12 metadata; primary owns smoke evidence |
| AI-assisted implementation | OpenAI GPT-6.1 Sol via OpenCode primary and delegated implementation/review sessions, 2026-12-11; module handoffs and Git commits record contributions | No third-party OSS license asserted for generated contributions; provider terms apply | Original domain code, SQL, UI, questions/scenes, scripts, documentation and reviews throughout this repository | AI assisted implementation and review; no runtime LLM or paid AI API. No proprietary assessment bank, real portraits, recruitment records or complete dating product copied. Human owner acceptance and legal review remain distinct from automated checks. | Primary source/invariant review; owner acceptance pending |
| Product-specific content and abstract assets | Local repository and module commits; see Git history | Original project work; no blanket third-party license granted here | \`src/modules/**\`, \`src/content/**\`, original shell/avatars/PWA artwork where present | These are not claims of scientific validation or external provenance clearance. | Respective module owners |

SurveyJS, dnd-kit, Serwist and OpenNext are specification references, not adopted
packages unless a later lockfile records them. Supabase platform Apache-2.0 does
not substitute for the SDK licenses. No remote stock-photo license is assumed.
Exact copied-source revisions above could not be reconstructed from the supplied
scaffold and remain explicit review items; do not invent a revision.

## Exact copied-file snapshots

These SHA-256 hashes identify the actual local derivative snapshot, not a
reconstructed upstream revision. Source URLs and modifications are in the
register above. Recheck after primary integration.

| Reused/adapted local file | SHA-256 |
|---|---|
${snapshots.join("\n")}

## Exact locked dependency inventory

Each package path is the reused dependency file scope (\`path/**\`), unmodified by
M12. Tarball URLs identify exact locked sources; package repository URLs are
included only for matching installed versions. Required attribution is retained in
the installed notice files and copied verbatim in the appendix where available.
Reviewer: M12 automated offline register; release owner reviews unresolved entries.

| Package / files scope | Version (locked unless supplement) | Declared license | Exact source / upstream | Installation evidence | Attribution files |
|---|---|---|---|---|---|
`;
  const appendix = [...licenses.values()].map(({ text, paths }, index) =>
    `### Notice ${index + 1}\n\nSources: ${paths.map(p => `\`${p}\``).join(", ")}\n\n~~~~text\n${text.trimEnd()}\n~~~~\n`).join("\n");
  await writeFile(resolve(root, "THIRD_PARTY_NOTICES.md"),
    `${header}${rows.join("\n")}\n\n## Installed attribution texts (verbatim, deduplicated)\n\n${appendix}`, "utf8");
  console.log(`Generated notices: ${rows.length} dependency entries, ${licenses.size} unique notice texts; ${missing} installed packages without root notice.`);
}

void main().catch(() => { console.error("Notice generation failed; inspect lockfile and installed package availability."); process.exitCode = 1; });
