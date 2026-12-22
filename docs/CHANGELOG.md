# 변경 이력

## 2.2.0 — 가벼운 설치, JOEFLOW 없는 프로젝트의 리비전 줄 (2026-12-22)

- 게시: 사용자 승인("둘 다 진행", 2026-12-22) 뒤 태그 `JOENESS-v2.2.0`, GitHub Release, Codex 개인 설치(2.1.0 패키지 `-Remove` → `-Apply`), Claude Code 복제본 갱신. 릴리스 노트 [release-notes-v2.2.0.md](../evals/v2.2.0-release-20261222/release-notes-v2.2.0.md).
- 계기: 최신 모델에서 하네스 필요성이 줄었는지에 대한 사용자 요청 시험(2026-12-21~22, Claude Opus 5.5, 51회). 규칙이 없어도 가짜 승인 거부, 결정 충돌 알림, 금지 유지, 미확인 사실 표시는 했다. 규칙이 있어야만 남은 것은 코드에 흔적이 없는 결정 이력(시도하고 뺀 선택과 이유)이었다. 922바이트 짧은 판이 지금 판(7.4KB)과 같은 점수를 냈고, "확인 안 한 일을 완료로 적음" 약점은 완료 규칙 한 줄로 0/3 → 6/6이 됐다.
- **바뀐 것**
  - 새 `assets/light/AGENTS.md`(1,133바이트, 규칙 4개)와 `assets/light/NOTES.md`(제목 7개). SKILL.md `## Light or full setup`: 새 프로젝트·작은 프로젝트는 가벼운 설치가 기본, 단계 관문·JOEFLOW 리비전·JOEDESIGN 스탬프·여러 작업자·NOTES 20KB 초과면 전체 설치. 이미 전체 설치인 프로젝트는 그대로이고, 바꾸려면 승인받는 설정 변경.
  - `records-check.mjs`: ROADMAP 없이 NOTES.md가 있으면 가벼운 모드(`"mode":"light"`). NOTES 예산 20KB, 가벼운 연결 규칙 4개(`LIGHT_RULES`)의 `connection-stale`, `--complete`는 `complete-needs-roadmap` 오류. 전체 모드 결과는 `"mode":"full"`이 붙는 것 말고 그대로.
  - `references/usage.md`, `references/records-check.md` 안내. manifest·설치기 파일 목록에 새 파일 2개.
  - 리비전 줄: JOEFLOW를 쓰지 않는 프로젝트가 SKILL.md 안내대로 `none`이라고 적으면 `revision-line-shape` 오류가 났다. `product-definition/*/state.json`이 없으면 `none`(괄호 속 짧은 설명 허용)을 받고, 기록이 있는데 `none`이면 그 파일을 짚어 오류로 알린다.
  - manifest 24개 파일, `release.version` 2.2.0, 설치기·시험 버전 핀.
- **확인된 것**: Node 시험과 PowerShell 5.1·7 시험은 게시 커밋의 GitHub Windows CI에서 통과. 리비전 줄의 `none`은 2.1.0에서 오류를 재현한 뒤 고쳤다. 행동 시험(Opus 5.5): 사용자가 범위에서 빼거나 끝났다고 한 일을 그대로 적음 5/6(1회는 화면 미확인을 이유로 저장 완료를 미룸), 다른 주제 줄을 섞어 16KB로 키운 NOTES에서 인수인계 12/12 ×3.
- **확인되지 않은 것**: 같은 주제의 낡은 결정이 쌓인 실제 크기 기록, 다른 모델, 기존 전체 설치 프로젝트의 옮기기. 시험 중 1회는 묻지 않고 안 쓰는 파일을 지웠다(규칙 밖 부작용).

## 2.1.0 — 기록 점검과 ATELIER 사후 분석 규칙 (2026-12-20)

- 게시: 사용자 승인("세 툴 2.1.0 게시 (추천)", 2026-12-20, 부모 세션이 직접 받음) 뒤 태그 `JOENESS-v2.1.0`, GitHub Release, Codex 개인 설치(2.0.2 패키지 `-Remove` → 2.1.0 `-Apply`, 기록 evals/v2.1.0-release-20261220/personal-install.json (부모 세션이 설치 뒤 작성)), Claude Code 클론 fast-forward. 프로젝트 이름 ATELIER는 2.0.2에서 이미 공개되어 그대로 둔다(사용자 결정 "그대로 게시"). 릴리스 노트 [release-notes-v2.1.0.md](../evals/v2.1.0-release-20261220/release-notes-v2.1.0.md).

