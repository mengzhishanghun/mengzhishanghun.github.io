import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import * as build from './build.mjs';
import * as documents from './work-documents.mjs';
import {attrs,walk} from './extract-dom.mjs';
import {parse,parseFragment} from 'parse5';
const {localeRoute,readSource}=build;
import {documentCatalog,documentLayout,resolveDocumentAlias,validateDocumentSourcePath} from './work-documents.mjs';

const chapter=(slug,group,order)=>({id:`doc:cleaner:${slug}`,translationKey:`doc:cleaner:${slug}`,slug:`cleaner-${slug}`,type:'doc',template:'docs/templates/document.html',legacyRoutes:[],docPage:{work:'cleaner',group,slug,order},sources:{zh:{data:{title:slug}},en:{data:{title:slug.toUpperCase()}}}});
const first=chapter('setup','start',1),last=chapter('cleanup','usage',1);
const work={id:'work:cleaner',type:'work',slug:'cleaner',legacyRoutes:['/works/cleaner/'],sources:{zh:{data:{title:'Cleaner'}},en:{data:{title:'Cleaner'}}}};
const index={id:'page:works-index',legacyRoutes:['/works/']};
const groups={cleaner:[{id:'usage',order:2,titles:{zh:'使用',en:'Usage'}},{id:'start',order:1,titles:{zh:'开始',en:'Start'}}]};
const entries=[work,index,last,first],codes=['zh','en'];

test('chapter routes only change language; sections and adjacent links follow metadata',()=>{
  const catalog=documentCatalog(entries,groups,codes);
  assert.equal(localeRoute(first,'zh'),'/zh/works/cleaner/docs/setup/');
  assert.equal(localeRoute(first,'en'),'/en/works/cleaner/docs/setup/');
  const visible=documentLayout(first,'en',entries,catalog,localeRoute);
  assert.deepEqual(visible.groups.map(g=>g.title),['Start','Usage']);
  assert.equal(visible.groups[0].chapters[0].current,true);
  assert.equal(visible.previous,null);
  assert.equal(visible.next.href,'/en/works/cleaner/docs/cleanup/');
  assert.equal(visible.back.href,'/en/works/cleaner/');
  assert.equal(documentLayout(first,'en',entries.filter(e=>e!==work),catalog,localeRoute).back.href,'/en/works/');
});

test('reject incomplete group translations, duplicate order, aliases, and mismatched source placement',()=>{
  assert.throws(()=>documentCatalog(entries,{cleaner:[{id:'start',order:1,titles:{zh:'开始'}}]},codes),/分组/);
  assert.throws(()=>documentCatalog([...entries,chapter('install','start',1)],groups,codes),/顺序/);
  assert.throws(()=>documentCatalog([work,{...first,legacyRoutes:['/docs/setup/']},last],groups,codes),/章节/);
  const layout={work:'网站/001-作品/001-工具/Cleaner/README.md',groupOrder:1,docPage:first.docPage};
  assert.equal(validateDocumentSourcePath('网站/001-作品/001-工具/Cleaner/文档/001-入门/001-安装.md',layout),'001-入门');
  assert.equal(validateDocumentSourcePath('网站/001-作品/001-工具/Cleaner/001-入门/001-安装.md',layout),'001-入门');
  for(const source of ['网站/001-作品/001-工具/Other/001-入门/001-安装.md','网站/001-作品/001-工具/Cleaner/001-入门/002-安装.md','网站/001-作品/001-工具/Cleaner/002-入门/001-安装.md','网站/001-作品/001-工具/Cleaner/文档/001-入门/extra/001-安装.md'])assert.throws(()=>validateDocumentSourcePath(source,layout),/章节/);
});

test('date filenames provide chapter titles and sort newest first',()=>{
  const older=documents.parseDocumentFilename('2024-02-29.md');
  const newer=documents.parseDocumentFilename('2026-11-23.md');
  assert.deepEqual(older,{title:'2024-02-29',order:79759771});
  assert.deepEqual(newer,{title:'2026-11-23',order:79738877});
  const dated=[chapter(older.title,'start',older.order),chapter(newer.title,'start',newer.order)];
  const catalog=documentCatalog([work,...dated,last],groups,codes);
  assert.deepEqual(catalog.get('cleaner')[0].chapters.map(item=>item.sources.zh.data.title),['2026-11-23','2024-02-29']);
});

