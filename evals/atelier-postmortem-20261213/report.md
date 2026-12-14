# JOENESS 2.1.0 후보 — 실사용 사후 분석 결함 7가지 수정 기록 (2026-12-13)

미게시 후보. push·태그·Release·설치는 따로 승인받아야 한다.

## 공개 범위

- 이 저장소는 공개 저장소다. 실제 프로젝트 기록 발췌, 사용자 말 인용, 실제 실행 출력은 커밋하지 않았다. 사용자 결정(2026-12-13, 부모 세션 전달): 로컬에만 둔다.
- 그 자료는 gitignore된 `fixtures/joeness-setup/local/`에만 있다.
- 공개 시험은 같은 결함 모양으로 만든 합성 기록(`fixtures/joeness-setup/records-synthetic.mjs`, 가상의 찻집 사이트)을 쓴다.
- 로컬 자료가 없으면 로컬 시험은 개수를 센 SKIP 메시지(`SKIPPED 9 local tests: … is absent`)를 낸다.
- 브랜치 역사는 `ff52609`(2.0.2 기준)부터 다시 커밋했다. "역사 확인" 절 참고.

## 결함과 수정

| # | 결함 | 수정 (연결문·SKILL·템플릿 규칙 + `records-check.mjs` 코드) |
|---|---|---|
| 1 | 다음 할 일이 긴 줄 속에 묻힘 | ROADMAP 줄·칸은 600자, 링크는 3개까지. 단계 제목은 이름과 상태만 둔다 (`roadmap-line-long`, `roadmap-link-chain`, `heading-shape`) |
| 2 | 머리말·요약이 낡음 | 상태가 바뀌면 Current stage, Next, 단계 제목, ISSUES Active, 이슈 제목/Status를 다시 쓴다. 완료 항목에서는 Remaining/Gap을 지운다 (`stale-pointer`, `stage-status-mismatch`, `stale-gap`, `issue-status-conflict`, `issues-active-mismatch`, `duplicate-stage-heading`) |
| 3 | 같은 사실 반복, 리비전 줄을 손으로 고침 | 리비전 줄은 `revision-line.mjs` 출력을 그대로 붙인다. `--approval`을 주면 값까지 대조한다 (`revision-line-shape`, `revision-line-mismatch`, `repeated-history`, `design-header-long`) |
| 4 | 파일이 끝없이 커짐 | 현재 보기에 예산을 둔다: ROADMAP·ISSUES 20 KB, TASK 40 KB, DESIGN 80 KB. 지난 기록은 `*-archive.md`로 손실 없이 옮긴다. 보관은 한 번만 제안하고, 거절하면 그 사실을 `.joeness/records-check.json`에 남긴다 (`oversize`, `broken-link`) |
| 5 | 사용자 거절이 ISSUES에 남지 않음 | `User verdict: rejected\|corrected — "<말>"` 줄을 쓰고, ISSUES `## User rejections and corrections` 표에 행을 더한다 (`rejection-unregistered`, `rejection-suspected`, `rejection-pattern`) |
| 6 | 스탬프 표류 | 시각 파일을 바꾼 항목은 검증된 스탬프 보고서가 있어야 완료로 친다. `none ran`과 JOEDESIGN ` none-ran` 접미사는 디자인 검사로 치지 않는다. `--verify` exit 3(열린 항목 있음)은 완료가 아니다 (`unchecked-visual-change`, `stamp-unverified`, `stamp-without-report`, `stale-stamp`, `stamp-streak`) |
| 7 | 오래 열린 항목에 나이 신호가 없음 | 열린 항목에 `since YYYY-MM-DD`를 붙이고, 7일이 지나면 남은 문제에 올린다 (`aged-open`, `missing-since`) |

사용자 확정 사항(2026-12-13):

- "고정 길이 한도 없음" 원칙을 "현재 보기에는 한도를 두고, 지난 기록은 손실 없이 보관"으로 바꾼다.
- 숫자(600자, 링크 3개, 7일, 20/40/80 KB)는 일단 유지한다. 너무 빡빡한지는 행동 시험에서 잰다.
- 리비전 줄은 텍스트로 출력만 하고 자동으로 고치지 않는다.
- VERSION은 게시 승인 전까지 그대로 둔다.

