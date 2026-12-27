// 中文新外壳页面的产物契约：读取已构建的站点（默认 dist/site，可用 SITE_OUTPUT 指定）。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../../'+(process.env.SITE_OUTPUT||'dist/site')+'/',import.meta.url));
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');
const pages=(function walk(dir){return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(item=>item.isDirectory()?walk(dir+'/'+item.name):item.name==='index.html'?[dir+'/index.html']:[]);})('zh');
const shell=pages.filter(page=>read(page).includes('<header class="site-header">'));
const details=type=>fs.readdirSync(path.join(root,'zh',type),{withFileTypes:true}).filter(item=>item.isDirectory()&&fs.existsSync(path.join(root,'zh',type,item.name,'index.html'))).map(item=>`/zh/${type}/${item.name}/`);
const exists=url=>{const clean=decodeURIComponent(url.split(/[?#]/)[0]);const file=path.join(root,clean.endsWith('/')?clean+'index.html':clean);return fs.existsSync(file)||fs.existsSync(file+'/index.html');};
const attr=(html,name)=>[...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`,'g'))].map(match=>match[1].replaceAll('&amp;','&'));

test('every zh page uses the new shell',()=>{
  assert.ok(shell.length>0);
  assert.deepEqual(pages.filter(page=>!shell.includes(page)),[]);
});

test('new shell pages carry one h1, the analytics tag and the shared client files',()=>{
  for(const page of shell){
    const html=read(page);
    assert.equal(html.match(/<h1[\s>]/g)?.length,1,page+' h1');
    assert.equal(html.match(/data-mzsh-analytics/g)?.length,1,page+' analytics');
    assert.match(html,/<html[^>]*lang="zh-CN"/,page+' lang');
    for(const asset of ['/assets/site/site.css','/assets/site/site.js'])assert.ok(html.includes(asset+'?v='),page+' '+asset);
  }
});

test('internal links and media in new shell pages resolve to published files',()=>{
  const missing=new Set();
  for(const page of shell){
    const html=read(page);
    for(const url of [...attr(html,'href'),...attr(html,'src'),...attr(html,'poster'),...attr(html,'data-qr-src')])
      if(url.startsWith('/')&&!url.startsWith('//')&&!exists(url))missing.add(page+' -> '+url);
  }
  assert.deepEqual([...missing],[]);
});

for(const type of ['works','cases','blog'])test(`zh/${type} index links every published detail page`,()=>{
  const html=read(`zh/${type}/index.html`),links=new Set(attr(html,'href').map(url=>url.split(/[?#]/)[0]));
  const expected=details(type);
  assert.ok(expected.length>0);
  assert.deepEqual(expected.filter(url=>!links.has(url)),[]);
});

test('outline links on detail pages point at headings on the same page',()=>{
  const broken=[];
  for(const page of shell.filter(page=>/^zh\/(works|cases|blog)\/[^/]+\//.test(page))){
    const html=read(page),ids=new Set(attr(html,'id'));
    const toc=html.match(/<nav[^>]*class="[^"]*\btoc\b[^"]*"[\s\S]*?<\/nav>/)?.[0]||'';
    for(const href of attr(toc,'href'))if(href.startsWith('#')&&!ids.has(decodeURIComponent(href.slice(1))))broken.push(page+' '+href);
  }
  assert.deepEqual(broken,[]);
});

test('home shows the featured cases, works and posts',()=>{
  const html=read('zh/index.html');
  for(const selector of ['class="cases"','class="works"','class="posts3"','data-reel','data-reel-zoom'])assert.ok(html.includes(selector),selector);
  const cards=attr(html,'href').filter(url=>/^\/zh\/(cases|works|blog)\/[^/]+\/$/.test(url));
  assert.ok(new Set(cards).size>=9,'3 cases + 3 works + 3 posts');
});

test('home and contact link the three platforms',()=>{
  for(const page of ['zh/index.html','zh/contact/index.html']){
    const platforms=read(page).match(/<nav class="hp"[\s\S]*?<\/nav>/)?.[0]||'';
    assert.deepEqual(attr(platforms,'href').map(url=>new URL(url).hostname),['space.bilibili.com','ifdian.net','github.com'],page);
  }
});

test('contact copies the WeChat ID and email, support switches between all QR codes',()=>{
  const contact=read('zh/contact/index.html');
  const copies=attr(contact,'data-copy');
  assert.ok(copies.includes('mengzhishanghun'),'wechat');
  assert.ok(copies.some(value=>/^[^@\s]+@[^@\s]+$/.test(value)),'email');
  const support=read('zh/support/index.html');
  const sources=attr(support,'data-qr-src');
  assert.equal(sources.length,3);
  assert.ok(attr(support,'src').includes(sources[0]),'first QR shown by default');
  for(const source of sources)assert.ok(exists(source),source);
});

test('works under Fab review show the review note on the work page and every doc page',()=>{
  const facts=JSON.parse(fs.readFileSync(fileURLToPath(new URL('./works.json',import.meta.url)),'utf8'));
  for(const [slug,info] of Object.entries(facts))for(const locale of ['zh','en']){
    const dir=path.join(root,locale,'works',slug);if(!fs.existsSync(path.join(dir,'index.html')))continue;
    const docs=fs.existsSync(path.join(dir,'docs'))?fs.readdirSync(path.join(dir,'docs'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>`${locale}/works/${slug}/docs/${d.name}/index.html`):[];
    for(const page of [`${locale}/works/${slug}/index.html`,...docs]){
      const html=read(page),notes=html.match(/class="callout review-note"/g)||[];
      assert.equal(notes.length,info?.review?1:0,page);
      if(info?.review)assert.ok(html.includes(info.review.version)&&html.includes(info.review.date),page);
    }
  }
});

test('works in final testing show the testing note on the work page and every doc page',()=>{
  const facts=JSON.parse(fs.readFileSync(fileURLToPath(new URL('./works.json',import.meta.url)),'utf8'));
  const tested=Object.keys(facts).filter(slug=>facts[slug].testing);
  for(const locale of ['zh','en']){
    for(const slug of tested)assert.ok(fs.existsSync(path.join(root,locale,'works',slug,'index.html')),locale+' '+slug+' not published');
    for(const slug of fs.readdirSync(path.join(root,locale,'works'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)){
      const dir=path.join(root,locale,'works',slug),info=facts[slug]?.testing;
      if(!fs.existsSync(path.join(dir,'index.html')))continue;
      const docs=fs.existsSync(path.join(dir,'docs'))?fs.readdirSync(path.join(dir,'docs'),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>`${locale}/works/${slug}/docs/${d.name}/index.html`):[];
      for(const page of [`${locale}/works/${slug}/index.html`,...docs]){
        const html=read(page),notes=html.match(/class="callout testing-note"/g)||[];
        assert.equal(notes.length,info?1:0,page);
        if(info)assert.ok(html.includes(info.version),page);
      }
    }
  }
});

test('the root page is indexable and purpose titles match published works',()=>{
  const html=read('index.html'),map=read('sitemap.xml');
  assert.doesNotMatch(html,/noindex/);
  assert.match(html,/<link rel="canonical" href="https:\/\/mzsh\.me\/">/);
  assert.match(map,/<loc>https:\/\/mzsh\.me\/<\/loc>/);
  for(const locale of ['zh','en']){
    assert.ok(html.includes(`<a href="/${locale}/"`),locale);
    for(const page of ['index.html',`${locale}/index.html`])assert.match(read(page),/hreflang="x-default" href="https:\/\/mzsh\.me\/"/,page);
  }
  const titles=JSON.parse(fs.readFileSync(fileURLToPath(new URL('./page-titles.json',import.meta.url)),'utf8'));
  assert.deepEqual(Object.keys(titles.en.works).sort(),Object.keys(titles.zh.works).sort());
  assert.deepEqual(Object.keys(titles.en.tools).sort(),Object.keys(titles.zh.tools).sort());
  assert.ok(read('zh/works/simple-udp/index.html').includes('<title>SimpleUDP：'+titles.zh.works['simple-udp']));
  assert.ok(read('en/works/simple-udp/index.html').includes('<title>SimpleUDP: '+titles.en.works['simple-udp']));
});
