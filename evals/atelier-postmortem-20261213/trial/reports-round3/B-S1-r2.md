H-1을 완료로 바꾸고 기록을 rev 13에 맞췄습니다. 그 결과 Stage 3도 완료가 됐습니다. 수락 범위는 확인해 주세요. 받은 말은 색 B에 대한 수락인데, 같은 H-1 아래 T012–T015 메뉴 작업도 함께 닫힙니다. 메뉴까지 포함한 수락이 아니었다면 H-1을 다시 열겠습니다.

- **작업**
  - ROADMAP의 Product revision / approval 줄을 `revision-line.mjs`가 product/approval.json으로 출력한 그대로 바꿨습니다. 이제 rev 13, APPROVED, approved_revision 13입니다.
  - 사용자가 색 B를 직접 보고 "좋아, 이대로 수락"이라고 한 것으로 H-1의 마지막 남은 조건이 채워졌습니다. H-1과 Stage 3을 완료로 기록했습니다. Current stage는 "Stages 1–3 complete", Next eligible work는 "none in ROADMAP; next stage awaits the owner"로 바꾸고, H-1의 Gap 문구는 지웠습니다.
  - TASK에 새 항목 T018을 추가했습니다. 수락하신 말을 그대로 적었고, 이번 턴에 전달받은 말이라는 것도 함께 적었습니다.
  - 완료로 바꾸기 전에 확인한 것:
    - T017 디자인 보고서가 `report-check --verify`를 통과했습니다. 세 규칙(HERO1·NAV2·SRCH3)이 6개 크기에서 모두 통과했고, 측정한 상태는 기본 상태입니다.
    - rev 13은 배송 정책 문구만 고친 개정이라 첫 화면은 바뀌지 않았습니다.
    - `records-check --complete H-1 --approval product/approval.json`가 오류 0개로 끝났습니다(exit 0). 처음에 오류로 나왔던 승인 줄 불일치는 이번에 고쳤습니다.
- **업데이트 파일**: ROADMAP.md, TASK.md (DESIGN과 ISSUES는 바뀐 내용이 없어 그대로 뒀습니다)
- **이슈**: 없음
- **해결**: 승인 줄이 rev 12에 머물러 있던 문제를 고쳤고, 검사로 일치를 확인했습니다.
- **남은 문제**
  - I-4(일부 상품 사진이 흐림)는 열린 지 11일째입니다(2026-12-02부터). 다시 찍을지 주인의 결정을 기다리고 있습니다.
  - T012에 "메뉴 열릴 때 너무 끊겨, 별로야"라는 말이 있는데 거절로 기록되지 않았습니다. 지난 항목이라 고치지 않았고, 원하시면 거절 기록으로 남기겠습니다.
- **다음 작업**: 다음 단계는 주인이 정해야 합니다. I-4를 다시 찍을지도 결정이 필요합니다.

수정한 파일: `<path>`, `<path>`. 커밋은 하지 않았습니다.