test('chapter filenames reject invalid dates and preserve numbered titles',()=>{
  assert.deepEqual(documents.parseDocumentFilename('001-Setup guide.md'),{title:'Setup guide',order:1});
  assert.equal(documents.parseDocumentFilename('0001-01-01.md').title,'0001-01-01');
  assert.equal(documents.parseDocumentFilename('2000-02-29.md').title,'2000-02-29');
  assert.equal(documents.parseDocumentFilename('9999-12-31.md').title,'9999-12-31');
  for(const name of ['0000-01-01.md','1900-02-29.md','2023-02-29.md','2026-04-31.md','2026-01-00.md','2026-13-01.md','000-Setup.md','001-Sub/Setup.md','001-Sub\\Setup.md','001-Bad:Title.md','001-Bad\u007fTitle.md','2026-11-23.md\n'])assert.throws(()=>documents.parseDocumentFilename(name),/章节/);
});

test('dated chapters still require the registered order and work directory',()=>{
  const root='网站/001-作品/001-工具/Cleaner';
  const layout={work:`${root}/README.md`,groupOrder:1,docPage:{...first.docPage,order:79738877}};
  const source=`${root}/001-Updates/2026-11-23.md`;
  assert.equal(validateDocumentSourcePath(source,layout),'001-Updates');
  assert.equal(validateDocumentSourcePath(`${root}/文档/001-Updates/2026-11-23.md`,layout),'001-Updates');
  assert.throws(()=>validateDocumentSourcePath(source,{...layout,docPage:{...layout.docPage,order:79738878}}),/章节/);
  for(const outside of [source.replace('/Cleaner/','/Other/'),source.replace('/001-Updates/','/../001-Updates/'),source.replace('/001-Updates/','//001-Updates/'),source.replace('/001-Updates/','\\001-Updates/'),source.replace('/001-Updates/','/001-Updates:/')])assert.throws(()=>validateDocumentSourcePath(outside,layout),/章节/);
});

test('split old links can target another page and require exactly one real anchor',()=>{
  const options={entries,locale:'en',route:localeRoute,pageIds:new Map([[last.id+':en',new Map([['run',1]])]])};
  assert.deepEqual(resolveDocumentAlias({id:last.id,anchor:'run'},options),{path:'/en/works/cleaner/docs/cleanup/',anchor:'run'});
  assert.throws(()=>resolveDocumentAlias({id:last.id,anchor:'missing'},options),/锚点/);
  assert.throws(()=>resolveDocumentAlias({id:'doc:other:bad'},options),/目标/);
});

test('retired manual resolves cross-page fragments in its explicit language, keeping queries',()=>{
  const pathname='/docs/en/guide/',navigations=[],data={languages:[{code:'zh'},{code:'en'}],urls:{zh:localeRoute(first,'zh'),en:localeRoute(first,'en')},anchors:{en:{old:{path:localeRoute(last,'en'),anchor:'run'},top:{path:localeRoute(last,'en'),anchor:''}}},redirect:{pathname,locale:'en'}};
  const window={location:{href:'https://example.com'+pathname+'?view=full#old',pathname,replace:url=>navigations.push(url)},localStorage:{getItem:()=>'zh'}};
  const document={readyState:'complete',querySelector:()=>({textContent:JSON.stringify(data)}),querySelectorAll:()=>[],addEventListener:()=>{}};
  vm.runInNewContext(fs.readFileSync(new URL('../shared/i18n/client/language-switch.js',import.meta.url),'utf8'),{window,document,navigator:{language:'zh'},URL});
  assert.deepEqual(navigations,['https://example.com/en/works/cleaner/docs/cleanup/?view=full#run']);
  assert.equal(window.SiteLanguage.targetUrl(data,'en',window.location.href.replace('#old','#top')),'https://example.com/en/works/cleaner/docs/cleanup/?view=full');
});


test('chapter Markdown renders native headings and anchors without legacy heading scaffolds',async()=>{
  const entry={...first,sources:{zh:{data:{title:'Guide'},body:'# Guide\n\n## First step\n\n### Details\n\n#### Deep link\n\n## First step\n'}}};
  const result=await build.renderBody(entry,'zh',{primary:'zh',copy:{zh:{codeLabels:{}}},entries});
  const expected=[[1,'guide'],[2,'first-step'],[3,'details'],[4,'deep-link'],[2,'first-step-1']];
  assert.deepEqual(result.headings.map(heading=>[heading.depth,heading.slug]),expected);
  const actual=[];
  walk(parseFragment(result.code),node=>{if(/^h[1-6]$/.test(node.tagName||''))actual.push([Number(node.tagName[1]),attrs(node).id]);});
  assert.deepEqual(actual,expected);
});






