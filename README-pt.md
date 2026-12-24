# dsh-pipeline-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,425** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pipeline-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-pipeline-check` é um plugin offline, local e somente leitura do DeepSeek Harness (DSH) para equipes de gestão de projetos e conformidade de investimentos. Ele lê um livro de cadeia documental do ciclo de vida do projeto em JSON ou YAML (cabeçalho do projeto mais uma linha por documento de etapa) e avalia as regras `PC-001` a `PC-008` em `rules/pipeline-check.yaml`, cobrindo declarações de cabeçalho, presença de etapa/documento, ordem de etapas personalizada, cronologia aprovação-assinatura, unicidade de número de documento, análise numérica de valores, detecção de marcadores de modelo e unicidade de sequência de etapas.

> **Aviso sobre ausência de norma nacional única**: As etapas do ciclo de vida de projetos e sua sequência variam conforme o setor e o regime de investimento, sem padrão nacional único. Este plugin nunca inventa códigos de norma: a lista `order` de `PC-003` vem vazia (`skipped`) até ser configurada pela sua organização, faz correspondência por nome base para rótulos com sufixo, permite omitir etapas não ocorridas e limita todas as regras a `warn` ou `info`.

![dsh-pipeline-check tool card screenshot](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Execute o exemplo rápido incluído (`samples/quickstart/input/PC-001-unsafe.json`) no chat:

```text
Execute esta verificação com o exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.
```

3. Para reproduzir o resultado esperado offline a partir do diretório do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Entradas de exemplo e saídas esperadas ficam em `samples/quickstart/`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Verificações de ciclo de vida em quatro escopos (`PC-001`–`PC-008`)**: cobre cabeçalho do livro (`PC-001` projeto e ID), por linha (`PC-002` presença de etapa/documento, `PC-004` assinatura não anterior à aprovação, `PC-006` valores analisáveis, `PC-007` sem marcadores de modelo), entre linhas (`PC-005` `docNo` único, `PC-008` sequência de etapa única) e ordem da cadeia completa (`PC-003`).
- **Correspondência por nome base para ordem de etapas (`PC-003`)**: após configurar `order`, etapas com sufixo (como `招标（二次）`) correspondem pelo nome base e etapas omitidas são permitidas sem falsos positivos.
- **Análise resiliente de valores e datas**: `PC-006` aceita separadores de milhar e unidades (`1,200.50`, `1200万元`); `PC-004` considera aprovação e assinatura no mesmo dia como regulares e sinaliza datas inválidas explicitamente.
- **Conjunto de regras guiado por dados**: todas as 8 regras ficam em YAML; verificações não configuradas ou não aplicáveis aparecem com transparência em `skipped`.
- **Offline e sem efeitos colaterais**: sem chamadas de rede, sem chamadas de modelo e sem alterações nos livros originais.

## Como funciona

![dsh-pipeline-check workflow diagram](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `pipeline_check`. Os livros de entrada passam por `parseMaterial` (preservando cabeçalhos originais com aliases em chinês/inglês) e `runCheck` contra `rules/pipeline-check.yaml`, retornando `issues` estruturados (com `locator`, `found`, `expected` e `fix`) junto com `skipped`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `pipeline_check` | Executa verificações `PC-001`–`PC-008` de completude e ordem em um livro de cadeia documental de projeto | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin, tabela de 8 regras, parâmetros de regras e exemplos de esquema. O plugin renderiza em cartões padrão do DSH sem painéis customizados ou comandos slash.

## Configuração

As 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) são configuráveis em `cordis.yml` / patches de perfil. Parâmetros de regra (`order` de `PC-003`, par de datas de `PC-004`, termos de marcador de `PC-007`) residem em `rules/pipeline-check.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). Sem rede, sem telemetria e sem gravações em disco.
- **Limite de governança**: verifica apenas completude interna, cronologia, unicidade e formato numérico do livro; não avalia conformidade legal, autoridade de aprovação, estouro de orçamento nem a permissão para omitir etapas.
- **`issues` vazio ≠ aprovação total**: `PC-003` vem com `order` vazio e entra em `skipped`; revise sempre `skippedCount` e `skipped` junto com `issueCount`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Execução**: local e offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Defina sua ordem de etapas**: copie `rules/pipeline-check.yaml`, configure `order` em `PC-003` (e adicione pares de datas extras se necessário) e carregue via `rulesFile`.
- **Execução direcionada de regras**: defina `onlyRules: [PC-002, PC-004, PC-006]` no patch de perfil para focar em completude de etapas, ordem de aprovação/assinatura e formato de valores.

## FAQ

**P: Por que `PC-003` aparece em `skipped` por padrão?**
R: `PC-003` vem com `order` vazio para não assumir uma sequência universal de etapas; depois de configurado para sua organização, passa a rodar automaticamente.

**P: O `PC-006` consegue analisar valores formatados como `1,200.50` ou `1200万元`?**
R: Sim. Ele remove separadores de milhar e unidades padrão, sinalizando apenas células que não podem ser interpretadas como números.

**P: Haverá conflito com outros plugins DSH?**
R: Não. Registra apenas `pipeline_check` como efeito Cordis, sem chaves de serviço, rotas web ou slots de UI.

## Ecossistema e interoperabilidade

`dsh-pipeline-check` faz parte da família de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) e complementa [dsh-construction-doc-check](https://github.com/PerryLink/dsh-construction-doc-check) e [dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
