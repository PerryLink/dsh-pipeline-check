# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン読み取り専用プラグイン

## 概要

`dsh-pipeline-check` はプロジェクト管理・投資コンプライアンス担当者向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON/YAML 形式のプロジェクト文書チェーン台帳を読み込み、`rules/pipeline-check.yaml`（`PC-001`–`PC-008`）に基づきヘッダー宣言、工程・文書の欠落、組織独自の工程順序、承認日と署名日の前後関係、文書番号の一意性、金額形式、プレースホルダー残留、工程連番の一意性を行・列単位で検証します。

> **統一国家基準が存在しない旨の注意**：プロジェクト工程とその順序は業種や投資形態ごとに異なります。本プラグインは標準番号を捏造せず、`PC-003` の `order` は初期値空（`skipped`）のまま提供され、設定後にベース名照合・未発生工程のスキップを許容します。すべての重大度は `warn` または `info` が上限です。

![dsh-pipeline-check ツールカード](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. 同梱サンプル（`samples/quickstart/input/PC-001-unsafe.json`）でチャット実行するか、ローカルで再現します：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![クイックスタート画面](docs/assets/quickstart.png)

## 主な機能

- **4 スコープ検証（`PC-001`–`PC-008`）**：台帳ヘッダー（`PC-001`）、行内（`PC-002`/`PC-004`/`PC-006`/`PC-007`）、行横断一意性（`PC-005`/`PC-008`）、全工程順序（`PC-003`）をカバー。
- **カスタム工程順序とベース名一致（`PC-003`）**：`order` 設定後、接尾辞付き工程名もベース名で一致し、未発生工程のスキップを許容します。
- **堅牢な金額・日付解析**：`PC-006` は桁区切りや単位に対応、`PC-004` は同日を有効とみなし解析不能な日付を明示報告します。
- **YAML 駆動・完全オフライン**：未設定ルールは `skipped` に明示され、ネットワーク通信やファイル変更は行いません。

## 動作の仕組み

![dsh-pipeline-check ワークフロー図](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

単一ツール `pipeline_check` を登録し、`rules/pipeline-check.yaml` に従って構造化 `issues` と `skipped` を返します。

## コマンド・ツール・UI

| ツール | 役割 | 主なパラメータ |
| --- | --- | --- |
| `pipeline_check` | プロジェクト文書チェーン台帳に対し `PC-001`–`PC-008` を実行 | `file`, `material` |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。結果は標準 DSH ツールカードに表示されます。

## 設定

全 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）は `cordis.yml` / プロファイルパッチで設定可能です。ルールパラメータは `rules/pipeline-check.yaml` にあります。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **権限**：ユーザー指定のローカル台帳のみ読み取り（`writes: []`、`network: false`、`external: []`）。
- **ガバナンス境界**：台帳内の整合性と欠落のみを検証し、承認権限や予算超過の是非は判定しません。
- **空 `issues` ≠ 無リスク**：`PC-003` は初期状態で `skipped` に入るため、必ず `skippedCount` も併せて確認してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **動作環境**：完全オフライン（Windows / macOS / Linux）

## 拡張と応用

- **自社工程順序の設定**：`rules/pipeline-check.yaml` を複製して `PC-003` の `order` を記入し、`rulesFile` で読み込みます。
- **特定ルールの抽出実行**：`onlyRules: [PC-002, PC-004, PC-006]` を指定できます。

## FAQ

**Q：初期状態で `PC-003` が `skipped` になるのはエラーですか？**
A：いいえ。業種依存の順序をハードコードしないための仕様であり、`order` を設定すれば自動実行されます。

**Q：`1,200.50` や `1200万元` のような金額は解析できますか？**
A：はい。`PC-006` は桁区切りと一般的な単位に対応します。

**Q：他のプラグインと競合しますか？**
A：いいえ。単一ツール `pipeline_check` のみを登録します。

## エコシステムと相互運用

`dsh-pipeline-check` は PerryLink DSH プラグイン群の一部であり、`dsh-construction-doc-check` や `dsh-permit-report-check` と併用できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。[TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) も参照してください。
