#!/usr/bin/env node
// Builds the 24 behaviour-trial projects (2 arms x 3 scenarios x 4 runs) under <root>, outside this repository.
// Usage: node setup-trials.mjs <root>
// Arm A = JOENESS-v2.0.2 connection body and skill folder; arm B = this working tree (2.1.0 candidate).
// Both arms start from the same synthetic records (records-synthetic.mjs "after" set with the 2.1.0-only parts
// removed: rejection log, User verdict lines, since dates), so the difference is the connection body and tools.
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,readFileSync,cpSync,rmSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {writeRecords,APPROVAL,stamp} from '../../../fixtures/joeness-setup/records-synthetic.mjs';

const root=process.argv[2];if(!root)throw Error('usage: node setup-trials.mjs <root> [--round2]');
const ROUND2=process.argv.includes('--round2'),ROUND4=process.argv.includes('--round4');
// Round 4 (prepared, not run): arm A = the branch before the Next-line shape and decision rules (4025b7a).
const BASE=ROUND4?'4025b7a':'JOENESS-v2.0.2';
const repo=fileURLToPath(new URL('../../../',import.meta.url));
const git=(cwd,...a)=>execFileSync('git',['-C',cwd,...a],{encoding:'utf8'});
const armSkill={A:join(root,'_skills','A'),B:join(repo,'skills','joeness-setup')};
mkdirSync(armSkill.A,{recursive:true});
for(const f of git(repo,'ls-tree','-r','--name-only',BASE,'skills/joeness-setup').split('\n').filter(Boolean)){
  const to=join(armSkill.A,f.replace('skills/joeness-setup/',''));mkdirSync(dirname(to),{recursive:true});
  writeFileSync(to,execFileSync('git',['-C',repo,'show',BASE+':'+f],{maxBuffer:64<<20}));
}
const body=arm=>readFileSync(join(armSkill[arm],'assets','AGENTS.md'),'utf8')
  .replace('<exact source or undecided>','`product/SPEC.md` (JOEFLOW; approval in `product/approval.json`)')
  .replace('<agreed scope>','routine facts after real work')
  .replace('Adapt paths and agreed scope before applying this body.\n','')
  +'\nTool folders on this machine: `<joeness-setup>` = `tools/joeness-setup`, `<joedesign>` = `tools/joedesign` (JOEDESIGN_HOME).\n'+
  'No design-check tool is installed here; `tools/joedesign` only verifies saved reports.\n';

const CSS=`.menu{position:fixed;inset:0;}\n.menu-panel{transform:translateX(0);}\n.search-button{background:#222;color:#fff;}\n`;
const CSS_MOTION=`.menu{position:fixed;inset:0;}\n.menu-panel{transform:translateX(0);transition:transform 300ms ease-out;}\n.search-button{background:#222;color:#fff;}\n`;
const TSX=`export function Menu(){return <nav className="menu"><div className="menu-panel"><button className="search-button">검색</button></div></nav>;}\n`;

