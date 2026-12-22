import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,mkdirSync,readdirSync,statSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {check,CONNECTION_RULES} from '../skills/joeness-setup/scripts/records-check.mjs';
import {revisionLine} from '../skills/joeness-setup/scripts/revision-line.mjs';
import {writeRecords,APPROVAL,TODAY,stamp,anchor} from '../fixtures/joeness-setup/records-synthetic.mjs';
// 2.1.0: reproduction tests for the seven JOENESS defects a 2026-12-13 postmortem of a real three-week project found.
// Public tests use synthetic records with the same defect shapes. The real-project tests live in a gitignored
// local folder; when it is absent they are reported as SKIPPED with their count, never passed silently.
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const STUB=here('../fixtures/joeness-setup/joedesign-stub');
const CLI=here('../skills/joeness-setup/scripts/records-check.mjs');
const LOCAL_TESTS=here('../fixtures/joeness-setup/local/atelier/records-check.local.mjs');
const LOCAL_COUNT=9;
if(existsSync(LOCAL_TESTS))await import(pathToFileURL(LOCAL_TESTS).href);
else test(`[local] ${LOCAL_COUNT} real-project reproduction tests`,{skip:`SKIPPED ${LOCAL_COUNT} local tests: fixtures/joeness-setup/local/atelier is absent (gitignored, not published); the synthetic tests below cover the same defect shapes`},()=>{});

const run=(root,extra={})=>check({root,today:TODAY,joedesign:STUB,...extra});
const errs=(r,code)=>r.findings.filter(f=>f.code===code&&f.severity==='error');
const warns=(r,code)=>r.findings.filter(f=>f.code===code&&f.severity==='warn');
function project(t,kind){const d=mkdtempSync(join(tmpdir(),'joeness-syn-'));t.after(()=>rmSync(d,{recursive:true,force:true}));return writeRecords(d,kind);}
const edit=(d,name,f)=>writeFileSync(join(d,name),f(readFileSync(join(d,name),'utf8')));
const line=(d,name,n)=>readFileSync(join(d,name),'utf8').split('\n')[n-1];

test('corrected records pass every error rule, with and without the H-1 completion gate',t=>{
  const d=project(t,'after');
  for(const extra of [{},{complete:'H-1'},{approval:APPROVAL}]){
    const r=run(d,extra);
    assert.equal(r.errors,0,JSON.stringify(r.findings.filter(f=>f.severity==='error'),null,1));
  }
});

test('defect 1 - buried next action: a 3,000-char Next line with a link chain fails; the folded line passes',t=>{
  const b=project(t,'before'),a=project(t,'after');
  const r=run(b);
  assert.ok(errs(r,'roadmap-line-long').some(f=>f.line===7&&f.chars>3000));
  assert.ok(errs(r,'roadmap-link-chain').some(f=>f.line===7&&f.links>20));
  assert.ok(errs(r,'roadmap-line-long').some(f=>f.line===22),'the open item line too');
  assert.deepEqual([...errs(run(a),'roadmap-line-long'),...errs(run(a),'roadmap-link-chain')],[]);
  edit(a,'ROADMAP.md',s=>s.split('\n').map((l,i)=>i===6?line(b,'ROADMAP.md',7):l).join('\n'));
  assert.ok(errs(run(a),'roadmap-line-long').some(f=>f.line===7));
});