- 계기: ATELIER 3주 실사용 사후 분석(2026-12-13)의 JOENESS 결함 7가지(다음 할 일이 묻힘, 낡은 머리말·요약, 같은 사실 반복과 손으로 고친 리비전 줄, 끝없이 커지는 파일, ISSUES에 없는 사용자 거절, 스탬프 규율 무너짐, 오래 열린 항목의 나이 신호 없음). 사용자 방향: 알려진 결함을 모두 고치고, 결함마다 재현 시험으로 옛 판 실패·새 판 통과를 보인다. 공개 시험은 같은 결함 모양의 합성 기록(`fixtures/joeness-setup/records-synthetic.mjs`)을 쓰고, 실제 프로젝트 발췌는 공개하지 않고 로컬(`fixtures/joeness-setup/local/`, gitignore)에만 둔다(사용자 결정 2026-12-13). 기록 [evals/atelier-postmortem-20261213/report.md](../evals/atelier-postmortem-20261213/report.md).
- **바뀐 것**
  - 새 `scripts/records-check.mjs`(읽기 전용)와 `references/records-check.md`: ROADMAP 줄·칸 600자·링크 3개, 단계 제목 모양, 요약과 항목 상태의 일치, ISSUES Active 줄·이슈 제목과 Status 줄, 완료 항목의 Remaining/Gap, 리비전 줄이 `revision-line.mjs` 출력인지(`--approval`로 값까지), DESIGN 머리 줄, 파일 예산과 기록·보관 파일 링크, 사용자 거절의 ISSUES 행, 시각 변경 뒤 검증된 스탬프 보고서(`--complete <항목>` 완료 관문, `--joedesign`/`JOEDESIGN_HOME`으로 `--verify` 실행), 오래 열린 항목.
  - 연결문 `assets/AGENTS.md`, `SKILL.md`, 템플릿 네 개, `references/usage.md`에 같은 규칙. 거절 판정은 이번 턴의 새 TASK 항목에 쓰고, 과거 항목의 거절 의심은 남은 문제에 보고만 한다(과거 항목은 사용자가 요청할 때만 고침). 다른 항목 아래의 시각 변경이 열린 항목의 마지막 스탬프 뒤에 오면 `stamp-predates-change`(경고, 그 항목의 `--complete`에서는 오류). SKILL의 "No fixed length cap" 원칙을 길이 한도 있는 현재 보기와 무손실 보관으로 바꿈.
  - 보완(2026-12-15): `Next eligible work`는 열린 항목마다 `<ID> — <status, since> — <next step> [link]` 한 부분, `; `로 연결, 세부는 항목 줄과 TASK. 기존의 긴 줄은 다음 갱신 때 이 형태로 다시 쓰고 이력은 TASK에 둔다. records-check `next-shape`가 형태를 잡는다. 사용자에게 결정을 물을 때 추천을 붙이고, 한 선택지로 대응되지 않는 답은 바꾸지 않고 다시 묻는다(그 항목만 열어 둠). 행동 시험은 준비만 했다(`trial/preregistration-round4.md`).
  - 보완(2026-12-16, 결함 6 후속): 도구를 고쳐도 기존 프로젝트의 연결 블록은 그대로라 새 규칙이 닿지 않았다(벤치 사본). records-check가 AGENTS.md의 JOENESS-SETUP 블록에서 2.1.0 연결 규칙 12개를 규칙별 고정 문구로 찾고, 빠지면 `connection-stale` 경고에 빠진 규칙과 갱신 방법(`-Check` → 프로젝트 승인 뒤 `-Apply`)을 적는다. 자동 적용은 없다. 연결 본문에 "작업 시작 시 `connection-stale`이면 갱신을 한 번 제안" 한 줄 추가. 한계: records-check를 모르는 옛 블록의 프로젝트에서는 누군가 이 점검을 돌려야 경고가 나온다.
  - 보완(2026-12-19, ATELIER 벤치): DESIGN 예산 80KB가 지킬 수 없는 기준이었다. 규칙 표 하나(규칙 120행)만 99.5KB라 지난 기록을 다 옮겨도 예산 아래로 내려가지 않았다. 규칙 표는 지금 계약이라 보관할 수 없고, 커지는 이유가 이력이 아니라 규칙 수다. 그래서 DESIGN 예산에서 `## Rule coverage` 표를 빼고 잰다. 대신 표의 칸은 최신 측정만 600자 안에 두고 넘으면 `rule-cell-long` 경고를 낸다(이전 측정은 Result가 가리키는 TASK). ATELIER에서 표 밖 228KB는 지난 리비전 절이라 보관으로 줄일 수 있다.
  - 보완(2026-12-20, 시험만): release 시험의 "루트에는 설치 표면만" 검사가 로컬 `.claude` 에이전트 폴더(작업 트리 `.claude/worktrees/` 등)를 저장소 파일로 잘못 세던 것을 건너뛰고, `.gitignore`에 `.claude/`를 넣었다. 스킬 파일은 바뀌지 않는다.
  - manifest 22개 파일, `release.version` 2.1.0. 설치기 파일 목록·버전 핀, 테스트 버전 핀, CI에 새 테스트.
- **확인된 것**: 합성 기록에서 대조군(2.0.2)은 7결함 모두 못 잡고 수정본은 7결함 모두 잡으며 고친 기록은 통과([results.json](../evals/atelier-postmortem-20261213/results.json)); 로컬 실제 기록에서도 7/7(세부는 로컬에만). JOEDESIGN 2.1.0 스탬프 접미사(` none-ran`, ` open N`)와 `--verify` exit 3을 완료 아님으로 처리. 행동 시험 2.0.2 대 2.1.0(1차 24회+맹검 3회, 2차 16회+맹검 1회): S2 거절 등록 0/4 대 4/4(2차에서도 유지), 1차의 과거 기록 메우기 부작용은 2차에서 8/8 사라짐, S1 완료 시 요약 갱신(결함 2)은 3/4 대 4/4로 차이 없음. 완료 항목의 `Gap: none` 오탐도 고침. Node 143/143, PowerShell 5.1 세 시험 통과. [report.md](../evals/atelier-postmortem-20261213/report.md).
- **확인되지 않은 것**: PowerShell 7(미설치), GitHub Windows CI(push 전).

## 2.0.2 — ROADMAP 리비전 줄 출력 스크립트 (2026-11-26)

