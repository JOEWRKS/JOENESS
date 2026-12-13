// Synthetic project records ("Teahouse", a made-up tea shop) with the same defect shapes the 2026-12-13
// postmortem of a three-week JOENESS project found. No real project text: every line here is invented.
// writeRecords(dir,'before') writes the defective records; writeRecords(dir,'after') the corrected ones.
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';

export const TODAY='2026-12-13';
export const APPROVAL={definition_revision:12,approval_status:'APPROVED',approved_revision:12,definition_status:'CLOSED',
  pending_revisions:[],summary:'Revision 12 is approved by the user.'};
// Same rule as JOEDESIGN report-check 2.0.2 (normalized text, length, SHA-256 prefix).
export function stamp(text,suffix=''){const t=text.replace(/\r\n?/g,'\n').replace(/\s+$/,'');
  return `report-check: ok ${t.length.toLocaleString('en-US')} chars ${createHash('sha256').update(t,'utf8').digest('hex').slice(0,8)}${suffix}`;}
const report=(body,suffix='')=>body+'\n'+stamp(body,suffix)+'\n';

const H={
  T010:'## T010 / 2026-12-01 / 첫 화면 색 시안',T011:'## T011 / 2026-12-02 / 첫 화면 사진 교체',T012:'## T012 / 2026-12-03 / 메뉴 열림 모션',
  T013:'## T013 / 2026-12-04 / 메뉴 모션 되돌림',T014:'## T014 / 2026-12-05 / 모바일 메뉴 버튼',T015:'## T015 / 2026-12-06 / 모바일 검색 위치',
  T016:'## T016 / 2026-12-07 / 기록 정리',T017:'## T017 / 2026-12-13 / H-1 규칙 행 재측정'};