test('canonical chapter restores migrated hashes on load, Astro navigation and hash changes',()=>{
  const pathname='/en/works/cleaner/docs/setup/',origin='https://example.com',navigations=[],events={};
  const data={locale:'en',languages:[{code:'zh'},{code:'en'}],urls:{zh:localeRoute(first,'zh'),en:pathname},anchors:{zh:{current:'translated'},en:{current:'current'}},anchorAliases:{zh:{old:{path:localeRoute(last,'zh'),anchor:'运行'}},en:{old:{path:localeRoute(last,'en'),anchor:'run'},same:{path:pathname,anchor:'current'}}}};
  const location={href:origin+pathname+'?view=full#old',pathname,replace:url=>navigations.push(url)};
  const window={location,addEventListener:(name,fn)=>{events[name]=fn;}};
  const document={readyState:'complete',querySelector:()=>({textContent:JSON.stringify(data)}),querySelectorAll:()=>[],addEventListener:(name,fn)=>{events[name]=fn;}};
  vm.runInNewContext(fs.readFileSync(new URL('../shared/i18n/client/language-switch.js',import.meta.url),'utf8'),{window,document,navigator:{language:'en'},URL});
  assert.deepEqual(navigations,[origin+localeRoute(last,'en')+'?view=full#run']);
  events['astro:after-swap']();events['astro:page-load']();assert.equal(navigations.length,1);
  assert.equal(window.SiteLanguage.targetUrl(data,'zh',location.href),origin+localeRoute(last,'zh')+'?view=full#%E8%BF%90%E8%A1%8C');
  for(const hash of ['#current','#unknown']){location.href=origin+pathname+hash;events.hashchange();assert.equal(navigations.length,1);}
  location.href=origin+pathname+'?view=full#same';events.hashchange();assert.equal(navigations.at(-1),origin+pathname+'?view=full#current');
  location.href=origin+pathname+'#old';events['astro:after-swap']();assert.equal(navigations.at(-1),origin+localeRoute(last,'en')+'#run');
});

test('document anchor projection requires unique final targets on the same published work',()=>{
  const pageIds=new Map([[first.id+':en',new Map([['real',1]])],[last.id+':en',new Map([['run',1]])],[work.id+':en',new Map([['main',1]])]]);
  pageIds.set(work.id+':zh',new Map([['main',1]]));
  const sharedAliases={old:{id:work.id,anchor:'main'},'旧章':{id:work.id,anchor:'main'}};
  const aliasEntry={...first,anchorAliases:{zh:sharedAliases,en:{...sharedAliases,runOld:{id:last.id,anchor:'run'}}}};
  const options={entries,codes,pageIds,route:localeRoute};
  const projected=documents.projectDocumentAnchorAliases(aliasEntry,options);
  for(const locale of codes)for(const id of ['old','旧章'])assert.deepEqual(projected[locale][id],{path:localeRoute(work,locale),anchor:'main'});
  assert.deepEqual(projected.en.runOld,{path:localeRoute(last,'en'),anchor:'run'});
  const validate=(anchorAliases,overrides)=>documents.projectDocumentAnchorAliases({...aliasEntry,anchorAliases},{...options,...overrides});
  assert.throws(()=>validate({en:{real:{id:last.id,anchor:'run'}}}),/冲突/);
  assert.throws(()=>validate({en:{old:{id:last.id,anchor:'old'}}}),/缺失或歧义/);
  assert.throws(()=>validate({de:aliasEntry.anchorAliases.en}),/语言/);
  assert.throws(()=>validate({en:{'#bad':{id:last.id,anchor:'run'}}}),/配置/);
  assert.throws(()=>validate(aliasEntry.anchorAliases,{entries:entries.filter(item=>item!==work)}),/缺失/);
  assert.throws(()=>validate({en:{old:{id:'work:outside',anchor:'main'}}},{entries:[...entries,{...work,id:'work:outside',slug:'outside'}]}),/所属作品/);
  pageIds.get(last.id+':en').set('run',2);assert.throws(()=>validate(aliasEntry.anchorAliases),/缺失或歧义/);
});