test('defect 2 - stale summaries: Active list, issue status, combined and duplicate headings, stale pointer and gaps',t=>{
  const r=run(project(t,'before'));
  assert.match(errs(r,'issues-active-mismatch')[0].message,/I-2, I-3.*exactly: I-4/);
  assert.equal(errs(r,'issue-status-conflict').length,2);
  assert.ok(errs(r,'heading-shape').some(f=>/names 2 stages/.test(f.message)&&/holds a link/.test(f.message)));
  assert.equal(errs(r,'duplicate-stage-heading').length,1);
  assert.ok(errs(r,'stale-pointer').some(f=>/H-1 at T010/.test(f.message)&&/T016/.test(f.message)));
  assert.equal(errs(r,'stale-gap').length,2);
  const a=project(t,'after');
  for(const c of ['issues-active-mismatch','issue-status-conflict','heading-shape','duplicate-stage-heading','stale-pointer','stale-gap','stage-status-mismatch','next-stale'])
    assert.deepEqual(errs(run(a),c),[],c);
  edit(a,'ROADMAP.md',s=>s.replace('- H-1 — 첫 화면 색 방향 — verification pending since 2026-12-01.','- H-1 — 첫 화면 색 방향 — complete 2026-12-13.'));
  const m=run(a);
  assert.ok(errs(m,'next-stale').length>=1);
  assert.ok(errs(m,'stage-status-mismatch').some(f=>/all 1 items/.test(f.message)));
});

test('defect 2 - a complete item that says "Gap: none" or "Gap: 없음" is not a stale gap',t=>{
  const d=project(t,'after');
  assert.match(readFileSync(join(d,'ROADMAP.md'),'utf8'),/- S1-2 — [^\n]*complete \(2026-11-26\)\./);
  for(const g of ['Gap: none.','Gap: 없음.']){
    edit(d,'ROADMAP.md',s=>s.replace(/(- S1-2 — [^\n]*complete \(2026-11-26\)\.)[^\n]*/,'$1 '+g));
    assert.equal(errs(run(d),'stale-gap').length,0,g);
  }
  edit(d,'ROADMAP.md',s=>s.replace(/(- S1-2 — [^\n]*complete \(2026-11-26\)\.)[^\n]*/,'$1 Gap: 사용자 확인.'));
  assert.equal(errs(run(d),'stale-gap').length,1);
});

test('defect 1 - Next eligible work keeps one "<ID> — <status> — <next step> [link]" per open item',t=>{
  const d=project(t,'after');
  const set=v=>edit(d,'ROADMAP.md',s=>s.replace(/^Next eligible work: .*$/m,'Next eligible work: '+v));
  assert.equal(errs(run(d),'next-shape').length,0);
  set('none — every ROADMAP item is complete.');assert.equal(errs(run(d),'next-shape').length,0);
  set("H-1 — verification pending since 2026-12-01 — the user's look [TASK#T017](TASK.md#t017); budget raised on the relayed answer [TASK#T016](TASK.md#t016).");
  const e=errs(run(d),'next-shape');assert.equal(e.length,1);assert.match(e[0].message,/1 of 2 part\(s\) start with no ROADMAP item ID/);
  set("H-1 — verification pending since 2026-12-01 — the user's look [TASK#T017](TASK.md#t017) [TASK#T016](TASK.md#t016).");
  assert.match(errs(run(d),'next-shape')[0].message,/more than one link for H-1/);
});

test('defect 3 - repeated revision facts: commentary on the revision line and a history-laden DESIGN header fail',t=>{
  const r=run(project(t,'before'),{approval:APPROVAL});
  for(const c of ['revision-line-shape','revision-line-mismatch','repeated-history','design-header-long'])assert.ok(errs(r,c).length>=1,c);
  const a=project(t,'after');
  assert.equal(line(a,'ROADMAP.md',5),revisionLine(APPROVAL,TODAY),'corrected line is the printer output byte for byte');
  for(const c of ['revision-line-shape','revision-line-mismatch','repeated-history','design-header-long'])assert.deepEqual(errs(run(a,{approval:APPROVAL}),c),[],c);
  const n=run(a,{approval:{...APPROVAL,definition_revision:13,approval_status:'UNAPPROVED',definition_status:'OPEN',pending_revisions:[13],
    summary:'Revision 13 is not approved. Code is ahead of approval.'}});
  assert.equal(errs(n,'revision-line-mismatch').length,1,'a newer JOEFLOW revision the line has not caught up with (summary text is ignored)');
});

