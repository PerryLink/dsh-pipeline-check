# dsh-pipeline-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-pipeline-check`는 프로젝트 관리 및 투자 컴플라이언스 담당자를 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 프로젝트 전 과정 문서 체인 대장을 읽어 `rules/pipeline-check.yaml`(`PC-001`–`PC-008`)에 따라 프로젝트 헤더, 단계/문서 구비 여부, 사용자 지정 단계 순서, 승인일과 서명일 선후, 문서 번호 고유성, 금액 파싱, 플레이스홀더 잔류 및 단계 순번 고유성을 행·열 단위로 점검합니다.

> **단일 국가 표준 부재 안내**: 프로젝트 단계와 순서는 산업·투자 유형마다 달라 단일 국가 표준이 존재하지 않습니다. 본 플러그인은 표준 번호를 임의로 생성하지 않으며 `PC-003`의 `order`는 기본 비어 있음(`skipped`)으로 제공되고 설정 후 기본명 매칭 및 미발생 단계 건너뛰기를 허용합니다. 심각도는 `warn` 또는 `info`가 상한입니다.

![dsh-pipeline-check 도구 카드](docs/assets/dsh-pipeline-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-pipeline-check
```

2. 기본 샘플(`samples/quickstart/input/PC-001-unsafe.json`)로 실행하거나 로컬에서 재현합니다:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

![빠른 시작 화면](docs/assets/quickstart.png)

## 핵심 기능

- **4단계 범위 전체 체인 점검(`PC-001`–`PC-008`)**: 대장 헤더(`PC-001`), 행 내부(`PC-002`/`PC-004`/`PC-006`/`PC-007`), 행 간 고유성(`PC-005`/`PC-008`), 전체 순서(`PC-003`)를 포괄합니다.
- **사용자 지정 단계 순서 및 기본명 매칭(`PC-003`)**: `order` 설정 후 접미사가 붙은 단계명도 기본명으로 매칭되며 미발생 단계는 건너뛸 수 있습니다.
- **견고한 금액·날짜 파싱**: `PC-006`은 천 단위 구분 기호와 단위를 지원하며 `PC-004`는 당일 서명을 정상으로 처리하고 파싱 불가 날짜를 별도 보고합니다.
- **YAML 규칙 분리 및 오프라인 읽기 전용**: 미설정 규칙은 `skipped`로 투명하게 보고되며 네트워크 요청이나 파일 수정이 없습니다.

## 작동 방식

![dsh-pipeline-check 워크플로 다이어그램](docs/assets/dsh-pipeline-check-flow-v5-light.svg)

단일 도구 `pipeline_check`를 등록해 `rules/pipeline-check.yaml`의 8개 규칙을 실행하고 구조화된 `issues`와 `skipped`를 반환합니다.

## 명령, 도구 및 UI

| 도구 | 용도 | 주요 파라미터 |
| --- | --- | --- |
| `pipeline_check` | 프로젝트 문서 체인 대장에 `PC-001`–`PC-008` 검증 실행 | `file`, `material` |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요. 결과는 표준 DSH 도구 카드로 표시됩니다.

## 설정

5개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml` / 프로필 패치에서 조정할 수 있으며 규칙 파라미터는 `rules/pipeline-check.yaml`에 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 대장 파일만 읽습니다(`writes: []`, `network: false`, `external: []`).
- **거버넌스 경계**: 대장 내부 구비성·선후·고유성·금액 형식만 점검하며 승인 권한이나 예산 초과 여부를 판정하지 않습니다.
- **빈 `issues` ≠ 무위험**: `PC-003`은 기본 `skipped`로 보고되므로 반드시 `skippedCount`도 함께 확인하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 오프라인(Windows / macOS / Linux)

## 확장 및 고급 활용

- **기관별 단계 순서 정의**: `rules/pipeline-check.yaml`을 복사해 `PC-003`의 `order`를 설정하고 `rulesFile`로 로드합니다.
- **핵심 규칙 선택 실행**: `onlyRules: [PC-002, PC-004, PC-006]`을 지정할 수 있습니다.

## FAQ

**Q: 설치 직후 `PC-003`이 `skipped`에 표시되는 것은 오류인가요?**
A: 아니요. 산업별로 다른 단계 순서를 하드코딩하지 않기 위해 `order`가 비어 있으며, 설정 시 자동 실행됩니다.

**Q: `1,200.50`이나 `1200万元` 같은 금액도 파싱되나요?**
A: 네. `PC-006`은 천 단위 구분 기호와 일반 단위를 지원합니다.

**Q: 다른 플러그인과 충돌하나요?**
A: 아니요. 단일 도구 `pipeline_check`만 등록하며 라우트나 UI 슬롯을 점유하지 않습니다.

## 생태계 및 상호운용성

`dsh-pipeline-check`는 PerryLink DSH 플러그인 제품군에 속하며 `dsh-construction-doc-check`, `dsh-permit-report-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 참고하세요.