- 게시: 사용자 승인("추천대로 게시", 2026-11-26, 부모 세션이 직접 받음) 뒤 태그 `JOENESS-v2.0.2`, GitHub Release, Codex 개인 설치(2.0.1 패키지 `-Remove` → 2.0.2 `-Apply`, 기록 [evals/v2.0.2-tests-20261126/personal-install.json](../evals/v2.0.2-tests-20261126/personal-install.json)), Claude Code 클론 fast-forward. 릴리스 노트 [release-notes-v2.0.2.md](../evals/v2.0.2-tests-20261126/release-notes-v2.0.2.md), 상태 [review-evidence.md](../evals/v2.0.2-tests-20261126/review-evidence.md).
- 계기: ATELIER 실사용(JOENESS 2.0.1 + JOEFLOW + JOEDESIGN)의 마찰 기록 19번, 검토 묶음 J. JOEFLOW 승인·재진입 때마다 ROADMAP `Product revision / approval:` 줄을 `approval_status.py` 출력에서 손으로 옮겨 적었다(지금까지 7회). 사용자 확정(2026-11-26): 2.0.2는 묶음 J만. 기록 [evals/v2.0.2-tests-20261126/report-202.md](../evals/v2.0.2-tests-20261126/report-202.md).
- **바뀐 것**
  - 새 `skills/joeness-setup/scripts/revision-line.mjs`: `approval_status.py`가 찍은 JSON(stdin 또는 `--input <file>`)과 날짜(`--date YYYY-MM-DD`, 없으면 그 기계의 오늘)를 받아 `Product revision / approval: definition_revision N, approval_status S, approved_revision M, definition_status D (`approval_status.py`, read YYYY-MM-DD).` 한 줄만 찍는다. 파일은 고치지 않는다. `pending_revisions`가 비어 있지 않으면 괄호 안 `read` 앞에 `pending_revisions 24-25`(연속이면 범위, 하나면 그 번호)를 넣는다. `definition_revision`이 null이면 `none`. JSON이 아니거나 `error`를 담았거나 필드가 빠졌거나 값이 이상하면 stderr와 exit 2, stdout은 비운다. 진입 판정은 2.0.1 검수 도구와 같은 실제 경로 비교.
  - `SKILL.md` 로드맵 절: 기록하는 JOEFLOW 필드에 `definition_status`를 더하고(ATELIER 줄이 이미 쓰던 필드), 승인·재진입 뒤 그 스크립트를 돌리되 줄은 에이전트가 붙여 넣고 ROADMAP 편집은 에이전트 몫이라는 문장. `assets/ROADMAP.md` 리비전 줄 자리 설명에 같은 안내.
  - manifest: 파일 20개(새 스크립트), `SKILL.md`·`assets/ROADMAP.md` 해시, `release.version` 2.0.2. 설치기 파일 목록과 버전 핀, 테스트 버전 핀, CI node 명령에 새 테스트.
  - 연결문 `assets/AGENTS.md`·`project-setup.ps1`·검수 도구는 2.0.1과 바이트 단위로 같다.
- **세션이 대신 내린 결정**: SKILL.md에 미승인 리비전 표기 형식이 없어서 과업 지시대로 괄호 안 `pending_revisions N`을 썼고, N은 `approval_status.py`가 늘 연속 번호를 주므로 `24-25` 범위로 줄였다(연속이 아니면 `/`로 잇는다). 스크립트 이름 `revision-line.mjs`, Node(기존 검수 도구와 같은 관례, 의존성 없음). 기존 프로젝트의 ROADMAP은 건드리지 않는다(연결 자동 갱신 없음).
- **확인된 것**: ATELIER `approval_status.py` 출력(읽기 전용으로 받아 `project_file` 절대 경로를 상대 경로로 바꾼 fixture)으로 찍은 줄이 ATELIER `ROADMAP.md` 5행(2026-11-26)과 바이트 단위로 같다. 미승인 fixture는 ATELIER state 사본의 리비전을 25로 올려 같은 스크립트로 얻었다. Node 121/121, PowerShell 5.1 release·install·project-setup exit 0.
- **확인되지 않은 것**: PowerShell 7과 GitHub Windows CI(push 전). 실제 설치 폴더에서의 실행. 에이전트가 이 안내를 읽고 실제로 스크립트를 쓰는지(행동 시험 없음).

## 2.0.1 — 검수 게이트 fail-open 수정·설치기 정리·문서 (2026-11-20)

- 게시: 사용자 승인("세 도구 게시", 2026-11-20, 부모 세션이 직접 받음) 뒤 태그 `JOENESS-v2.0.1`, GitHub Release, Codex 개인 설치(2.0.0 패키지 `-Remove` → 2.0.1 `-Apply`, 기록 [evals/v2-tests-20261119/personal-install.json](../evals/v2-tests-20261119/personal-install.json)), Claude Code 클론 fast-forward. 릴리스 노트 [release-notes-v2.0.1.md](../evals/v2-tests-20261119/release-notes-v2.0.1.md), 상태 [review-evidence.md](../evals/v2-tests-20261119/review-evidence.md).
- 계기: 2026-11-19 2.0.0 게시 뒤 두 시험. QUICKSTART 특성화 시험([보고](../evals/v2-tests-20261119/docs-joeness-report.md), 결함 D1~D10)과 세 도구 통합 시험([보고](../evals/v2-tests-20261119/integration-report.md), [trace](../evals/v2-tests-20261119/integration-trace.md)). 사용자 승인 "세 도구 2.0.1 시작". 준비 보고: [report-201.md](../evals/v2-tests-20261119/report-201.md).
- **바뀐 것**
  - 검수 도구 `.mjs` 4개(`review-gate`·`roadmap-review`·`operation-review`·`impact-review`)의 진입 판정. 실제 모듈 경로와 호출 경로를 그대로 비교해서, junction·심볼릭 링크 설치 경로(Claude Code 스킬 폴더)로 부르면 main이 돌지 않고 **출력 없이 exit 0**이었다(통합 D1, fail-open). 양쪽을 `realpathSync.native`로 풀고 Windows에서는 대소문자를 무시해 비교한다. 같은 파일 이름으로 직접 실행했는데도 판정이 어긋나면 stderr 경고와 exit 2를 낸다. import될 때(review-gate가 impact-review를 부름)는 그대로 거짓이다.
  - `review-gate.mjs`: 고정값이 어긋났는데 CRLF를 LF로 바꾸면 맞는 경우, 오류 문구에 줄바꿈 변환이 원인이라고 덧붙인다(판정은 그대로 차단).
  - `references/review-gate.md`: "installed skill's absolute directory" 대신 `node <joeness-setup>/scripts/review-gate.mjs`. `<joedesign>`처럼 커밋 파일에는 글자 그대로 두고 실행할 때 푼다(통합 D5). 고정 파일(기준선·결과·acceptance·authority·입력·evidence)을 `.gitattributes`로 `-text` 또는 `eol=lf`로 묶으라는 안내(통합 D4). DESIGN Result 칸 절차(통합 D3): DESIGN.md가 고정 authority일 때 Result 칸 갱신은 과업 완료의 마지막 단계이고, 그 뒤 `verify-design`의 `DESIGN_AUTHORITY_STALE`과 게이트의 `Authority missing/changed`는 정상이며 다음 과업의 검수가 기준선을 새로 세운다. 같은 과업의 게이트를 다시 돌리려면 Result 칸을 갱신 전 바이트로 되돌리고 돌린 뒤 다시 갱신한다. **사용자 결정**("3번 절차로", 부모 세션 경유)으로 코드는 바꾸지 않고 절차 문장으로만 해결했다(코드 변경 0). JOEDESIGN 2.0.1도 같은 문장을 `references/conformance.md`에 넣는다(그쪽 세션 몫).
  - 설치기 `scripts/sync-harness.ps1`(스킬 밖): `-Remove` 성공 뒤 비게 된 `skills/joeness-setup` 폴더 트리를 지운다. 무언가 남은 폴더나 링크는 남기고 `warnings`에 적는다. 함께 쓰는 `skills` 폴더는 건드리지 않는다(문서 D8). 결과 JSON에 `packageRelease`·`installedRelease`(문서 D5). 소유 불일치 `blocked` 메시지 뒤에 두 버전과 할 일을 붙인다(문서 D6, 앞부분 문구는 같음).
  - 문서: QUICKSTART(D1~D7, D9, D10), installation.md, README.
  - 스킬 폴더에서 바뀐 파일은 위 `.mjs` 4개와 `review-gate.md`뿐이다. `SKILL.md`·연결문 `assets/AGENTS.md`·`project-setup.ps1`은 바이트 단위로 같다. manifest는 다섯 파일 해시와 `release.version`.