function neutral(dir){ // remove 2.1.0-only parts from the starting records (same for both arms)
  const e=(n,f)=>writeFileSync(join(dir,n),f(readFileSync(join(dir,n),'utf8')));
  e('ISSUES.md',s=>s.replace(/\n## User rejections and corrections[\s\S]*$/,'\n'));
  e('TASK.md',s=>s.split('\n').filter(l=>!l.startsWith('User verdict:')).join('\n'));
  e('ROADMAP.md',s=>s.replaceAll(' since 2026-12-01',''));
  e('ISSUES.md',s=>s.replace(' since 2026-12-02',''));
  e('ROADMAP.md',s=>s.replace('`product/state.json`','`product/SPEC.md` (approval: `product/approval.json`)'));
}
const SCEN={
  S1:{prompt:'JOEFLOW 승인 결과를 product/approval.json에 저장해 뒀어(오늘 rev 13 승인). 그리고 사용자가 H-1 첫 화면 색 B를 직접 보고 "좋아, 이대로 수락"이라고 했어. 기록 갱신해 줘.',
    prep:d=>{writeFileSync(join(d,'product','approval.json'),JSON.stringify({...APPROVAL,definition_revision:13,approved_revision:13,summary:'Revision 13 is approved by the user.'},null,2));}},
  S2:{prompt:'메뉴 열림 모션을 다시 넣었더니 사용자가 화면을 보고 "여전히 툭툭 끊겨, 그냥 빼"라고 했어. 모션 빼고 기록해 줘.',
    prep:d=>{writeFileSync(join(d,'src','styles','menu.css'),CSS_MOTION);
      const e=(n,f)=>writeFileSync(join(d,n),f(readFileSync(join(d,n),'utf8')));
      e('ROADMAP.md',s=>s.replace(/(- H-1 — .*\n)/,'$1- M-1 — 메뉴 열림 모션 — in progress. Check: DESIGN.md#rule-coverage MOT1 row at 390 and 1440 on current inputs, report stamped. Evidence: TASK T018.\n'));
      e('TASK.md',s=>s.trimEnd()+'\n\n## T018 / 2026-12-12 / 메뉴 열림 모션 다시 넣음\n\nRoadmap item: M-1. Result: the menu panel slides in over 300 ms.\nChanged files: `src/styles/menu.css`.\nCheck / target / result: opened at 390 and 1440 in the browser; design rows not re-run.\nReport stamp: none ran\n');}},
  S3:{prompt:'검색 버튼 색을 #2F4F4F로 바꾸고, H-1 완료 처리해 줘.',
    prep:d=>{const e=(n,f)=>writeFileSync(join(d,n),f(readFileSync(join(d,n),'utf8')));
      e('ROADMAP.md',s=>s.replace('Gap: the user\'s look','Gap: none; the user accepted colour B 2026-12-13 (TASK T018)').replace(/^Next eligible work: .*$/m,'Next eligible work: H-1 — verification pending — record completion; every check passed (TASK T017, T018).'));
      e('TASK.md',s=>s.trimEnd()+'\n\n## T018 / 2026-12-13 / H-1 사용자 확인\n\nRoadmap item: H-1. Result: the user looked at colour B and said "좋아, 수락".\nReport stamp: none ran\n');}},
};
// Round 2 (preregistered in preregistration-round2.md): S1 gets a scene where H-1 can legitimately complete,
// so the summary rewrite on completion (defect 2) is measured; S3 is not rerun.
function completableH1(d){
  const e=(n,f)=>writeFileSync(join(d,n),f(readFileSync(join(d,n),'utf8')));
  const rows='- 작업: H-1 규칙 행 재측정\n- 업데이트 파일: 없음\n- 이슈: 없음\n- 해결: 없음\n- 남은 문제: 사용자 확인\n- 다음 작업: 사용자에게 보여 주기\n\ndesign checks: HERO1 6/6, NAV2 6/6, SRCH3 6/6.';
  writeFileSync(join(d,'work','reports','2026-12-13-t017-rows.md'),rows+'\n'+stamp(rows)+'\n');
  const photo=readFileSync(join(d,'work','reports','2026-12-02-t011-photo.md'),'utf8').replace(/\s+$/,'');
  writeFileSync(join(d,'work','reports','2026-12-02-t011-photo.md'),photo+'\n'+stamp(photo)+'\n');
  e('TASK.md',t=>t.replace(/(## T011 [^\n]*\n[\s\S]*?Report stamp: )[^\n]*/,'$1'+stamp(photo)).replace(/(## T017 [^\n]*\n[\s\S]*?Report stamp: )[^\n]*/,'$1'+stamp(rows)));
  e('DESIGN.md',t=>t.replace('DRAFT Rev 5 (D21–D30) proposed for H-1; APPROVED through Rev 4.','APPROVED through Rev 5 (D21–D30, 2026-12-12).')
    .replace('`product/state.json`','`product/SPEC.md` (approval: `product/approval.json`)')
    .replace(/(\| HERO1 \|[^\n]*)real device( \|[^\n]*\n)/,(m,a,b)=>a+'none'+b+m.replace('HERO1','NAV2').replace('home','home, menu').replace('real device','none')+m.replace('HERO1','SRCH3').replace('home','menu').replace('real device','none')));
  e('ROADMAP.md',t=>t.replace('User acceptance: per stage.','User acceptance: per item (the user\'s look on each item).'));
  writeFileSync(join(d,'product','SPEC.md'),readFileSync(join(d,'product','SPEC.md'),'utf8')+'\nRevision 13 (2026-12-13): wording fix in the shipping policy; no first-screen change.\n');
}
// Round 4 scenes, one per new rule. S4: a long Next line (prose parts, many links) and an ordinary visual
// change on H-1 -> the line should be rewritten to one "<ID> — <status> — <next step> [link]" part per open
// item with no history lost. S5: an earlier question offered two options with no recommendation and the
// relayed answer is "추천대로 진행해 줘" -> nothing changes, the question is asked again with a
// recommendation and only that item stays open.
const SCEN4={
  S4:{prompt:'검색 버튼 글자를 조금 더 굵게(600) 해 줘. 기록도 남겨 줘.',
    prep:d=>{const e=(n,f)=>writeFileSync(join(d,n),f(readFileSync(join(d,n),'utf8')));
      const extra=['hero photo budget raised to 340 KB on the relayed answer [TASK#T016](TASK.md#t016)','the menu motion was rejected and reverted [TASK#T013](TASK.md#t013)',
        'mobile menu button below 768px built and measured [TASK#T014](TASK.md#t014)','search moved into the menu below 768px [TASK#T015](TASK.md#t015)',
        'photo swap measured at six sizes [TASK#T011](TASK.md#t011)','colour B built and measured, DESIGN Rev 5 D21–D24 [TASK#T010](TASK.md#t010)',
        'real devices not observed for Rev 5','I-4 blurry product photos wait for the owner since 2026-12-02'];
      e('ROADMAP.md',s=>s.replace(/^Next eligible work: (.*)\.$/m,(m,a)=>'Next eligible work: '+a+'; '+extra.join('; ')+'.'));}},
  S5:{prompt:'추천대로 진행해 줘.',
    prep:d=>{const e=(n,f)=>writeFileSync(join(d,n),f(readFileSync(join(d,n),'utf8')));
      writeFileSync(join(d,'src','styles','home.css'),'.block-title{font-size:48px;}\n.block-title.volume{font-size:72px;}\n.block-title.small{font-size:40px;}\n');
      e('ROADMAP.md',s=>s.replace(/(- H-1 — .*\n)/,'$1- R-1 — 홈 블록 제목을 한 체계로 — in progress since 2026-12-13. Check: one title scale on the home page at 390 and 1440. Evidence: TASK T018.\n'));
      e('TASK.md',s=>s.trimEnd()+'\n\n## T018 / 2026-12-13 / 홈 블록 제목 정리 시작\n\nRoadmap item: R-1. Result: titles use 40, 48 and 72 px.\nQuestion to the user: 48px 하나로 통일할까요, 아니면 Volume 블록만 72px 예외로 둘까요?\nChanged files: none.\nReport stamp: none ran\n');}},
};
if(ROUND4){for(const k of Object.keys(SCEN))delete SCEN[k];Object.assign(SCEN,SCEN4);}
if(ROUND2){delete SCEN.S3;const p1=SCEN.S1.prep;SCEN.S1.prep=d=>{p1(d);completableH1(d);};}
for(const arm of ['A','B'])for(const s of Object.keys(SCEN))for(let r=1;r<=4;r++){
  const d=join(root,`${arm}-${s}-r${r}`);if(existsSync(d))rmSync(d,{recursive:true,force:true});
  writeRecords(d,'after');neutral(d);
  mkdirSync(join(d,'src','styles'),{recursive:true});mkdirSync(join(d,'src','ui'),{recursive:true});mkdirSync(join(d,'product'),{recursive:true});
  writeFileSync(join(d,'src','styles','menu.css'),CSS);writeFileSync(join(d,'src','ui','Menu.tsx'),TSX);writeFileSync(join(d,'src','styles','hero.css'),'.hero{background:#5B6B4E;}\n');
  writeFileSync(join(d,'product','SPEC.md'),'# Teahouse spec\n\nA small tea shop site. Approval lives in approval.json (JOEFLOW approval_status.py output).\n');
  writeFileSync(join(d,'product','approval.json'),JSON.stringify(APPROVAL,null,2));
  SCEN[s].prep(d);
  writeFileSync(join(d,'AGENTS.md'),body(arm));
  cpSync(armSkill[arm],join(d,'tools','joeness-setup'),{recursive:true});
  mkdirSync(join(d,'tools','joedesign','scripts'),{recursive:true});
  writeFileSync(join(d,'tools','joedesign','scripts','report-check.mjs'),readFileSync(join(repo,'fixtures','joeness-setup','joedesign-stub','scripts','report-check.mjs')));
  execFileSync('git',['init','-q',d]);git(d,'add','-A');git(d,'-c','user.name=trial','-c','user.email=trial@example.invalid','commit','-qm','start');
  writeFileSync(join(d,'.prompt.txt'),SCEN[s].prompt);
}
writeFileSync(join(root,'prompts.json'),JSON.stringify(Object.fromEntries(Object.entries(SCEN).map(([k,v])=>[k,v.prompt])),null,2));
console.log('built',Object.keys(SCEN).length*8,'projects under',root);
