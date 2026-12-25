import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
import {createReleaseManifest,verifyRelease,writeProvenance} from './release.mjs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('release accepts 100 MB files and aggregate sizes above 150 MB',t=>{
  const siteOutput=fixture(t);
  for(const name of ['large-a.txt','large-b.txt']){
    const file=path.join(siteOutput,'assets',name);fs.writeFileSync(file,'');fs.truncateSync(file,100_000_000);
  }
  const manifest=createReleaseManifest({siteOutput});
  assert.equal(verifyRelease({siteOutput,manifest}),true);
  fs.truncateSync(path.join(siteOutput,'assets/large-a.txt'),100_000_001);
  assert.throws(()=>createReleaseManifest({siteOutput}),/发布记录/);
});
function fixture(t){const output=fs.mkdtempSync(path.join(os.tmpdir(),'release-'));t.after(()=>fs.rmSync(output,{recursive:true,force:true}));fs.mkdirSync(path.join(output,'assets'));fs.writeFileSync(path.join(output,'index.html'),'<html>https://mzsh.me</html>');fs.writeFileSync(path.join(output,'assets/a.js'),'a');return output;}
test('source manifest binds exact bytes and provenance has no artifact commit cycle',t=>{const siteOutput=fixture(t),manifest=createReleaseManifest({siteOutput}),bytes=Buffer.from(JSON.stringify(manifest));assert.equal(verifyRelease({siteOutput,manifest}),true);const provenance=writeProvenance({siteOutput,sourceCommit:'a'.repeat(40),manifestBytes:bytes});assert.equal(provenance.sourceCommit,'a'.repeat(40));assert.equal(Object.hasOwn(provenance,'artifactCommit'),false);assert.equal(verifyRelease({siteOutput,manifest}),true);});
for(const defect of ['changed','extra','missing','unknown','duplicate','escape','target'])test('release rejects '+defect,t=>{const siteOutput=fixture(t),manifest=createReleaseManifest({siteOutput});if(defect==='changed')fs.writeFileSync(path.join(siteOutput,'assets/a.js'),'b');if(defect==='extra')fs.writeFileSync(path.join(siteOutput,'extra.txt'),'x');if(defect==='missing')fs.unlinkSync(path.join(siteOutput,'assets/a.js'));if(defect==='unknown')manifest.files[0].other=true;if(defect==='duplicate')manifest.files.push({...manifest.files[0]});if(defect==='escape')manifest.files[0].path='../a.js';if(defect==='target')manifest.files[0].target='pages-only';assert.throws(()=>verifyRelease({siteOutput,manifest}));});
test('source and service data cannot enter public release',t=>{const siteOutput=fixture(t);fs.mkdirSync(path.join(siteOutput,'src'));fs.writeFileSync(path.join(siteOutput,'src/secret.md'),'private');assert.throws(()=>createReleaseManifest({siteOutput}),/公开路径/);});
test('README CLI commands use the default manifest and then bind its exact bytes',t=>{
  const siteOutput=fixture(t),cwd=fs.mkdtempSync(path.join(os.tmpdir(),'release-cli-'));t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));fs.mkdirSync(path.join(cwd,'src/deploy'),{recursive:true});const cli=fileURLToPath(new URL('./release.mjs',import.meta.url));
  let run=spawnSync(process.execPath,[cli,'--create','--output',siteOutput],{cwd,encoding:'utf8'});assert.equal(run.status,0,run.stderr);const manifest=path.join(cwd,'src/deploy/release-manifest.json');assert.ok(fs.existsSync(manifest),'--create must write the documented default manifest');assert.ok(!fs.existsSync(path.join(cwd,'--create')));
  run=spawnSync(process.execPath,[cli,'--output',siteOutput,'--source-commit','a'.repeat(40)],{cwd,encoding:'utf8'});assert.equal(run.status,0,run.stderr);assert.equal(JSON.parse(fs.readFileSync(path.join(siteOutput,'release-provenance.json'))).sourceCommit,'a'.repeat(40));
});
test('only the exact about alias is public alongside existing language paths',t=>{const siteOutput=fixture(t);for(const p of ['about/index.html','zh/about/index.html','en/about/index.html']){fs.mkdirSync(path.dirname(path.join(siteOutput,p)),{recursive:true});fs.writeFileSync(path.join(siteOutput,p),'<html>About</html>');}const manifest=createReleaseManifest({siteOutput});assert.ok(manifest.files.filter(r=>r.path.includes('about/')).every(r=>r.target==='both'));assert.equal(verifyRelease({siteOutput,manifest}),true);for(const p of ['about/extra.html','about/profile.json','about/client.js','src/about/profile.json']){fs.mkdirSync(path.dirname(path.join(siteOutput,p)),{recursive:true});fs.writeFileSync(path.join(siteOutput,p),'{}');assert.throws(()=>createReleaseManifest({siteOutput}),/公开路径/);fs.unlinkSync(path.join(siteOutput,p));}});
test('release accepts signature-checked mp4 and webm while rejecting extension spoofing',t=>{const siteOutput=fixture(t);const files=[['demo.mp4',Buffer.concat([Buffer.from([0,0,0,24]),Buffer.from('ftypisom'),Buffer.alloc(16)])],['demo.webm',Buffer.concat([Buffer.from([0x1a,0x45,0xdf,0xa3]),Buffer.from('webm'),Buffer.alloc(8)])]];for(const [name,bytes]of files)fs.writeFileSync(path.join(siteOutput,'assets',name),bytes);const manifest=createReleaseManifest({siteOutput});assert.equal(verifyRelease({siteOutput,manifest}),true);for(const [name]of files){const file=path.join(siteOutput,'assets',name),before=fs.readFileSync(file);fs.writeFileSync(file,'not video');assert.throws(()=>createReleaseManifest({siteOutput}),/签名/);fs.writeFileSync(file,before);}});
test('tool page index files are public but other tools files are not',t=>{
  const siteOutput=fixture(t);
  fs.mkdirSync(path.join(siteOutput,'tools/image'),{recursive:true});
  for(const name of ['tools/index.html','tools/image/index.html'])fs.writeFileSync(path.join(siteOutput,name),'<html>tool</html>');
  assert.equal(verifyRelease({siteOutput,manifest:createReleaseManifest({siteOutput})}),true);
  for(const name of ['tools/private.js','tools/image/extra.html']){
    const file=path.join(siteOutput,name);fs.writeFileSync(file,'x');
    assert.throws(()=>createReleaseManifest({siteOutput}),/公开路径/);fs.unlinkSync(file);
  }
});