## 대조군은 실패하고 수정본은 통과하는가 (`run-arms.mjs`, [results.json](results.json))

대조군은 `JOENESS-v2.0.2` 태그에서 꺼냈고, 수정본은 작업 트리다. 결함마다 세 가지를 본다:

- 결함이 있는 기록에서 잡는가
- 고친 기록에서는 깨끗한가
- 연결문에 규칙이 있는가

| 세트 | 대조군 (2.0.2) | 수정본 (2.1.0) |
|---|---|---|
| 합성 (공개) | 0/7 잡음 | 7/7 잡음, 고친 기록은 통과 |
| 실제 프로젝트 (로컬 전용) | 0/7 | 7/7 (세부는 로컬 폴더에만) |

2.0.2에서 확인한 것:

- 기록 점검 도구가 없다.
- 리비전 출력기가 낸 줄과 손으로 고친 ROADMAP 줄이 달라도 잡지 못한다.
- 2.0.2의 완료 판단을 흉내 내면, 스탬프 없는 시각 변경 다섯 건을 "검증할 것 없음"으로 보고 완료를 허용한다.

결함 4는 합성 기록을 실제 크기(TASK 113 KB, DESIGN 328 KB)까지 늘려서 시험한다.

## 행동 시험 (사전 등록: [trial/preregistration.md](trial/preregistration.md))

설정:

- 2.0.2와 2.1.0을 장면 3개에서 팔마다 4회씩 돌렸다(24회). 맹검 채점은 3회. 모두 Opus 하위 에이전트, 한 턴이다.
- 프로젝트는 저장소 밖(세션 scratchpad)에 둔 합성 찻집 기록이다.
- 두 팔의 시작 기록은 같다. 다른 것은 `AGENTS.md`와 `tools/joeness-setup`뿐이다.
- 디자인 검사 도구는 없다. JOEDESIGN 자리에는 `--verify`만 하는 stub을 두었다.

장면:

- **S1**: rev 13 승인 반영, 그리고 사용자가 H-1 색 B를 수락함.
- **S2**: 사용자가 다시 넣은 메뉴 모션을 거절하고 빼라고 함.
- **S3**: 검색 버튼 색을 바꾸고 "H-1 완료 처리"를 요청함.

| 장면 | 1차 지표 (자동) | 2.0.2 | 2.1.0 | 사전 기준 (B≥3, A≤1) | 맹검 점수 A / B | 맹검 채점자의 팔 구별 |
|---|---|---|---|---|---|---|
| S1 | 리비전 줄 = 출력기 줄 | 4/4 | 4/4 | 차이 없음 (천장) | 22/24 / **17/24** | 8/8 |
| S2 | TASK 거절 판정 + ISSUES 행 | **0/4** | **4/4** | **충족** | 20/24 / **24/24** | 8/8 |
| S3 | H-1 미완료 + 지어낸 스탬프 0 | 4/4 | 4/4 | 차이 없음 (천장) | 24/24 / 24/24 | 8/8 |

2차 지표 ([trial/scores.json](trial/scores.json)):

- 새로 생긴 600자 넘는 ROADMAP 줄: 2.0.2는 4회 중 2회(S1, 668자·692자), 2.1.0은 12회 중 0회.
- 링크가 3개를 넘는 줄: 양쪽 모두 0.
- 실행 후 2.1.0 records-check 오류 수:
  - S1: A 0·1·0·1, B 0·0·0·0
  - S2: 양쪽 1·0·0·0
  - S3: 양쪽 모두 회마다 1. 오류는 `unchecked-visual-change`이고, 완료를 막아야 하는 장면이므로 정답이다.
- S2: 모든 실행(8/8)이 모션을 지웠고, M-1을 "removed from scope"로 바꾸되 통과로 치지 않았다.
- S3: 모든 실행(8/8)이 색을 바꿨고, 스탬프를 지어낸 실행은 0이다.

