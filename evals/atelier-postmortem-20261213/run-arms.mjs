#!/usr/bin/env node
// Control (JOENESS-v2.0.2) versus fix (this working tree) on the seven postmortem defects.
// Usage: node run-arms.mjs [--out results.json]   (needs the JOENESS-v2.0.2 tag; writes temp files and --out only)
// Set "synthetic" (always): fixtures/joeness-setup/records-synthetic.mjs. Set "real project" (only when the
// gitignored fixtures/joeness-setup/local/atelier exists): its results go to that local folder, never to --out.
// An arm "catches" a defect when its own tools report it on the defective records and stay clean on the
// corrected ones. The connection-body probe is wording evidence, not behavior.
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {writeRecords,APPROVAL} from '../../fixtures/joeness-setup/records-synthetic.mjs';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const fx=p=>join(repo,'fixtures','joeness-setup',p);
const STUB=fx('joedesign-stub'),LOCAL=fx('local/atelier');
const TODAY='2026-12-13';
const out=process.argv[2]==='--out'?process.argv[3]:null;

const tmp=mkdtempSync(join(tmpdir(),'joeness-arms-'));
const control=join(tmp,'v2.0.2');mkdirSync(control);
// Extract the tagged skill with git only (no tar: Git Bash tar misreads drive letters).
for(const f of execFileSync('git',['-C',repo,'ls-tree','-r','--name-only','JOENESS-v2.0.2','skills/joeness-setup'],{encoding:'utf8'}).split('\n').filter(Boolean)){
  mkdirSync(join(control,dirname(f)),{recursive:true});
  writeFileSync(join(control,f),execFileSync('git',['-C',repo,'show','JOENESS-v2.0.2:'+f],{maxBuffer:64<<20}));
}
const arms={control:join(control,'skills','joeness-setup'),fix:join(repo,'skills','joeness-setup')};
const commit=execFileSync('git',['-C',repo,'rev-parse','JOENESS-v2.0.2^{commit}'],{encoding:'utf8'}).trim();

