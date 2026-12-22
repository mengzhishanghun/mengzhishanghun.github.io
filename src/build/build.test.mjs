import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {generatedPage} from './interaction-fixtures.mjs';
import {buildSite,localeRoute,preflight,sourceTags} from './build.mjs';
import * as builder from './build.mjs';
import {validateRuntime} from './validate-runtime.mjs';
import {createReleaseManifest} from '../deploy/release.mjs';
const hash = value => createHash('sha256').update(value).digest('hex');
// 改版模板目前只接管中文页，英文页仍用旧的共享看图组件；英文改版后改查 site.js。
test('restyled pages load the built-in image viewer and every enlargeable image is published',()=>{
  const root=new URL('../../'+(process.env.SITE_OUTPUT||'dist/site')+'/',import.meta.url);
  const page=generatedPage('zh/works/mcp-umg/index.html'),script=page.nodes.find(node=>node.tagName==='script' && page.attrs(node).src?.startsWith('/assets/site/site.js'));
  assert.ok(script,'restyled pages must load site.js');
  const code=fs.readFileSync(new URL(new URL(page.attrs(script).src,'https://mzsh.me').pathname.slice(1),root),'utf8');
  assert.match(code,/closest\('a\[data-media-image\]'\)/,'site.js must handle enlargeable images');
  assert.doesNotMatch(code,/\bimport\s*\(/,'the built-in viewer must not depend on lazily loaded modules');
  const images=page.nodes.filter(node=>node.tagName==='a' && page.attrs(node)['data-media-image']!==undefined);
  assert.ok(images.length>0,'the sample work page must contain enlargeable images');
  for(const node of images){const src=page.attrs(node)['data-media-src']||page.attrs(node).href;assert.ok(src.startsWith('/'),src);assert.ok(fs.existsSync(new URL(src.slice(1),root)),src+' must exist in the generated site');}
});
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'bilingual-build-test-'));
  t.after(() => fs.rmSync(root,{recursive:true,force:true}));
  const vault = path.join(root,'vault'), output = path.join(root,'published');
  fs.mkdirSync(vault); fs.mkdirSync(output); fs.writeFileSync(path.join(output,'sentinel'),'unchanged');
  fs.mkdirSync(path.join(root,'src/build'),{recursive:true});
  fs.writeFileSync(path.join(root,'src/build/resources.json'),JSON.stringify({version:1,files:[]}));
  fs.writeFileSync(path.join(root,'src/build/taxonomy.json'),JSON.stringify({version:1,legacyOnly:[],sections:Object.fromEntries(['work','case','blog','doc'].map(type=>[type,{categories:[],legacyQueries:{},entityOrder:[]}]))}));
  const zh = '---\nlang: zh\ntranslationKey: page:home\ntitle: 中文\ndraft: false\n---\n\n## 章节\n\n内容\n';
  const en = `---\nlang: en\ntitle: English\ndraft: false\ntranslationKey: 'page:home'\nsourceHash: ${hash(zh)}\ngeneratedBodyHash: ${hash('## Chapter\n\nContent')}\ntranslationStatus: translated\n---\n\n## Chapter\n\nContent\n`;
  for(const code of ['zh','en'])fs.mkdirSync(path.join(vault,'网站',code==='zh'?'001-zh':'002-en'),{recursive:true});
  fs.writeFileSync(path.join(vault,'网站/001-zh/zh.md'),zh);fs.writeFileSync(path.join(vault,'网站/002-en/en.md'),en);
  const label={group:'Language',switchAria:'Switch to {language}'};
  const data=code=>({lang:code,translationKey:'site-copy',language:{code,label:code==='zh'?'中文':'EN',htmlLang:code==='zh'?'zh-CN':'en',searchLanguage:code,browserTags:[code+'-*']},languageLabels:label,scriptSlots:{},bodyUtilitySlots:{}});
  const primary='---\n'+JSON.stringify(data('zh'))+'\n---\n\nCopy\n';
  fs.writeFileSync(path.join(vault,'网站/001-zh/000-texts.md'),primary);
  fs.writeFileSync(path.join(vault,'网站/002-en/000-texts.md'),'---\n'+JSON.stringify({...data('en'),translationKey:'site-copy',sourceHash:hash(primary),translationStatus:'translated',generatedBodyHash:hash('Copy')})+'\n---\n\nCopy\n');
  const languages=['zh','en'].map((code,i)=>({root:(i+1).toString().padStart(3,'0')+'-'+code,enabled:true,commonSource:'000-texts.md',sources:{'page:home':code+'.md'}}));
  fs.writeFileSync(path.join(vault,'网站/000-languages.md'),'---\n'+JSON.stringify({version:1,primary:'zh',fallback:'en',languages})+'\n---\n');
  return {vault,sourceRoot:path.join(vault,'网站'),output,site:root,manifest:{version:1,entries:[{id:'page:home',type:'page',slug:'home',legacyRoutes:['/'],locales:{zh:{source:'zh.md'},en:{source:'en.md'}},media:[]}]}};
}
for (const [name, mutate, message] of [
  ['missing Chinese source', x => fs.unlinkSync(path.join(x.vault,'网站/001-zh/zh.md')), /来源缺失/],
  ['missing English translation', x => fs.unlinkSync(path.join(x.vault,'网站/002-en/en.md')), /译文缺失/],
  ['duplicate public routes', x => x.manifest.entries.push({...x.manifest.entries[0],id:'page:duplicate'}), /路由重复|语言来源映射缺失/],
  ['media outside allowed root', x => x.manifest.entries[0].mediaOccurrences=[{id:'page:home:media:1',ordinal:1,state:'public',websiteUrl:'/assets/../private.png'}], /媒体.*越界/],
  ['stale English translation', x => fs.appendFileSync(path.join(x.vault,'网站/001-zh/zh.md'),'Changed'), /译文过期/],
  ['manually modified English needs review', x => fs.appendFileSync(path.join(x.vault,'网站/002-en/en.md'),'Manual'), /人工修改/],
  ['explicit wrong primary language',x=>{const p=path.join(x.vault,'网站/001-zh/zh.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('lang: zh','lang: en'))},/来源语言不符/],
  ['draft main source',x=>{const p=path.join(x.vault,'网站/001-zh/zh.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('draft: false','draft: true'))},/草稿不得发布/],
  ['missing primary identity',x=>{const p=path.join(x.vault,'网站/001-zh/zh.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('translationKey: page:home\n',''))},/来源身份/],
  ['private public metadata',x=>{const p=path.join(x.vault,'网站/001-zh/zh.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('title: 中文','title: 中文\nsourcePath: private'))},/未授权字段/],
]) test(`rejects ${name} before changing published tree`, async t => {
  const x = fixture(t); mutate(x);
  await assert.rejects(() => buildSite(x),message);
  assert.deepEqual(fs.readdirSync(x.output),['sentinel']);
  assert.equal(fs.readFileSync(path.join(x.output,'sentinel'),'utf8'),'unchanged');
});

test('historical primary sources may omit lang and draft',t=>{
  const x=fixture(t),p=path.join(x.vault,'网站/001-zh/zh.md'),en=path.join(x.vault,'网站/002-en/en.md'),original=fs.readFileSync(p,'utf8');
  const updated=original.replace('lang: zh\n','').replace('draft: false\n','');fs.writeFileSync(p,updated);
  fs.writeFileSync(en,fs.readFileSync(en,'utf8').replace(hash(original),hash(updated)));
  assert.equal(preflight(x).entries.length,1);
});

test('translation snapshots accept LF and CRLF equivalently',t=>{
  const x=fixture(t);for(const file of ['网站/001-zh/zh.md','网站/002-en/en.md','网站/001-zh/000-texts.md','网站/002-en/000-texts.md']){const p=path.join(x.vault,file);fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('\n','\r\n'));}
  assert.equal(preflight(x).entries.length,1);
});

for(const attribution of [false,true])test(`source attribution cleanup preserves exact source bytes (${attribution?'matching tail':'no matching tail'})`,()=>{
  const implementation=fs.readFileSync(new URL('./build.mjs',import.meta.url),'utf8');
  const start=implementation.indexOf('function withoutSourceAttribution(source) {'),end=implementation.indexOf('\n}\n',start)+2;
  assert.ok(start>=0&&end>start);
  const cleanup=vm.runInNewContext('('+implementation.slice(start,end)+')');
  const code='first  \n\n\nthird\t \n',sourceUrl='https://example.com/original',date='2026-10-20';
  const retained=' \n## Heading\n\n'+String.fromCharCode(96).repeat(3)+'text\n'+code+String.fromCharCode(96).repeat(3)+'\n\nFinal paragraph.\n';
  const body=retained+(attribution?'\nOriginal '+date+' '+sourceUrl+'\n':'');
  assert.equal(cleanup({body,data:{sourceUrl,date}}),attribution?retained+'\n':retained);
});

function threeLanguages(t) {
  const x=fixture(t),configFile=path.join(x.vault,'网站/000-languages.md');
  const parse=file=>JSON.parse(fs.readFileSync(file,'utf8').split('\n')[1]);
  const config=parse(configFile),common=parse(path.join(x.vault,'网站/002-en/000-texts.md'));
  const language={code:'fr',label:'Français',htmlLang:'fr',searchLanguage:'fr',browserTags:['fr','fr-*']};
  const directory=path.join(x.vault,'网站/003-fr');fs.mkdirSync(directory);
  const zh=fs.readFileSync(path.join(x.vault,'网站/001-zh/zh.md'),'utf8'),body='## Chapitre\n\nTexte français';
  fs.writeFileSync(path.join(directory,'fr.md'),`---\nlang: fr\ntitle: Français\ntranslationKey: page:home\nsourceHash: ${hash(zh)}\ngeneratedBodyHash: ${hash(body)}\ntranslationStatus: translated\n---\n\n${body}\n`);
  fs.writeFileSync(path.join(directory,'000-texts.md'),'---\n'+JSON.stringify({...common,lang:'fr',language})+'\n---\n\nCopy\n');
  config.languages.push({root:'003-fr',enabled:true,commonSource:'000-texts.md',sources:{'page:home':'fr.md'}});
  fs.writeFileSync(configFile,'---\n'+JSON.stringify(config)+'\n---\n');
  return {x,configFile,config};
}
test('adding a third language without ui/<code>.json fails the build before touching the published tree',async t=>{
  const {x}=threeLanguages(t);
  await assert.rejects(()=>buildSite(x),/ui\/fr\.json/);
  assert.deepEqual(fs.readdirSync(x.output),['sentinel']);
});
for(const [name,mutate,expected] of [
  ['missing third source',({x})=>fs.unlinkSync(path.join(x.vault,'网站/003-fr/fr.md')),/译文缺失/],
  ['duplicate language code',({x})=>{const p=path.join(x.vault,'网站/003-fr/000-texts.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('\"code\":\"fr\"','\"code\":\"en\"'))},/code无效或重复/],
  ['unsafe language root',({config})=>{config.languages[2].root='../private'},/root越界/],
  ['missing common copy',({x})=>fs.unlinkSync(path.join(x.vault,'网站/003-fr/000-texts.md')),/公共/],
  ['wrong translation key',({x})=>{const p=path.join(x.vault,'网站/003-fr/fr.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('page:home','wrong'))},/身份不符/],
  ['third source hash mismatch',({x})=>{const p=path.join(x.vault,'网站/003-fr/fr.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/sourceHash: [^\n]+/,'sourceHash: wrong'))},/过期/],
  ['ambiguous browser match',({x})=>{const p=path.join(x.vault,'网站/003-fr/000-texts.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('["fr","fr-*"]','["en-US"]'))},/浏览器语言规则歧义/],
  ['unsupported browser wildcard',({x})=>{const p=path.join(x.vault,'网站/003-fr/000-texts.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('["fr","fr-*"]','["f*"]'))},/语言元数据缺失/],
])test(`rejects ${name} before touching published tree`,async t=>{
  const state=threeLanguages(t);mutate(state);fs.writeFileSync(state.configFile,'---\n'+JSON.stringify(state.config)+'\n---\n');
  await assert.rejects(()=>buildSite(state.x),expected);
  assert.deepEqual(fs.readdirSync(state.x.output),['sentinel']);
});
test('primary-only preview ignores missing or stale translations and is refused by release',t=>{
  const x=fixture(t),options={sourceRoot:path.join(x.vault,'网站'),site:x.site,manifest:x.manifest};
  fs.appendFileSync(path.join(x.vault,'网站/001-zh/zh.md'),'\n新增一段。\n');
  assert.throws(()=>preflight(options),/译文过期/);
  fs.unlinkSync(path.join(x.vault,'网站/002-en/en.md'));
  assert.throws(()=>preflight(options),/译文缺失/);
  const {config,entries}=preflight({...options,primaryOnly:true});
  assert.deepEqual([config.languages.map(l=>l.code),config.fallback,Object.keys(entries[0].sources)],[['zh'],'zh',['zh']]);
  const output=path.join(x.site,'preview');fs.mkdirSync(output);fs.writeFileSync(path.join(output,'.preview'),'');
  assert.throws(()=>createReleaseManifest({siteOutput:output}),/非公开路径: \.preview/);
});
test('documentation routes use leading locale and retain chapter hierarchy', () => {
  assert.equal(localeRoute({legacyRoutes:['/docs/zh/guides/ue-tools/simple-websocket-guide/']},'en'),'/en/docs/guides/ue-tools/simple-websocket-guide/');
});

test('explicit alias runtime redirects with query and mapped hash once despite opposite stored preference',()=>{
  const data={languages:[{code:'zh'},{code:'en'}],urls:{zh:'/zh/works/tool/',en:'/en/works/tool/'},anchors:{en:{old:'use-cases'}},redirect:{pathname:'/en/old/',locale:'en'}};
  const navigations=[],window={location:{href:'https://example.com/en/old/?a=1#old',pathname:'/en/old/',replace:url=>navigations.push(url)},localStorage:{getItem:()=>'zh'}};
  const document={readyState:'complete',querySelector:()=>({textContent:JSON.stringify(data)}),querySelectorAll:()=>[],addEventListener:()=>{}};
  vm.runInNewContext(fs.readFileSync(new URL('../shared/i18n/client/language-switch.js',import.meta.url),'utf8'),{window,document,navigator:{language:'zh'},URL});
  assert.deepEqual(navigations,['https://example.com/en/works/tool/?a=1#use-cases']);
  window.location={...window.location,href:navigations[0],pathname:'/en/works/tool/'};window.SiteLanguage.init();assert.equal(navigations.length,1);
});
test('404 runtime turns platform short links into language routes with source and sends other paths to not-found',()=>{
  const data={languages:[{code:'zh',browserTags:['zh','zh-*']},{code:'en',browserTags:['en','en-*']}],fallback:'en',urls:{zh:'/zh/docs/404.html',en:'/en/docs/404.html'},notFound:{shortLinks:{f:'https://fab.com/'}}};
  const run=(href,{language='zh-CN',referrer=''}={})=>{
    const navigations=[],session=new Map(),url=new URL(href);
    const window={location:{href,pathname:url.pathname,replace:value=>navigations.push(value)},localStorage:{getItem:()=>null},sessionStorage:{setItem:(k,v)=>session.set(k,v)}};
    const document={readyState:'complete',referrer,querySelector:()=>({textContent:JSON.stringify(data)}),querySelectorAll:()=>[],addEventListener:()=>{}};
    vm.runInNewContext(fs.readFileSync(new URL('../shared/i18n/client/language-switch.js',import.meta.url),'utf8'),{window,document,navigator:{language},URL});
    return {navigations,source:session.get('mzsh-source')};
  };
  assert.deepEqual(run('https://mzsh.me/f/works/tool/docs/connect/?a=1#top'),{navigations:['https://mzsh.me/zh/works/tool/docs/connect/?a=1#top'],source:'https://fab.com/'});
  assert.deepEqual(run('https://mzsh.me/f/works/tool/',{language:'en-US',referrer:'https://www.fab.com/listings/abc?x=1'}),{navigations:['https://mzsh.me/en/works/tool/'],source:'https://www.fab.com/listings/abc'});
  assert.deepEqual(run('https://mzsh.me/f/zh/works/tool/',{language:'en-US'}).navigations,['https://mzsh.me/zh/works/tool/']);
  assert.deepEqual(run('https://mzsh.me/f//evil.example/x').navigations,['https://mzsh.me/zh//evil.example/x']);
  assert.deepEqual(run('https://mzsh.me/nope/'),{navigations:['https://mzsh.me/zh/docs/404.html'],source:undefined});
  assert.deepEqual(run('https://mzsh.me/en/missing/').navigations,['https://mzsh.me/en/docs/404.html']);
  assert.deepEqual(run('https://mzsh.me/q/works/').navigations,['https://mzsh.me/zh/docs/404.html']);
});
function supplementFixture(t,key='page:home:supplement:1') {
  const x=fixture(t),zhPath='001-zh/supplements/guide.md',enPath='002-en/supplements/guide.md';
  const zh=`---\nlang: zh\ntranslationKey: ${key}\n---\n\n中文补充\n`;
  const en=`---\nlang: en\ntranslationKey: ${key}\nsourceHash: ${hash(zh)}\ntranslationStatus: translated\ngeneratedBodyHash: ${hash('English supplement')}\n---\n\nEnglish supplement\n`;
  for(const [relative,body] of [[zhPath,zh],[enPath,en]]) {fs.mkdirSync(path.dirname(path.join(x.sourceRoot,relative)),{recursive:true});fs.writeFileSync(path.join(x.sourceRoot,relative),body);}
  const mainZhFile=path.join(x.vault,'网站/001-zh/zh.md');const originalZh=fs.readFileSync(mainZhFile,'utf8');const mainZh=originalZh.replace('---\n',`---\nsupplementSources:\n  - ${zhPath}\n`);fs.writeFileSync(mainZhFile,mainZh);
  x.manifest.entries[0].supplementTranslationKeys=[key];
  const main=fs.readFileSync(path.join(x.vault,'网站/002-en/en.md'),'utf8').replace('---\n',`---\nsupplementSources:\n  - ${enPath}\n`).replace(hash(originalZh),hash(mainZh));
  fs.writeFileSync(path.join(x.vault,'网站/002-en/en.md'),main);
  return {x,enPath};
}
for(const mismatch of ['missing','missingKey','wrongIdentity','wrongPair'])test(`rejects ${mismatch} supplement before touching output`,async t=>{
  const {x,enPath}=supplementFixture(t);
  const file=mismatch==='missing'?path.join(x.vault,'网站/002-en/en.md'):path.join(x.sourceRoot,enPath);
  const raw=fs.readFileSync(file,'utf8');
  if(mismatch==='missingKey')delete x.manifest.entries[0].supplementTranslationKeys;
  else if(mismatch==='wrongPair') {
    const other=enPath.replace('guide.md','other.md');fs.writeFileSync(path.join(x.sourceRoot,other),raw.replace('page:home:supplement:1','supplement:other'));
    fs.writeFileSync(path.join(x.vault,'网站/002-en/en.md'),fs.readFileSync(path.join(x.vault,'网站/002-en/en.md'),'utf8').replace(enPath,other));
  } else fs.writeFileSync(file,mismatch==='missing'?raw.replace(/supplementSources:\n  - [^\n]+\n/,'supplementSources: []\n'):raw.replace('page:home:supplement:1','supplement:wrong'));
  await assert.rejects(()=>buildSite(x),['missing','missingKey'].includes(mismatch)?/补充来源列表/:/补充译文身份/);
  assert.deepEqual(fs.readdirSync(x.output),['sentinel']);assert.equal(fs.readFileSync(path.join(x.output,'sentinel'),'utf8'),'unchanged');
});

test('draft supplemental source refuses publication before changing output',async t=>{
  const {x,enPath}=supplementFixture(t),file=path.join(x.sourceRoot,enPath);
  fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('lang: en','lang: en\ndraft: true'));
  await assert.rejects(()=>buildSite(x),/补充草稿不得发布/);
  assert.deepEqual(fs.readdirSync(x.output),['sentinel']);
});

// These cases exercise the same manifest normalization used by buildSite.