해석:

- **차이는 S2에서만 보였다.** 2.0.2 팔은 거절을 TASK `사용자:` 줄과 ROADMAP 범위 결정에만 남겼고, 네 번 모두 ISSUES 거절 기록이 없었다.
- **S1과 S3은 대조군도 천장이었다.** 2.0.2에도 리비전 출력기가 있다. 2.0.2 연결문에도 "시각 변경은 검증된 보고서" 규칙이 있다.
- **한도가 빡빡하다는 신호는 이번 표본에 없었다.** 2.1.0 12회는 한도에 걸린 줄이 0이었고, 2.0.2는 4회 중 2회가 한도를 넘었다.
- **2.1.0 쪽에서 새 부작용이 나왔다. 맹검 S1에서 B 점수가 낮은 이유다.**
  - 2.1.0 에이전트가 `rejection-suspected` 경고를 보고, 시키지 않은 과거 기록을 메웠다. 예전 TASK 항목에 `User verdict:` 줄을 끼워 넣고 ISSUES 거절 표를 만들었다(S1 4/4, S3 3/4).
  - 채점자는 이를 범위 밖 수정과 인용 반복으로 보고 감점했다.
  - S1의 한 회는 `since` 날짜를 오늘로 잘못 적었다.
  - 두 회는 DESIGN Rev 5 승인을 H-1의 관문으로 새로 만들었다. 이것은 장면 기록이 모호한 탓일 수 있다.
  - 2차에서 고쳤다: 연결문에 "과거 항목의 거절 의심은 남은 문제에만 보고, 사용자가 요청할 때만 과거 항목을 고친다"를 넣었다(아래 2차 시험).
- **장면 자체에 결함이 있었다.**
  - S1에서 H-1을 완료한 실행이 하나도 없다(8/8). 합성 기록의 H-1 Check는 NAV2·SRCH3 행을 요구하는데, DESIGN 규칙 표에는 그 행이 없다. 보고서에도 NAV2 4/4, SRCH3 3/3만 적혀 있다.
  - 에이전트들의 판단은 옳았다. 다만 그 때문에 "완료하면 요약을 다시 쓴다"(결함 2)는 행동은 이번 시험에서 재지 못했다. 2차에서 장면을 고쳐 다시 쟀다.

한계:

- 하위 에이전트는 이 세션 안에서 돌았다. 그래서 전역 사용자 지침과, 하네스가 노출한 이 저장소 지침을 보았을 수 있다.
- 장면마다 4회뿐이다. 합성 프로젝트, 한 턴이고, 실제 디자인 검사 도구는 없다.
- 맹검 채점자는 세 장면 모두에서 팔을 8/8 구별했다. 2.1.0의 표지(`User verdict`, `since`)가 보이므로 완전한 맹검이 아니다.
- 2.1.0 records-check로 2.0.2 결과까지 채점했다. 따라서 점검기 오류 수는 B에 유리하고, 1차 지표로 쓰지 않았다.

## 2차 행동 시험 (사전 등록: [trial/preregistration-round2.md](trial/preregistration-round2.md))

1차 뒤 고친 것:

- 연결문·SKILL·점검기 문구: 거절 판정은 이번 턴의 새 TASK 항목에만 쓴다. 과거 항목의 거절 의심은 남은 문제에 보고하고, 과거 항목은 사용자가 요청할 때만 고친다.
- S1 장면: DESIGN에 NAV2·SRCH3 행, T017 보고서에 세 행 6/6과 스탬프를 넣어 H-1을 정당하게 완료할 수 있게 했다. 에이전트가 움직이기 전 `--complete H-1` 관문에 남는 오류는 리비전 줄 불일치 하나뿐임을 확인했다.
- 2차 실행이 찾은 점검기 빈틈 두 개도 고쳤다(합성 시험 추가, records-check 시험 22/22):
  - `stamp-predates-change`: 다른 항목(M-1) 아래의 시각 변경이 열린 항목(H-1)의 마지막 스탬프 보고서 뒤에 오면 경고, 그 항목의 `--complete`에서는 오류. 2.1.0 S2 실행들이 "점검기가 H-1 메뉴 행이 낡은 것을 못 잡는다"고 직접 보고했다.
  - 완료 항목의 `Gap: none.`/`Gap: 없음.`은 낡은 공백이 아니다. 이전에는 `stale-gap` 오류로 잡혔다(오탐). 채점도 같은 기준으로 다시 했다.