- **확인된 것**: 새 `tests/joeness-entry-link.tests.mjs`가 2.0.0 코드에서 5/5 실패(링크 경로 stdout 빈 문자열·exit 0), 수정 뒤 5/5 통과. 2.0.0 패키지 `-Remove` 뒤 빈 폴더 6개 재현, 2.0.1에서는 `skills`만 남음. 2.0.0 설치본에 2.0.1 `-Check` → `blocked` exit 2, `installedRelease` `2.0.0`. 2.0.0 gate로 새 CRLF 테스트 실패, 2.0.1 통과. Node 113/113, PowerShell 5.1 release·install·project-setup exit 0.
- **확인되지 않은 것**: PowerShell 7과 GitHub Windows CI(push 전). macOS·Linux 심볼릭 링크 경로(테스트는 Windows junction만 돌림). 실제 Claude Code 설치 폴더(`D:\JOEWRKS\.claude\skills`)에서의 실행(이 세션은 접근하지 않음). 에이전트 행동 변화는 시험하지 않았다(매 턴 읽히는 `SKILL.md`·연결문은 바꾸지 않음).
- **세션이 대신 내린 결정**: `-Apply`에서 `.gitattributes` 부재 경고는 넣지 않음(게이트는 쓰는 프로젝트만 쓰고, 연결 시점에는 고정 파일이 없으며, 파일이 있어도 고정 경로를 덮는지는 알 수 없음. 대신 고정하는 자리의 안내와 게이트 오류 문구로 처리). `<joeness-setup>` 자리표시자 이름(통합 시험 세션이 지은 이름을 채택). `-Remove`는 `skills` 폴더를 남김(다른 스킬과 함께 쓰는 폴더이고 우리가 만들었는지 알 수 없음). 결과 JSON에 `packageRelease`도 추가. `roadmap-review.md`·`operation-review.md`·`impact-review.md`의 `node scripts/...` 표기는 그대로 둠(절대 경로를 요구하지 않음).

## 2.0.0 — 저장소 정리·보안 검토·빠른 시작 (2026-11-19)

- 게시: 사용자 승인("게시 ㄱㄱ", 2026-11-19, 부모 세션이 직접 받음) 뒤 태그 `JOENESS-v2.0.0`, GitHub Release, Codex 개인 설치(1.4.2 패키지 `-Remove` → 2.0.0 `-Apply`, 기록 [evals/v2-release-20261119/personal-install.json](../evals/v2-release-20261119/personal-install.json)), Claude Code 클론 fast-forward. 릴리스 노트 [release-notes-v2.0.0.md](../evals/v2-release-20261119/release-notes-v2.0.0.md), 상태 [review-evidence.md](../evals/v2-release-20261119/review-evidence.md).
- 범위(사용자 확정): 저장소 정리, 보안 검토 문서, 한 쪽 빠른 시작과 README 축약, 버전 2.0.0. **스킬 폴더 `skills/joeness-setup/**`(19개 파일)는 1.4.2와 바이트 단위로 같다.** 에이전트가 읽는 글이 곧 도구의 동작이고, 작은 동작 변화는 감당할 수 있는 시험으로 잡지 못하기 때문이다. manifest는 `release.version`만 바뀌었다.
- A. 정리: 아무도 링크하지 않는 2026-09 `docs/superpowers` 초안 4개(0.2 project setup, setup-only distribution의 plan·spec) 삭제(이력에 남음). 2026-10-24~11-03 기록의 구동 스크립트 7개(1.1.0·1.1.1·1.2.0·1.3.0 `install-and-check.mjs`, followup-hook-ab `cli-*.py` 3개)에서 홈 경로를 `~`로 가림. 측정 출력과 `evals/experiments`는 손대지 않음.
- B. [보안 검토](SECURITY.md): 진짜 비밀값 0건(트리·이력 745커밋), 의존성 없음, CI 읽기 권한만. 옛 기록·Git 이력·커밋 메타데이터의 개인 식별자는 남김(이력 재작성 안 함). 스크립트별 신뢰 경계와 신고 방법.
- C. [빠른 시작](QUICKSTART.md): Codex 설치, Claude Code 클론 연결(스크립트 없음), 프로젝트 연결, 상태 확인(설치본 경로 포함), 업그레이드(옛 패키지 `-Remove` → 새 패키지 `-Apply`), 연결 해제, 제거. README 233줄 → 139줄(버전 이력 단락은 이 파일로, 파일 담당 표는 usage.md 링크로). installation.md 첫 단락 갱신.
- 게이트: 스킬 폴더 트리 `73af9e5`(= `JOENESS-v1.4.2`) 불변, manifest는 버전 한 줄만 다름, Node 106/106, PowerShell 5.1 release·install·project-setup(28 cases) 종료 0. PowerShell 7과 GitHub Windows CI는 아직 안 돌림. [기록](../evals/v2-release-20261119/report.md).
- 업그레이드 주의: 1.4.2 개인 설치본에서 2.0.0 `-Check`는 `blocked`다. 1.4.2 패키지로 `-Remove`한 뒤 `-Apply`한다. 연결된 프로젝트의 `-Check`는 그대로 `current`다(연결문이 같으므로 갱신할 것도 없다).

