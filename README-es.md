# dsh-pipeline-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,425** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-pipeline-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-pipeline-check` es un plugin local, sin conexión y de solo lectura de DeepSeek Harness (DSH) para equipos de gestión de proyectos y cumplimiento de inversiones. Lee un libro de cadena documental del ciclo de vida del proyecto en JSON o YAML (encabezado del proyecto más una fila por documento de etapa) y evalúa las reglas `PC-001` a `PC-008` de `rules/pipeline-check.yaml`, cubriendo declaraciones de encabezado, presencia de etapa/documento, orden de etapas personalizado, cronología aprobación-firma, unicidad de número de documento, análisis numérico de importes, detección de marcadores de plantilla y unicidad de secuencia de etapas.

> **Aviso sobre ausencia de norma nacional única**: Las etapas del ciclo de vida de un proyecto y su orden varían según el sector y el régimen de inversión, sin existir una norma nacional unificada. Este plugin nunca inventa códigos de norma: la lista `order` de `PC-003` viene vacía (`skipped`) hasta que la configures para tu organización, empareja nombres de etapa con sufijo por su nombre base, permite omitir etapas no ocurridas y limita todas las reglas a `warn` o `info`.

![dsh-pipeline-check tool card screenshot](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DSH:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Ejecuta el ejemplo rápido incluido (`samples/quickstart/input/PC-001-unsafe.json`) en el chat:

```text
Ejecuta esta comprobación con el ejemplo incluido e indícame cuántos problemas se detectaron y su nivel de severidad.
```

3. Para reproducir el resultado esperado sin conexión desde el directorio del repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Las entradas de ejemplo y salidas esperadas se encuentran en `samples/quickstart/`.

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Comprobaciones de ciclo de vida en cuatro niveles (`PC-001`–`PC-008`)**: cubre encabezado del libro (`PC-001` proyecto e ID), por fila (`PC-002` presencia de etapa/documento, `PC-004` firma no anterior a aprobación, `PC-006` importes analizables, `PC-007` sin marcadores de plantilla), entre filas (`PC-005` `docNo` único, `PC-008` secuencia de etapa única) y orden de toda la cadena (`PC-003`).
- **Coincidencia por nombre base para orden de etapas personalizado (`PC-003`)**: una vez configurada `order`, las etiquetas con sufijo (como `招标（二次）`) se comparan por su nombre base y se permiten etapas omitidas sin falsos positivos.
- **Análisis robusto de importes y fechas**: `PC-006` admite separadores de miles y unidades (`1,200.50`, `1200万元`); `PC-004` trata aprobación y firma en el mismo día como válidas y señala explícitamente las fechas no analizables.
- **Conjunto de reglas guiado por datos**: las 8 reglas residen en YAML; las comprobaciones no configuradas o no aplicables se informan transparentemente en `skipped`.
- **Sin conexión y sin efectos secundarios**: cero solicitudes de red, cero llamadas a modelos y cero ediciones en los libros fuente.

## Cómo funciona

![dsh-pipeline-check workflow diagram](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

El plugin registra una sola herramienta, `pipeline_check`. Los libros de entrada pasan por `parseMaterial` (conservando encabezados originales con alias en chino/inglés) y `runCheck` contra `rules/pipeline-check.yaml`, devolviendo `issues` estructurados (con `locator`, `found`, `expected` y `fix`) junto con `skipped`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
|---|---|---|
| `pipeline_check` | Ejecuta las comprobaciones `PC-001`–`PC-008` de integridad y orden en un libro de cadena documental de proyecto | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves del plugin, la tabla de 8 reglas, parámetros de reglas y ejemplos de esquema. El plugin se muestra en tarjetas estándar de DSH sin añadir paneles propios ni comandos de barra.

## Configuración

Las 5 claves del plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configuran en `cordis.yml` / parches de perfil. Los parámetros de regla (`order` de `PC-003`, par de fechas de `PC-004`, términos de marcador de `PC-007`) residen en `rules/pipeline-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: solo lee archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). Sin red, sin telemetría y sin escrituras en disco.
- **Límite de gobernanza**: solo verifica integridad interna, cronología, unicidad y formato numérico del libro; no evalúa cumplimiento legal, autoridad de aprobación, sobrecostos presupuestarios ni la validez de omitir una etapa.
- **`issues` vacío ≠ aprobación total**: `PC-003` viene con `order` vacío y se reporta en `skipped`; revisa siempre `skippedCount` y `skipped` junto con `issueCount`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Ejecución**: local y sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Define tu orden de etapas**: copia `rules/pipeline-check.yaml`, configura `order` en `PC-003` (y añade pares de fechas adicionales si lo necesitas) y cárgalo mediante `rulesFile`.
- **Ejecución focalizada de reglas**: define `onlyRules: [PC-002, PC-004, PC-006]` en tu parche de perfil para centrarte en integridad de etapas, orden de aprobación/firma y formato de importes.

## FAQ

**P: ¿Por qué `PC-003` aparece en `skipped` por defecto?**
R: `PC-003` viene con `order` vacío para no asumir una secuencia universal de etapas; al configurarlo para tu organización, se ejecuta automáticamente.

**P: ¿Puede `PC-006` analizar importes con formato como `1,200.50` o `1200万元`?**
R: Sí. Elimina separadores de miles y unidades estándar, marcando únicamente celdas que no pueden analizarse como números.

**P: ¿Entrará en conflicto con otros plugins de DSH?**
R: No. Registra únicamente `pipeline_check` como efecto Cordis, sin claves de servicio, rutas web ni ranuras de interfaz.

## Ecosistema e interoperabilidad

`dsh-pipeline-check` forma parte de la familia de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) y complementa [dsh-construction-doc-check](https://github.com/PerryLink/dsh-construction-doc-check) y [dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
