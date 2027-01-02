# dsh-pipeline-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,425**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pipeline-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-pipeline-check` 是一款面向项目管理与投资合规人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的项目全流程文件链条台账（项目表头加每个环节文件一行），依据随包规则库 `rules/pipeline-check.yaml`（`PC-001`–`PC-008`）逐层核对项目表头声明、环节与文件齐备性、本机构自定义环节顺序、签署与批复日期先后、文件编号唯一性、金额数值可解析性、文件名称占位符残留及环节序号唯一性，输出精确到行与栏的复核差异清单。

> **无统一国家标准边界提示**：项目全流程经过哪些环节及先后顺序因行业（电力、市政、建筑、水利）及投资类型而异，不存在统一国家标准。本插件不伪造标准号，`PC-003` 的环节顺序表（`order`）出厂留空并默认归入 `skipped`，配置后按基名线性核对且允许跳过未发生环节；所有规则严重级封顶 `warn` 或 `info`。

![dsh-pipeline-check 工具卡片截图](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/PC-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

样例输入与期望输出位于 `samples/quickstart/`。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **四层范围全链核对（`PC-001`–`PC-008`）**：覆盖台账级表头（`PC-001` 项目与项目编号）、行内（`PC-002` 环节或文件必填、`PC-004` 签署不早于批复、`PC-006` 金额可解析、`PC-007` 文件名无占位符）、跨行（`PC-005` 文件编号唯一、`PC-008` 环节序号唯一）与全链顺序（`PC-003`）。
- **自定义环节顺序支持尾注基名匹配（`PC-003`）**：配置 `order`（如 `[立项, 可行性研究, 初步设计, 概算, 招标, 合同, 开工, 变更, 结算, 决算]`）后，带尾注的环节名（如 `招标（二次）`）按基名匹配，中间未发生的环节允许跳过。
- **金额与日期健壮解析**：`PC-006` 支持千分位与单位（如 `1,200.50`、`1200万元`）；`PC-004` 将同一天视为不晚于，不可解析日期单独报出。
- **规则与代码分离**：8 条规则全部声明在 YAML 中，未配置或无法执行的检查显式进入 `skipped`。
- **纯本地零副作用**：无网络请求、不调用模型、不修改源文件。

## 工作原理

![dsh-pipeline-check 工作流程图](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

插件注册单个工具 `pipeline_check`。输入台账经 `parseMaterial` 保留原始列名并支持中英文别名归一后，由 `runCheck` 按 `rules/pipeline-check.yaml` 执行 8 条规则，输出结构化 `issues`（含 `locator`、`found`、`expected`、`fix`）与 `skipped` 清单。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `pipeline_check` | 对项目全流程文件链条台账执行 `PC-001`–`PC-008` 齐备与自洽核对 | `file`、`material` |

完整插件配置键、8 条规则明细、规则级参数及台账格式示例详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（`PC-003` 环节顺序 `order`、`PC-004` 日期对、`PC-007` 占位符词表）保存在 `rules/pipeline-check.yaml` 中。完整配置表与示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地台账文件（`writes: []`、`network: false`、`external: []`），不联网、无遥测、不写盘。
- **投资与审批边界**：插件仅核对台账内部齐备性、日期先后、编号唯一性与金额可解析性，不判定项目是否合规、批复是否越权、支出是否超概算或跳过某环节是否允许。
- **空 `issues` 不等于无风险**：`PC-003` 出厂 `order` 为空并进入 `skipped`，判读报告时请先核对 `skippedCount` 与 `skipped`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **配置本单位环节顺序**：复制 `rules/pipeline-check.yaml`，为 `PC-003` 填入 `order` 清单，并可追加新规则核对 `生效日期` 等更多日期对，通过 `rulesFile` 加载。
- **定向抽查关键规则**：在 profile patch 中设置 `onlyRules: [PC-002, PC-004, PC-006]` 快速核对环节必填、批复/签署时序与金额格式。

## FAQ

**Q：新装插件后 `PC-003` 报在 `skipped` 里，是出错了吗？**
A：不是。`PC-003` 的环节顺序表 `order` 出厂为空，避免硬编码不适用于本行业的流程顺序；配置本单位 `order` 后即自动执行。

**Q：金额写成 `1,200.50` 或 `1200万元` 能正常解析吗？**
A：能。`PC-006` 支持千分位与常见单位写法，仅对完全无法解析为数值的单元格报出提示。

**Q：会和其他插件冲突吗？**
A：不会。插件仅注册 `pipeline_check` 一个工具，不提供服务键、不注册路由或 UI slot，卸载即撤销。

## 生态与互操作

`dsh-pipeline-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-construction-doc-check](https://github.com/PerryLink/dsh-construction-doc-check)、[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check) 等工程与审批合规插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