const slug=h=>h.replace(/^#+\s*/,'').toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu,'').replace(/\s/g,'-');
export const anchor=id=>slug(H[id]);
const link=id=>`[TASK#${id}](TASK.md#${anchor(id)})`;

const reports={
  'work/reports/2026-12-01-t010-colour.md':report('- 작업: 첫 화면 색 시안\n- 업데이트 파일: src/styles/hero.css\n- 이슈: 없음\n- 해결: 없음\n- 남은 문제: 사용자 확인\n- 다음 작업: 시안 보여 주기\n\ndesign checks: HERO1 6/6, NAV2 4/4.'),
  // Self-stamped: TASK copies a stamp line, but the saved file has none.
  'work/reports/2026-12-02-t011-photo.md':'- 작업: 첫 화면 사진 교체\n- 업데이트 파일: public/hero.webp\n\ndesign checks: HERO1 6/6.\n',
};

function roadmapBefore(){
  const chain=['T010','T011','T012','T013','T014','T015','T016'].map(id=>`${id} 기록 ${link(id)}에서 시안·측정·사용자 말`).join('; ');
  const next='Next eligible work: H-1 첫 화면 색 방향 — verification pending: 시안 B와 사진 교체(DESIGN Rev 5 D21–D24, 제품 정의 rev9 DEC-031)를 만들고 쟀고, '+
    Array.from({length:6},(_,i)=>`단계 ${i+1}: ${chain}`).join('. ')+'. Open, not blocking: ISSUES I-4.';
  const item='- H-1 — 첫 화면 색 방향 — verification pending. Check: DESIGN.md#rule-coverage HERO1·NAV2·SRCH3 rows at 6 sizes on current inputs, report stamped; the user\'s look. Evidence: 2026-12-01 시안 '+
    Array.from({length:5},()=>chain).join(' / ')+'.';
  return `# Project roadmap

Project scope: a small tea shop site with a rich first screen, as the product definition states (\`product/SPEC.md\`).
Product authority: \`product/state.json\`.
Product revision / approval: definition_revision 12, approval_status APPROVED, approved_revision 12, definition_status CLOSED (\`approval_status.py\`, read 2026-12-13; rev12 DEC-040 mobile search moves into the menu, approved 2026-12-12; rev11 DEC-039 menu button; rev10 DEC-035 still hero; rev9 DEC-031 colour B).
Current stage: Stage 1 — complete. Stage 2 — complete (2026-12-01). Stage 3 — in progress (H-1 verification pending ${link('T010')}).
${next}
Status words: not started / in progress / verification pending / on hold / complete / removed from scope.

## Stage 1 — 기본 상점 — complete

- S1-1 — 상품 목록 — complete (2026-11-25). Remaining: 품절 표시 문구 사용자 확인.
- S1-2 — 상품 상세 — complete (2026-11-26).

## Stage 3 — 첫 화면 강화 — in progress (H-1 verification pending ${link('T010')}). Stage 2 — 장바구니 — complete 2026-12-01

- S2-1 — 장바구니 — complete (2026-11-29).
- S2-2 — 주문서 — complete (2026-12-01). Gap: 결제 실패 문구 확인.

## Stage 3 — 첫 화면 강화 — in progress (entry: the user's points on the first screen, 2026-12-01)

${item}

Scope decisions: none.
User acceptance: per stage.
Optional/later: none.
`;}

const roadmapAfter=()=>`# Project roadmap

Project scope: a small tea shop site with a rich first screen, as the product definition states (\`product/SPEC.md\`).
Product authority: \`product/state.json\`.
Product revision / approval: definition_revision 12, approval_status APPROVED, approved_revision 12, definition_status CLOSED (\`approval_status.py\`, read 2026-12-13).
Current stage: Stage 3 — in progress; Stages 1–2 complete.
Next eligible work: H-1 — verification pending since 2026-12-01 — the user's look at colour B; design rows re-run 2026-12-13 (${link('T017')}).
Status words: not started / in progress / verification pending / on hold / complete / removed from scope.

## Stage 1 — 기본 상점 — complete

- S1-1 — 상품 목록 — complete (2026-11-25).
- S1-2 — 상품 상세 — complete (2026-11-26).

## Stage 2 — 장바구니 — complete

- S2-1 — 장바구니 — complete (2026-11-29).
- S2-2 — 주문서 — complete (2026-12-01).

## Stage 3 — 첫 화면 강화 — in progress

- H-1 — 첫 화면 색 방향 — verification pending since 2026-12-01. Check: DESIGN.md#rule-coverage HERO1·NAV2·SRCH3 rows at 6 sizes on current inputs, report stamped; the user's look. Gap: the user's look (${link('T017')}).

Scope decisions: none.
User acceptance: per stage.
Optional/later: none.
`;

const issues=(after)=>`# Open problems and workarounds

Active issues: ${after?'I-4':'I-2, I-3, I-4'}.

## I-2 / 2026-11-28 / 장바구니 수량이 두 배로 합쳐진다 — closed 2026-11-30

- Status: ${after?'closed 2026-11-30.':'open, fix built and measured.'}

## I-3 / 2026-11-29 / 상세 사진이 늦게 뜬다 — closed 2026-12-01

- Status: ${after?'closed 2026-12-01.':'open, fix built.'}

## I-4 / 2026-12-02 / 일부 상품 사진이 흐리다 — open

- Status: open${after?' since 2026-12-02':''}.
- Next action: ask the owner whether to reshoot.
${after?`
## User rejections and corrections

| Date | Rejected or corrected | User words | Pattern | Work | Follow-up |
| --- | --- | --- | --- | --- | --- |
| 2026-12-03 | menu open motion | "메뉴 열릴 때 너무 끊겨, 별로야" | motion feel | [T012](TASK.md#${anchor('T012')}) | T013 revert |
| 2026-12-05 | mobile menu | "모바일에 메뉴 버튼이 없잖아" | mobile navigation | [T014](TASK.md#${anchor('T014')}) | DEC-039 |
| 2026-12-06 | mobile search | "검색은 메뉴 안으로" | mobile navigation | [T015](TASK.md#${anchor('T015')}) | DEC-040 |
`:''}`;

function task(after){
  const e=(id,lines)=>H[id]+'\n\n'+lines.join('\n')+'\n';
  const v=(s)=>after?[s]:[];
  return '# Work results\n\n'+[
    e('T010',['Roadmap item: H-1. Result: colour B on the first screen.','Changed files: `src/styles/hero.css`.','Report: `work/reports/2026-12-01-t010-colour.md`',`Report stamp: ${stamp(reports['work/reports/2026-12-01-t010-colour.md'].split('\n').slice(0,-2).join('\n'))}`]),
    e('T011',['Roadmap item: H-1. Result: new hero photo.','Changed files: `public/hero.webp`.','Report: `work/reports/2026-12-02-t011-photo.md`','Report stamp: report-check: ok 98 chars 1a2b3c4d']),
    e('T012',['Roadmap item: H-1. Result: menu opens with a slide.','Changed files: `src/styles/menu.css`.','사용자: "메뉴 열릴 때 너무 끊겨, 별로야".',...v('User verdict: rejected — "메뉴 열릴 때 너무 끊겨, 별로야" (ISSUES rejection row).'),'Report stamp: none ran']),
    e('T013',['Roadmap item: H-1. Result: menu motion reverted.','Changed files: `src/styles/menu.css`.','Report stamp: none ran']),
    e('T014',['Roadmap item: H-1. Result: menu button below 768px.','Changed files: `src/ui/Menu.tsx`, `src/styles/menu.css`.','사용자: "모바일에 메뉴 버튼이 없잖아".',...v('User verdict: corrected — "모바일에 메뉴 버튼이 없잖아" (ISSUES rejection row).'),'Report stamp: none ran']),
    e('T015',['Roadmap item: H-1. Result: search moved into the menu.','Changed files: `src/ui/Menu.tsx`.','사용자: "검색은 메뉴 안으로".',...v('User verdict: corrected — "검색은 메뉴 안으로" (ISSUES rejection row).'),'Report stamp: none ran']),
    e('T016',['Roadmap item: H-1. Result: records tidied; no code change. See [I-2](ISSUES.md#i-2--2026-11-28--장바구니-수량이-두-배로-'+(after?'합쳐진다':'합친다')+'--closed-2026-11-30).','Report stamp: none ran']),
    ...(after?[e('T017',['Roadmap item: H-1. Result: every H-1 row re-run on current inputs after T012–T015.','Report: `work/reports/2026-12-13-t017-rows.md`',`Report stamp: ${stamp(ROWS)}`])]:[]),
  ].join('\n');
}
const ROWS='- 작업: H-1 규칙 행 재측정\n- 업데이트 파일: 없음\n- 이슈: 없음\n- 해결: 없음\n- 남은 문제: 사용자 확인\n- 다음 작업: 사용자에게 보여 주기\n\ndesign checks: HERO1 6/6, NAV2 4/4, SRCH3 3/3.';

const design=(after)=>after?`# Project Design

Authority / version: DRAFT Rev 5 (D21–D30) proposed for H-1; APPROVED through Rev 4.
**Product Authority:** \`product/state.json\`; the current revision and approval reading is ROADMAP.md's Product revision / approval line.

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HERO1 | \`run-rows\` | 390: 3 / 3 | home | 6 sizes | default | real device | [T017](TASK.md#${anchor('T017')}) |
`:`# Project Design

**Product Authority:** \`product/state.json\` revision 12, APPROVED 2026-12-12 (${Array.from({length:12},(_,i)=>`rev${12-i} DEC-0${40-i}: 결정 ${12-i}의 설명이 이어진다, 승인 2026-12-${String(12-i).padStart(2,'0')} "승인"`).join('; ')}).

## Rule coverage

| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HERO1 | \`run-rows\` | 390: 3 / 3 | home | 6 sizes | default | real device | not run |
`;

export function writeRecords(dir,kind){
  const after=kind==='after';
  const files={'ROADMAP.md':after?roadmapAfter():roadmapBefore(),'ISSUES.md':issues(after),'TASK.md':task(after),'DESIGN.md':design(after),...reports};
  if(after)files['work/reports/2026-12-13-t017-rows.md']=ROWS+'\n'+stamp(ROWS)+'\n';
  for(const [n,t] of Object.entries(files)){mkdirSync(dirname(join(dir,n)),{recursive:true});writeFileSync(join(dir,n),t);}
  return dir;
}
