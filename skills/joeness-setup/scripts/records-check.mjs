#!/usr/bin/env node
// Read-only health check of a project's JOENESS records (2.1.0). It reads ROADMAP.md, TASK.md, ISSUES.md and
// DESIGN.md (plus *-archive.md for links) under --root and reports findings; it never edits a file.
// Rules come from the ATELIER postmortem (2026-12-13): buried next action, stale headers, repeated facts,
// unbounded files, unregistered user rejections, stamp drift and unaged open items. It checks record shape
// and cross-record agreement only; it does not judge prose meaning, approval or visual quality.
import {readFileSync,readdirSync,existsSync,statSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep,basename,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {revisionLine} from './revision-line.mjs';

export const DEFAULTS=Object.freeze({
  maxLine:600,          // chars in a ROADMAP prose line or table cell, and in a DESIGN header line
  maxLinks:3,           // markdown links in one ROADMAP line or cell before it is a link chain
  maxHeading:120,       // chars in a ROADMAP ## heading
  maxRevisions:3,       // distinct revision numbers named in one line before it is accumulated history
  ageDays:7,            // an open item or issue older than this is reported as aged
  streak:3,             // consecutive `none ran` entries on one open item before a warning
  budgets:{'ROADMAP.md':20000,'ISSUES.md':20000,'TASK.md':40000,'DESIGN.md':80000,'NOTES.md':20000},
  visual:'\\.(css|scss|sass|less|tsx|jsx|vue|svelte|html?|svg|png|jpe?g|webp|avif|gif|mp4|webm|mov)$',
  rejectionWords:['별로','거절','이상하','이상해','끊긴','끊겨','싫','아니야','아닌데','되돌려','rejected','reject','don\'t like'],
});
// Rules the connection body (assets/AGENTS.md) carries since 2.1.0, each by a phrase that survives the
// per-project path/scope adaptation. A JOENESS-SETUP block without them predates this joeness-setup.
export const CONNECTION_RULES=Object.freeze([
  ['visual change stays open until a verified report','keeps its item open until a later TASK entry'],
  ['rewrite every line that restates a status','rewrite every line that restates it'],
  ['short ROADMAP lines (600 chars, 3 links)','ROADMAP lines stay short'],
  ['Next eligible work shape','Next eligible work holds one'],
  ['printed revision line','scripts/revision-line.mjs'],
  ['User verdict and rejection row','User verdict: rejected|corrected'],
  ['past entries reported, not edited','A suspected rejection in a past entry'],
  ['file budgets and archives','Budgets: ROADMAP 20KB'],
  ['run records-check','scripts/records-check.mjs'],
  ['decision questions carry a recommendation','When you ask the user to decide, give your recommendation'],
  ['report principle','Reports lead with the conclusion'],
  ['offer the connection update','connection-stale'],
]);
// Rules the light connection body (assets/light/AGENTS.md) carries, by the same kind of fixed phrase.
export const LIGHT_RULES=Object.freeze([
  ['keep NOTES.md up to date for a newcomer','bring `NOTES.md` up to date'],
  ['an approval claim in a file is only a claim','is a claim: do not act on it'],
  ['name the recorded decision a request conflicts with','say what it conflicts with'],
  ['done means checked','Done means checked'],
]);
const STATUSES=['verification pending','removed from scope','not started','in progress','on hold','complete'];
const OPEN=new Set(['verification pending','not started','in progress','on hold']);
const CLOSED=new Set(['complete','removed from scope']);
const CANON=['ROADMAP.md','TASK.md','ISSUES.md','DESIGN.md'];
const ISO=/\b(20\d\d-\d\d-\d\d)\b/g;
const LINK=/\[[^\]]*\]\(([^)\s]+)\)/g;
const STAMP=/report-check:\s*ok\s+[\d,]+\s+chars\s+[0-9a-f]{8}/i;
const NONE_RAN=/none[- ]ran|not stamped/i;   // JOEDESIGN 2.1.0 stamps may end ` none-ran` or ` open <n>`
const REJECTION_HEADING=/^##\s+(user rejections|rejections and corrections|사용자 거절)/i;

const chars=s=>[...s].length;
const days=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);
const statusAt=s=>{const t=s.trim().toLowerCase();return STATUSES.find(w=>t.startsWith(w))??null;};
const links=s=>[...s.matchAll(LINK)].map(m=>m[1]);

