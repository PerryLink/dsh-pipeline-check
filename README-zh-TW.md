# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-pipeline-check` 是一款面向專案管理與投資合規人員的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的專案全流程文件鏈條台帳，依據隨包規則庫 `rules/pipeline-check.yaml`（`PC-001`–`PC-008`）逐層核對專案表頭、環節與文件齊備性、本機構自訂環節順序、簽署與批覆日期先後、文件編號唯一性、金額可解析性、佔位符殘留及環節序號唯一性，輸出精確到列與欄的複核差異清單。

> **無統一國家標準邊界提示**：專案全流程環節與先後順序因產業與投資類型而異，不存在統一國家標準。本外掛不偽造標準號，`PC-003` 的 `order` 出廠留空並預設歸入 `skipped`，設定後依基名線性核對且允許跳過未發生環節；所有規則嚴重級封頂 `warn` 或 `info`。

![dsh-pipeline-check 工具卡片截圖](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. 使用隨包範例（`samples/quickstart/input/PC-001-unsafe.json`）在對話中執行，或在本地離線複現：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **四層範圍全鏈核對（`PC-001`–`PC-008`）**：涵蓋台帳表頭（`PC-001`）、列內（`PC-002`/`PC-004`/`PC-006`/`PC-007`）、跨列唯一性（`PC-005`/`PC-008`）與全鏈順序（`PC-003`）。
- **自訂環節順序支援尾註基名比對（`PC-003`）**：設定 `order` 後，帶尾註的環節名依基名比對且允許跳過未發生環節。
- **金額與日期健壯解析**：`PC-006` 支援千分位與常見單位；`PC-004` 將同一天視為不晚於，無法解析日期單獨提示。
- **規則與程式碼分離、純本地唯讀**：未設定檢查顯式進入 `skipped`，不聯網、不呼叫模型、不改寫原檔。

## 工作原理

![dsh-pipeline-check 工作流程圖](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

外掛註冊單一工具 `pipeline_check`，讀取台帳並依 `rules/pipeline-check.yaml` 執行 8 條規則，輸出結構化 `issues` 與 `skipped` 清單。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `pipeline_check` | 對專案全流程文件鏈條台帳執行 `PC-001`–`PC-008` 齊備與自洽核對 | `file`、`material` |

完整明細見 [docs/configuration.md](docs/configuration.md)。結果透過 DSH 工具卡片展示。

## 設定

全部 5 個外掛設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）皆可在 `cordis.yml` / profile patch 中調整；規則級參數位於 `rules/pipeline-check.yaml`。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限宣告**：僅讀取使用者指定的本地台帳檔（`writes: []`、`network: false`、`external: []`），不寫盤、無遙測。
- **投資與審批邊界**：僅核對台帳內部齊備性、日期先後、編號唯一性與金額格式，不判定審批越權或超概算。
- **空 `issues` 不等於無風險**：`PC-003` 出廠 `order` 為空進 `skipped`，判讀報告時請同步核對 `skippedCount`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行環境**：純本地離線，支援 Windows / macOS / Linux

## 擴充與進階

- **設定本單位環節順序**：複製 `rules/pipeline-check.yaml`，填入 `PC-003` 的 `order` 並透過 `rulesFile` 載入。
- **定向抽查**：在 profile patch 設定 `onlyRules: [PC-002, PC-004, PC-006]`。

## FAQ

**Q：新裝外掛後 `PC-003` 進入 `skipped` 是錯誤嗎？**
A：不是。`order` 出廠為空以避免硬編碼不適用的流程順序，設定本單位 `order` 後即自動執行。

**Q：金額寫成 `1,200.50` 或 `1200万元` 能解析嗎？**
A：能。`PC-006` 支援千分位與常見單位寫法。

**Q：會與其他外掛衝突嗎？**
A：不會。僅註冊單一工具 `pipeline_check`，不佔用路由或 UI slot。

## 生態與互操作

`dsh-pipeline-check` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-construction-doc-check`、`dsh-permit-report-check` 搭配使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款開源。詳見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md) 與 [SECURITY.md](SECURITY.md)。
