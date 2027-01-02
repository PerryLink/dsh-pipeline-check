# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-pipeline-check` é um plugin offline e somente leitura para o DeepSeek Harness (DSH) voltado a equipes de gestão de projetos e conformidade de investimentos. Lê registros JSON ou YAML da cadeia documental de projetos e avalia `rules/pipeline-check.yaml` (`PC-001`–`PC-008`) cobrindo cabeçalho do projeto, presença de etapas/documentos, ordem customizada de etapas, cronologia entre aprovação e assinatura, unicidade de número de documento, análise de valores, detecção de placeholders e unicidade de sequência.

> **Aviso de ausência de padrão nacional único**: As etapas e sua sequência variam conforme o setor e tipo de investimento. Este plugin nunca inventa códigos de norma: `PC-003` traz `order` vazio (`skipped`) até ser configurado, faz correspondência por nome base, permite pular etapas não ocorridas e limita a severidade a `warn` ou `info`.

![Cartão de ferramentas dsh-pipeline-check](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Execute a amostra incluída (`samples/quickstart/input/PC-001-unsafe.json`) no chat ou localmente:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![Captura de início rápido](docs/assets/quickstart.png)

## Principais recursos

- **Verificações em quatro escopos (`PC-001`–`PC-008`)**: Cobre cabeçalho (`PC-001`), linha (`PC-002`/`PC-004`/`PC-006`/`PC-007`), unicidade entre linhas (`PC-005`/`PC-008`) e ordem completa (`PC-003`).
- **Ordem customizada com correspondência por nome base (`PC-003`)**: Com `order` configurado, etapas com sufixo correspondem pelo nome base e etapas não ocorridas podem ser omitidas.
- **Parsing robusto de valores e datas**: `PC-006` aceita separadores de milhar e unidades; `PC-004` aceita mesma data e sinaliza datas inválidas.
- **Regras em YAML e zero efeitos colaterais**: Regras não configuradas aparecem em `skipped`; zero rede e zero escrita em disco.

## Como funciona

![Diagrama de fluxo dsh-pipeline-check](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

Registra a ferramenta única `pipeline_check`, que aplica as 8 regras de `rules/pipeline-check.yaml` e retorna `issues` e `skipped` estruturados.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `pipeline_check` | Executar verificações `PC-001`–`PC-008` em um registro documental de projeto | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos. Os resultados são exibidos via cartões padrão do DSH.

## Configuração

Todas as 5 chaves (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) são configuráveis em `cordis.yml` / patch de perfil; parâmetros de regra ficam em `rules/pipeline-check.yaml`. Veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais indicados (`writes: []`, `network: false`, `external: []`).
- **Limite de governança**: Verifica apenas completude interna, cronologia, unicidade e formato numérico; não decide legalidade, alçada de aprovação ou estouro de orçamento.
- **`issues` vazio ≠ sem risco**: `PC-003` inicia em `skipped`; revise sempre `skippedCount` junto a `issueCount`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: Totalmente offline em Windows / macOS / Linux

## Extensões e uso avançado

- **Definir ordem de etapas**: Copie `rules/pipeline-check.yaml`, preencha `order` em `PC-003` e carregue via `rulesFile`.
- **Execução seletiva**: Configure `onlyRules: [PC-002, PC-004, PC-006]`.

## Perguntas frequentes

**P: Por que `PC-003` aparece em `skipped` logo após instalar?**
R: Porque `order` vem vazio para não assumir uma sequência universal; ao configurar, executa automaticamente.

**P: `PC-006` consegue analisar `1,200.50` ou `1200万元`?**
R: Sim, aceita separadores de milhar e unidades usuais.

**P: Há conflito com outros plugins?**
R: Não, registra apenas a ferramenta `pipeline_check`.

## Ecossistema e interoperabilidade

`dsh-pipeline-check` integra a família PerryLink DSH e complementa `dsh-construction-doc-check` e `dsh-permit-report-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md).