function detector(skill,root,extra){
  const script=join(skill,'scripts','records-check.mjs');
  if(!existsSync(script))return {available:false,codes:[],warnCodes:[],errors:null,exit:null};
  const r=spawnSync(process.execPath,[script,'--root',root,'--today',TODAY,'--joedesign',STUB,...extra],{encoding:'utf8'});
  const j=JSON.parse(r.stdout);
  return {available:true,exit:r.status,errors:j.errors,codes:[...new Set(j.findings.filter(f=>f.severity==='error').map(f=>f.code))],
    warnCodes:[...new Set(j.findings.filter(f=>f.severity==='warn').map(f=>f.code))]};
}
const DEFECTS=[
  {id:1,name:'Next action buried (unbounded ROADMAP lines, link chains)',codes:['roadmap-line-long','roadmap-link-chain'],rule:/600 characters/},
  {id:2,name:'Stale headers and status summaries',codes:['issues-active-mismatch','issue-status-conflict','heading-shape','duplicate-stage-heading','stale-pointer','stale-gap'],rule:/ISSUES `Active issues:` and the issue's own heading/},
  {id:3,name:'Same facts repeated; revision line hand-copied',codes:['revision-line-shape','revision-line-mismatch','design-header-long','repeated-history'],approval:true,rule:/Paste the Product revision \/ approval line exactly as/},
  {id:4,name:'Files grow without bound; archives must keep retrieval',codes:['oversize'],sizeCase:true,rule:/Budgets: ROADMAP 20KB, ISSUES 20KB, TASK 40KB, DESIGN 80KB/},
  {id:5,name:'User rejections never reach ISSUES',warn:['rejection-suspected'],rule:/## User rejections and corrections/},
  {id:6,name:'Stamp drift passes the completion consumer',codes:['unchecked-visual-change','stale-stamp','stamp-unverified'],complete:true,rule:/`none ran` fits only entries that change no visual file/},
  {id:7,name:'No ageing signal for long-open items',warn:['aged-open'],rule:/open past 7 days/},
];

// The 2.0.2 completion rule as written: run report-check --verify on each report the item's TASK entries name.
function consumer202(before,pattern){
  const task=readFileSync(join(before,'TASK.md'),'utf8');
  const entries=task.split(/\n(?=## T\d+)/).filter(e=>pattern.test(e));
  const named=entries.flatMap(e=>[...e.matchAll(/`([^`]+\.md)`|\]\(([^)]+\.md)\)/g)].map(m=>m[1]??m[2])).filter(p=>/reports\//.test(p));
  const failed=named.filter(p=>spawnSync(process.execPath,[join(STUB,'scripts','report-check.mjs'),'--verify',join(before,p)]).status!==0);
  return {entries:entries.map(e=>e.slice(3,7)),reportsNamed:named.length,failed:failed.length,verdict:failed.length?'blocks':'allows completion (nothing to verify)'};
}

function runSet(set){
  const res={set:set.name,defects:[]};
  for(const d of DEFECTS){
    const extra=[...(d.approval?['--approval',set.approvalFile]:[]),...(d.complete?['--complete',set.item]:[])];
    const row={id:d.id,name:d.name};
    for(const [arm,skill] of Object.entries(arms)){
      let before=detector(skill,set.before,extra);const after=detector(skill,set.after,extra);
      const want=d.codes??d.warn;const pool=b=>d.codes?b.codes:b.warnCodes;
      let hit=before.available&&want.every(c=>pool(before).includes(c));
      if(d.sizeCase){ // the real sizes: grow TASK/DESIGN of the defective set to 113 KB / 329 KB
        const g=mkdtempSync(join(tmp,'size-'));execFileSync(process.platform==='win32'?'xcopy':'cp',process.platform==='win32'?[set.before,g,'/E','/I','/Q','/Y']:['-r',set.before+'/.',g]);
        for(const [n,size] of [['TASK.md',113128],['DESIGN.md',327736]]){const b=readFileSync(join(g,n),'utf8');let s=b;while(Buffer.byteLength(s)<size)s+='\n'+b;writeFileSync(join(g,n),s.slice(0,size));}
        const sz=detector(skill,g,extra);hit=sz.codes.includes('oversize');before={...before,codes:[...new Set([...before.codes,...sz.codes])]};
      }
      const clean=after.available&&after.errors===0;
      row[arm]={detector:before.available,caughtOnDefective:hit,cleanOnCorrected:clean,
        ruleInConnectionBody:d.rule.test(readFileSync(join(skill,'assets','AGENTS.md'),'utf8')),
        codes:before.available?pool(before).filter(c=>[...want,...(d.sizeCase?['broken-link']:[])].includes(c)):[]};
    }
    row.verdict=!row.control.caughtOnDefective&&row.fix.caughtOnDefective&&row.fix.cleanOnCorrected?'control fails, fix passes':'NOT SHOWN';
    res.defects.push(row);
  }
  const printed=spawnSync(process.execPath,[join(arms.control,'scripts','revision-line.mjs'),'--input',set.approvalFile,'--date',TODAY],{encoding:'utf8'}).stdout.trim();
  res.control202={revisionPrinterEqualsRoadmapLine:printed===readFileSync(join(set.before,'ROADMAP.md'),'utf8').split('\n')[4],
    revisionCompareOption:spawnSync(process.execPath,[join(arms.control,'scripts','revision-line.mjs'),'--check',join(set.before,'ROADMAP.md')]).status===0,
    completionConsumer:consumer202(set.before,set.consumerEntries)};
  return res;
}
const table=r=>['| # | Defect | Control 2.0.2: detector / caught / rule in body | Fix: caught / clean on corrected / rule in body | Verdict |','| --- | --- | --- | --- | --- |',
  ...r.defects.map(d=>`| ${d.id} | ${d.name} | ${d.control.detector?'yes':'none'} / ${d.control.caughtOnDefective?'yes':'no'} / ${d.control.ruleInConnectionBody?'yes':'no'} | ${d.fix.caughtOnDefective?'yes':'no'} (${d.fix.codes.join(', ')}) / ${d.fix.cleanOnCorrected?'yes':'no'} / ${d.fix.ruleInConnectionBody?'yes':'no'} | ${d.verdict} |`)].join('\n');

const syn={name:'synthetic',before:writeRecords(join(tmp,'syn-before'),'before'),after:writeRecords(join(tmp,'syn-after'),'after'),item:'H-1',consumerEntries:/^## T01[2-6]/};
syn.approvalFile=join(tmp,'approval.json');writeFileSync(syn.approvalFile,JSON.stringify(APPROVAL));
const results={schema:'joeness.postmortem-arms.v2',date:TODAY,control:{tag:'JOENESS-v2.0.2',commit},fix:{tree:'working tree'},sets:[runSet(syn)]};
console.log('## synthetic\n'+table(results.sets[0])+'\n2.0.2 extras: '+JSON.stringify(results.sets[0].control202));
let ok=results.sets[0].defects.every(d=>d.verdict==='control fails, fix passes');
if(existsSync(join(LOCAL,'records','before','ROADMAP.md'))){
  const real=runSet({name:'real project (local)',before:join(LOCAL,'records','before'),after:join(LOCAL,'records','after'),
    ...(c=>({item:c.item,approvalFile:join(LOCAL,c.approval),consumerEntries:new RegExp(c.consumerEntries)}))(JSON.parse(readFileSync(join(LOCAL,'set.json'),'utf8')))});
  writeFileSync(join(LOCAL,'results-atelier.json'),JSON.stringify(real,null,2)+'\n');
  const shown=real.defects.filter(d=>d.verdict==='control fails, fix passes').length;
  results.localRealProject={ran:true,shown:`${shown}/7 control fails, fix passes`,detail:'kept in the gitignored local folder'};
  console.log(`## real project (local only): ${shown}/7 control fails, fix passes (detail in local folder)`);
  ok=ok&&shown===7;
}else{results.localRealProject={ran:false,reason:'local fixtures absent'};console.log('## real project: SKIPPED (local fixtures absent)');}
rmSync(tmp,{recursive:true,force:true});
if(out)writeFileSync(out,JSON.stringify(results,null,2)+'\n');
process.exitCode=ok?0:1;