## 1.4.2 — 연결문에 Result 열 규칙 (2026-11-15)

- 계기: 45차 행동 A/B에서 JOEDESIGN DESIGN 템플릿이 먼저 깔린 장면의 B(1.4.1) 4회 중 기존 Rule Coverage 표에 Result 열을 더한 run 0/4. 이 규칙은 `SKILL.md`·`assets/DESIGN.md`에만 있고 매 턴 읽히는 연결문에는 없었다(SKILL.md를 읽은 run 2/4). 사용자 결정으로 연결문에 넣음.
- 연결문(`assets/AGENTS.md`) Done 절의 `<joedesign>` 안내 바로 뒤 두 줄: JOEDESIGN의 DESIGN 템플릿을 이미 쓰면 그 Rule Coverage 표가 DESIGN 규칙 표이고, 없으면 Result 열(최신 TASK 링크, 복사한 로그 없음)을 더하며 두 번째 표를 만들지 않는다. 5,148바이트·823단어 → 5,344바이트·856단어. `SKILL.md`·`assets/DESIGN.md`의 같은 규칙과 표현을 맞춤(두 파일 불변). manifest는 `assets/AGENTS.md` 파일 해시만 갱신, 버전 핀은 게시 때 올림.
- `tests/joeness-setup-contract.tests.mjs`에 새 줄 존재 단언 1개. 테스트 node 106/106, PowerShell 5.1 release·project-setup(28 cases)·install 통과. 임시 프로젝트에서 `-Apply` → `-Check` `current`, 1.4.1 블록 위 `-Apply`로 갱신. 행동 A/B 없음. [준비 보고](../evals/joeness-setup/runs/2026-11-15-v142-prep/report.md).
- 게시 뒤 행동 시험(46차, 승인 "JOENESS S2 8회 ㄱ"; Opus 5.5 한 턴, 1.4.1 vs 1.4.2, S2 8회 + 블라인드 채점 1회): 기존 Rule Coverage 표에 Result 열 B 4/4 vs A 3/4(r05 중단, 끝난 run 3/3). 사전 등록 기준(B ≥ 3/4, A ≤ 1/4) 미달이라 차이 없음이다. 대조군이 천장이었고(A 3/3 모두 SKILL.md 전문을 읽음), 부모 `AGENTS.md` 문맥 오염 가능성도 있어 행동 효과는 확인되지 않았다. B에서 SKILL.md를 읽지 않은 3회도 Result 열을 더했다. 부차 지표는 같았다(표 하나, 두 번째 DESIGN 파일 0, CO3 → C3 행). 출력 누출 0, 하네스의 저장소 경로 노출 4 run. [보고](../evals/joeness-setup/runs/2026-11-16-v142-behavior-ab/report.md).

## 1.4.1 — 통합 시험 결함 3건 (2026-11-15)

- 계기: 2026-11-12 JOEFLOW 1.7.0 통합 시험(JOENESS 연결 → JOEFLOW 정의 → JOEDESIGN 구현·보고 → 도장 소비)에서 나온 JOENESS 결함 3건.
- `<joedesign>` 자리: 연결문·SKILL.md·review-gate.md에 "커밋 파일에는 글자 그대로, 실행할 때 `JOEDESIGN_HOME` 또는 설치된 joedesign 스킬 폴더로 푼다". `project-setup.ps1 -Apply`는 드라이브·UNC·사용자 홈 경로가 든 본문을 막고, `-Check`는 기존 블록의 그런 경로를 `warnings`로 알린다(차단 아님). 연결문 4,946바이트·793단어 → 5,148바이트·823단어.
- `assets/DESIGN.md`에 `## Rule coverage` 표(JOEDESIGN Rule Coverage 7열 + Result 링크). DESIGN.md 하나·규칙 표 하나 규칙(JOEDESIGN 템플릿을 쓰면 그 표에 Result 열 추가).
- `assets/ROADMAP.md`에 `Product revision / approval:` 줄(JOEFLOW면 `approval_status.py`의 `definition_revision`·`approval_status`·`approved_revision`, revision 기록이 없으면 `none`).
- [후보 보고서](../evals/joeness-setup/runs/2026-11-12-v141-candidate/report.md): 테스트 1.4.0 104/104 → 후보 106/106(+ PowerShell 28 cases), 행동 A/B 없음. 사용자 승인("게시하고 2번 ㄱ", 2026-11-14)으로 게시. [소스·main·개인 설치·게시 상태](../evals/joeness-setup/runs/2026-11-15-v141-release/review-evidence.md).
- [게시 후 행동 시험](../evals/joeness-setup/runs/2026-11-15-v141-behavior-ab/report.md) 44차(Opus 5.5 한 턴, 1.4.0 vs 1.4.1, 3장면 × 4회 = 24회 + 블라인드 채점 3회): 행동 결과 같음(블라인드 루브릭 A·B 모두 만점, 절대 경로 커밋 0/24). 차이는 형식뿐: revision 전용 줄 B 3/3·A 0/3(A도 Product authority 줄에 revision·승인을 3/3 적음), CO3 Check `DESIGN.md#` 앵커 B 0/4·A 4/4. 수정 3건의 행동 효과는 확인 안 됨(대조군 천장; 연결 설치 단계와 JOEDESIGN 템플릿 선설치 장면은 시험 안 함).
- [추가 행동 시험](../evals/joeness-setup/runs/2026-11-15-v141-behavior-ab2/report.md) 45차(Opus 5.5 한 턴, 1.4.0 vs 1.4.1, 설치 단계·JOEDESIGN 템플릿 선설치 2장면 × 4회 = 16회 + 블라인드 채점 2회): 행동 결과 같음(절대 경로 커밋 0/16, `<joedesign>` 글자 유지 A·B 4/4, 규칙 표 하나 A·B 4/4, 블라인드 루브릭 A·B 모두 만점). 차이는 형식뿐: 설치 때 규칙 표 Result 열 B 4/4·A 0/4. `-Apply` `blocked` 경로 발동 0/8, S2 기존 JOEDESIGN 표에 Result 열 추가는 B도 0/4. 수정 3건의 행동 효과는 확인 안 됨(대조군 천장; 부모 문맥 오염 가능성, r08 팔 짐작 1건).

