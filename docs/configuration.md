# dsh-pipeline-check 配置与规则参考

本文档汇总 `dsh-pipeline-check` 的插件配置键、规则级参数、8 条内置规则明细及项目全流程台账格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/pipeline-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-pipeline-check
      name: dsh-pipeline-check
      config:
        rulesFile: rules/pipeline-check.yaml
        onlyRules: [PC-002, PC-004, PC-006]
        timeoutMs: 60000
```

## 内置规则清单（`rules/pipeline-check.yaml`）

项目环节链条无统一国家标准，所有规则均基于台账自洽与可追溯性（严重级封顶 `warn` 或 `info`）。

| 规则 ID | 核对内容 | 严重级 | 依据说明 |
|---|---|---|---|
| `PC-001` | 表头写明项目名称（`project`）与项目编号（`projectNo`） | `warn` | 台账可追溯性 |
| `PC-002` | 每行至少填写环节（`stage`）或文件名称（`document`）之一 | `warn` | 链条齐备性 |
| `PC-003` | 环节按本机构配置的 `order` 顺序出现（出厂为空，默认进 `skipped`） | `info` | 本机构环节顺序表 |
| `PC-004` | 签署日期（`signedAt`）不早于批复日期（`approvedAt`，同一天视为不晚于） | `warn` | 日期自洽 |
| `PC-005` | 文件编号（`docNo`）不重复（忽略空白字符） | `warn` | 台账唯一性 |
| `PC-006` | 金额可解析为数值（支持千分位与 `万元` 等单位） | `warn` | 金额可比性 |
| `PC-007` | 文件名称不含未替换模板占位符（`【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD` 等） | `warn` | 台账真实性 |
| `PC-008` | 环节序号不重复 | `warn` | 台账唯一性 |

### 规则级参数

- **`PC-003` (`order`)**：本机构环节顺序清单，例如 `[立项, 可行性研究, 初步设计, 概算, 招标, 合同, 开工, 变更, 结算, 决算]`；带尾注的环节名（如 `招标（二次）`）按基名匹配，允许中间跳过未发生环节。
- **`PC-004` (`field` / `notBeforeField`)**：日期比较对，默认比较 `signedAt` 与 `approvedAt`。
- **`PC-007` (`terms`)**：模板占位符词表，可按本机构模板扩展。

## 材料格式（JSON / YAML）

```yaml
project: 某某技改项目
projectNo: XM-2026-018
rows:
  - { 序号: '1', 环节: 立项, 文件名称: 项目立项批复, 文件编号: LX-2026-001,
      金额: 1200万元, 批复日期: 2026-01-10, 签署日期: 2026-01-15, 生效日期: 2026-01-16 }
```