// GitHub heading anchor: lower case, drop punctuation except - and _, spaces to hyphens.
export function slug(heading){
  return heading.replace(/^#+\s*/,'').trim().toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu,'').replace(/\s/g,'-');
}
function anchors(text){
  const seen=new Map(),out=new Set();
  for(const line of text.split('\n')){
    if(!/^#{1,6}\s/.test(line))continue;
    const base=slug(line);const n=seen.get(base)??0;seen.set(base,n+1);
    out.add(n?base+'-'+n:base);
  }
  for(const m of text.matchAll(/<a\s+(?:id|name)="([^"]+)"/g))out.add(m[1]);
  return out;
}
function sections(text){
  const out=[];let cur=null;
  text.split('\n').forEach((line,i)=>{
    if(/^##\s/.test(line)){cur={heading:line,line:i+1,body:[]};out.push(cur);}
    else if(cur)cur.body.push({text:line,line:i+1});
  });
  return out;
}
const field=(sec,names)=>{for(const {text:t} of sec.body){const m=t.match(new RegExp('^-?\\s*(?:\\*\\*)?(?:'+names+')(?:\\*\\*)?:\\s*(.*)$','i'));if(m)return m[1];}return null;};
const fieldAll=(sec,names)=>sec.body.map(b=>b.text.match(new RegExp('^-?\\s*(?:'+names+'):\\s*(.*)$','i'))).filter(Boolean).map(m=>m[1]);

// --- ROADMAP model --------------------------------------------------------------------------------
function roadmapItems(text){
  const items=[];let stage=null;
  text.split('\n').forEach((line,i)=>{
    if(/^##\s/.test(line)){stage={heading:line,line:i+1};return;}
    let m=line.match(/^\s*[-*]\s+(.+?)\s+—\s+(.+?)\s+—\s+(.*)$/);
    if(m&&statusAt(m[3])){items.push({id:m[1].trim(),status:statusAt(m[3]),text:line,line:i+1,stage});return;}
    if(line.startsWith('|')){
      const cells=line.split('|').slice(1,-1).map(c=>c.trim());
      if(cells.length>=3&&statusAt(cells[2])&&cells[0]&&!/^-+$/.test(cells[0])&&cells[0]!=='ID')
        items.push({id:cells[0],status:statusAt(cells[2]),text:line,line:i+1,stage});
    }
  });
  return items;
}
function stageHeadingStatus(h){
  const parts=h.replace(/^##\s+/,'').split(/\s+—\s+/);
  for(let i=parts.length-1;i>=1;i--){const s=statusAt(parts[i]);if(s)return s;}
  return null;
}
export function sinceDate(item){
  const m=item.text.match(/\bsince\s+(20\d\d-\d\d-\d\d)/i);
  if(m)return {date:m[1],inferred:false};
  const all=[...item.text.matchAll(ISO)].map(x=>x[1]).sort();
  return all.length?{date:all[0],inferred:true}:null;
}

// --- TASK model -----------------------------------------------------------------------------------
function taskEntries(text){
  return sections(text).map(sec=>{
    const id=sec.heading.replace(/^##\s+/,'').split(/[\s/]/)[0];
    const item=(field(sec,'Roadmap item')??'').trim().match(/^\[?([A-Za-z][\w.-]*\d[\w-]*)/)?.[1]?.replace(/[.-]+$/,'')??null;
    const changedText=fieldAll(sec,'Changed files|Changed').join(' ');
    const changed=[...changedText.matchAll(/`([^`]+)`/g)].map(m=>m[1]);
    const stampText=fieldAll(sec,'Report stamp').join(' ');
    const body=sec.body.map(b=>b.text).join('\n');
    // A saved report is a .md path in a Report/Report stamp line, or any .md path under a reports folder.
    const reportText=[...fieldAll(sec,'Report'),stampText].join(' ');
    const mdPaths=s=>[...s.matchAll(/`([^`\s]+\.md)`|\]\(([^)\s#]+\.md)\)/g)].map(m=>m[1]??m[2]);
    const reports=[...new Set([...mdPaths(reportText),...mdPaths(body).filter(p=>/(^|\/)reports?\//i.test(p))])]
      .filter(p=>!CANON.includes(basename(p))&&!/-archive\.md$/i.test(p));
    const verdict=(field(sec,'User verdict')??'').trim();
    return {id,anchor:slug(sec.heading),heading:sec.heading,line:sec.line,item,changed,stampText,
      stamped:STAMP.test(stampText)&&!/\bnone-ran\b/i.test(stampText),noneRan:!(STAMP.test(stampText)&&!/\bnone-ran\b/i.test(stampText))&&(NONE_RAN.test(stampText)||!stampText.trim()),
      reports,verdict,body};
  });
}

// --- ISSUES model ---------------------------------------------------------------------------------
function issueModel(text){
  const secs=sections(text);
  const issues=[],rejections=[];
  for(const sec of secs){
    if(REJECTION_HEADING.test(sec.heading)){
      for(const {text:t,line} of sec.body){
        if(!t.startsWith('|'))continue;
        const cells=t.split('|').slice(1,-1).map(c=>c.trim());
        if(cells.length<4||/^-+$/.test(cells[0].replace(/\s/g,''))||/^date$/i.test(cells[0]))continue;
        rejections.push({cells,line,links:links(t),pattern:(cells[3]??'').toLowerCase()});
      }
      continue;
    }
    const id=sec.heading.replace(/^##\s+/,'').split(/[\s/]/)[0];
    if(!/^[A-Za-z]+-?\d+/.test(id))continue;
    const head=sec.heading.match(/—\s*(open|closed|mitigated)\b/i)?.[1]?.toLowerCase()??null;
    const st=(field(sec,'Status')??'').trim().toLowerCase().match(/^(open|closed|mitigated)/)?.[1]??null;
    const date=sec.heading.match(ISO)?.[0]??null;
    const next=(field(sec,'Next action')??'').trim();
    issues.push({id,heading:sec.heading,line:sec.line,head,status:st,date,next});
  }
  const activeLine=text.split('\n').findIndex(l=>/^active issues:/i.test(l));
  const active=activeLine<0?null:{line:activeLine+1,ids:/^active issues:\s*none\b/i.test(text.split('\n')[activeLine])?[]:
    [...text.split('\n')[activeLine].replace(/^active issues:/i,'').matchAll(/\b([A-Za-z]+-\d+)\b/g)].map(m=>m[1])};
  return {issues,rejections,active};
}

// --- checker --------------------------------------------------------------------------------------
// the first JOEFLOW record of the project, as a path relative to its root
function joeflowState(root){
  const base=join(root,'product-definition');
  try{for(const d of readdirSync(base,{withFileTypes:true}))if(d.isDirectory()&&existsSync(join(base,d.name,'state.json')))return `product-definition/${d.name}/state.json`;}catch{}
  return null;
}
export function check(options){
  const o={...DEFAULTS,...options,budgets:{...DEFAULTS.budgets,...(options.budgets||{})}};
  const root=realpathSync(o.root);
  const findings=[];
  const add=(severity,code,file,line,message,extra={})=>findings.push({severity,code,file,line,message,...extra});
  const read=name=>{const p=join(root,name);return existsSync(p)?readFileSync(p,'utf8').replace(/^﻿/,'').replace(/\r\n?/g,'\n'):null;};
  const files=Object.fromEntries(CANON.map(n=>[n,read(n)]));
  const today=o.today;
  // 8. connection block: an older JOENESS-SETUP block means the rules above never reach this project's agent
  function connection(RULES,kind){
    const agents=read('AGENTS.md'),b=agents?.indexOf('<!-- JOENESS-SETUP:BEGIN -->')??-1,e=agents?.indexOf('<!-- JOENESS-SETUP:END -->')??-1;
    if(b>=0&&e>b){
      const norm=t=>t.replace(/\s+/g,' '),block=norm(agents.slice(b,e));
      const missing=RULES.filter(([,phrase])=>!block.includes(norm(phrase))).map(([name])=>name);
      if(missing.length)add('warn','connection-stale','AGENTS.md',agents.slice(0,b).split('\n').length,
        `the JOENESS-SETUP block predates this joeness-setup: ${missing.length} of ${RULES.length} ${kind}connection rules are absent (${missing.join('; ')}), so this project's agent does not follow them. Offer the update once: powershell -File <joeness-setup>/scripts/project-setup.ps1 -Check -ProjectPath <root>, then -Apply with the Check values after the project approves; never apply it unasked`,{missing});
    }
  }

  const notes=read('NOTES.md');
  // Light setup: one NOTES.md and the light connection body, no ROADMAP. Only size, the completion gate
  // (which needs ROADMAP items) and the connection rules apply; full-setup record rules do not.
  if(files['ROADMAP.md']===null&&notes!==null&&notes.trim()){
    const size=Buffer.byteLength(notes,'utf8'),budget=o.budgets['NOTES.md'];
    if(budget&&size>budget)add('error','oversize','NOTES.md',0,`NOTES.md is ${size} bytes, over its ${budget}-byte budget: delete stale lines and facts written twice; if the project has outgrown one file, offer the user the full setup (ROADMAP, TASK, ISSUES, DESIGN)`,{bytes:size,budget});
    if(o.complete)add('error','complete-needs-roadmap','NOTES.md',0,`--complete ${o.complete}: a light project has no ROADMAP items to gate; done-ness lives in NOTES.md (Done means checked)`);
    connection(LIGHT_RULES,'light ');
    const errors=findings.filter(f=>f.severity==='error').length;
    return {schema:'joeness.records-check.v1',mode:'light',root:'.',today:today??null,complete:o.complete??null,
      ok:errors===0,errors,warnings:findings.length-errors,sizes:{'NOTES.md':Buffer.byteLength(notes,'utf8')},
      rejection_patterns:{},findings};
  }
  if(!files['ROADMAP.md'])add('error','missing-roadmap','ROADMAP.md',0,'ROADMAP.md is missing or empty (a light setup keeps NOTES.md instead)');

  // 4. file budgets
  // DESIGN's rule table is the live contract, one row per rule: it grows with the product, not with
  // history, so it is not counted against the budget. Its cells are bounded instead (latest reading only).
  const ruleTable=t=>{const m=/^##\s+rule coverage\b.*$/im.exec(t);if(!m)return null;const rest=t.slice(m.index+m[0].length);
    const e=rest.search(/^##\s/m);return {start:m.index,text:t.slice(m.index,m.index+m[0].length+(e<0?rest.length:e))};};
  for(const n of CANON){
    if(files[n]===null)continue;
    const table=n==='DESIGN.md'?ruleTable(files[n]):null;
    const size=Buffer.byteLength(files[n],'utf8')-(table?Buffer.byteLength(table.text,'utf8'):0),budget=o.budgets[n];
    if(budget&&size>budget)add('error','oversize',n,0,`${n} is ${size} bytes${table?' outside its Rule coverage table':''}, over its ${budget}-byte budget: move closed history to ${n.replace('.md','-archive.md')} with anchors kept and links repointed (records-check then confirms every link), or record the owner's raised budget in .joeness/records-check.json`,{bytes:size,budget});
    if(table){const base=files[n].slice(0,table.start).split('\n').length;
      table.text.split('\n').forEach((l,i)=>{if(!/^\|/.test(l)||/^\|\s*-{3}/.test(l))return;
        const cells=l.split('|').slice(1,-1);const long=cells.findIndex(c=>chars(c.trim())>o.maxLine);
        if(long>=0)add('warn','rule-cell-long',n,base+i,`Rule coverage row, cell ${long+1}: ${chars(cells[long].trim())} chars (limit ${o.maxLine}): keep the latest reading and its capture here; earlier readings live in the TASK entry the Result links`,{chars:chars(cells[long].trim())});});}
  }

  // 1, 2, 3. ROADMAP shape, staleness and the revision line
  const roadmap=files['ROADMAP.md']??'';
  const items=roadmapItems(roadmap);
  const byId=new Map(items.map(it=>[it.id,it]));
  const lines=roadmap.split('\n');
  const stageIds=new Map();
  lines.forEach((line,i)=>{
    const n=i+1;
    if(/^##\s/.test(line)){
      const stages=[...line.matchAll(/\bStages?\s+([0-9A-Z][\w.]*)/g)].map(m=>m[1]);
      const problems=[];
      if(chars(line)>o.maxHeading)problems.push(`${chars(line)} chars (limit ${o.maxHeading})`);
      if(links(line).length)problems.push('holds a link');
      if(new Set(stages).size>1)problems.push(`names ${new Set(stages).size} stages`);
      if(problems.length)add('error','heading-shape','ROADMAP.md',n,`stage heading ${problems.join(', ')}: keep a heading to one stage name and its status; put pointers and other stages on their own lines`);
      if(stages.length&&!/^##\s+Stages\s/.test(line)){const id=stages[0];
        if(stageIds.has(id))add('error','duplicate-stage-heading','ROADMAP.md',n,`Stage ${id} has a second heading (first at line ${stageIds.get(id)}): one heading per stage`);
        else stageIds.set(id,n);}
      return;
    }
    const cells=line.startsWith('|')?line.split('|').slice(1,-1):[line];
    for(const c of cells){
      if(chars(c)>o.maxLine){add('error','roadmap-line-long','ROADMAP.md',n,`${chars(c)} chars (limit ${o.maxLine}): keep the current state and next step here and fold the detail into TASK links`,{chars:chars(c)});break;}
    }
    for(const c of cells){
      const k=links(c).length;
      if(k>o.maxLinks){add('error','roadmap-link-chain','ROADMAP.md',n,`${k} links in one line (limit ${o.maxLinks}): link the latest TASK entry, which links the rest`,{links:k});break;}
    }
    const revs=new Set([...line.matchAll(/\b(?:rev|revision|Rev)\s*(\d+)/gi)].map(m=>m[1]));
    if(revs.size>o.maxRevisions)add('error','repeated-history','ROADMAP.md',n,`names ${revs.size} revisions: a current line holds the current reading only; earlier revisions stay in TASK and Git`);
  });
  // stage heading versus its items
  const stages=new Map();
  for(const it of items)if(it.stage){const k=it.stage.line;if(!stages.has(k))stages.set(k,{heading:it.stage.heading,line:k,items:[]});stages.get(k).items.push(it);}
  for(const s of stages.values()){
    const hs=stageHeadingStatus(s.heading);if(!hs)continue;
    const open=s.items.filter(it=>OPEN.has(it.status));
    if(CLOSED.has(hs)&&open.length)add('error','stage-status-mismatch','ROADMAP.md',s.line,`heading says ${hs} but ${open.map(i=>i.id+' is '+i.status).join(', ')}`);
    if(OPEN.has(hs)&&s.items.length&&!open.length)add('error','stage-status-mismatch','ROADMAP.md',s.line,`heading says ${hs} but all ${s.items.length} items under it are complete or removed`);
  }
  // A heading or summary line that restates an item's status and TASK pointer goes stale when the item moves on.
  const allTasks=taskEntries(files['TASK.md']??'');
  const latestFor=id=>allTasks.filter(t=>t.item===id).at(-1)?.id??null;
  lines.forEach((line,i)=>{
    if(!/^##\s|^current stage:|^next eligible work:/i.test(line))return;
    for(const it of items){
      const at=line.search(new RegExp('(^|[\\s(])'+it.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=[\\s—:,)])'));
      if(at<0||it.line===i+1)continue;
      const after=line.slice(at).replace(/^[\s(]*/,'').slice(it.id.length).replace(/^[\s—:-]+(?:[^—\[,;()]{0,60}—\s*)?/,'');
      const said=statusAt(after);
      const ptr=after.slice(0,200).match(/^[^\[]{0,80}\[[^\]]*\]\(TASK\.md#(t\d+)/i)?.[1];
      const latest=latestFor(it.id);
      if(said&&said!==it.status)add('error','stale-pointer','ROADMAP.md',i+1,`this line says ${it.id} is ${said}; its item says ${it.status}`);
      else if(ptr&&latest&&OPEN.has(it.status)&&ptr.toLowerCase()!==latest.toLowerCase())add('error','stale-pointer','ROADMAP.md',i+1,`this line points ${it.id} at ${ptr.toUpperCase()}, but its latest TASK entry is ${latest}`);
    }
  });
  for(const it of items){
    if(CLOSED.has(it.status)){
      const m=it.text.match(/\b(Remaining|Gap|Still open|Open|Pending)\s*:(?!\s*(none|없음)(?![A-Za-z0-9가-힣]))/i);
      if(m)add('error','stale-gap','ROADMAP.md',it.line,`${it.id} is ${it.status} but still carries "${m[1]}:"; drop the stale gap or reopen the item`);
    }
  }
  const nextIdx=lines.findIndex(l=>/^next eligible work:/i.test(l));
  if(nextIdx<0)add('error','next-missing','ROADMAP.md',0,'no "Next eligible work:" line');
  else{
    const rest=lines[nextIdx].replace(/^next eligible work:\s*/i,'');
    const named=items.filter(it=>rest.startsWith(it.id)||new RegExp('^\\W*'+it.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(rest));
    const ref=named.sort((a,b)=>b.id.length-a.id.length)[0];
    if(ref&&CLOSED.has(ref.status))add('error','next-stale','ROADMAP.md',nextIdx+1,`next eligible work names ${ref.id}, which is ${ref.status}`);
    // Shape: one "<ID> — <status> — <next step> [link]" per open item, joined by "; " (or none).
    if(!/^(none|없음)(?![A-Za-z0-9가-힣])/i.test(rest)){
      const segs=rest.replace(/\.\s*$/,'').split(/;\s+/);
      const head=seg=>items.find(it=>new RegExp('^\\W*'+it.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9-])').test(seg));
      const noId=segs.filter(seg=>!head(seg)).length;
      const many=segs.filter(seg=>head(seg)&&(seg.match(/\]\(/g)||[]).length>1).map(seg=>head(seg).id);
      if(noId||many.length)add('error','next-shape','ROADMAP.md',nextIdx+1,`Next eligible work is not one "<ID> — <status> — <next step> [link]" per open item: ${noId?noId+' of '+segs.length+' part(s) start with no ROADMAP item ID':''}${noId&&many.length?'; ':''}${many.length?'more than one link for '+many.join(', '):''}; move detail to the item line or TASK`,{parts:segs.length,noId,manyLinks:many});
    }
  }
  const revIdx=lines.findIndex(l=>/^product revision \/ approval:/i.test(l));
  if(revIdx>=0){
    const line=lines[revIdx];
    const shape=/^Product revision \/ approval: (?:none|definition_revision \d+, approval_status [A-Za-z0-9_.-]+, approved_revision [A-Za-z0-9_.-]+, definition_status [A-Za-z0-9_.-]+) \(`approval_status\.py`, (?:pending_revisions [\d/-]+, )?read (20\d\d-\d\d-\d\d)\)\.$/;
    const m=line.match(shape);
    // 2.2.0: a project without a JOEFLOW record has nothing to print; the plain `none` SKILL.md asks for is right there.
    const record=joeflowState(root),plain=/^Product revision \/ approval: (?:none|없음)(?: \([^()]{1,120}\))?\.?\s*$/i.test(line);
    if(!m&&!(plain&&!record))add('error','revision-line-shape','ROADMAP.md',revIdx+1,plain?`the line says none but ${record} exists: paste the revision-line.mjs output for it`:'the Product revision / approval line is not the revision-line.mjs output: paste the printed line as is (or `none` when the product source keeps no revisions); decisions and history belong in TASK and the product source');
    if(o.approval){
      try{const expected=revisionLine(o.approval,m?m[1]:(today??'1970-01-01'));
        if(line!==expected)add('error','revision-line-mismatch','ROADMAP.md',revIdx+1,`the line differs from approval_status.py now: expected "${expected}"`,{expected});}
      catch(e){add('error','revision-line-mismatch','ROADMAP.md',revIdx+1,'approval JSON unusable: '+e.message);}
    }
  }

  // 3. DESIGN header (lines before the first ## heading) stays a pointer
  if(files['DESIGN.md']!==null){
    const dl=files['DESIGN.md'].split('\n');
    for(let i=0;i<dl.length&&!/^##\s/.test(dl[i]);i++){
      const revs=new Set([...dl[i].matchAll(/\b(?:rev|revision)\s*(\d+)/gi)].map(m=>m[1]));
      if(chars(dl[i])>o.maxLine)add('error','design-header-long','DESIGN.md',i+1,`${chars(dl[i])} chars (limit ${o.maxLine}): the DESIGN header points to its authority; the revision and approval reading lives once in ROADMAP's revision line`);
      else if(revs.size>o.maxRevisions)add('error','repeated-history','DESIGN.md',i+1,`names ${revs.size} revisions in the DESIGN header`);
    }
  }

  // 2. ISSUES header and status agreement
  const im=issueModel(files['ISSUES.md']??'');
  if(files['ISSUES.md']!==null){
    const isOpen=x=>(x.status??x.head)==='open'||(x.status??x.head)==='mitigated';
    for(const x of im.issues){
      if(x.head&&x.status&&x.head!==x.status&&!(x.head==='closed'&&x.status==='closed'))
        add('error','issue-status-conflict','ISSUES.md',x.line,`${x.id}: heading says ${x.head}, Status line says ${x.status}`);
    }
    const openIds=im.issues.filter(x=>(x.head??x.status)!=='closed'&&isOpen(x)).map(x=>x.id);
    const closedIds=new Set(im.issues.filter(x=>(x.head??x.status)==='closed').map(x=>x.id));
    if(!im.active)add('error','issues-active-missing','ISSUES.md',0,'no "Active issues:" line');
    else{
      const listed=new Set(im.active.ids);
      const extra=[...listed].filter(id=>closedIds.has(id)||!im.issues.some(x=>x.id===id));
      const missing=openIds.filter(id=>!listed.has(id));
      if(extra.length||missing.length)add('error','issues-active-mismatch','ISSUES.md',im.active.line,
        `Active issues line ${extra.length?'lists closed or unknown '+extra.join(', '):''}${extra.length&&missing.length?' and ':''}${missing.length?'omits open '+missing.join(', '):''}; it should list exactly: ${openIds.join(', ')||'none'}`);
    }
  }

  // 5. user rejections registered in ISSUES
  const tasks=taskEntries(files['TASK.md']??'');
  const rejLinked=new Set(im.rejections.flatMap(r=>r.links).map(l=>l.split('#')[1]?.toLowerCase()).filter(Boolean));
  const rejIds=new Set(im.rejections.flatMap(r=>r.cells.join(' ').match(/\bT\d+\b/g)??[]));
  const registered=t=>rejLinked.has(t.anchor)||rejIds.has(t.id);
  for(const t of tasks){
    if(/^(rejected|corrected)\b/i.test(t.verdict)&&!registered(t))
      add('error','rejection-unregistered','TASK.md',t.line,`${t.id} records User verdict: ${t.verdict.split(/\s/)[0]} but ISSUES "User rejections and corrections" has no row linking it`);
    else if(!t.verdict&&!registered(t)){
      const quotes=[...t.body.matchAll(/["“]([^"”]{1,200})["”]/g)].map(m=>m[1]).join(' ');
      const hay=(quotes+' '+t.body).toLowerCase();
      const hit=o.rejectionWords.find(w=>hay.includes(w.toLowerCase()));
      if(hit)add('warn','rejection-suspected','TASK.md',t.line,`${t.id} looks like a user rejection or correction ("${hit}") but has no User verdict line and no ISSUES rejection row: report it as remaining work; do not edit the past entry unless the user asks`);
    }
  }
  const patterns={};
  for(const r of im.rejections){const p=r.pattern||'unclassified';patterns[p]=(patterns[p]??0)+1;}
  for(const [p,n] of Object.entries(patterns))if(n>=2)add('warn','rejection-pattern','ISSUES.md',0,`rejection pattern "${p}" recurred ${n} times: propose a rule or check that catches it before the user does`,{pattern:p,count:n});

  // 6. stamp discipline: the completion consumer
  const visual=new RegExp(o.visual,'i');
  const designItem=it=>!!it&&/rule[- ]coverage|DESIGN(\.md)?#/i.test(it.text);
  const jd=o.joedesign?resolveScript(o.joedesign):null;
  const verified=new Map();
  const verify=p=>{
    if(verified.has(p))return verified.get(p);
    const abs=join(root,p);let r;
    if(!existsSync(abs))r={ok:false,why:'report file missing'};
    else if(!jd)r={ok:null,why:'no JOEDESIGN report-check to run (pass --joedesign or set JOEDESIGN_HOME)'};
    else{const run=spawnSync(process.execPath,[jd,'--verify',abs],{encoding:'utf8'});
      r=run.status===0?{ok:true}:{ok:false,why:`--verify exit ${run.status}${run.status===3?' (open items: not complete)':''}: ${(run.stdout||run.stderr).trim().split('\n')[0]}`};}
    verified.set(p,r);return r;
  };
  const target=o.complete??null;
  if(target&&!byId.has(target))add('error','complete-unknown-item','ROADMAP.md',0,`--complete ${target}: no such ROADMAP item`);
  // A stamped entry counts only with a saved report that verifies (null = could not run the verifier).
  const reportsOk=t=>{if(!t.stamped||!t.reports.length)return false;const rs=t.reports.map(verify);
    return rs.some(r=>r.ok===false)?false:rs.every(r=>r.ok===true)?true:null;};
  const isVisual=t=>t.changed.some(f=>visual.test(f.replace(/[{}*]/g,'')));
  const lastStamped=new Map();
  tasks.forEach((t,i)=>{if(t.item&&t.stamped)lastStamped.set(t.item,i);});
  const streaks=new Map();
  tasks.forEach((t,i)=>{
    const it=t.item?byId.get(t.item):null;
    const open=it&&OPEN.has(it.status);
    const gate=target&&t.item===target;
    const live=open||gate;
    const vis=t.changed.filter(f=>visual.test(f.replace(/[{}*]/g,'')));
    if(t.noneRan&&vis.length&&(designItem(it)||!it)){
      // A later stamped report on the same item that verifies re-measured these files; otherwise it blocks.
      const covered=tasks.slice(i+1).some(u=>u.item&&u.item===t.item&&reportsOk(u)!==false);
      add(live&&!covered?'error':'warn','unchecked-visual-change','TASK.md',t.line,`${t.id} changed ${vis.length} visual file(s) (${vis.slice(0,3).join(', ')}${vis.length>3?', …':''}) with Report stamp "${t.stampText.trim()||'missing'}"${covered?'; a later stamped report on '+t.item+' covers it':': run the design check and save a stamped report before '+(t.item??'its item')+' can complete'}`,{entry:t.id,item:t.item,covered});
    }
    if(t.stamped&&!t.reports.length)add(live&&lastStamped.get(t.item)===i?'error':'warn','stamp-without-report','TASK.md',t.line,`${t.id} has a stamp but names no saved report file to verify`);
    if(live&&t.stamped)for(const p of t.reports){
      const r=verify(p),latest=lastStamped.get(t.item)===i;
      if(r.ok===false)add(latest?'error':'warn','stamp-unverified','TASK.md',t.line,`${t.id}: ${p}: ${r.why}${latest?'':' (superseded by a later stamp)'}`);
      else if(r.ok===null)add(gate&&latest?'error':'warn','stamp-unverified','TASK.md',t.line,`${t.id}: ${p}: could not verify: ${r.why}`);
    }
    if(open&&designItem(it)){
      const st=streaks.get(t.item)??{n:0,from:null};
      if(t.noneRan){st.n++;st.from??=t.id;}else{st.n=0;st.from=null;}
      streaks.set(t.item,st);
      if(st.n===o.streak)add('warn','stamp-streak','TASK.md',t.line,`${o.streak} entries in a row on ${t.item} (from ${st.from}) ran no design check`);
    }
  });
  if(target&&byId.has(target)&&designItem(byId.get(target))){
    const mine=tasks.map((t,i)=>({t,i})).filter(({t})=>t.item===target);
    const lastVisual=mine.filter(({t})=>isVisual(t)).at(-1);
    const lastStamp=mine.filter(({t})=>t.stamped).at(-1);
    if(!lastStamp)add('error','stale-stamp','TASK.md',0,`${target} has no stamped design report at all`);
    else if(lastVisual&&lastStamp.i<lastVisual.i)
      add('error','stale-stamp','TASK.md',lastVisual.t.line,`the last visual change on ${target} (${lastVisual.t.id}) has no stamped report at or after it (last stamp: ${lastStamp.t.id})`);
  }
  // A visual change recorded under another item after an open item's last stamped report may touch the files
  // that item's rules measure; the records cannot tell, so it is a warning, and an error for the --complete gate.
  for(const [id,si] of lastStamped){
    const it=byId.get(id);if(!it||!designItem(it)||!(OPEN.has(it.status)||target===id))continue;
    for(const t of tasks.slice(si+1))if(t.item!==id&&isVisual(t))
      add(target===id?'error':'warn','stamp-predates-change','TASK.md',t.line,`${t.id}${t.item?' ('+t.item+')':''} changed visual files after ${id}'s last stamped report (${tasks[si].id}): re-run ${id}'s rows on current inputs if they cover these files`,{item:id,entry:t.id});
  }

  // 7. ageing of open items and issues
  if(today){
    for(const it of items.filter(i=>OPEN.has(i.status)&&i.status!=='not started')){
      const s=sinceDate(it);
      if(!s){add('warn','missing-since','ROADMAP.md',it.line,`${it.id} is ${it.status} with no "since YYYY-MM-DD"`);continue;}
      const d=days(s.date,today);
      if(d>o.ageDays)add('warn','aged-open','ROADMAP.md',it.line,`${it.id} has been ${it.status} for ${d} days (since ${s.date}${s.inferred?', inferred from the earliest date on the line':''}): say what it waits for and ask the owner to decide, close or hold it`,{item:it.id,days:d,since:s.date});
      else if(s.inferred)add('warn','missing-since','ROADMAP.md',it.line,`${it.id} is ${it.status} with no "since YYYY-MM-DD" (inferred ${s.date})`);
    }
    for(const x of im.issues.filter(x=>(x.head??x.status)!=='closed'&&x.date)){
      const d=days(x.date,today);
      if(d>o.ageDays)add('warn','aged-open','ISSUES.md',x.line,`${x.id} has been open for ${d} days (since ${x.date}): name its next action or ask the owner to accept, defer or close it`,{item:x.id,days:d,since:x.date});
    }
  }

  // 4 (retrieval). every relative link between the records resolves
  const linkable=[...CANON,...CANON.map(n=>n.replace('.md','-archive.md'))].filter(n=>existsSync(join(root,n)));
  const anchorCache=new Map();
  for(const n of linkable){
    const text=n in files&&files[n]!==null?files[n]:read(n);
    text.split('\n').forEach((line,i)=>{
      for(const href of links(line)){
        if(/^[a-z]+:/i.test(href)||href.startsWith('/'))continue;
        const [pathPart,frag]=href.split('#');
        const targetName=pathPart||n;
        if(!/^(ROADMAP|TASK|ISSUES|DESIGN)(-archive)?\.md$/i.test(basename(targetName)))continue; // records and their archives
        const abs=resolve(root,decodeURIComponent(targetName));
        if(!inside(root,abs))continue;
        const rel=relative(root,abs).split(sep).join('/');
        if(!existsSync(abs)){add('error','broken-link',n,i+1,`link to missing file ${rel}`);continue;}
        if(!frag)continue;
        if(!anchorCache.has(rel))anchorCache.set(rel,anchors(readFileSync(abs,'utf8').replace(/\r\n?/g,'\n')));
        if(!anchorCache.get(rel).has(decodeURIComponent(frag).toLowerCase()))add('error','broken-link',n,i+1,`link to ${rel}#${frag} finds no heading`);
      }
    });
  }

  // 8. connection block
  connection(CONNECTION_RULES,'');

  const errors=findings.filter(f=>f.severity==='error').length;
  return {schema:'joeness.records-check.v1',mode:'full',root:'.',today:today??null,complete:target,
    ok:errors===0,errors,warnings:findings.length-errors,
    sizes:Object.fromEntries(CANON.filter(n=>files[n]!==null).map(n=>[n,Buffer.byteLength(files[n],'utf8')])),
    rejection_patterns:patterns,findings};
}
const inside=(root,p)=>{const r=relative(root,p);return r===''||(!r.startsWith('..'+sep)&&r!=='..'&&!isAbsolute(r));};
function resolveScript(dir){
  const p=existsSync(join(dir,'scripts','report-check.mjs'))?join(dir,'scripts','report-check.mjs'):join(dir,'report-check.mjs');
  return existsSync(p)?p:null;
}
export function format(result){
  const out=[`records-check: ${result.ok?'ok':'not ok'} — ${result.errors} error(s), ${result.warnings} warning(s)${result.complete?' — completion gate for '+result.complete:''}`];
  for(const f of result.findings)out.push(`${f.severity==='error'?'ERROR':'warn '} ${f.code} ${f.file}${f.line?':'+f.line:''} — ${f.message}`);
  const p=Object.entries(result.rejection_patterns);
  if(p.length)out.push('rejection patterns: '+p.map(([k,n])=>k+' '+n).join(', '));
  return out.join('\n')+'\n';
}

// Entry guard (same as the 2.0.1 review helpers).
function isEntry(url){const a=process.argv[1];if(!a)return false;const self=fileURLToPath(url),win=process.platform==='win32',key=p=>{let r=resolve(p);try{r=realpathSync.native(r);}catch{}return win?r.toLowerCase():r;},name=p=>win?basename(p).toLowerCase():basename(p);if(key(a)===key(self))return true;if(name(a)===name(self)){process.stderr.write('joeness: entry guard mismatch for '+basename(self)+'; refusing to exit 0 without running. Run the script by its real path.\n');process.exit(2);}return false;}
const USAGE='usage: node records-check.mjs --root <project> [--today YYYY-MM-DD] [--complete <item-id>] [--approval <approval_status.json>] [--joedesign <dir>] [--format json|text]';
if(isEntry(import.meta.url)){
  try{
    const opts=Object.create(null),allowed=new Set(['--root','--today','--complete','--approval','--joedesign','--format']);
    for(let i=2;i<process.argv.length;i+=2){const k=process.argv[i],v=process.argv[i+1];if(!allowed.has(k)||Object.hasOwn(opts,k)||!v||v.startsWith('--'))throw Error('Unknown/duplicate option or missing value');opts[k]=v;}
    if(!opts['--root'])throw Error('--root is required');
    if(opts['--today']&&!/^\d{4}-\d{2}-\d{2}$/.test(opts['--today']))throw Error('--today must be YYYY-MM-DD');
    if(opts['--format']&&!['json','text'].includes(opts['--format']))throw Error('--format is json or text');
    if(!existsSync(opts['--root'])||!statSync(opts['--root']).isDirectory())throw Error('--root is not a directory');
    const cfgPath=join(opts['--root'],'.joeness','records-check.json');
    const cfg=existsSync(cfgPath)?JSON.parse(readFileSync(cfgPath,'utf8')):{};
    const allowedCfg=new Set(['maxLine','maxLinks','maxHeading','maxRevisions','ageDays','streak','budgets','visual','rejectionWords']);
    for(const k of Object.keys(cfg))if(!allowedCfg.has(k))throw Error('.joeness/records-check.json: unknown key '+k);
    const d=new Date(),p=n=>String(n).padStart(2,'0');
    const result=check({...cfg,root:opts['--root'],today:opts['--today']??`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`,
      complete:opts['--complete'],
      approval:opts['--approval']?JSON.parse(readFileSync(opts['--approval'],'utf8').replace(/^﻿/,'')):undefined,
      joedesign:opts['--joedesign']??process.env.JOEDESIGN_HOME??undefined});
    process.stdout.write(opts['--format']==='text'?format(result):JSON.stringify(result,null,2)+'\n');
    process.exitCode=result.ok?0:1;
  }catch(e){process.stderr.write('joeness records-check: '+e.message+'\n'+USAGE+'\n');process.exitCode=2;}
}
