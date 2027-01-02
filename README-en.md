# dsh-pipeline-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,425** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pipeline-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-pipeline-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for project-management and capital-investment compliance teams. It reads a JSON or YAML project-lifecycle document-chain ledger (project header plus one row per stage document) and evaluates rules `PC-001` through `PC-008` in `rules/pipeline-check.yaml` covering project header declarations, stage/document presence, custom stage ordering, approval-before-signature chronology, document-number uniqueness, numeric amount parsing, placeholder detection, and stage-sequence uniqueness.

> **No National Standard Notice**: Project lifecycle stages and their sequences vary widely by industry and investment regime, and no unified national standard exists. This plugin never fabricates a standard code: `PC-003`'s `order` list ships empty (`skipped`) until configured for your organization, matches suffixed stage names by base name, allows omitted stages, and caps all rules at `warn` or `info`.

![dsh-pipeline-check tool card screenshot](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PC-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/PC-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Sample inputs and expected outputs are located under `samples/quickstart/`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Four-scope lifecycle checks (`PC-001`–`PC-008`)**: Covers ledger header (`PC-001` project and ID), per-row (`PC-002` stage/document presence, `PC-004` signed not before approved, `PC-006` parseable amounts, `PC-007` no template placeholders), cross-row (`PC-005` unique `docNo`, `PC-008` unique stage sequence), and full-chain order (`PC-003`).
- **Base-name matching for custom stage orders (`PC-003`)**: Once `order` is configured, suffixed stage labels (such as `招标（二次）`) match by base name and omitted stages are permitted without false positives.
- **Resilient amount & date parsing**: `PC-006` accepts thousand separators and units (`1,200.50`, `1200万元`); `PC-004` treats same-day approval/signing as on time and flags unparseable dates explicitly.
- **Data-driven ruleset**: All 8 rules live in YAML; unconfigured or non-applicable checks report transparently under `skipped`.
- **Offline & zero side effects**: Makes no network requests, calls no models, and never edits source ledgers.

## How It Works

![dsh-pipeline-check workflow diagram](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

The plugin registers a single tool, `pipeline_check`. Input ledgers pass through `parseMaterial` (preserving original column headers with Chinese/English alias support) and `runCheck` against `rules/pipeline-check.yaml`, returning structured `issues` (with `locator`, `found`, `expected`, and `fix`) alongside `skipped`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `pipeline_check` | Run `PC-001`–`PC-008` completeness and ordering checks on a project document-chain ledger | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, the 8-rule table, rule parameters, and ledger schema examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be configured in `cordis.yml` / profile patches. Rule-level parameters (`PC-003` `order`, `PC-004` date pair, `PC-007` placeholder terms) reside in `rules/pipeline-check.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local ledger files (`writes: []`, `network: false`, `external: []`). Makes no network requests, sends no telemetry, and writes nothing to disk.
- **Governance boundary**: Checks internal ledger completeness, chronology, uniqueness, and numeric formatting only; it does not evaluate legal compliance, approval authority, budget overruns, or whether skipping a stage is permissible.
- **Empty `issues` ≠ full pass**: `PC-003` ships with an empty `order` list and reports under `skipped`; always review `skippedCount` and `skipped` alongside `issueCount`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Define your stage order**: Copy `rules/pipeline-check.yaml`, configure `order` for `PC-003` (and add extra date-pair rules such as effective dates if needed), then load via `rulesFile`.
- **Targeted rule runs**: Set `onlyRules: [PC-002, PC-004, PC-006]` in your profile patch to focus on stage completeness, approval/signing order, and amount formatting.

## FAQ

**Q: Why is `PC-003` reported under `skipped` out of the box?**
A: `PC-003` ships with an empty `order` list rather than assuming a universal stage sequence; once configured for your organization, it runs automatically.

**Q: Can `PC-006` parse formatted amounts like `1,200.50` or `1200万元`?**
A: Yes. It strips thousand separators and standard units, flagging only cells that cannot parse as numbers.

**Q: Will it conflict with other DSH plugins?**
A: No. It registers only `pipeline_check` as a Cordis effect with no service keys, web routes, or UI slots.

## Ecosystem & Interoperability

`dsh-pipeline-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements [dsh-construction-doc-check](https://github.com/PerryLink/dsh-construction-doc-check) and [dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
