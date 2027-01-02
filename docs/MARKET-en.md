# Pipeline Chain Check (`dsh-pipeline-check`)

Offline, local read-only DeepSeek Harness plugin for project-management and capital-investment compliance teams: evaluates project-lifecycle document-chain ledgers against `rules/pipeline-check.yaml` (`PC-001`–`PC-008`) and outputs row-and-column findings alongside explicit `skipped` entries.

![dsh-pipeline-check quickstart output](assets/quickstart.png)

## Who It Is For

- Project-management, capital-investment, and audit teams reviewing lifecycle document registers (approval, feasibility, design, bidding, contract, settlement) before formal audits.
- Analysts catching duplicate document numbers or stage sequences, approval-after-signature conflicts, unparseable amounts, and template placeholder leftovers.
- Teams needing custom stage-order checks (`order`) with base-name matching completely offline.

## Key Capabilities

- **Four-Scope Lifecycle Checks (`PC-001`–`PC-008`)**: Covers project header (`PC-001`), per-row fields/chronology/amounts/placeholders (`PC-002`, `PC-004`, `PC-006`, `PC-007`), cross-row uniqueness (`PC-005`, `PC-008`), and full-chain order (`PC-003`).
- **Custom Stage Order with Base-Name Matching (`PC-003`)**: Once configured with your `order` list, suffixed stages match by base name and omitted stages are allowed cleanly.
- **Resilient Amount & Date Parsing**: `PC-006` parses thousand separators and units (`1,200.50`, `1200万元`); `PC-004` treats same-day signing as on time and flags unparseable dates.
- **Offline & Zero Side Effects**: Zero network access, zero model calls, and zero modifications to source ledgers.

![dsh-pipeline-check workflow diagram](assets/dsh-pipeline-check-flow-v5-light.svg)

## Try This First After Install

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

*(Bundled sample: `samples/quickstart/input/PC-001-unsafe.json`, ready to run out of the box.)*

## Safety & Scope Boundaries

- **Strictly Read-Only & Offline**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`).
- **No National Standard Notice**: Project lifecycle stages vary by industry and investment regime; this plugin never fabricates a standard code, ships `PC-003`'s `order` empty (`skipped`), and caps severities at `warn` or `info`.
- **Governance Boundary**: Surfaces internal ledger gaps and inconsistencies only; does not determine legal compliance, approval authority, or budget overruns. Always review `skippedCount` alongside `issueCount`.