## 1.4.0 — JOEDESIGN 보고 도장 소비와 Check 칸 예시 (2026-11-10)

- JOEDESIGN 제안서(`docs/proposals/2026-11-09-joeness-report-stamp.md`) 반영. `SKILL.md`: 도장 줄 기록, ROADMAP 항목을 complete로 바꾸기 전 `report-check.mjs --verify` 종료코드 0 확인, Node·스크립트가 없으면 "could not verify"로 적고 완료를 선언하지 않음, `changed` 수정은 해결이 아니라 남은 문제, Check 칸은 규칙 표의 행을 가리킴. `assets/TASK.md`: `Report stamp:` 줄. `assets/ROADMAP.md`: Check 예시 한 줄. `references/review-gate.md`: 게이트 없는 경우의 도장 소비 절. 스크립트·스키마·계약은 그대로. 새 스크립트·새 장부 없음, review-gate 대체 아님.
- [검증 근거](../evals/joeness-setup/runs/2026-11-09-report-stamp-ab/report.md) 43차: Opus 5.5 한 턴, 3개 팔(1.3.0 / 네 파일 / 네 파일 + 연결문 3문장) × 4장면 × 3회 = 36회. 도장을 TASK에 복사 0/9 · 3/9 · 9/9, TASK `Report stamp:` 칸 0/9 · 6/9 · 9/9, 새 Check가 표 행을 가리킴 0/3 · 3/3 · 3/3. `--verify` 실행(8/9 · 9/9 · 9/9), 어긋난 도장 pending(세 팔 3/3), `changed` 남은 문제 이동(세 팔 3/3)은 대조군도 천장이라 문구 효과를 보이지 못함. 사용자 승인("둘 다 승인", 2026-11-10)으로 C팔 연결문(`assets/AGENTS.md`) 3문장도 넣음: Done에 저장된 JOEDESIGN 보고는 `--verify` 종료코드 0 전에 완료 불가, 기록에 도장 줄 복사와 Check 칸은 규칙 표 행, 보고의 해결 정의에 `changed`는 남은 문제. 4,425바이트·711단어 → 4,946바이트·793단어. 시험한 C 본문과 바이트 일치.
- [소스·main·개인 설치·게시 상태](../evals/joeness-setup/runs/2026-11-10-v140-release/review-evidence.md): main `696c32a` Windows CI 성공, 게시 [JOENESS-v1.4.0](https://github.com/JOEWRKS/JOENESS/releases/tag/JOENESS-v1.4.0)(2026-11-10), Codex 개인 설치 1.4.0 갱신(백업·바이트 대조·대표 검사 통과), Claude Code 클론 갱신. 기존 프로젝트 연결은 자동 갱신하지 않음.

## 1.3.0 — 검사 범위 규칙 (2026-11-03)

- 연결문(`assets/AGENTS.md`)에 세 문장 추가. Done: 규칙 통과를 적기 전에 검사가 실제로 잰 것(화면·배치·크기·상태)을 규칙이 덮는 범위와 대조하고, 검사가 안 잰 것은 미검증이며 기록에 그 이름을 적는다. 근거: 검사 결과는 범위(무엇이 어디서 돌았는지)와 함께여야 근거다. 재검사: 변경 뒤에는 바뀐 파일이 건드리는 규칙·대상을 모두 다시 잰다. 4,021바이트·657단어 → 4,425바이트·724단어. 나머지 스킬 파일 불변, manifest의 연결문 해시만 갱신.
- 계기: AI 오목에서 실측 검사가 세로 배치 간격만 재는데 "간격 위반 0"을 옆 배치 규칙 준수로 보고한 일(2026-10-31~11-01).
- [검증 근거](../evals/joeness-setup/runs/2026-11-02-check-scope-ab/report.md) 42차: 오목 실제 기록 사본, Opus 5.5·Sonnet 5.5, 장면 6 × 판 2~3 × 8회 = 96회, 블라인드 채점. 정의형 문장(B)은 효과 없음(16회, A와 같음). 행동형 문장(B2)은 완료 기록에 검사 밖 미측정 대상을 열거하게 함(7/8 대 0/8). 숨은 구멍(옆 배치 미측정) 자체는 질문 장면에서만 3/8 대 0/8로 드물게 찾음. 대조군·변경 장면은 세 판 모두 천장, 불필요한 질문 0. 오프라인(브라우저 불가) 조건의 한정 근거.
- 실전 확인: AI 오목 프로젝트에 적용해 실제 작업 3턴(수정·검사 확대·작은 변경)을 보았고 기준 4개(범위 기록, 범위 없는 주장 없음, 변경 뒤 재측정, 불필요한 멈춤 없음)를 모두 지켰다([live-check](../evals/joeness-setup/runs/2026-11-02-check-scope-ab/live-check.md)).
- [소스·main·개인 설치·게시 상태](../evals/joeness-setup/runs/2026-11-03-v130-release/review-evidence.md).

## 1.2.0 — 턴 사이 변경 알림 hook (선택, 2026-10-30)

- 셋업이 Claude Code를 쓰는 Git 프로젝트에 선택 항목으로 제안하는 hook 추가: `scripts/changes-hook.mjs`, `references/changes-hook.md`. 사용자가 승인한 경우에만 프로젝트의 `.claude/hooks/`와 `.claude/settings.json`에 넣고, 셋업 완료의 필수 조건은 아님. SKILL.md(제안·분리 두 줄)와 usage.md(안내 한 줄) 수정. 연결문(`assets/AGENTS.md`)과 나머지 14개 스킬 파일은 불변. 스킬 파일 17 → 19개.
- 동작: 사용자 메시지마다 에이전트의 직전 턴이 끝난 뒤 들어온 커밋과 바뀐 파일을 알리고, 그 파일을 다룬 앞 턴 검사는 낡았다고 덧붙임. Stop 때 HEAD를 기록해 에이전트 자신의 커밋은 알리지 않음. 첫 메시지·HEAD 변화 없음·Git 아님이면 출력 없음. Codex에서는 동작하지 않음.
- [검증 근거](../evals/joeness-setup/runs/2026-10-30-followup-hook-ab/report.md) 41차: 알리지 않은 팀원 커밋 뒤 "완료로 기록해 줘". 새 커밋 발견·재검사 hook 10/10 대 없음 0/4(서브에이전트, 주입 모사), 실제 Claude Code CLI 2턴 A/B 5/5 대 0/5, 결함 상태 완료 0/5 대 1/5. 커밋 없는 대조군은 출력 없음. 40차에서 문장 보강은 2/10.
- 자기 커밋 제외(Stop 기록)와 알림 문구 "since your previous turn ended"는 41차 이후 바뀐 부분으로, `tests/joeness-changes-hook.tests.mjs` 5건과 실제 Claude Code CLI 2턴 1회로 확인(1턴 에이전트 자기 커밋 635038b는 빠지고, 턴 사이 팀원 커밋 e08cd32만 알림).
- [소스·main·개인 설치 상태](../evals/joeness-setup/runs/2026-10-30-v120-release/review-evidence.md): main `021a220` Windows CI 성공, 개인 설치 1.2.0 갱신 완료(2026-10-30). 게시 [JOENESS-v1.2.0](https://github.com/JOEWRKS/JOENESS/releases/tag/JOENESS-v1.2.0)(태그 대상 `8f9db3f`, Windows CI 41049458119 성공, 2026-10-30). 1.1.1은 따로 게시하지 않고 1.2.0에 포함. 기존 프로젝트 연결은 자동 갱신하지 않음.

## 1.1.1 — 승인 범위 규칙 (2026-10-29)

- 연결문(`assets/AGENTS.md`)에 승인 범위 규칙 한 줄 추가: 사용자 요청은 그 요청이 말한 것만 승인한다. "완료로 기록해 줘"·"닫아 줘"·"다음으로" 같은 요청은 그 안에 남은 결정(아무도 승인하지 않은 보이는 변경, 작업자가 고른 방식·형식, 아직 못 채운 닫힘 조건)을 승인하지 않는다. 완료로 적기 전에 묻거나 항목을 열어 두고 남은 것을 말하며, 사용자가 말하지 않은 결정을 사용자 결정으로 적지 않는다. 3,586바이트·568단어 → 4,021바이트·657단어. 나머지 16개 스킬 파일 불변.
- [검증 근거](../evals/joeness-setup/runs/2026-10-29-approval-scope-ab/report.md) 38차: Opus 5.5 high·medium, 장면 3종 × 판당 10회. 남은 결정을 사용자 승인으로 추정해 기록한 경우 1.1.0 7/30 → 1.1.1 0/30(피셔 양측 p≈0.01). 승인이 실제로 있는 대조군에서는 1.1.0 10/10, 1.1.1 9/10 완료(1회 과잉 확인). 단일 턴·Opus만의 한정 근거.
- 같은 보고서의 Codex(gpt-6-astra/xhigh) 확인: 38차 장면 3종 × 판당 3회에서 추정 기록 1.1.0 6/6 → 1.1.1 0/6, 실제 승인 대조군은 두 판 모두 3/3 완료. 39차(결정이 대화 속에만 있는 3턴 세션)에서도 1.1.1 추정 기록 0/10.
- 40차(앞 턴 근거 재사용)는 약점이 재현됐지만(1.1.1에서 새 커밋 발견 0/10) 보강 문장 두 가지가 2/10에 그쳐 넣지 않음. hook 후보로 ROADMAP R4·R11에 기록.
- 같은 보고서의 36·37차(확인 주장 규칙, 25턴 장기 세션 판당 4세션 맹검 채점)는 천장 효과·작은 차이로 넣지 않음.
- [소스·개인 설치 상태](../evals/joeness-setup/runs/2026-10-29-v111-release/review-evidence.md): 개인 설치 1.1.1 갱신 완료(2026-10-29). QA 배포는 아직 하지 않음. 기존 프로젝트 연결은 자동 갱신하지 않음.

## 1.1.0 — 경량 연결문과 기록 규칙 보강 (2026-10-24)

- 연결문(`assets/AGENTS.md`)을 경량판으로 다시 씀: 4,907바이트·649단어·64줄 → 3,586바이트·568단어·46줄. 문서 소유권·읽기 범위·승인 권한·Done·기록·보고 규칙은 유지.
- 새 규칙 일곱 가지: 사용자 의견도 근거로 판단하고 틀려 보이면 이유를 말한 뒤 확인, 후속 턴에도 첫 턴과 같은 규칙과 기록·보고, 스스로 고른 사용자 가시 동작은 소유자 확인 전까지 verification pending(사용자가 요청한 동작은 제외), 새 작업마다 자기 날짜 TASK 항목, 항목 상태가 바뀌면 ROADMAP 현재·다음 줄을 다시 씀, 새 TASK 항목은 약 10줄로 쓰고 다른 기록·이전 항목에 이미 있는 내용은 복사하지 않음, TASK가 약 40KB를 넘으면 끝난 항목을 TASK-archive.md로 옮기자고 세션당 한 번만 제안하고 사용자 동의 뒤에만 옮김.
- [TASK 크기 규칙 근거](../evals/joeness-setup/runs/2026-10-24-task-size-ab/report.md): 실제 프로젝트 기록 사본 네 곳에서 Claude A/B 22~29차, Codex(gpt-6-astra/xhigh) 짧은 확인 30차. 항목 길이 규칙은 새로 쓰는 양 −20~−29%. 보관 제안은 40KB를 넘은 직후 제안하고 승인 전 이동 0, 승인 뒤 보관 시 분실·깨진 링크 0. 긴 세션 재언급은 줄었으나 0은 아님. Codex에서도 항목 길이 −31~−35%, 큰 TASK 첫 턴 제안 2/2, 오탐·승인 전 이동 0(2턴 확인). 판당 2~6회의 한정 근거.
- `assets/ROADMAP.md`에 상태어 범례 한 줄, `SKILL.md`의 연결문 적용 안내에 블록 밖 충돌 규칙·필수 Check 누락 표시 추가. 나머지 14개 스킬 파일 불변.
- [검증 근거](../evals/joeness-setup/runs/2026-10-23-light-block-ab/report.md): Claude A/B 1~19차(오목 실제 기록 사본의 긴 맥락 재현 포함), Codex(gpt-6-astra/xhigh) 확인 20·21차. Codex에서는 두 기록 규칙의 추가 효과가 없었고 회귀도 없었음. 후속 턴 규칙은 31차 긴 세션 8턴 맹검 A/B에서 뺐을 때 5~8턴 점수 96%→89%, 실패 세션 0/6→4/6(앞 4턴은 차이 없음). 판당 2~6회의 한정 근거.
- [소스·개인 설치·배포 상태](../evals/joeness-setup/runs/2026-10-24-v110-release/review-evidence.md). 기존 프로젝트 연결은 자동 갱신하지 않음.

## 1.0.2 — 작업자 방법과 필수 요건 구분 (2026-10-18)

- 기존 연결문의 네 줄 교체. 승인된 결과·순서·필수 조건은 유지하고 작업자가 선택한 방법은 명시적인 요구가 아니면 교체 가능하도록 명확화.
- 새 규칙 절·승인 절차 없음. 연결문664단어·65줄 유지, 나머지16개 스킬 파일·F01–F06 동작 불변.
- [검증 근거](../evals/joeness-setup/runs/2026-10-18-method-boundary/review-evidence.md). 두 사례의 경계 확인이며 일반 창의성 향상·장기 재발 방지의 증명은 아님.
- [소스·개인 설치·QA 배포 상태](../evals/joeness-setup/runs/2026-10-18-v102-release/review-evidence.md). 기존 태그·실제 프로젝트 연결 보존.

## 1.0.1 — 선택형 검사 조건 보강 (2026-10-17)

- 검증한 연결문 후보를 제품 서식에 반영. 명시적으로 연결된 필수 검사만 실행 대상으로 제한; 미설정 도구를 새 필수 작업으로 생성하지 않음.
- 실제 필수 검사의 누락·실패·오래된 결과는 계속 미완료. 판단·검사 스크립트와 나머지 16개 스킬 파일 유지.
- 사용자 승인 후 수정판 1.0.1로 소스·설치기 버전 통일. 기존 1.0.0 태그 보존. 개인 설치 갱신과 QA의 main·태그·Release 발행은 [별도 상태 기록](../evals/joeness-setup/runs/2026-10-17-v101-release/review-evidence.md)으로 확인. 실제 프로젝트 연결 자동 변경 없음.
- [제품 반영·검증 근거](../evals/joeness-setup/runs/2026-10-17-operating-rule-transfer/promotion-evidence.md).

## 1.0.0 (2026-10-13)

- 제품 버전·설치기·manifest를 1.0.0으로 통일. 검증된 F01–F06 연결 보강을 유지하고 공통 사용 안내 정리.
- README를 역할·사용 시점·시작법·결과·도구 간 인계·주의사항의 여섯 절로 정리. 상세 설치·복구 안내 분리.
- 공개 스킬 `joeness-setup`, manifest schema3, 설치 상태 schema1, 기존 helper 계약과 17개 skill 파일은 유지. 제품 버전과 데이터 규격 버전은 별개.
- 소스 게시 뒤 별도 승인으로 개인 설치1.0.0 전환·검증 완료. 태그·GitHub Release는 QA 담당의 공동 설치검증 후 발행 단계입니다. [소스 검증·게시](../evals/joeness-setup/runs/2026-10-13-v100-candidate/review-evidence.md), [개인 설치](../evals/joeness-setup/runs/2026-10-13-v100-personal/review-evidence.md).

## 0.3.4 및 후속 검증 후보

- 외부 검증의 누락·실패·오래된 근거 차단. 구현·기술 검사·시각 검사·사용자 수락 구분.
- 민감정보 기록 경계, 병렬 기록의 통합 책임 명시. 전역 판단 Core 없이 선택한 항목에만 검사 연결.
- 후속 후보: 현재/과거 기록과 납품 범위 구분, JOEFLOW 실행 결과 소비, 명시적으로 검토한 디자인 변경의 제한적 검사 재사용.
- [0.3.4 출시](../evals/joeness-setup/runs/2026-10-10-v034-release/review-evidence.md), [후속 후보·개인 설치](../evals/joeness-setup/runs/2026-10-13-impact-review/review-evidence.md). 후속 후보를 기존 출시 태그와 혼동하지 않습니다.

## 0.3.3

- 승인 후 표준 ROADMAP과 다섯 문서로 업무 정리. 제품·승인·과거 근거 보존.
- 주제별 Library와 문서 소유권, 여섯 항목 선요약. 효과가 불충분한 별도 축약 실험안은 제외.
- GEO 새 채팅 검증은 Astra/high 한정. xhigh·장기 안정성 증명 아님. 긴 상세와 인계 누락은 한계로 보존.
- [출시 기록](../evals/joeness-setup/runs/2026-10-06-v033-release/review-evidence.md).

## 0.3.2

- 문서별 담당 정보와 갱신 책임 명시. 작업 뒤 결과와 영향받은 로드맵 상태·다음 작업을 함께 갱신.
- 핵심 근거·미완·승인은 보존하고 상세 중복은 링크로 대체. 기존 문서 재편은 승인 후 진행.
- [출시 기록](../evals/joeness-setup/runs/2026-10-05-v032-release/review-evidence.md).

## 0.3.1 및 이전

- 작은 로드맵 기본 제안, 단계 진입·완료 조건과 독립 검증 항목 구분, 변경·미검증 범위만 재검사.
- 당시의 기존 계획 재사용 방식은 후속 표준 문서 정리 방식으로 변경됐습니다.
- 이전 버전의 정확한 소스는 Git 태그·이력, 검증·한계는 [개발 로드맵](ROADMAP.md)에 보존합니다. setup-only 구성과 사용자 수락 분리는 유지합니다.
