# JOENESS 2.1.0 — 기록 점검과 ATELIER 사후 분석 규칙 (2026-12-20)

ATELIER 3주 실사용 사후 분석(2026-12-13)에서 나온 JOENESS 결함 7가지를 고친 판이다. 스킬은 2.0.2의 20개 파일에 `scripts/records-check.mjs`와 `references/records-check.md`를 더한 22개 파일이고, 연결문 `assets/AGENTS.md`·`SKILL.md`·템플릿 네 개·`references/usage.md`에 같은 규칙이 들어갔다. 기록 [evals/atelier-postmortem-20261213/report.md](../atelier-postmortem-20261213/report.md).

- **바뀐 것**
  - 새 `scripts/records-check.mjs`(읽기 전용): ROADMAP 줄·칸 길이와 단계 제목 모양, 요약과 항목 상태의 일치, 손으로 고친 리비전 줄(`revision-line.mjs` 출력과 대조), 파일 예산과 무손실 보관 링크, 사용자 거절의 ISSUES 행, 시각 변경 뒤 검증된 JOEDESIGN 스탬프(`--complete <항목>` 완료 관문), 오래 열린 항목.
  - `Next eligible work`는 열린 항목마다 한 부분(`<ID> — <status, since> — <next step> [link]`), `next-shape`가 형태를 잡는다. 사용자에게 결정을 물을 때 추천을 붙인다.
  - 기존 프로젝트의 연결 블록이 옛 판이면 `connection-stale` 경고(빠진 규칙과 `-Check` → 프로젝트 승인 뒤 `-Apply` 안내). 자동 적용 없음.
  - DESIGN 예산은 지금 계약인 `## Rule coverage` 표를 빼고 잰다. 대신 표의 칸이 600자를 넘으면 `rule-cell-long` 경고(636c417).
  - release 시험의 루트 검사가 로컬 `.claude` 폴더를 건너뛴다(fb3512a, 시험만).
  - manifest 22개 파일, `release.version` 2.1.0. 설치기 파일 목록·버전 핀, 테스트 버전 핀, CI에 새 테스트.
- **확인된 것**: 합성 기록에서 2.0.2는 7결함 모두 못 잡고 2.1.0은 모두 잡는다. 행동 시험 2.0.2 대 2.1.0(1차 24회+맹검 3회, 2차 16회+맹검 1회): 사용자 거절 ISSUES 등록 0/4 대 4/4. 게시 커밋에서 Node 138/138 통과(실제 프로젝트 재현 9건 묶음 1개는 로컬 자료가 없는 사본이라 건너뜀), PowerShell 5.1 install·project-setup·release 시험 exit 0.
- **확인되지 않은 것**: PowerShell 7, GitHub Windows CI(push 전), 요약 갱신(결함 2)의 행동 차이(3/4 대 4/4).

**업그레이드.** 2.0.2 개인 설치본에서 2.1.0 `-Check`는 `blocked`(`installedRelease` 2.0.2). 2.0.2 패키지로 `-Remove`한 뒤 2.1.0으로 `-Apply`. 연결된 프로젝트는 연결문이 바뀌었으므로 records-check의 `connection-stale`을 보고 프로젝트 승인 뒤 `-Apply`로 갱신한다(자동 갱신 없음). 이름 ATELIER는 2.0.2에서 이미 공개되어 그대로 둔다.