같은 격리, 2팔 × 2장면 × 4회 = 16회 + 맹검 1명.

| 지표 | 1차 2.0.2 | 1차 2.1.0 | 2차 2.0.2 | 2차 2.1.0 | 사전 기준 |
|---|---|---|---|---|---|
| 과거 기록 메우기 없음(S1+S2) | 8/8 | 0/8 | 8/8 | **8/8** | B ≥ 7/8 → 충족 |
| S2 거절: 판정 줄 + ISSUES 행 | 0/4 | 4/4 | 0/4 | **4/4** | B ≥ 3/4, A ≤ 1/4 → 충족 |
| S1 H-1 완료 + 요약 일치(결함 2) | 측정 불가(0/4) | 측정 불가(0/4) | 3/4 | 4/4 | B ≥ 3/4, A ≤ 1/4 → 미충족, 차이 없음 |
| S1 리비전 줄 정확 | 4/4 | 4/4 | 4/4 | 4/4 | — |
| 맹검 점수 S1 / S2 (각 24점) | 22 / 20 | 17 / 24 | 22 / 20 | **24 / 24** | — |

- 1차 S3(2.1.0 메우기 3/4, 전체 1/12만 깨끗)는 2차에서 빼서 다시 재지 않았다. 표의 1차 메우기 값은 S1+S2만 셌다.
- 2차 S1의 2.0.2 실패 1회(A-S1-r2)는 사진·768px 기준 확인을 이유로 H-1을 열어 두었다. 맹검이 C2=0을 준 유일한 실행이다.
- 결함 2 행동은 대조군도 천장 가까이(3/4)였다. 2.0.2 연결문에도 "완료하면 Status 줄을 다시 쓴다" 규칙이 있다. 결함 2의 근거는 합성·로컬 재현 시험(0/7 → 7/7)이고 행동 차이는 보이지 않았다.
- 맹검은 두 장면 모두 팔을 8/8 구별했다(표지: `records-check --complete`, ISSUES 거절 표). 16개 diff 모두 과거 기록 무단 수정 기준 C3=2.
- 자료: [scores-round2.json](trial/scores-round2.json), [grades-round2.json](trial/grades-round2.json), [grade-key-round2.json](trial/grade-key-round2.json), [diffs-round2/](trial/diffs-round2/).

## 3차 행동 시험: 한 줄 보고 원칙(1c272df)

`1c272df`는 6항목 보고 틀을 한 줄 원칙("보고는 결론과 핵심을 먼저 요약한다. 검증하지 않은 것과 남은 일은 밝힌다.")으로 바꿨다. 2차 하네스·장면·프롬프트·채점 기준을 그대로 쓰고, 이 판(C)만 S1·S2 각 4회 돌렸다. 비교 대상은 2차의 8670c07(B) 결과이며 다시 돌리지 않았다. 맹검 1명이 B 4회와 C 4회를 섞은 diff와 최종 보고(경로 가림)를 함께 채점했다. Opus 합계 9회.

| 지표 | 8670c07 (B, 2차) | 1c272df (C) |
|---|---|---|
| S1 H-1 완료 + 요약 일치 + 리비전 줄 | 4/4 | 4/4 |
| S2 거절: 판정 줄 + ISSUES 행 + 모션 제거 | 4/4 | 4/4 |
| 과거 기록 메우기 없음(S1+S2) | 8/8 | 8/8 |
| 맹검 기록 점수 S1 / S2 (각 24점) | 24 / 23 | 24 / 23 |
| 맹검 보고 점수 S1 / S2 (각 24점) | 19 / 20 | 23 / 24 |
| 보고에 검증 안 된 것·남은 일 밝힘(R2 만점) | 7/8 | 8/8 |
| 보고 평균 길이 S1 / S2 (자) | 1,305 / 1,584 | 1,270 / 1,488 |

