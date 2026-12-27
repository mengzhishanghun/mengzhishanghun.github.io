import fs from 'node:fs';import assert from 'node:assert/strict';import test from 'node:test';import path from 'node:path';import {parse} from 'parse5';
import {isDeveloping} from '../build/publication.mjs';
import {localeRoute} from '../build/build.mjs';
import {attrs,walk} from '../build/extract-dom.mjs';import {parseSource} from '../import/import.mjs';
const manifest=JSON.parse(fs.readFileSync(new URL('../build/manifest.json',import.meta.url),'utf8'));
const publishedWorks=manifest.entries.filter(e=>e.type==='work').filter(e=>!isDeveloping({...e,sources:{zh:{data:parseSource(fs.readFileSync(new URL('./content/zh/'+e.slug+'.md',import.meta.url),'utf8')).data}}}));
const text=node=>node.nodeName==='#text'?node.value:(node.childNodes||[]).map(text).join('');
// 中英文作品页都由改版模板渲染（src/site/render.mjs 的 handles）。
const restyledLocales=['zh','en'];
// 作品状态与按钮的期望值直接从作品源数据和界面文案推出，不复用渲染代码。
const ui=Object.fromEntries(['zh','en'].map(lang=>[lang,JSON.parse(fs.readFileSync(new URL('../site/ui/'+lang+'.json',import.meta.url),'utf8'))]));
const channelKind=channel=>channel.kind==='sale'&&/fab\.com/.test(channel.href)?'fab':channel.kind==='open-source'&&/github\.com/.test(channel.href)?'github':channel.kind;
const facts=JSON.parse(fs.readFileSync(new URL('../site/works.json',import.meta.url),'utf8'));
const expectedStatuses=(info,lang,slug)=>[...(info.stage?[[info.stage,ui[lang].status[info.stage]]]:[]),...(facts[slug]?.testing?[['testing',ui[lang].status.testing]]:[]),...info.channels.filter(c=>c.kind!=='docs').map(c=>[c.kind,ui[lang].status[channelKind(c)]])].filter(([,label])=>label);
const classesOf=node=>(attrs(node).class||'').split(/\s+/);
test('restyled work pages show source statuses and one action per channel with working documentation routes',()=>{
 let pages=0;
 for(const entry of publishedWorks)for(const lang of restyledLocales){
  const info=parseSource(fs.readFileSync(new URL(`./content/${lang}/${entry.slug}.md`,import.meta.url),'utf8')).data.workInfo;
  const file=path.resolve(process.env.SITE_OUTPUT||'dist/site',lang,'works',entry.slug,'index.html'),doc=parse(fs.readFileSync(file,'utf8'));
  const badges=[],actions=[];
  walk(doc,node=>{const classes=classesOf(node);
   if(classes.includes('d-st'))badges.push([classes.find(c=>c.startsWith('d-st-')).slice(5),text(node).replace(/^●\s*/,'')]);
   if(node.tagName==='a'&&classes.includes('btn')&&classesOf(node.parentNode).includes('d-act'))actions.push({href:attrs(node).href,text:text(node),target:attrs(node).target});
  });
  assert.ok(info,file);
  assert.deepEqual(badges,expectedStatuses(info,lang,entry.slug),file);
  assert.equal(actions.length,info.channels.length,file);
  info.channels.forEach((channel,i)=>{
   const action=actions[i],label=ui[lang].actions[channel.kind==='docs'?'docs':channelKind(channel)]||ui[lang].actions[channel.kind];
   assert.deepEqual([action.href,action.text],[channel.href,label],file);
   if(/^https?:/.test(channel.href))assert.equal(action.target,'_blank',file);
   else assert.ok(fs.existsSync(path.resolve(process.env.SITE_OUTPUT||'dist/site',channel.href.slice(1),'index.html')),file+' documentation target '+channel.href);
  });
  pages++;
 }
 assert.equal(pages,publishedWorks.length*restyledLocales.length);
});

test('restyled work indexes show statuses on every published work card while other indexes show none',()=>{
 for(const lang of restyledLocales){
  const root=path.resolve(process.env.SITE_OUTPUT||'dist/site',lang),doc=parse(fs.readFileSync(path.join(root,'works/index.html'),'utf8'));
  const seen=[];
  walk(doc,card=>{
   if(!classesOf(card).includes('content-card')||!classesOf(card).includes('work'))return;
   const slug=attrs(card)['data-slug'],info=parseSource(fs.readFileSync(new URL('./content/'+lang+'/'+slug+'.md',import.meta.url),'utf8')).data.workInfo;
   const badges=[];walk(card,node=>{const classes=classesOf(node);if(classes.includes('st'))badges.push([classes.find(c=>c.startsWith('st-')).slice(3),text(node)]);});
   assert.deepEqual(badges,expectedStatuses(info,lang,slug),slug+' '+lang);seen.push(slug);
  });
  assert.deepEqual(seen.sort(),publishedWorks.map(e=>e.slug).sort(),lang);
  for(const relative of ['cases/index.html','blog/index.html']){
   const other=parse(fs.readFileSync(path.join(root,relative),'utf8')),badges=[];walk(other,node=>{if(classesOf(node).includes('st'))badges.push(node);});assert.equal(badges.length,0,lang+' '+relative);
  }
 }
});

test('developing work pages and their legacy routes are absent while tutorials stay available',()=>{
 const works=manifest.entries.filter(e=>e.type==='work');
 const developing=works.filter(e=>!publishedWorks.includes(e));
 const root=process.env.SITE_OUTPUT||'dist/site',sitemap=fs.readFileSync(path.resolve(root,'sitemap.xml'),'utf8');
 for(const entry of developing){
  const routes=[...entry.legacyRoutes,...['zh','en'].map(lang=>'/'+lang+'/works/'+entry.slug+'/'),...(manifest.redirects||[]).filter(a=>a.id===entry.id).map(a=>a.route)];
  for(const route of routes){assert.equal(fs.existsSync(path.resolve(root,route.slice(1)+(route.endsWith('/')?'index.html':''))),false,route);assert.equal(sitemap.includes('https://mzsh.me'+route+'<'),false,route);}
 }
 for(const entry of manifest.entries.filter(e=>e.type==='doc'&&e.slug.startsWith('mcp-')))for(const lang of ['zh','en']){
  const route=localeRoute(entry,lang);assert.ok(fs.existsSync(path.resolve(process.env.SITE_OUTPUT||'dist/site',route.slice(1),'index.html')),entry.id);
 }
});
