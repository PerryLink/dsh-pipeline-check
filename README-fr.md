# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-pipeline-check` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule pour la gestion de projet et la conformité des investissements. Il lit un registre JSON ou YAML de la chaîne documentaire du projet et évalue `rules/pipeline-check.yaml` (`PC-001`–`PC-008`) couvrant l'en-tête projet, la présence des étapes/documents, l'ordre personnalisé des étapes, la chronologie approbation/signature, l'unicité des numéros de document, le format des montants, la détection de placeholders et l'unicité de séquence.

> **Absence de norme nationale unique** : Les étapes et leur ordre varient selon le secteur et le régime d'investissement. Ce plugin n'invente aucun code de norme : `PC-003` est livré avec `order` vide (`skipped`), associe les noms suffixés par nom de base, tolère les étapes absentes et plafonne la gravité à `warn` ou `info`.

![Carte d'outils dsh-pipeline-check](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. Exécutez l'exemple fourni (`samples/quickstart/input/PC-001-unsafe.json`) ou en local :

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![Capture démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Contrôles sur quatre portées (`PC-001`–`PC-008`)** : En-tête (`PC-001`), ligne (`PC-002`/`PC-004`/`PC-006`/`PC-007`), unicité inter-lignes (`PC-005`/`PC-008`) et ordre de chaîne (`PC-003`).
- **Ordre personnalisé avec correspondance par nom de base (`PC-003`)** : Une fois `order` défini, les étapes suffixées sont reconnues par nom de base et les étapes non survenues peuvent être omises.
- **Analyse robuste des montants et dates** : `PC-006` accepte séparateurs de milliers et unités ; `PC-004` accepte le même jour et signale les dates illisibles.
- **Règles YAML et zéro effet de bord** : Les contrôles non configurés apparaissent dans `skipped` ; aucun accès réseau ni écriture disque.

## Fonctionnement

![Diagramme de flux dsh-pipeline-check](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

Enregistre l'outil unique `pipeline_check`, qui applique les 8 règles de `rules/pipeline-check.yaml` et renvoie `issues` et `skipped` structurés.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
| --- | --- | --- |
| `pipeline_check` | Exécuter les contrôles `PC-001`–`PC-008` sur un registre documentaire de projet | `file`, `material` |

Voir [docs/configuration.md](docs/configuration.md) pour la référence complète. L'affichage passe par les cartes DSH standard.

## Configuration

Les 5 clés (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se règlent dans `cordis.yml` / patch de profil ; les paramètres de règles résident dans `rules/pipeline-check.yaml`. Détails dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lecture seule des fichiers locaux indiqués (`writes: []`, `network: false`, `external: []`).
- **Périmètre de gouvernance** : Vérifie uniquement la complétude, la chronologie, l'unicité et le format numérique du registre ; ne statue ni sur la légalité ni sur les dépassements budgétaires.
- **`issues` vide ≠ absence de risque** : `PC-003` démarre en `skipped` ; vérifiez toujours `skippedCount` avec `issueCount`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : 100 % hors ligne sous Windows / macOS / Linux

## Extensions et usage avancé

- **Définir l'ordre des étapes** : Copiez `rules/pipeline-check.yaml`, renseignez `order` dans `PC-003` et chargez via `rulesFile`.
- **Exécution ciblée** : Définissez `onlyRules: [PC-002, PC-004, PC-006]`.

## FAQ

**Q : Pourquoi `PC-003` apparaît-il dans `skipped` par défaut ?**
R : `order` est volontairement vide afin de ne pas supposer une séquence universelle ; il s'active dès qu'il est renseigné.

**Q : `PC-006` reconnaît-il `1,200.50` ou `1200万元` ?**
R : Oui, il gère les séparateurs de milliers et les unités courantes.

**Q : Y a-t-il un risque de conflit avec d'autres plugins ?**
R : Non, il enregistre uniquement l'outil `pipeline_check`.

## Écosystème et interopérabilité

`dsh-pipeline-check` fait partie de la famille PerryLink DSH et complète `dsh-construction-doc-check` et `dsh-permit-report-check`. Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

Sous licence [Apache-2.0](LICENSE). Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md).
