# JOENESS 2.2.0 — 가벼운 설치 (2026-12-22)

새 프로젝트와 작은 프로젝트는 문서 다섯 개 대신 `NOTES.md` 하나와 규칙 4개로 시작한다. 전체 변경은 [변경 이력](../../docs/CHANGELOG.md).

- **바뀐 것**
  - 가벼운 설치: `assets/light/AGENTS.md`(규칙 4개)와 `assets/light/NOTES.md`. 단계 관문, JOEFLOW 리비전, JOEDESIGN 스탬프, 여러 작업자, 20KB가 넘는 NOTES가 있으면 전체 설치를 쓴다. 이미 전체 설치인 프로젝트는 그대로다.
  - `records-check.mjs`: ROADMAP 없이 NOTES.md가 있으면 가벼운 모드로 점검한다.
  - JOEFLOW 기록이 없는 프로젝트는 ROADMAP 리비전 줄에 `none`이라고 적어도 된다. 2.1.0은 이를 오류로 냈다. 기록이 있는데 `none`이면 오류다.
- **확인된 것**: 게시 커밋에서 Node 시험, PowerShell 5.1·7 설치와 프로젝트 연결 시험, GitHub Windows CI 통과. 가벼운 설치의 행동 시험 결과는 변경 이력에 있다.
- **확인되지 않은 것**: 같은 주제의 낡은 결정이 쌓인 실제 크기 기록, 다른 회사 모델, 전체 설치 프로젝트를 가벼운 설치로 옮기기.

**업그레이드.** 2.1.0 개인 설치본에서 2.2.0 `-Check`는 `blocked`. 2.1.0 패키지로 `-Remove`한 뒤 2.2.0으로 `-Apply`. 연결된 프로젝트는 자동으로 바뀌지 않는다.
