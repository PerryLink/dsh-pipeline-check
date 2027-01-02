# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Reines Offline-Nur-Lese-Plugin

## Überblick

`dsh-pipeline-check` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Projektmanagement und Investitions-Compliance. Es prüft JSON- oder YAML-Dokumentenketten-Register anhand von `rules/pipeline-check.yaml` (`PC-001`–`PC-008`) auf Projekt-Kopfdaten, Phasen-/Dokumentenvollständigkeit, eigene Phasenreihenfolge, Chronologie von Genehmigung und Unterschrift, Eindeutigkeit von Dokumentnummern, Betragsformat, Platzhalter-Reste und eindeutige Phasennummern.

> **Hinweis zu fehlendem Einheitsstandard**: Projektphasen und deren Reihenfolge variieren je Branche und Investitionsart. Dieses Plugin erfindet keine Normnummern: `PC-003` startet mit leerem `order` (`skipped`), ordnet Suffix-Phasen per Basisnamen zu, erlaubt ausgelassene Phasen und begrenzt Schweregrade auf `warn` oder `info`.

![dsh-pipeline-check Tool-Karte](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PC-001-unsafe.json`) im Chat oder lokal ausführen:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Prüfung auf vier Ebenen (`PC-001`–`PC-008`)**: Deckt Kopfdaten (`PC-001`), Einzelzeilen (`PC-002`/`PC-004`/`PC-006`/`PC-007`), zeilenübergreifende Eindeutigkeit (`PC-005`/`PC-008`) und Gesamtreihenfolge (`PC-003`) ab.
- **Eigene Phasenreihenfolge mit Basisnamen-Abgleich (`PC-003`)**: Nach Konfiguration von `order` werden Suffix-Phasen am Basisnamen erkannt und nicht eingetretene Phasen toleriert.
- **Robuste Betrags- & Datumsprüfung**: `PC-006` verarbeitet Tausendertrennzeichen und Einheiten; `PC-004` akzeptiert gleiches Datum und meldet unlesbare Daten.
- **YAML-Regelwerk & keine Nebenwirkungen**: Nicht konfigurierte Regeln erscheinen in `skipped`; kein Netzwerk, kein Schreibzugriff.

## Funktionsweise

![dsh-pipeline-check Ablaufdiagramm](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

Registriert das einzelne Tool `pipeline_check`, das die 8 Regeln aus `rules/pipeline-check.yaml` ausführt und strukturierte `issues` und `skipped` zurückgibt.

## Befehle, Tools & Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `pipeline_check` | `PC-001`–`PC-008`-Prüfungen auf ein Projekt-Dokumentenketten-Register ausführen | `file`, `material` |

Details siehe [docs/configuration.md](docs/configuration.md). Ausgabe erfolgt über Standard-DSH-Tool-Karten.

## Konfiguration

Alle 5 Konfigurationsschlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profil-Patches setzen; Regelparameter stehen in `rules/pipeline-check.yaml`. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur benutzerdefinierte lokale Dateien (`writes: []`, `network: false`, `external: []`).
- **Governance-Grenze**: Prüft nur interne Vollständigkeit, Chronologie, Eindeutigkeit und Zahlenformat; beurteilt weder Genehmigungsbefugnis noch Budgetüberschreitungen.
- **Leere `issues` ≠ risikofrei**: `PC-003` ist ab Werk `skipped`; prüfen Sie immer `skippedCount` zusammen mit `issueCount`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig offline unter Windows / macOS / Linux

## Erweiterungen & Fortgeschrittene Nutzung

- **Eigene Phasenreihenfolge definieren**: `rules/pipeline-check.yaml` kopieren, `order` in `PC-003` ausfüllen und über `rulesFile` laden.
- **Gezielte Regelprüfung**: `onlyRules: [PC-002, PC-004, PC-006]` im Profil-Patch setzen.

## FAQ

**F: Ist es ein Fehler, wenn `PC-003` ab Werk in `skipped` steht?**
A: Nein. `order` ist leer, um keine branchenfremde Reihenfolge vorzugeben; nach Konfiguration läuft die Regel automatisch.

**F: Erkennt `PC-006` Beträge wie `1,200.50` oder `1200万元`?**
A: Ja, Tausendertrennzeichen und übliche Einheiten werden unterstützt.

**F: Gibt es Konflikte mit anderen Plugins?**
A: Nein, es wird nur das einzelne Tool `pipeline_check` registriert.

## Ökosystem & Interoperabilität

`dsh-pipeline-check` gehört zur PerryLink-DSH-Familie und ergänzt `dsh-construction-doc-check` und `dsh-permit-report-check`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE). Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md).
