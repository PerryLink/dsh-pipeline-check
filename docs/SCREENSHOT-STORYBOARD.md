# dsh-pipeline-check 市场截图分镜（Screenshot Storyboard）

| 序号 | 画面主题 | 对应资产 | 画面重点 |
| --- | --- | --- | --- |
| 1 | 快速上手首图 | `docs/assets/quickstart.png` | 展示自带样例 `PC-001-unsafe.json` 的逐行核对摘要与 `skipped` 清单 |
| 2 | 工具卡片截图 | `docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png` | 展示 `pipeline_check` 在 DSH 工具卡片中的结构化 `issues`（含 `locator`/`found`/`expected`/`fix`） |
| 3 | 全链核查流程图 | `docs/assets/dsh-pipeline-check-flow-v5-light.svg` | 展示四层范围（表头、行内、跨行、全链顺序）`PC-001`–`PC-008` 只读核查链路 |

## 脱敏与合规要求

- 截图与样例仅使用随包公开合成项目台账（`samples/quickstart/input/PC-001-unsafe.json`），不含真实工程项目名称、批文号或合同金额隐私。
- 明确保留无统一国家标准边界提示、`PC-003` 出厂留空进 `skipped` 及 `warn`/`info` 严重级封顶声明。
