# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura y sin conexión

## Descripción general

`dsh-pipeline-check` es un complemento local sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a equipos de gestión de proyectos y cumplimiento de inversiones. Lee registros JSON o YAML de la cadena documental del proyecto y evalúa `rules/pipeline-check.yaml` (`PC-001`–`PC-008`) cubriendo encabezado del proyecto, presencia de etapas/documentos, orden personalizado de etapas, cronología entre aprobación y firma, unicidad de números de documento, análisis de importes, detección de marcadores temporales y unicidad de secuencia.

> **Aviso de ausencia de estándar nacional único**: Las etapas y su secuencia varían según sector y régimen de inversión. Este complemento nunca inventa códigos de norma: `PC-003` incluye `order` vacío (`skipped`) hasta configurarlo, admite coincidencia por nombre base y omisión de etapas no ocurridas, y limita las severidades a `warn` o `info`.

![Tarjeta de herramientas dsh-pipeline-check](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Ejecuta la muestra incluida (`samples/quickstart/input/PC-001-unsafe.json`) en chat o localmente:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación en cuatro niveles (`PC-001`–`PC-008`)**: Cubre encabezado (`PC-001`), fila (`PC-002`/`PC-004`/`PC-006`/`PC-007`), unicidad entre filas (`PC-005`/`PC-008`) y orden de cadena completa (`PC-003`).
- **Orden personalizado con coincidencia por nombre base (`PC-003`)**: Al configurar `order`, etapas con sufijos coinciden por nombre base y se permiten etapas omitidas.
- **Análisis robusto de importes y fechas**: `PC-006` acepta separadores de miles y unidades; `PC-004` acepta la misma fecha y señala fechas no analizables.
- **Reglas en YAML y cero efectos secundarios**: Reglas sin configurar aparecen en `skipped`; sin red ni escritura en disco.

## Cómo funciona

![Diagrama de flujo dsh-pipeline-check](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

Registra una única herramienta, `pipeline_check`, que ejecuta las 8 reglas de `rules/pipeline-check.yaml` y devuelve `issues` y `skipped` estructurados.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `pipeline_check` | Ejecutar verificaciones `PC-001`–`PC-008` sobre un registro documental de proyecto | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para la referencia completa. Los resultados se muestran en tarjetas estándar de DSH.

## Configuración

Las 5 claves (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se ajustan en `cordis.yml` / parches de perfil; los parámetros de regla están en `rules/pipeline-check.yaml`. Detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Solo lee archivos locales indicados (`writes: []`, `network: false`, `external: []`).
- **Límite de gobernanza**: Solo revisa integridad, fechas, unicidad y formato numérico del registro; no dictamina legalidad, facultades de aprobación ni sobrecostos.
- **`issues` vacío ≠ sin riesgos**: `PC-003` parte en `skipped`; revisa siempre `skippedCount` junto a `issueCount`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Ejecución**: Totalmente sin conexión en Windows / macOS / Linux

## Extensiones y uso avanzado

- **Definir orden de etapas**: Copia `rules/pipeline-check.yaml`, completa `order` en `PC-003` y cárgalo con `rulesFile`.
- **Ejecución selectiva**: Configura `onlyRules: [PC-002, PC-004, PC-006]`.

## Preguntas frecuentes

**P: ¿Por qué `PC-003` aparece en `skipped` al instalar?**
R: Porque `order` viene vacío para no asumir una secuencia universal; se activa automáticamente al configurarlo.

**P: ¿`PC-006` puede analizar `1,200.50` o `1200万元`?**
R: Sí, admite separadores de miles y unidades habituales.

**P: ¿Genera conflictos con otros complementos?**
R: No, registra únicamente la herramienta `pipeline_check`.

## Ecosistema e interoperabilidad

`dsh-pipeline-check` forma parte de la familia PerryLink DSH y complementa a `dsh-construction-doc-check` y `dsh-permit-report-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

Licencia [Apache-2.0](LICENSE). Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md).
