# Unresolved exact-release notices — checked 2026-12-13

These are disclosure/provenance gaps, not findings that the packages have no
license. Do not invent a copyright year/holder notice to turn a label into
complete terms. No dependency versions or package contents were changed.

| Package | Exact npm `gitHead` | Observed evidence / limitation |
|---|---|---|
| `dlv@1.1.3` | `e636db817a96e4ca4710b407163fb992748b3b80` | Registry metadata and repository package declare MIT/Jason Miller. Exact repository tree has no LICENSE; README links `https://oss.ninja/mit/developit/`, which currently returns unrelated WordPress content, not a license. Rejected as a recovery source. |
| `stable-hash@0.0.5` | `1b314f2cc3e9449bc8d49e417670175cf9afd42a` | Registry/package declare MIT/Shu Ding. Exact repository tree has no LICENSE; README says “Created by Shu Ding. Released under the MIT License.” without full terms. Current repository root also lacks a license; queried LICENSE-path history is empty. |

Reproducible public sources:
- https://registry.npmjs.org/dlv/1.1.3
- https://api.github.com/repos/developit/dlv/git/trees/e636db817a96e4ca4710b407163fb992748b3b80
- https://raw.githubusercontent.com/developit/dlv/e636db817a96e4ca4710b407163fb992748b3b80/README.md
- https://registry.npmjs.org/stable-hash/0.0.5
- https://api.github.com/repos/shuding/stable-hash/git/trees/1b314f2cc3e9449bc8d49e417670175cf9afd42a
- https://raw.githubusercontent.com/shuding/stable-hash/1b314f2cc3e9449bc8d49e417670175cf9afd42a/README.md
- https://api.github.com/repos/shuding/stable-hash/commits?path=LICENSE&per_page=5

Resolution requires a trustworthy archived author-linked notice or maintainer
clarification, or a separately reviewed dependency replacement/upgrade that
removes the affected package. Do not modify a transitive installed package or
substitute another project's notice merely because it uses the same SPDX label.
Copied starter/shadcn source revision provenance remains a separate limitation
documented in `../../THIRD_PARTY_NOTICES.md`.