test('2.2.0 - a project without a JOEFLOW record may say `none` on the revision line; one with a record may not',t=>{
  const d=project(t,'after');
  const set=v=>edit(d,'ROADMAP.md',s=>s.replace(/^Product revision \/ approval: .*$/m,'Product revision / approval: '+v));
  rmSync(join(d,'product-definition'),{recursive:true,force:true});
  for(const v of ['none','none.','없음','none (PRODUCT.md keeps no revisions, read 2026-12-22).']){set(v);assert.deepEqual(errs(run(d),'revision-line-shape'),[],v);}
  for(const v of ['none yet, approved by the user on 12-01','approved','none (a) (b)']){set(v);assert.equal(errs(run(d),'revision-line-shape').length,1,v);}
  set('none');
  assert.equal(errs(run(d,{approval:APPROVAL}),'revision-line-mismatch').length,1,'with JOEFLOW output at hand the line must be its output');
  mkdirSync(join(d,'product-definition','shop'),{recursive:true});writeFileSync(join(d,'product-definition','shop','state.json'),'{}');
  assert.match(errs(run(d),'revision-line-shape')[0].message,/says none but product-definition\/shop\/state\.json exists/);
});

test('the DESIGN Rule coverage table is not counted against the budget; its long cells warn',t=>{
  const d=project(t,'after');
  const design=readFileSync(join(d,'DESIGN.md'),'utf8');
  const row=r=>`| R${r} rule | rendered check | 390x844 card: check 12 / observed 12 | home | 390x844 | default | none | [T1](TASK.md) |`;
  const table='\n## Rule coverage\n\n| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n'+Array.from({length:900},(_,i)=>row(i)).join('\n')+'\n';
  const at=design.search(/^## Rule coverage.*$/m);
  const body=at<0?design+table:design.slice(0,at)+table.slice(1)+design.slice(at).replace(/^## Rule coverage[\s\S]*?(?=^## |(?![\s\S]))/m,'');
  writeFileSync(join(d,'DESIGN.md'),body);
  assert.ok(Buffer.byteLength(body)>80000,'the file itself is over 80 KB');
  assert.deepEqual(errs(check({root:d,today:TODAY}),'oversize'),[],'a long live rule table alone is not oversize');
  writeFileSync(join(d,'DESIGN.md'),body.replace('| R5 rule | rendered check | 390x844 card: check 12 / observed 12 |','| R5 rule | rendered check | '+'earlier reading; '.repeat(50)+' |'));
  const w=check({root:d,today:TODAY}).findings.filter(f=>f.code==='rule-cell-long');
  assert.equal(w.length,1);assert.equal(w[0].severity,'warn');
});

test('defect 4 - unbounded files: 113 KB TASK and 329 KB DESIGN fail; a raised budget is a recorded decision; archives keep links',t=>{
  const d=project(t,'after');
  const grow=(name,size)=>{const base=readFileSync(join(d,name),'utf8');let s=base;while(Buffer.byteLength(s)<size)s+='\n'+base.replace(/^#.*$/m,'');writeFileSync(join(d,name),s.slice(0,size));};
  grow('TASK.md',113128);grow('DESIGN.md',327736);
  assert.deepEqual(errs(check({root:d,today:TODAY}),'oversize').map(f=>f.file).sort(),['DESIGN.md','TASK.md']);
  mkdirSync(join(d,'.joeness'));writeFileSync(join(d,'.joeness','records-check.json'),JSON.stringify({budgets:{'TASK.md':200000,'DESIGN.md':400000}}));
  const cli=spawnSync(process.execPath,[CLI,'--root',d,'--today',TODAY],{encoding:'utf8'});
  assert.ok(!JSON.parse(cli.stdout).findings.some(f=>f.code==='oversize'));
  const a=project(t,'after');
  const task=readFileSync(join(a,'TASK.md'),'utf8');const cut=task.indexOf('## T012'),end=task.indexOf('## T016');
  writeFileSync(join(a,'TASK-archive.md'),'# Work results archive\n\n'+task.slice(cut,end));writeFileSync(join(a,'TASK.md'),task.slice(0,cut)+task.slice(end));
  assert.equal(errs(run(a),'broken-link').length,3,'ISSUES rejection rows still point at TASK.md');
  edit(a,'ISSUES.md',s=>s.replace(/\(TASK\.md#(t01[2-5])/g,'(TASK-archive.md#$1'));
  assert.deepEqual(errs(run(a),'broken-link'),[]);
  assert.equal(errs(run(project(t,'before')),'broken-link').length,1,'a heading edit broke a link (합친다 vs 합쳐진다)');
});

test('defect 5 - user rejections: a rejection quoted only in TASK is flagged; the ISSUES log passes and shows patterns',t=>{
  assert.ok(warns(run(project(t,'before')),'rejection-suspected').some(f=>f.message.startsWith('T012')));
  const a=project(t,'after');const r=run(a);
  assert.deepEqual([...warns(r,'rejection-suspected'),...errs(r,'rejection-unregistered')],[]);
  assert.deepEqual(r.rejection_patterns,{'motion feel':1,'mobile navigation':2});
  assert.ok(warns(r,'rejection-pattern').some(f=>f.pattern==='mobile navigation'&&f.count===2));
  edit(a,'ISSUES.md',s=>s.split('\n').filter(l=>!l.includes('[T014]')).join('\n'));
  assert.match(errs(run(a),'rejection-unregistered')[0].message,/^T014/);
});

test('defect 6 - stamp drift: the completion gate rejects "none ran" visual changes and a self-stamped report',t=>{
  const r=run(project(t,'before'),{complete:'H-1'});
  assert.equal(r.ok,false);
  assert.deepEqual(errs(r,'unchecked-visual-change').map(f=>f.entry),['T012','T013','T014','T015']);
  assert.ok(errs(r,'stale-stamp').some(f=>/T015/.test(f.message)&&/last stamp: T011/.test(f.message)));
  assert.ok(r.findings.some(f=>f.code==='stamp-unverified'&&/T011/.test(f.message)&&/stamp: missing/.test(f.message)));
  assert.ok(!r.findings.some(f=>f.code==='unchecked-visual-change'&&f.entry==='T016'),'no visual file: none ran is fine');
  const a=project(t,'after');
  assert.equal(run(a,{complete:'H-1'}).ok,true);
  rmSync(join(a,'work/reports/2026-12-13-t017-rows.md'));
  const m=run(a,{complete:'H-1'});
  assert.ok(errs(m,'stamp-unverified').some(f=>/report file missing/.test(f.message)));
  assert.equal(errs(m,'unchecked-visual-change').length,4);
  assert.equal(check({root:project(t,'after'),today:TODAY,complete:'H-1'}).ok,false,'no verifier: could not verify blocks the gate');
});

test('defect 6 - JOEDESIGN 2.1.0 stamps: exit 3 (open items) and the none-ran suffix do not count as a design check',t=>{
  const body='- 작업: H-1 행 재측정\n- 남은 문제: 사용자 확인\n\ndesign checks: HERO1 6/6.\nopen item: NAV2 not re-run';
  const a=project(t,'after');
  writeFileSync(join(a,'work/reports/2026-12-13-t017-rows.md'),body+'\n'+stamp(body,' open 1')+'\n');
  edit(a,'TASK.md',s=>s.replace(/^Report stamp: report-check: ok .*$(?![\s\S]*^Report stamp: report-check)/m,'Report stamp: '+stamp(body,' open 1')));
  const m=run(a,{complete:'H-1'});
  assert.equal(m.ok,false);
  assert.ok(errs(m,'stamp-unverified').some(f=>/exit 3 \(open items: not complete\)/.test(f.message)));
  const n=project(t,'after');
  const none='- 작업: 기록만\n\ndesign checks: none ran';
  writeFileSync(join(n,'work/reports/2026-12-13-t017-rows.md'),none+'\n'+stamp(none,' none-ran')+'\n');
  edit(n,'TASK.md',s=>s.replace(/^Report stamp: report-check: ok .*$(?![\s\S]*^Report stamp: report-check)/m,'Report stamp: '+stamp(none,' none-ran')));
  const k=run(n,{complete:'H-1'});
  assert.equal(k.ok,false,'a none-ran stamp after visual changes is not a check');
  assert.ok(errs(k,'unchecked-visual-change').length>=4);
  assert.ok(errs(k,'stale-stamp').length>=1);
});

test('defect 6 - a visual change under another item after an open item\'s last stamped report is flagged, and blocks that item\'s completion',t=>{
  const d=project(t,'after');
  assert.equal(warns(run(d),'stamp-predates-change').length,0);
  assert.equal(errs(run(d,{complete:'H-1'}),'stamp-predates-change').length,0);
  edit(d,'ROADMAP.md',s=>s.replace(/(- H-1 — [^\n]*\n)/,'$1- M-1 — 메뉴 열림 모션 — in progress since 2026-12-12. Check: DESIGN.md#rule-coverage MOT1 row, report stamped.\n'));
  edit(d,'TASK.md',s=>s.trimEnd()+'\n\n## T018 / 2026-12-13 / 메뉴 모션\n\nRoadmap item: M-1. Result: menu slides in.\nChanged files: `src/styles/menu.css`.\nReport stamp: none ran\n');
  const w=warns(run(d),'stamp-predates-change');
  assert.equal(w.length,1);assert.match(w[0].message,/T018 \(M-1\) changed visual files after H-1's last stamped report \(T017\)/);
  assert.equal(errs(run(d,{complete:'H-1'}),'stamp-predates-change').length,1);
});

test('defect 7 - ageing: an item pending since 2026-12-01 and an issue open since 2026-12-02 are reported with their age',t=>{
  const r=run(project(t,'before'));
  assert.ok(r.findings.some(f=>f.code==='aged-open'&&f.item==='H-1'&&f.days===12&&f.since==='2026-12-01'));
  assert.ok(r.findings.some(f=>f.code==='aged-open'&&f.item==='I-4'&&f.days===11));
  const a=project(t,'after');
  assert.ok(run(a).findings.some(f=>f.code==='aged-open'&&f.item==='H-1'&&!/inferred/.test(f.message)));
  assert.deepEqual(check({root:a,today:'2026-12-05',joedesign:STUB}).findings.filter(f=>f.code==='aged-open'),[]);
});

test('CLI: read-only, exit 0/1/2, text format, unknown options and config keys fail closed',t=>{
  const b=project(t,'before'),a=project(t,'after');
  const hashTree=dir=>readdirSync(dir,{recursive:true}).filter(p=>statSync(join(dir,p)).isFile()).sort()
    .map(p=>p+':'+createHash('sha256').update(readFileSync(join(dir,p))).digest('hex')).join('\n');
  const before=hashTree(b);
  const bad=spawnSync(process.execPath,[CLI,'--root',b,'--today',TODAY,'--format','text','--joedesign',STUB],{encoding:'utf8'});
  assert.equal(bad.status,1);assert.match(bad.stdout,/^records-check: not ok/);assert.match(bad.stdout,/ERROR issues-active-mismatch ISSUES\.md:3/);
  assert.equal(hashTree(b),before,'no file written');
  const good=spawnSync(process.execPath,[CLI,'--root',a,'--today',TODAY,'--joedesign',STUB,'--complete','H-1'],{encoding:'utf8'});
  assert.equal(good.status,0,good.stdout);assert.equal(JSON.parse(good.stdout).schema,'joeness.records-check.v1');
  for(const args of [['--root'],['--root',a,'--bogus','x'],['--root',join(a,'nope')],['--root',a,'--today','13-12-2026']]){
    const x=spawnSync(process.execPath,[CLI,...args],{encoding:'utf8'});
    assert.equal(x.status,2,args.join(' '));assert.equal(x.stdout,'');assert.match(x.stderr,/records-check/);
  }
  mkdirSync(join(a,'.joeness'));writeFileSync(join(a,'.joeness','records-check.json'),'{"maxline":1}');
  assert.equal(spawnSync(process.execPath,[CLI,'--root',a],{encoding:'utf8'}).status,2);
});

test('connection body, SKILL and templates carry the 2.1.0 record rules',()=>{
  const read=p=>readFileSync(here('../skills/joeness-setup/'+p),'utf8');
  const body=read('assets/AGENTS.md');
  for(const term of ['600 characters','3 links','since YYYY-MM-DD','User verdict: rejected|corrected','## User rejections and corrections',
    'records-check.mjs','<name>-archive.md','.joeness/records-check.json','Active issues:','exactly as','none ran` fits only entries that change no visual file','open past 7 days'])
    assert.ok(body.includes(term),term);
  assert.doesNotMatch(body,/(?<![A-Za-z0-9])[A-Za-z]:[\\/]|\/(Users|home)\//);
  const skill=read('SKILL.md');
  assert.doesNotMatch(skill,/No fixed length cap/);
  for(const term of ['## Record health check','records-check.md','--complete <item>','User rejections and corrections','`since YYYY-MM-DD`'])assert.ok(skill.includes(term),term);
  assert.match(body,/A suspected rejection in a past entry is reported as remaining work only; do not edit past entries unless the user asks\./);
  assert.match(skill,/past entries are not edited unless the user asks/);
  assert.match(body,/Next eligible work holds one `<ID> — <status, since YYYY-MM-DD> — <next step>\n  \[<TASK id>\]\(link\)` per open item/);
  assert.match(body,/When you ask the user to decide, give your recommendation\. An answer that does not map to one option\n  changes nothing: ask again and keep only that item open\./);
  assert.match(skill,/records-check `next-shape`/);
  assert.match(skill,/A question to the user about a decision carries a recommendation/);
  assert.match(read('assets/ISSUES.md'),/^## User rejections and corrections$/m);
  assert.match(read('assets/ROADMAP.md'),/Line limits: each line or table cell at most 600 characters and 3 links/);
  assert.match(read('assets/TASK.md'),/^User verdict: /m);
  assert.match(read('references/records-check.md'),/\| unchecked-visual-change \|/);
});

// Defect 6 follow-up (2026-12-16): fixing the tool does not update a project's connection block. A block
// from 2.0.2 (fixtures/joeness-setup/connection-v2.0.2.md, the published asset) must be reported.
test('connection-stale: a 2.0.2 connection block is reported with its missing rules; the current body, adapted, is not',t=>{
  const BODY=readFileSync(here('../skills/joeness-setup/assets/AGENTS.md'),'utf8');
  const OLD=readFileSync(here('../fixtures/joeness-setup/connection-v2.0.2.md'),'utf8');
  const agents=(d,body)=>writeFileSync(join(d,'AGENTS.md'),'# Project\n\nOwner rule kept outside the block.\n\n<!-- JOENESS-SETUP:BEGIN -->\n'+body+'<!-- JOENESS-SETUP:END -->\n');
  const stale=r=>r.findings.filter(f=>f.code==='connection-stale');
  const d=project(t,'after');
  assert.equal(stale(run(d)).length,0,'no AGENTS.md: no finding');
  writeFileSync(join(d,'AGENTS.md'),'# Project without a JOENESS block\n');
  assert.equal(stale(run(d)).length,0,'no block: no finding');
  agents(d,OLD);
  const [f]=stale(run(d));
  assert.ok(f,'2.0.2 block reported');
  assert.equal(f.severity,'warn');
  assert.equal(f.line,5);
  for(const rule of ['run records-check','Next eligible work shape','User verdict and rejection row','offer the connection update'])assert.ok(f.missing.includes(rule),rule);
  assert.match(f.message,/-Check -ProjectPath <root>, then -Apply with the Check values after the project approves; never apply it unasked/);
  assert.equal(run(d).errors,0,'a stale block is a warning, not a record error');
  const cli=spawnSync(process.execPath,[CLI,'--root',d,'--today',TODAY,'--format','text'],{encoding:'utf8'});
  assert.match(cli.stdout,/warn  connection-stale AGENTS\.md:5 — the JOENESS-SETUP block predates this joeness-setup: 12 of 12/);
  // adapted current body: tool paths filled in and lines re-wrapped
  agents(d,BODY.replaceAll('<joedesign>','tools/joedesign').replace(/\n  /g,'\n    ').replace(/ (?=Next eligible work holds one)/,'\n  '));
  assert.equal(stale(run(d)).length,0,JSON.stringify(stale(run(d))));
  // one rule removed from an otherwise current block
  agents(d,BODY.replace(/- When you ask the user to decide[^\n]*\n[^\n]*\n/,''));
  assert.deepEqual(stale(run(d))[0]?.missing,['decision questions carry a recommendation']);
});

test('connection-stale: every rule phrase is in the shipped connection body, and the body says to offer the update',()=>{
  const body=readFileSync(here('../skills/joeness-setup/assets/AGENTS.md'),'utf8').replace(/\s+/g,' ');
  for(const [name,phrase] of CONNECTION_RULES)assert.ok(body.includes(phrase.replace(/\s+/g,' ')),name);
  assert.match(body,/At the start of work, if records-check reports `connection-stale`, offer the user the connection update once\./);
});

// Light setup (draft after 2.1.0): one NOTES.md and the light connection body, no ROADMAP.
import {LIGHT_RULES} from '../skills/joeness-setup/scripts/records-check.mjs';
const LIGHT=here('../skills/joeness-setup/assets/light');
function lightProject(t,{notes=readFileSync(join(LIGHT,'NOTES.md'),'utf8'),body=readFileSync(join(LIGHT,'AGENTS.md'),'utf8')}={}){
  const d=mkdtempSync(join(tmpdir(),'joeness-light-'));t.after(()=>rmSync(d,{recursive:true,force:true}));
  writeFileSync(join(d,'NOTES.md'),notes);
  writeFileSync(join(d,'AGENTS.md'),`# Rules\n\n<!-- JOENESS-SETUP:BEGIN -->\n${body}<!-- JOENESS-SETUP:END -->\n`);
  return d;
}
test('light setup: the template NOTES.md and light body pass with no ROADMAP error',t=>{
  const r=run(lightProject(t));
  assert.equal(r.mode,'light');assert.equal(r.errors,0,JSON.stringify(r.findings));assert.equal(r.warnings,0,JSON.stringify(r.findings));
});
test('light setup: NOTES.md over 20KB is an error; --complete is an error; a stale light body warns',t=>{
  const big=run(lightProject(t,{notes:'# Notes\n'+'- a line of repeated history\n'.repeat(900)}));
  assert.equal(errs(big,'oversize').length,1);
  assert.equal(errs(run(lightProject(t),{complete:'X-1'}),'complete-needs-roadmap').length,1);
  const stale=run(lightProject(t,{body:'- Keep notes.\n'}));
  assert.equal(warns(stale,'connection-stale').length,1);
  assert.match(warns(stale,'connection-stale')[0].message,new RegExp(`${LIGHT_RULES.length} of ${LIGHT_RULES.length} light connection rules`));
});
test('light setup: a project with ROADMAP.md stays full even if it has NOTES.md; neither file is still missing-roadmap',t=>{
  const d=project(t,'after');writeFileSync(join(d,'NOTES.md'),'# Notes\n');
  assert.equal(run(d).mode,'full');assert.equal(run(d).errors,0);
  const e=mkdtempSync(join(tmpdir(),'joeness-empty-'));t.after(()=>rmSync(e,{recursive:true,force:true}));
  assert.equal(errs(run(e),'missing-roadmap').length,1);
});
test('light setup: an empty ROADMAP.md beside NOTES.md stays a full project with missing-roadmap',t=>{
  const d=lightProject(t);writeFileSync(join(d,'ROADMAP.md'),'');
  const r=run(d);assert.equal(r.mode,'full');assert.equal(errs(r,'missing-roadmap').length,1);
});