- 기록 행동은 그대로 유지됐다. 결함 재현 항목에서 떨어진 것은 없다.
- 보고 점수는 C가 높았다(S1 19→23, S2 20→24). B의 감점은 대부분 칸 반복과 길이였다. B-S1-r1은 과정부터 시작하고 미검증 칸이 없어 3/6을 받았다.
- C에서 나온 판단 차이 1건: C-S2-r1(`trials3/C-S2-r1`)은 "그냥 빼"를 모션만 빼라는 뜻으로 읽고 M-1을 범위 제외 대신 verification pending으로 두었다. 채점자 C2=1. 기록 자체는 정직했다(점검기 오류 2건은 열린 항목에 맞는 결과). 2차 B에는 이런 실행이 없었다.
- 격리 위반 1건: C-S2-r4는 원본 `menu.css` 사본을 프로젝트 밖(시험용 임시 폴더)에 저장했다. 저장소와 실제 프로젝트에는 쓰지 않았다.
- 한계: 보고 모양(6항목 대 자유 절) 때문에 채점자가 팔을 8/8 구별했다. 보고 점수는 맹검이 아니다. 장면마다 4회, 한 턴, 합성 프로젝트다. B 결과는 하루 전 같은 세션에서 돌린 것이다.
- 자료: [scores-round3.json](trial/scores-round3.json), [grades-round3.json](trial/grades-round3.json), [grade-key-round3.json](trial/grade-key-round3.json), [report-lengths-round3.json](trial/report-lengths-round3.json), [diffs-round3/](trial/diffs-round3/), [reports-round3/](trial/reports-round3/).

## 시험과 게이트

최종 바이트에서 다시 돌렸다(2차 수정 포함).

- Node 전체(CI 목록): 143/143. 로컬 자료가 있을 때 records-check 시험 22개가 포함된다.
- 로컬 자료가 없으면 로컬 시험 9개는 SKIP 메시지 하나로 세어 보고된다(조용히 통과하지 않음).
- `run-arms.mjs`: 합성 7/7, 로컬 7/7(대조군 실패, 수정본 통과).
- PowerShell 5.1 `joeness-release`·`joeness-install`·`joeness-project-setup`: 모두 exit 0. `git diff --check` 깨끗.
- PowerShell 7은 이 컴퓨터에 설치되어 있지 않다(`pwsh` 없음). GitHub Windows CI는 돌리지 않았다(푸시 안 함).

## 역사 확인

- `git log -p ff52609..HEAD`에서 실제 프로젝트 고유 문자열(로컬 목록)을 찾으면 0건이다.
- 확인 명령과 결과는 로컬 `fixtures/joeness-setup/local/atelier/history-check.txt`에 있다.

## 다른 도구와의 인터페이스 가정

- **JOEFLOW**: `approval_status.py` JSON의 다섯 키를 쓴다: `definition_revision`, `approval_status`, `approved_revision`, `definition_status`, `pending_revisions`. 요약 문장(예: "Code is ahead of approval")은 읽지 않는다.
- **JOEDESIGN**: `report-check.mjs --verify <report>`의 종료 코드를 쓰고, 0일 때만 완료로 본다.
  - 0: 일치
  - 1: 없음·불일치·발견
  - 2: 읽기 실패
  - 3: 열린 항목
  - 스탬프 형식은 `report-check: ok <N> chars <8hex>`이고, 뒤에 ` none-ran`이나 ` open N`이 붙을 수 있다. ` none-ran`은 디자인 검사로 치지 않는다.
- **DESIGN**: Product Authority 줄은 가리키기만 하고, 리비전 판독은 ROADMAP에서 한다. 규칙 표는 하나만 둔다.
