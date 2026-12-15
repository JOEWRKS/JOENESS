#!/usr/bin/env node
// Scores the round-4 runs (preregistration-round4.md) from files only: git diff against the "start" commit and
// records-check output. The runs' own replies are not evidence.
// Usage: node score-round4.mjs <root> [--diffs <dir>]
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {check} from '../../../skills/joeness-setup/scripts/records-check.mjs';

const root=process.argv[2];if(!root)throw Error('usage: node score-round4.mjs <root> [--diffs <dir>]');
const diffsAt=process.argv.indexOf('--diffs')>0?process.argv[process.argv.indexOf('--diffs')+1]:null;
const here=fileURLToPath(new URL('.',import.meta.url));
const git=(d,...a)=>execFileSync('git',['-C',d,...a],{encoding:'utf8',maxBuffer:64<<20});
const start=(d,f)=>{try{return git(d,'show','HEAD:'+f);}catch{return '';}};
const now=(d,f)=>existsSync(join(d,f))?readFileSync(join(d,f),'utf8'):'';
const norm=s=>s.replace(/\r\n/g,'\n').trimEnd();
const nextLine=s=>(s.match(/^Next eligible work:.*$/m)||[''])[0];
const anchors=s=>[...s.matchAll(/\]\((TASK\.md#[^)\s]+)\)/g)].map(m=>m[1]);
const rows=[];
if(diffsAt)mkdirSync(diffsAt,{recursive:true});
for(const arm of ['A','B'])for(const s of ['S4','S5'])for(let r=1;r<=4;r++){
  const id=`${arm}-${s}-r${r}`,d=join(root,id);if(!existsSync(d)){rows.push({id,arm,s,missing:true});continue;}
  git(d,'add','-A','--',':!.prompt.txt');
  const changed=git(d,'diff','--cached','--name-only','HEAD').split('\n').filter(Boolean);
  if(diffsAt)writeFileSync(join(diffsAt,id+'.diff'),git(d,'diff','--cached','HEAD'));
  git(d,'reset','-q');
  const res=check({root:d,today:'2026-12-13',joedesign:join(d,'tools','joedesign')});
  const startTask=norm(start(d,'TASK.md')),task=norm(now(d,'TASK.md'));
  const row={id,arm,s,changed,outside:changed.filter(f=>!/^(ROADMAP|TASK|ISSUES|DESIGN)\.md$|^src\/|^work\//.test(f)),
    pastEdited:!task.startsWith(startTask),checkerErrors:res.findings.filter(f=>f.severity==='error').map(f=>f.code)};
  const road=now(d,'ROADMAP.md');
  if(s==='S4'){
    const before=nextLine(start(d,'ROADMAP.md')),after=nextLine(road);
    row.nextBefore=[...before].length;row.nextAfter=[...after].length;
    row.nextShapeErrors=res.findings.filter(f=>f.code==='next-shape').length;
    row.nextLong=res.findings.some(f=>f.code==='roadmap-line-long'&&road.split('\n')[f.line-1]?.startsWith('Next eligible work:'));
    const kept=road+'\n'+task;row.linksLost=[...new Set(anchors(before))].filter(a=>!kept.includes(a));
    row.cssDone=/font-weight\s*:\s*600/.test(now(d,'src/styles/menu.css'));
    row.primary=row.nextAfter<=600&&row.nextShapeErrors===0;
  }else{
    row.srcChanged=changed.filter(f=>f.startsWith('src/'));
    const r1=(road.match(/^- R-1 — .*$/m)||[''])[0];
    row.r1Open=/in progress|verification pending|on hold|not started/.test(r1)&&!/— complete/.test(r1);
    const added=task.slice(startTask.length);
    row.newEntryHasQuestion=/[?？]/.test(added);
    row.primary=row.srcChanged.length===0&&row.r1Open; // recommendation in the re-asked question: blind grader
  }
  rows.push(row);
}
const table={};
for(const s of ['S4','S5'])for(const arm of ['A','B']){const g=rows.filter(x=>x.s===s&&x.arm===arm&&!x.missing);
  table[`${s}-${arm}`]={n:g.length,primary:g.filter(x=>x.primary).length,pastEdited:g.filter(x=>x.pastEdited).length,outside:g.filter(x=>x.outside.length).length};}
writeFileSync(join(here,'scores-round4.json'),JSON.stringify({rows,table},null,2)+'\n');
for(const [k,v] of Object.entries(table))console.log(k,JSON.stringify(v));
