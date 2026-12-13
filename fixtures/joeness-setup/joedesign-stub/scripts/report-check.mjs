#!/usr/bin/env node
// Test stand-in for JOEDESIGN report-check.mjs --verify. Interface as of JOEDESIGN 2.1.0 candidate:
// exit 0 match and complete, 1 missing/mismatch, 2 unreadable, 3 match but open items remain.
// Stamp: `report-check: ok <N> chars <sha8>[ none-ran][ open <n>]`. The stub reproduces only the stamp rule;
// it counts `none-ran` from a `design checks: none ran` line and open items from lines starting `open item:`.
// The real script also analyses the report text, which this stub does not.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const STAMP_LINE=/^report-check: ok [\d,]+ chars [0-9a-f]{8}(?: none-ran)?(?: open \d+)?$/;
const normalize=t=>t.replace(/^﻿/,'').replace(/\r\n?/g,'\n').replace(/\s+$/,'');
const open=t=>t.split('\n').filter(l=>/^open item:/i.test(l)).length;
export const stamp=t=>{const n=normalize(t),k=open(n);return `report-check: ok ${n.length.toLocaleString('en-US')} chars ${createHash('sha256').update(n,'utf8').digest('hex').slice(0,8)}${/design checks?:\s*none ran/i.test(n)?' none-ran':''}${k?' open '+k:''}`;};
const [flag,path]=process.argv.slice(2);
if(flag==='--verify'&&path){
  let text;try{text=readFileSync(path,'utf8');}catch(e){process.stderr.write('cannot read\n');process.exit(2);}
  const lines=normalize(text).split('\n');const last=lines.at(-1),body=lines.slice(0,-1).join('\n');
  if(!STAMP_LINE.test(last)){process.stdout.write('stamp: missing\n');process.exit(1);}
  if(stamp(body)!==last){process.stdout.write('stamp: mismatch\n');process.exit(1);}
  if(open(normalize(body))){process.stdout.write('stamp: match; open '+open(normalize(body))+' -- not complete\n');process.exit(3);}
  process.exit(0);
}else{process.stderr.write('usage: report-check.mjs --verify FILE\n');process.exit(2);}
