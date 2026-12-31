import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {parse} from 'parse5';
import YAML from 'yaml';
import {readLanguages,languageSource} from '../build/languages.mjs';
import {localeRoute,preflight} from '../build/build.mjs';
import {projectPublication} from '../build/publication.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here,'../..');
const sourceRoot=path.join(site,'src');
const outputAt=process.argv.indexOf('--output');
if(outputAt>=0&&!process.argv[outputAt+1])throw Error('--output 必须指定目录');
const output=path.resolve(site,outputAt>=0?process.argv[outputAt+1]:'dist/site');
const manifest=JSON.parse(fs.readFileSync(path.resolve(here,'../build/manifest.json'),'utf8'));
const config=readLanguages(sourceRoot,manifest.entries.map(e=>e.id)),primary=config.languages.find(l=>l.code===config.primary);
const attrs = n => Object.fromEntries((n.attrs || []).map(x => [x.name,x.value]));
function find(node,predicate) {
  const matches = [];
  const walk = n => { if (predicate(n,attrs(n))) matches.push(n); for (const child of n.childNodes || []) walk(child); };
  walk(node);
  return matches;
}
function one(node,predicate) { const found = find(node,predicate); assert.equal(found.length,1); return found[0]; }
const has = (a,name) => (a.class || '').split(/\s+/).includes(name);
function text(node) { return node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join(''); }
const list = parse(fs.readFileSync(path.join(output,'zh/cases/index.html'),'utf8'));
const validated=preflight({manifest,site});
const publicCases=projectPublication({...validated,site,redirects:manifest.redirects}).entries.filter(entry=>entry.type==='case');
const cards = find(list,(n,a) => a['data-item'] !== undefined);
assert.deepEqual(cards.map(card => attrs(card)['data-slug']).sort(),publicCases.map(entry=>entry.slug).sort());
// 分类：筛选按钮、分组标题、分组内卡片与显示数量都要和分类数据一致。
const categories=new Map();for(const entry of publicCases){const name=entry.projectedCategory.zh.name;categories.set(name,[...(categories.get(name)||[]),entry.slug]);}
const groups=find(list,(n,a) => a['data-group'] !== undefined);
assert.deepEqual(groups.map(group=>text(one(group,n=>n.tagName==='h2'))).sort(),[...categories.keys()].sort());
for (const group of groups) {
  const id=attrs(group)['data-group'],name=text(one(group,n=>n.tagName==='h2')),members=find(group,(n,a)=>a['data-item']!==undefined);
  assert.equal(text(one(list,(n,a) => n.tagName === 'button' && a['data-filter'] === id)),name);
  assert.deepEqual(members.map(card=>attrs(card)['data-slug']).sort(),categories.get(name).sort());
  assert.ok(members.every(card=>attrs(card)['data-category']===id));
  assert.equal(text(one(group,(n,a) => has(a,'cnt'))),String(members.length));
}
// 执行发布脚本里的搜索判断本身，脚本改写法时这里会报错提醒同步。
const siteScript = one(list,(n,a) => n.tagName === 'script' && a.src?.startsWith('/assets/site/site.js'));
const siteCode = fs.readFileSync(path.join(output,attrs(siteScript).src.split('?')[0].slice(1)),'utf8');
const matcher = siteCode.match(/query\.split\(\/\\s\+\/\)\.every\(\(word\) => item\.dataset\.search\.includes\(word\)\)/)?.[0];
assert.ok(matcher,'发布脚本里找不到搜索判断');
const matches=(card,query)=>vm.runInNewContext(matcher,{query:query.trim().toLowerCase(),item:{dataset:{search:attrs(card)['data-search']}}});
assert.ok(cards.every(card=>!matches(card,'不存在的关键词zzz')));
for (const entry of manifest.entries.filter(e=>e.type==='case')) {
  const source = fs.readFileSync(path.join(sourceRoot,languageSource(primary,primary.sources[entry.id])),'utf8');
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/);
  const data = YAML.parse(match[1]);
  if(data.status==='开发中'||data.workInfo?.stage==='developing'){assert.equal(fs.existsSync(path.join(output,localeRoute(entry,'zh').slice(1),'index.html')),false);continue;}
  const card = one(list,(n,a) => a['data-item'] !== undefined && a['data-slug'] === data.slug);
  assert.equal(attrs(card).href,localeRoute(entry,'zh'));
  assert.equal(text(one(card,n => n.tagName === 'h3')),data.title);
  assert.ok(find(card,n => n.tagName === 'p').some(n => text(n) === data.description));
  const markup = fs.readFileSync(path.join(output,localeRoute(entry,'zh').slice(1),'index.html'),'utf8');
  const doc = parse(markup), h1 = one(doc,n => n.tagName === 'h1');
  assert.equal(text(h1),data.title);
  assert.equal(attrs(one(doc,(n,a) => n.tagName === 'link' && a.rel === 'canonical')).href,'https://mzsh.me' + localeRoute(entry,'zh'));
  assert.equal(find(doc,(n,a) => n.tagName === 'script' && a['data-mzsh-analytics'] !== undefined).length,1);
  one(doc,(n,a) => n.tagName === 'link' && a.href?.startsWith('/assets/site/site.css'));
  const prose = one(doc,(n,a) => n.tagName === 'article' && has(a,'prose'));
  assert.ok(text(prose).trim().length>0);
  const headings=[...source.slice(match[0].length).matchAll(/^## (.+)$/gm)].map(m=>m[1].trim());
  assert.ok(headings.length>0,data.slug+' source sections');
  assert.deepEqual(find(prose,n => n.tagName==='h2').map(text),headings);
  const coverUrl = entry.cover.websiteUrl;
  assert.equal(data.websiteCoverUrl,coverUrl);
  assert.ok(fs.statSync(path.join(output,coverUrl.slice(1))).isFile());
  const heroMedia = one(doc,(n,a) => has(a,'project-hero-media'));
  const gallery=validated.galleries.get(entry.id);
  if(gallery){
    assert.equal(find(heroMedia,(n,a)=>a['data-gallery-panel']!==undefined).length,gallery.length);
    for(const item of gallery)if(item.kind==='image'){
      const trigger=one(heroMedia,(n,a)=>a['data-media-image']!==undefined&&a.href===item.websiteUrl);
      assert.equal(attrs(trigger)['data-media-src'],item.websiteUrl);
      assert.equal(attrs(one(trigger,n=>n.tagName==='img')).src,item.websiteUrl);
    }else{
      const video=one(heroMedia,(n,a)=>n.tagName==='source'&&a.src===item.websiteUrl).parentNode;
      assert.equal(video.tagName,'video');
      assert.equal(attrs(video).poster,item.poster.websiteUrl);
    }
  }else{
    const trigger=one(heroMedia,(n,a)=>a['data-media-image']!==undefined);
    assert.equal(attrs(trigger).href,coverUrl);assert.equal(attrs(trigger)['data-media-src'],coverUrl);
    assert.equal(attrs(one(heroMedia,n=>n.tagName==='img')).src,coverUrl);
  }
  assert.equal(attrs(one(card,n => n.tagName === 'img')).src,coverUrl);
  for (const query of [data.title,data.description,...data.tags]) assert.ok(matches(card,query),data.slug+' 搜索不到: '+query);
}
console.log('公开项目案例的路由、卡片、正文、封面、放大链接、分类与搜索：通过');
