/**
 * Reviewed notice recovery, not license inference from an SPDX label alone.
 * Run only when deliberately refreshing these source snapshots; inspect diffs.
 * Original installed notices/attribution are preserved alongside full terms.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const sources = [
  {
    name: "@humanfs/types", version: "0.15.0", file: "humanfs-types-0.15.0.txt",
    url: "https://raw.githubusercontent.com/humanwhocodes/humanfs/85069f193cbacc371c3beb649ce746f8c5a493be/packages/core/LICENSE",
    evidence: "Exact npm gitHead monorepo Apache-2.0 license; types package declares Apache-2.0 but omits its root copy.",
  },
  {
    name: "@types/json5", version: "0.0.29", file: "types-json5-0.0.29.txt",
    url: "https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/337587de8c13868283993bfacdcdd1a0f3291e7f/LICENSE",
    evidence: "Installed index.d.ts matches this immutable upstream json5/index.d.ts after CRLF/trailing-whitespace normalization; contributor attribution retained.",
  },
  {
    name: "@unrs/resolver-binding-win32-x64-msvc", version: "1.13.0", file: "unrs-resolver-1.13.0.txt",
    url: "https://raw.githubusercontent.com/unrs/unrs-resolver/v1.13.0/LICENSE",
    evidence: "Official matching release tag license for the platform binding, including upstream contributor notices.",
  },
  {
    name: "natural-compare", version: "1.4.0", file: "natural-compare-1.4.0.txt",
    url: "https://lauri.rooden.ee/mit-license.txt",
    evidence: "Full author notice linked by exact installed README; retain its original 2012-2015 attribution.",
  },
  {
    name: "language-tags", version: "1.0.9", file: "language-tags-1.0.9.txt",
    url: "https://mattcg.mit-license.org/",
    evidence: "Full MIT terms at the author URL linked by installed source; original installed 2013 copyright retained, not replaced by website's current year.",
  },
  {
    name: "language-subtag-registry", version: "0.3.23", file: "language-subtag-registry-0.3.23.txt",
    url: "https://creativecommons.org/publicdomain/zero/1.0/legalcode.txt",
    evidence: "Complete CC0 legal code explicitly linked by exact installed README; no invented copyright holder.",
  },
  {
    name: "keyv", version: "4.5.4", file: "keyv-4.5.4.txt",
    url: "https://raw.githubusercontent.com/jaredwray/keyv/e02ef9b9271fe48d8e1da6561f18e055995bfb1f/LICENSE",
    evidence: "Immutable official repository license last changed before npm release (2023-10-07); retains Luke Childs and Jared Wray notices. Installed README's MIT/Jared attribution also preserved.",
  },
  ...["client-only", "server-only"].map(name => ({
    name, version: "0.0.1", file: `${name}-0.0.1.txt`,
    url: "https://raw.githubusercontent.com/facebook/react/f1338f8080abd1386454a10bbf93d67bfe37ce85/LICENSE",
    evidence: "Exact installed marker package identifies reactjs.org/facebook/react and MIT; full immutable React project MIT notice retained. Not a claim that this is the original npm package's unrecorded source commit.",
  })),
];

async function main() {
  await mkdir("docs/licenses", { recursive: true });
  const manifest = [];
  for (const source of sources) {
    const directory = `node_modules/${source.name}`;
    const metadata = JSON.parse(await readFile(`${directory}/package.json`, "utf8")) as { version: string };
    if (metadata.version !== source.version) throw new Error("Installed notice version mismatch");
    const response = await fetch(source.url);
    if (!response.ok) throw new Error("Notice source unavailable");
    let text = await response.text();
    let attribution = "";
    if (source.name === "@types/json5") {
      const installed = await readFile(`${directory}/index.d.ts`, "utf8");
      const original = await fetch("https://raw.githubusercontent.com/DefinitelyTyped/DefinitelyTyped/337587de8c13868283993bfacdcdd1a0f3291e7f/json5/index.d.ts");
      if (!original.ok || (await original.text()).replaceAll("\r", "").trim() !== installed.replaceAll("\r", "").trim()) {
        throw new Error("Definition provenance did not match");
      }
      attribution = installed.split("\n").slice(0, 4).join("\n") + "\n\n";
    }
    if (source.name === "language-tags") {
      const header = (await readFile(`${directory}/lib/index.js`, "utf8")).match(/@copyright ([^\r\n]+)/)?.[1];
      const article = text.match(/<article>([\s\S]*?)<\/article>/)?.[1];
      const terms = article?.slice(article.indexOf("<p>Permission"));
      if (!header || !terms?.includes("THE SOFTWARE IS PROVIDED")) throw new Error("Author license format changed");
      text = "The MIT License (MIT)\n\n" + header + "\n\n" +
        terms.replace(/<\/p>/g, "\n\n").replace(/<[^>]+>/g, "").replace(/[ \t]+/g, " ").replace(/\n +/g, "\n").trim() + "\n";
    }
    if (source.name === "natural-compare") attribution = "Original installed README attribution: Copyright (c) 2012-2015 Lauri Rooden <lauri@rooden.ee>\n\n";
    if (source.name === "keyv") attribution = "Original installed README attribution: MIT © Jared Wray\n\n";
    const cc0 = text.includes("CC0 1.0 Universal") && text.includes("Waiver");
    const fullNotice = text.includes("Copyright") && (text.includes("Permission is hereby granted") || text.includes("Apache License"));
    if ((!cc0 && !fullNotice) || text.length < 900 || /<html/i.test(text)) throw new Error("Source is not a reviewed complete notice");
    const contents = attribution + text;
    const file = `docs/licenses/${source.file}`;
    await writeFile(file, contents);
    manifest.push({ ...source, file, sha256: createHash("sha256").update(contents).digest("hex"), retrieved: "2026-12-12" });
  }
  await writeFile("docs/licenses/recovered-sources.json", JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Recovered ${manifest.length} reviewed full notice supplements; inspect generated source manifest and diffs.`);
}
void main().catch(() => { console.error("Notice recovery stopped; no incomplete source accepted."); process.exitCode = 1; });
