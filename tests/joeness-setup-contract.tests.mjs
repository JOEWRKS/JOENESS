import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, mkdtempSync, rmSync, appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {relative,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const read = p => readFileSync(new URL('../'+p, import.meta.url));
test('CLI shows usable onboarding only after successful Apply while stdout stays JSON', () => {
  const root=mkdtempSync(join(tmpdir(),'joeness-onboarding-'));
  const entry=fileURLToPath(new URL('../JOENESS.ps1',import.meta.url));
  const run=mode=>{
    const r=spawnSync('powershell.exe',['-NoProfile','-File',entry,'-'+mode,'-CodexHome',root],{encoding:'utf8'});
    assert.ifError(r.error);
    return {...r,result:JSON.parse(r.stdout.trim())};
  };
  try {
    const check=run('Check');
    assert.equal(check.status,0); assert.equal(check.result.status,'ready');
    assert.equal(check.stderr,'');
    for (let i=0;i<2;i++) {
      const apply=run('Apply');
      assert.equal(apply.status,0); assert.equal(apply.result.status,'current');
      assert.ok(apply.stderr.includes('$joeness-setup'),'successful Apply displays the first invocation');
      assert.ok(apply.stderr.includes('전역 판단 지침은 설치하지 않습니다'),'onboarding describes the actual setup-only payload');
      for(const name of ['AGENTS','ROADMAP','TASK','ISSUES','DESIGN'])
        assert.ok(apply.stderr.includes(name+'.md'),name+' role appears in the guide');
      assert.ok(apply.stderr.includes('자동 생성하지'),'guide separates installation from project document creation');
      assert.ok(apply.stderr.includes('보고는 결론과 핵심을 먼저 요약한다. 검증하지 않은 것과 남은 일은 밝힌다.'),'guide states the report principle');
      assert.ok(apply.stderr.includes('이번 작업은 문서에 기록하지 마'),'guide includes a no-record request');
      if(i===1) assert.deepEqual(apply.result.changes,[]);
    }
    assert.equal(run('Check').stderr,'');
    const guide=join(root,'skills/joeness-setup/references/usage.md');
    const before=readFileSync(guide);
    appendFileSync(guide,'USER');
    const blocked=run('Apply');
    assert.equal(blocked.status,2); assert.equal(blocked.result.status,'blocked');
    assert.equal(blocked.stderr,'');
    assert.ok(readFileSync(guide).equals(Buffer.concat([before,Buffer.from('USER')])));
  } finally { rmSync(root,{recursive:true,force:true}); }
  const clean=mkdtempSync(join(tmpdir(),'joeness-onboarding-remove-'));
  try {
    const removed=spawnSync('powershell.exe',['-NoProfile','-File',entry,'-Remove','-CodexHome',clean],{encoding:'utf8'});
    assert.equal(removed.status,0); assert.equal(JSON.parse(removed.stdout).status,'removed');
    assert.equal(removed.stderr,'');
  } finally { rmSync(clean,{recursive:true,force:true}); }
});
test('one self-contained setup skill with real supporting files', () => {
  assert.deepEqual(readdirSync(new URL('../skills/',import.meta.url)), ['joeness-setup']);
  const skill=read('skills/joeness-setup/SKILL.md').toString();
  assert.match(skill,/^---\r?\nname: joeness-setup\r?\ndescription: .+/);
  for(const path of ['agents/openai.yaml','scripts/project-setup.ps1',...['AGENTS','TASK','ROADMAP','ISSUES','DESIGN'].map(n=>'assets/'+n+'.md')])
    assert.ok(read('skills/joeness-setup/'+path).length>0,path);
  const yaml=read('skills/joeness-setup/agents/openai.yaml').toString();
  assert.match(yaml,/allow_implicit_invocation: true/);
  assert.ok(yaml.includes('$joeness-setup'));
});
test('manifest pins exact sole setup skill without global runtime',()=>{
  const m=JSON.parse(read('vendor/source-manifest.json'));
  assert.equal(m.schemaVersion,3);
  assert.equal(m.release.version,'2.2.0');
  const installer=read('scripts/sync-harness.ps1').toString();
  assert.ok(installer.includes("$script:JoenessRelease = '"+m.release.version+"'"), 'installer and manifest share the product version');
  assert.ok(read('README.md').toString().startsWith('# JOENESS '+m.release.version+'\n'), 'README identifies the same product');
  assert.equal(m.release.entrypoint,'JOENESS.ps1');
  assert.equal(m.runtimeMode,'setup-only');
  assert.equal(Object.hasOwn(m,'activeCommonCore'),false);
  assert.deepEqual(m.publicSkills.map(s=>s.name),['joeness-setup']);
  const skillRoot=fileURLToPath(new URL('../skills/joeness-setup/',import.meta.url));
  const disk=readdirSync(skillRoot,{recursive:true,withFileTypes:true})
    .filter(e=>e.isFile()).map(e=>relative(skillRoot,join(e.parentPath,e.name)).replaceAll('\\','/'));
  const expected=['SKILL.md','agents/openai.yaml','scripts/project-setup.ps1','scripts/review-gate.mjs','scripts/roadmap-review.mjs','scripts/operation-review.mjs','scripts/impact-review.mjs','scripts/changes-hook.mjs','scripts/revision-line.mjs','scripts/records-check.mjs','references/usage.md','references/records-check.md','references/review-gate.md','references/roadmap-review.md','references/operation-review.md','references/impact-review.md','references/changes-hook.md',...['AGENTS','TASK','ROADMAP','ISSUES','DESIGN'].map(n=>'assets/'+n+'.md'),'assets/light/AGENTS.md','assets/light/NOTES.md'].sort();
  assert.equal(m.publicSkills[0].files.length,expected.length);
  assert.deepEqual(disk.sort(),expected);
  assert.deepEqual(m.publicSkills[0].files.map(f=>f.path).sort(),expected);
  for(const f of m.publicSkills[0].files)
    assert.equal(createHash('sha256').update(read('skills/joeness-setup/'+f.path)).digest('hex'),f.sha256);
  assert.deepEqual(m.defaultVendors,[]); assert.equal(m.pluginRouting,null);
  assert.deepEqual(m.managedRuntimeFiles,[]);
});

// Static template checks only: semantic placement and agent behavior require
// the separately recorded normalization replay, not keyword PASS claims.
test('roadmap asset exposes per-outcome checks without embedding operating procedures',()=>{
  const roadmap=read('skills/joeness-setup/assets/ROADMAP.md').toString();
  const rows=roadmap.split(/\r?\n/).filter(line=>line.startsWith('|'));
  assert.ok(rows.length >= 3, 'per-outcome table includes header, separator and data row');
  assert.deepEqual(rows[0].split('|').slice(1,-1).map(s=>s.trim()),
    ['ID','Required outcome','Status','Check / completion criterion','Evidence or gap']);
  const lines=roadmap.split(/\r?\n/);
  const authority=lines.findIndex(l=>l.startsWith('Product authority:'));
  assert.ok(lines[authority+1].startsWith('Product revision / approval:'),'revision/approval sits under Product authority');
  for(const key of ['definition_revision','approval_status','approved_revision','none if the source has no revision record'])
    assert.ok(lines[authority+1].includes(key),key);
  for(const field of ['Project scope:','Product authority:','Current stage:','Next eligible work:',
    'Entry condition:','Completion condition:','Scope decisions:']) assert.ok(roadmap.includes(field),field);
  assert.doesNotMatch(roadmap,/Before (claiming|selecting)|worker .*updates|relevant task\/report index|Priority follows/);
});

test('record assets separate execution, unresolved risk and visual authority',()=>{
  const task=read('skills/joeness-setup/assets/TASK.md').toString();
  const issues=read('skills/joeness-setup/assets/ISSUES.md').toString();
  const design=read('skills/joeness-setup/assets/DESIGN.md').toString();
  for(const field of ['Roadmap item:','Result:','Check / target / result:','Evidence:']) assert.ok(task.includes(field),field);
  for(const field of ['Affected roadmap item:','Workaround:','Residual risk:','Closure condition:','Verification:']) assert.ok(issues.includes(field),field);
  for(const field of ['Authority / version:','Approved scope:','Proposed changes:']) assert.ok(design.includes(field),field);
});

test('design asset carries the rule-coverage table that ROADMAP design Checks name',()=>{
  const design=read('skills/joeness-setup/assets/DESIGN.md').toString();
  assert.match(design,/^## Rule coverage$/m, 'heading gives the DESIGN.md#rule-coverage anchor');
  const rows=design.split(/\r?\n/).filter(line=>line.startsWith('|'));
  assert.ok(rows.length>=3,'header, separator and placeholder row');
  // Same leading columns as JOEDESIGN templates/DESIGN.md Rule Coverage, plus a Result link.
  assert.deepEqual(rows[0].split('|').slice(1,-1).map(s=>s.trim()),
    ['Rule','Check','Spot check','Layouts','Sizes','States','Unmeasured','Result']);
  assert.ok(design.includes("JOEDESIGN's DESIGN template"),'which-template rule is stated');
  assert.ok(read('skills/joeness-setup/assets/ROADMAP.md').toString().includes('DESIGN.md#rule-coverage'));
  assert.ok(read('skills/joeness-setup/SKILL.md').toString().includes('one `## Rule coverage` table'));
  // The connection body, read every turn, carries the same one-table rule for a pre-installed JOEDESIGN template.
  assert.match(read('skills/joeness-setup/assets/AGENTS.md').toString(),
    /JOEDESIGN's DESIGN template is already used, its Rule Coverage table is the DESIGN rule\s+table: add a Result column \(latest TASK link, no copied log\) if absent; never add a second table\./);
});

test('connection body keeps the JOEDESIGN path a run-time placeholder',()=>{
  const body=read('skills/joeness-setup/assets/AGENTS.md').toString();
  assert.ok(body.includes('node <joedesign>/scripts/report-check.mjs --verify <file>'));
  assert.match(body,/Keep `<joedesign>` literal/);
  assert.ok(body.includes('JOEDESIGN_HOME'));
  assert.doesNotMatch(body,/(?<![A-Za-z0-9])[A-Za-z]:[\\/]|\/(Users|home)\//);
  for(const p of ['SKILL.md','references/review-gate.md'])
    assert.ok(read('skills/joeness-setup/'+p).toString().includes('JOEDESIGN_HOME'),p);
});

// Wording-level regression only; these checks do not prove redaction or atomic writes.
test('setup and normal-session connection carry scoped recording safeguards',()=>{
  for (const path of ['SKILL.md','assets/AGENTS.md']) {
    const text=read('skills/joeness-setup/'+path).toString();
    for(const term of ['credentials','personal data','restricted source','integrator',
      'before saving','conflict','independent']) assert.ok(text.includes(term),path+': '+term);
  }
  const skill=read('skills/joeness-setup/SKILL.md').toString();
  assert.match(skill,/not an atomic lock/);
});

test('review-gate reference names the gate script by a run-time placeholder, not an absolute directory (2.0.1)',()=>{
  const text=read('skills/joeness-setup/references/review-gate.md').toString();
  assert.ok(text.includes('node <joeness-setup>/scripts/review-gate.mjs --root <project>'));
  assert.match(text,/stays literal in committed files/);
  assert.doesNotMatch(text,/absolute directory/);
  assert.match(text,/\.gitattributes/);
});

test('roadmap section and ROADMAP asset name the revision-line printer; the agent keeps the edit (2.0.2)',()=>{
  const skill=read('skills/joeness-setup/SKILL.md').toString();
  assert.ok(skill.includes('`node <joeness-setup>/scripts/revision-line.mjs`'));
  assert.match(skill,/it only prints the line/);
  assert.match(skill,/you still own the ROADMAP edit/);
  assert.match(skill,/`pending_revisions`\s+inside the parenthesis/);
  const roadmap=read('skills/joeness-setup/assets/ROADMAP.md').toString();
  assert.ok(roadmap.includes('`node <joeness-setup>/scripts/revision-line.mjs` prints this whole line'));
  assert.ok(roadmap.includes('definition_status'));
});

test('light connection body: about a sixth of the full body and carries every light rule phrase', async ()=>{
  const {LIGHT_RULES}=await import('../skills/joeness-setup/scripts/records-check.mjs');
  const light=read('skills/joeness-setup/assets/light/AGENTS.md').toString(),full=read('skills/joeness-setup/assets/AGENTS.md').toString();
  assert.ok(Buffer.byteLength(light)<=1500&&Buffer.byteLength(light)*5<Buffer.byteLength(full),`light ${Buffer.byteLength(light)} bytes`);
  const norm=t=>t.replace(/\s+/g,' ');
  for(const [name,phrase] of LIGHT_RULES)assert.ok(norm(light).includes(norm(phrase)),name);
  const notes=read('skills/joeness-setup/assets/light/NOTES.md').toString();
  for(const h of ['Current state','Decided by the user','Chosen by the agent','Still undecided','Not verified','Put off or ruled out','Next step'])assert.match(notes,new RegExp('^## '+h,'m'));
  const skill=read('skills/joeness-setup/SKILL.md').toString();
  assert.match(skill,/## Light or full setup/);assert.match(skill,/assets\/light\/AGENTS\.md/);
});
