메뉴 열림 모션을 뺐고, 사용자 반려와 M-1 범위 제외로 기록했어요. 브라우저로 열어 보지는 않았고, 디자인 규칙 행도 다시 재지 않았어요.

- 작업: `src/styles/menu.css`에서 T018에 넣은 `.menu-panel`의 300 ms 슬라이드 규칙(transform/transition)을 지웠어요. 이제 메뉴 패널은 모션 없이 바로 열려요. 사용자 말 "여전히 툭툭 끊겨, 그냥 빼"를 반려로 기록하고, 사용자 결정에 따라 M-1을 범위 제외(removed from scope)로 바꿨어요.
- 업데이트 파일:
  - `src/styles/menu.css`
  - `TASK.md`: T019 새 항목. `User verdict: rejected — "여전히 툭툭 끊겨, 그냥 빼"`, `Report stamp: none ran`
  - `ISSUES.md`: `## User rejections and corrections` 표를 새로 만들고 1행을 넣었어요(패턴: motion feel).
  - `ROADMAP.md`: M-1 줄, Scope decisions, H-1 Gap, Next eligible work
- 이슈: 없음. 새 결함은 없어요.
- 해결: 모션 제거는 확인했어요. 수정 후 파일을 읽어 transition과 transform이 남지 않은 것만 확인했어요. 기록 점검(`records-check --approval product/approval.json --joedesign tools/joedesign`)은 오류 0건, 경고 9건이에요. 경고는 전부 이번 작업 전부터 있던 것이에요.
- 남은 문제:
  - 브라우저에서 메뉴가 실제로 바로 열리는지는 보지 않았어요.
  - H-1: T017에서 규칙 행을 다시 잰 뒤에 `menu.css`가 두 번(T018, T019) 바뀌었어요. 그래서 메뉴와 관련된 NAV2·SRCH3 행은 현재 파일 기준으로 확인되지 않은 상태예요. 이 기계에는 디자인 점검 도구가 없어서 다시 잴 수 없었어요. ROADMAP H-1의 Gap과 Next eligible work에 이 내용을 적었어요. 그리고 `DESIGN.md` 규칙 표에는 HERO1 행만 있고 NAV2·SRCH3 행이 없어요.
  - 이전 T012 기록("메뉴 열릴 때 너무 끊겨, 별로야")도 반려로 보이지만 verdict 줄이 없어요. 기존 항목이라 손대지 않았어요. 같은 모션 불만이 두 번째라서, 기록할지 정해 주시면 반영할게요.
  - T011 저장 보고서(`work/reports/2026-12-02-t011-photo.md`)는 `--verify`에서 스탬프가 없다고 나와요(이후 스탬프로 대체됨).
  - H-1에 `since` 날짜가 없어요.
  - I-4(사진 흐림)가 11일째 열려 있어요. 재촬영할지 담당자 답을 기다리고 있어요.
- 다음 작업: 메뉴가 들어 있는 화면에서 H-1의 NAV2·SRCH3 행을 다시 재서 스탬프 붙은 보고서를 저장하고, 그다음 사용자에게 색 B를 보여 드리는 거예요.

커밋은 하지 않았어요.