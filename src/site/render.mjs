// 展示层：所有页面按类型直接生成 HTML，没有模板文件。
// 正文仍由 build.mjs 的 renderBody 产出；这里只负责外壳、列表和详情页结构。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {enhanceWorkBody,enhanceCaseBody,enhanceProse,wrapTables} from './enhance.mjs';
import * as tools from '../tools/render.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
// 界面文案按语言放在 ui/<code>.json；以后加新语言须先写 ui/<code>.json，缺少时构建直接失败。
export const ui=Object.fromEntries(fs.readdirSync(path.join(here,'ui')).filter(file=>/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*\.json$/.test(file)).map(file=>[file.slice(0,-5),JSON.parse(fs.readFileSync(path.join(here,'ui',file),'utf8'))]));
const missingKeys=(base,other,prefix='')=>Object.keys(base).flatMap(key=>!Object.hasOwn(other,key)?[prefix+key]:base[key]&&typeof base[key]==='object'&&!Array.isArray(base[key])&&other[key]&&typeof other[key]==='object'?missingKeys(base[key],other[key],prefix+key+'.'):[]);
for(const [code,copy] of Object.entries(ui)){const missing=missingKeys(ui.zh,copy);if(missing.length)throw Error('界面文案缺项: ui/'+code+'.json 缺少 '+missing.slice(0,5).join(', ')+(missing.length>5?' 等 '+missing.length+' 项':''));}
export function requireUI(code){if(!ui[code])throw Error('缺少界面文案: ui/'+code+'.json；以后加新语言须先写 ui/'+code+'.json');return ui[code];}
const pageTitles=JSON.parse(fs.readFileSync(path.join(here,'page-titles.json'),'utf8'));
const workFacts=JSON.parse(fs.readFileSync(path.join(here,'works.json'),'utf8'));
// hidden：作品页、文档章节、列表卡片和站内链接都不出现在正式产物里。
export const hiddenWorks=new Set(Object.entries(workFacts).filter(([,facts])=>facts.hidden).map(([slug])=>slug));
const developingNote=(t,slug)=>workFacts[slug]?.developing?`<p class="callout testing-note" role="note">${esc(t.developing)}</p>`:'';
const reviewNote=(t,slug)=>{const r=workFacts[slug]?.review;return r?`<p class="callout review-note" role="note">${esc(t.review.replaceAll('{version}',r.version).replaceAll('{date}',r.date))}</p>`:'';};
const testingNote=(t,slug)=>{const x=workFacts[slug]?.testing;return x?`<p class="callout testing-note" role="note">${esc(t.testing.replaceAll('{version}',x.version))}</p>`:'';};
export const clientFiles={'assets/site/site.css':path.join(here,'client/site.css'),'assets/site/site.js':path.join(here,'client/site.js'),...tools.files};

const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const icon={
  globe:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  chevron:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>',
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>',
};
const navigation=[['page:home','home'],['page:cases-index','cases'],['page:works-index','works'],['page:blog-index','blog'],[tools.indexId,'tools']];
const listPages=['page:works-index','page:cases-index','page:blog-index','page:home','page:contact','page:support'];
// Umami 统计：写法与 analytics/inject.mjs 识别的标签一致；404 页不计入统计（沿用旧规则）。
const analytics='<script defer src="/assets/analytics.js" data-mzsh-analytics data-website-id="9cca2387-fae9-4a77-8e5e-40dfd9897fce"></script>';

function asset(ctx,url){const v=ctx.versions.get(url);return url+(v?'?v='+v:'');}
function route(ctx,id){const target=ctx.entries.find(item=>item.id===id);if(!target)throw Error('新版外壳目标缺失: '+id);return ctx.localeRoute(target,ctx.locale);}

function header(ctx){
  const t=ui[ctx.locale],current=ctx.urls[ctx.locale];
  const links=navigation.filter(([id])=>id!==tools.indexId||tools.text[ctx.locale]).map(([id,key])=>{const href=route(ctx,id),on=current===href||id!=='page:home'&&current.startsWith(href);return `<a href="${href}"${on?' class="on" aria-current="page"':''}>${esc(key==='tools'?tools.text[ctx.locale].nav:t.nav[key])}</a>`;}).join('');
  const langs=ctx.config.languages.map(l=>`<a href="${esc(ctx.urls[l.code])}" data-site-locale="${l.code}" hreflang="${l.code}" lang="${l.htmlLang}"${l.code===ctx.locale?' class="on" aria-current="true"':''}><b>${esc(l.label)}</b><small>${esc(t.languageNames[l.code]||l.label)}</small><i>✓</i></a>`).join('');
  const label=ctx.config.languages.find(l=>l.code===ctx.locale).label;
  return `<a class="skip" href="#main">${esc(t.skip)}</a><header class="site-header"><div class="wrap"><a class="logo" href="${route(ctx,'page:home')}">MZSH<i>·</i></a><nav id="main-navigation" class="main-nav">${links}</nav><div class="hd-r"><div class="lng" data-lang-menu><button type="button" class="lng-b" aria-haspopup="true" aria-expanded="false" aria-label="${esc(t.language)}">${icon.globe}<span>${esc(label)}</span>${icon.chevron}</button><div class="lng-m" role="menu">${langs}</div></div><a class="btn btn-b" href="${route(ctx,'page:contact')}">${esc(t.contact)}</a><a class="btn btn-o" href="${route(ctx,'page:support')}">${esc(t.support)}</a></div></div></header>`;
}

function ctaLink(ctx,[label,target],cls){
  const t=ui[ctx.locale];
  if(target==='email')return `<button type="button" class="btn ${cls}" data-copy="${esc(t.email)}" data-copied="${esc(t.copied)}">${esc(label)}</button>`;
  if(target==='wechat')return `<button type="button" class="btn ${cls}" data-copy="${esc(t.wechat)}" data-copied="${esc(t.copied)}">${esc(label)}</button>`;
  if(target==='fab')return `<a class="btn ${cls}" href="${esc(t.fabStore)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  if(t.links[target])return `<a class="btn ${cls}" href="${esc(t.links[target])}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const ids={contact:'page:contact',cases:'page:cases-index',works:'page:works-index',blog:'page:blog-index',support:'page:support'};
  return `<a class="btn ${cls}" href="${route(ctx,ids[target])}">${esc(label)}</a>`;
}
function footer(ctx,kind='default'){
  const t=ui[ctx.locale],c=typeof kind==='object'?kind:t.cta[kind]||t.cta.default;
  // 联系页、赞赏页本身就是联系入口，不再放底部引流。
  return `<footer class="ft site-footer${kind==='none'?' ft-bare':''}"><div class="wrap">${kind==='none'?'':`<div class="ft-cta"><div><h2>${esc(c.h)}</h2><p>${esc(c.p)}</p></div><div class="cta">${ctaLink(ctx,c.a,'btn-b')}${c.b?ctaLink(ctx,c.b,'btn-g'):''}</div></div>`}<div class="ft-bot"><span>© 2026 MZSH</span><a class="icp" href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">${esc(t.footer.icp)}</a><a class="icp police-record" href="https://beian.mps.gov.cn/#/query/webSearch?code=14082502000144" target="_blank" rel="noopener noreferrer"><img src="/assets/beian-official.png" alt="" width="16" height="16" loading="lazy" decoding="async">${esc(t.footer.police)}</a></div></div></footer>`;
}

export function layout(ctx,{title,description,main,cta,article=false,bodyClass='',noindex=false,head=''}){
  const t=ui[ctx.locale],lang=ctx.config.languages.find(l=>l.code===ctx.locale).htmlLang,url=ctx.urls[ctx.locale];
  const alternates=ctx.config.languages.map(l=>`<link rel="alternate" hreflang="${l.code}" href="https://mzsh.me${esc(ctx.urls[l.code])}">`).join('')+(ctx.entry?.id==='page:home'?'<link rel="alternate" hreflang="x-default" href="https://mzsh.me/">':'');
  const engagement=article?`<link rel="stylesheet" href="${asset(ctx,'/assets/site-ui/engagement.css')}"><script defer src="${asset(ctx,'/assets/site-ui/engagement.js')}"></script>`:'';
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#0d0e12">${noindex?'<meta name="robots" content="noindex">':''}<link rel="canonical" href="https://mzsh.me${esc(url)}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="alternate" type="application/rss+xml" title="${esc(t.rss)}" href="/${ctx.locale}/blog/rss.xml">${alternates}<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="https://mzsh.me${esc(url)}"><link rel="stylesheet" href="${asset(ctx,'/assets/site/site.css')}">${head}<script defer src="${asset(ctx,'/assets/site/site.js')}"></script>${bodyClass==='p-404'?'':analytics}${engagement}</head><body class="${esc(bodyClass)}">${header(ctx)}<main id="main" class="pg">${main}</main>${footer(ctx,cta)}<script type="application/json" data-site-language>${json(ctx.runtime)}</script><script defer src="/assets/site-ui/language-switch.js"></script></body></html>`;
}

// 状态胶囊：在售/开源渠道按域名区分 Fab、GitHub。
function channelKind(channel){if(channel.kind==='sale'&&/fab\.com/.test(channel.href))return 'fab';if(channel.kind==='open-source'&&/github\.com/.test(channel.href))return 'github';return channel.kind;}
function statuses(data,locale,slug){
  const info=data.workInfo;if(!info)return [];
  const list=info.stage?[[info.stage,ui[locale].status[info.stage]]]:[];
  if(workFacts[slug]?.developing)list.push(['developing',ui[locale].status.developing]);
  if(workFacts[slug]?.testing)list.push(['testing',ui[locale].status.testing]);
  for(const channel of info.channels.filter(c=>c.kind!=='docs'))list.push([channel.kind,ui[locale].status[channelKind(channel)]]);
  return list.filter(([,label])=>label);
}
function engagementBlock(ctx,data){
  const l=ctx.engagementLabels;
  return `<section class="eng" data-article-engagement aria-label="${esc(l.group)}"><div class="eng-a"><button type="button" class="d-ic" data-engagement-share aria-label="${esc(l.share)}" title="${esc(l.share)}">${icon.share}</button><button type="button" class="d-ic like" data-engagement-like aria-pressed="false">${icon.heart}<span class="sr" data-engagement-like-label>${esc(l.like)}</span><em data-engagement-count aria-label="${esc(l.count)}">0</em></button></div><p class="eng-s" data-engagement-status aria-live="polite" role="status"></p><label class="eng-m" data-engagement-manual hidden>${esc(l.manualLabel)}<input type="url" data-engagement-url readonly value="${esc(data.url)}"></label><script type="application/json" data-engagement-config>${json(data)}</script></section>`;
}
// 大纲取正文实际最高的两级标题（有的文章只有三、四级），统一排成一级、二级。
function tocDepths(headings){return [...new Set(headings.map(h=>h.depth).filter(d=>d>=2&&d<=4))].sort((a,b)=>a-b).slice(0,2);}
function tocLinks(headings,depths=tocDepths(headings)){
  return headings.filter(h=>depths.includes(h.depth)).map(h=>`<a href="#${encodeURIComponent(h.slug)}" class="l${depths.indexOf(h.depth)+2}">${esc(h.text)}</a>`).join('');
}
// 详情右栏：大纲 + 功能区（返回/分享/点赞），整体在视口内垂直居中跟随
export function sidebar(ctx,{headings,back}){
  const t=ui[ctx.locale];
  const toc=tocDepths(headings).length?`<div class="toc" role="navigation" aria-label="${esc(t.toc)}" data-toc><div class="toc-t">${esc(t.toc)}</div><div class="toc-l">${tocLinks(headings)}</div></div>`:'';
  const policy=back.policy?` data-return-policy="${esc(json(back.policy))}"`:'';
  return `<aside class="side"><div class="side-in"><div class="t-act"><a class="d-ic back article-back" href="${esc(back.href)}"${policy} title="${esc(t.back)}">${icon.back}<span>${esc(t.back)}</span></a>${ctx.engagement?engagementBlock(ctx,ctx.engagement):''}</div>${toc}</div></aside>`;
}

function workCover(data){return data.websiteCoverUrl||'';}
// 作品列表按效果图的系列分组，系列取自主语言标签，其余归入开发工具。
const seriesOrder=['mcp','ai','simple','tools'];
// 作品系列由笔记库里的分类文件夹决定（001-作品/00N-xxx系列）。
const seriesFolders={'MCP系列':'mcp','Simple系列':'simple','AI系列':'ai','开发工具':'tools'};
function workSeries(work){const id=seriesFolders[work.projectedCategory?.zh.name];if(!id)throw Error('作品未归入展示系列: '+work.id);return id;}
function workCard(ctx,work){
  const t=ui[ctx.locale],data=work.sources[ctx.locale].data,st=statuses(data,ctx.locale,work.slug),tags=ctx.contentTags(work,ctx.locale);
  const search=[data.title,data.description,...tags.searchTags].join(' ');
  const cover=workCover(data);
  return `<a class="work it content-card" href="${esc(ctx.localeRoute(work,ctx.locale))}" data-item data-slug="${esc(work.slug)}" data-category="${workSeries(work)}" data-taxon="${esc(work.projectedCategory[ctx.locale].id)}" data-search="${esc(search.toLowerCase())}"><div class="thumb">${cover?`<img src="${esc(cover)}" alt="" loading="lazy" decoding="async">`:''}</div><h3>${esc(data.title)}</h3>${tags.tags[0]?`<p class="sub">${esc(tags.tags[0])}</p>`:''}<p>${esc(data.description||'')}</p><div class="row"><b>${esc(t.viewDetail)}</b>${st.map(([kind,label])=>`<span class="st st-${esc(kind)}">${esc(label)}</span>`).join('')}</div></a>`;
}
const dots=['#2f8ab0','#7a7ad0','#4fae86','#c79a3c','#c0607a','#5ea0c8'];

export function worksIndex(ctx){
  const t=ui[ctx.locale],index=ctx.entry,series=t.works.series;
  const works=ctx.entries.filter(e=>e.type==='work').sort((a,b)=>a.cardOrder-b.cardOrder);
  const chips=`<button type="button" class="fchip on" data-filter="">${esc(t.all)}</button>`+seriesOrder.map(id=>`<button type="button" class="fchip" data-filter="${id}">${esc(series[id])}</button>`).join('');
  const groups=seriesOrder.map((id,i)=>{
    const members=works.filter(w=>workSeries(w)===id);
    if(!members.length)return '';
    const fold=members.length>6;
    return `<div class="grp${fold?' fold':''}" data-group="${id}"><div class="gh"><i class="dot" style="background:${dots[i%dots.length]}"></i><h2>${esc(series[id])}</h2><span><em class="cnt">${members.length}</em>${t.unit?' '+esc(t.unit):''}</span></div><div class="works">${members.map((w,n)=>n>=6?workCard(ctx,w).replace(/^<a class="/,'<a class="more '):workCard(ctx,w)).join('')}</div>${fold?`<button type="button" class="grp-more" data-more="${esc(t.expand)}" data-less="${esc(t.less)}">${esc(t.expand.replace('{n}',members.length))}</button>`:''}</div>`;
  }).join('');
  const legacy=Object.fromEntries(Object.entries(index.taxonomy.legacyQueries||{}).map(([id,q])=>[id,q.slugs]));
  const main=`<section class="phero"><div class="wrap"><div class="eyebrow">${esc(t.works.eyebrow)}</div><h1>${esc(t.works.h1)}</h1><p class="lead">${esc(t.works.lead)}</p></div></section><div class="bar"><div class="wrap">${chips}<label class="search"><span aria-hidden="true">⌕</span><input type="search" data-search placeholder="${esc(t.works.search)}" aria-label="${esc(t.works.search)}"></label></div></div><section class="blk" data-list data-legacy="${esc(json(legacy))}"><div class="wrap">${groups}<p class="empty" data-empty hidden>${esc(t.empty)}</p></div></section>`;
  return layout(ctx,{title:t.works.title+' · '+t.siteName,description:t.works.description,main,cta:'works',bodyClass:'p-works'});
}

// 案例、博客列表共用：标题区、分类按钮与搜索、分组卡片；筛选交互与作品列表相同（site.js initList）。
function listPage(ctx,{copy,groups,card,cta,bodyClass,fold=0}){
  const t=ui[ctx.locale],index=ctx.entry;
  const chips=`<button type="button" class="fchip on" data-filter="">${esc(t.all)}</button>`+groups.map(g=>`<button type="button" class="fchip" data-filter="${esc(g.id)}">${esc(g.name)}</button>`).join('');
  const body=groups.map(g=>`<div class="grp${fold&&g.items.length>fold?' fold':''}" data-group="${esc(g.id)}"><div class="gh"><i class="dot" style="background:${esc(g.color)}"></i><h2>${esc(g.name)}</h2><span>${g.sub?esc(g.sub)+' · ':''}<em class="cnt">${g.items.length}</em> ${esc(copy.unit)}</span></div><div class="${g.grid}">${g.items.map((item,i)=>fold&&i>=fold?card(item,g).replace(/^<a class="/,'<a class="more '):card(item,g)).join('')}</div>${fold&&g.items.length>fold?`<button type="button" class="grp-more" data-more="${esc(copy.more)}" data-less="${esc(copy.less)}">${esc(copy.more.replace('{n}',g.items.length))}</button>`:''}</div>`).join('');
  const legacy=Object.fromEntries(Object.entries(index.taxonomy?.legacyQueries||{}).map(([id,q])=>[id,q.slugs]));
  const main=`<section class="phero"><div class="wrap"><div class="eyebrow">${esc(copy.eyebrow)}</div><h1>${esc(copy.h1)}</h1><p class="lead">${esc(copy.lead)}</p></div></section><div class="bar"><div class="wrap">${chips}<label class="search"><span aria-hidden="true">⌕</span><input type="search" data-search placeholder="${esc(copy.search)}" aria-label="${esc(copy.search)}"></label></div></div><section class="blk" data-list data-legacy="${esc(json(legacy))}"><div class="wrap">${body}<p class="empty" data-empty hidden>${esc(t.empty)}</p></div></section>`;
  return layout(ctx,{title:copy.title+' · '+t.siteName,description:copy.description,main,cta,bodyClass});
}
function itemAttrs(ctx,item,group){
  const data=item.sources[ctx.locale].data,tags=ctx.contentTags(item,ctx.locale);
  const search=[data.title,data.description,...tags.searchTags].join(' ').toLowerCase();
  return `href="${esc(ctx.localeRoute(item,ctx.locale))}" data-item data-slug="${esc(item.slug)}" data-category="${esc(group.id)}" data-taxon="${esc(item.projectedCategory?.[ctx.locale].id||'')}" data-search="${esc(search)}"`;
}
function ordered(ctx,type){const order=ctx.entry.taxonomy.entityOrder;return ctx.entries.filter(e=>e.type===type).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));}

// 案例分组由笔记库里的分类文件夹决定，文件夹名与中文分组名一致。
function caseGroup(locale,item){const id=ui.zh.cases.groups.find(g=>g.name===item.projectedCategory?.zh.name)?.id,g=ui[locale].cases?.groups.find(g=>g.id===id);if(!g)throw Error('案例未归入展示分组: '+item.id);return g;}
// 案例分三组，组别由案例所在的分类文件夹决定。
export function casesIndex(ctx){
  const copy=ui[ctx.locale].cases,cases=ordered(ctx,'case');
  const groupOf=item=>caseGroup(ctx.locale,item).id;
  const groups=copy.groups.map(g=>({...g,grid:'cases3',items:cases.filter(c=>groupOf(c)===g.id)})).filter(g=>g.items.length);
  const card=(item,g)=>{const data=item.sources[ctx.locale].data,tags=ctx.contentTags(item,ctx.locale).tags;return `<a class="case it content-card" ${itemAttrs(ctx,item,g)}>${data.websiteCoverUrl?`<img src="${esc(data.websiteCoverUrl)}" alt="" loading="lazy" decoding="async">`:''}${tags.length?`<div class="meta2">${esc(tags.slice(0,2).join(' · '))}</div>`:''}<h3>${esc(data.title)}</h3><p>${esc(data.description||'')}</p><div class="rowx"><b>${esc(copy.view)}</b></div></a>`;};
  return listPage(ctx,{copy,groups,card,cta:'cases',bodyClass:'p-cases'});
}

// 博客按分类快照分组，篇数多的分组在前。
export function blogIndex(ctx){
  const copy=ui[ctx.locale].blog,posts=ordered(ctx,'blog');
  const groups=ctx.entry.taxonomy.categories.map(c=>{const extra=copy.groups[c.name]||{};return {id:c.id,name:extra.name||c.labels[ctx.locale],sub:extra.sub||'',color:extra.color||'#5ea0c8',grid:'posts3',items:posts.filter(p=>p.projectedCategory?.[ctx.locale].id===c.id)};}).filter(g=>g.items.length).sort((a,b)=>b.items.length-a.items.length);
  const card=(item,g)=>{const data=item.sources[ctx.locale].data;return `<a class="post2 it content-card" ${itemAttrs(ctx,item,g)}><h3>${esc(data.title)}</h3><p>${esc(data.description||'')}</p><div class="row"><b>${esc(copy.read)}</b></div></a>`;};
  return listPage(ctx,{copy,groups,card,cta:'post',bodyClass:'p-blog',fold:6});
}

export function workDetail(ctx){
  const t=ui[ctx.locale],entry=ctx.entry,data=entry.sources[ctx.locale].data,info=data.workInfo||{channels:[]};
  const tags=ctx.contentTags(entry,ctx.locale).tags,st=statuses(data,ctx.locale,entry.slug);
  const indexHref=route(ctx,'page:works-index'),seriesId=workSeries(entry);
  const back={...ctx.articleReturnTarget(entry,indexHref,ctx.locale,ctx.entries),href:indexHref+'?category='+seriesId};
  const purpose=pageTitles[ctx.locale]?.works[entry.slug];
  const facts=workFacts[entry.slug]||{},spec=[facts.engines,facts.platforms?.join(' · ')].filter(Boolean);
  const buttons=info.channels.map((c,i)=>{const kind=c.kind==='docs'?'docs':channelKind(c),external=/^https?:/.test(c.href);return `<a class="btn ${i===0?'btn-b':'btn-g'}" href="${esc(c.href)}"${external?' target="_blank" rel="noopener noreferrer"':''}>${esc(t.actions[kind]||t.actions[c.kind])}</a>`;}).join('');
  const cover=workCover(data);
  const hero=`<section class="d-hero"><div class="wrap d-head"><div><div class="crumb"><a href="${esc(back.href)}">${esc(t.nav.works)}</a><i>/</i>${esc(t.works.series[seriesId])}</div><h1>${esc(data.title)}</h1>${tags[0]?`<p class="d-sub">${esc(tags[0])}</p>`:''}<p class="lead">${esc(data.description||'')}</p><div class="d-tags">${st.map(([kind,label])=>`<span class="d-st d-st-${esc(kind)}">● ${esc(label)}</span>`).join('')}${tags.slice(1).map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>${spec.length?`<div class="d-meta d-spec">${spec.map(v=>`<span>${esc(v)}</span>`).join('<i></i>')}</div>`:''}<div class="d-act">${buttons}${mobileActions(ctx)}</div></div><div class="d-cover"><figure class="project-hero-media">${cover?`<img src="${esc(cover)}" alt="${esc(data.coverAlt||data.title)}" decoding="async">`:''}</figure></div></div></section>`;
  const main=hero+`<div class="wrap d-body"><article class="prose">${developingNote(t,entry.slug)}${testingNote(t,entry.slug)}${reviewNote(t,entry.slug)}${wrapTables(enhanceProse(enhanceWorkBody(ctx.body.code)))}</article>${sidebar(ctx,{headings:ctx.body.headings,back})}</div>`;
  return layout(ctx,{title:data.title+(purpose?(ctx.locale==='zh'?'：':': ')+purpose:tags[0]?' · '+tags[0]:'')+' · '+t.siteName,description:data.description||'',main,cta:'work',article:true,bodyClass:'p-work'});
}

// 手机端标题区的分享、点赞：点按后转交给右栏互动区（engagement.js 只绑定一处）。
function mobileActions(ctx){
  if(!ctx.engagement)return '';
  const l=ctx.engagementLabels;
  return `<button type="button" class="d-ic m-only" data-proxy="[data-engagement-share]" aria-label="${esc(l.share)}">${icon.share}</button><button type="button" class="d-ic like m-only" data-proxy="[data-engagement-like]" aria-label="${esc(l.like)}">${icon.heart}<em data-proxy-count>0</em></button>`;
}
function readingMinutes(entry,locale,code=''){const text=entry.searchBodies?.[locale]||code.replace(/<[^>]+>/g,'');return Math.max(1,Math.round(weight(text)/400));}
const weight=text=>[...text].reduce((sum,ch)=>sum+(/[　-鿿＀-￯]/.test(ch)?1:0.4),0);
function postCard(ctx,item){
  const t=ui[ctx.locale],data=item.sources[ctx.locale].data;
  return `<a class="post2 content-card" href="${esc(ctx.localeRoute(item,ctx.locale))}"><h3>${esc(data.title)}</h3><p>${esc(data.description||'')}</p><div class="row"><b>${esc(t.blog.read)}</b></div></a>`;
}
// 同类文章：博客不再用标签，取同分类里排序最近的 3 篇。
function relatedPosts(ctx,entry,limit=3){
  const category=entry.projectedCategory?.[ctx.locale].id,order=ctx.entries.find(e=>e.id==='page:blog-index')?.taxonomy?.entityOrder||[];
  if(!category)return [];
  return ctx.entries.filter(e=>e.type==='blog'&&e.id!==entry.id&&e.sources[ctx.locale]&&e.projectedCategory?.[ctx.locale].id===category)
    .sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)).slice(0,limit);
}

// 博文正文开头常有一个重复标题的 h2（如“Perforce：Stream实战指南”），转载原文则是 h1；标题区已显示，这里去掉它和对应的大纲项。
function dropTitleHeading(body,title){
  const first=body.headings[0],match=/^\s*<h([12])\b[^>]*>[\s\S]*?<\/h\1>/.exec(body.code);
  const norm=value=>String(value||'').replace(/\s+/g,'').toLowerCase();
  if(!first||first.depth>2||!match||!norm(first.text).includes(norm(title)))return body;
  return {code:body.code.slice(match[0].length),headings:body.headings.slice(1)};
}

export function postDetail(ctx){
  const t=ui[ctx.locale],entry=ctx.entry,data=entry.sources[ctx.locale].data;
  const indexHref=route(ctx,'page:blog-index'),back=ctx.articleReturnTarget(entry,indexHref,ctx.locale,ctx.entries);
  const groupName=t.blog.groups[entry.projectedCategory?.zh.name]?.name||entry.projectedCategory?.[ctx.locale].name||'';
  const {code,headings}=dropTitleHeading(ctx.body,data.title);
  // 转载文章（entry.original）没有主题与日期，改为标出转载、原作者和原文链接。
  const source=entry.original&&/^https?:\/\//.test(data.source||'')?`<a href="${esc(data.source)}" target="_blank" rel="noopener">${esc(t.blog.source)} ↗</a>`:'';
  const date=data.date?String(data.date instanceof Date?data.date.toISOString().slice(0,10):data.date).slice(0,10):'';
  const meta=[entry.original?`<span>${esc(t.blog.reprint)}</span>`:'',entry.original&&data.author?esc(t.blog.author.replace('{name}',data.author)):'',source,esc(date),esc(t.blog.minutes.replace('{n}',readingMinutes(entry,ctx.locale,code)))].filter(Boolean).join('<i></i>');
  const hero=`<section class="d-hero"><div class="wrap narrow"><div class="crumb"><a href="${esc(back.href)}">${esc(t.nav.blog)}</a>${groupName?`<i>/</i>${esc(groupName)}`:''}</div><h1>${esc(data.title)}</h1>${data.description?`<p class="lead">${esc(data.description)}</p>`:''}<div class="d-meta">${meta}</div><div class="d-act">${mobileActions(ctx)}</div></div></section>`;
  const related=relatedPosts(ctx,entry);
  const rel=related.length?`<div class="rel"><h2 class="rel-h">${esc(t.blog.related)}</h2><div class="posts3">${related.map(item=>postCard(ctx,item)).join('')}</div></div>`:'';
  const main=hero+`<div class="wrap d-body"><article class="prose">${wrapTables(enhanceProse(code))}${rel}</article>${sidebar(ctx,{headings,back})}</div>`;
  return layout(ctx,{title:data.title+' · '+t.siteName,description:data.description||'',main,cta:'post',article:true,bodyClass:'p-post',noindex:Boolean(entry.original)});
}

export function caseDetail(ctx){
  const t=ui[ctx.locale],entry=ctx.entry,data=entry.sources[ctx.locale].data,tags=ctx.contentTags(entry,ctx.locale).tags,group=caseGroup(ctx.locale,entry);
  const indexHref=route(ctx,'page:cases-index'),back={...ctx.articleReturnTarget(entry,indexHref,ctx.locale,ctx.entries),href:indexHref+'?category='+group.id};
  const {note,body}=enhanceCaseBody(ctx.body.code);
  const cover=data.websiteCoverUrl;
  const hero=`<section class="d-hero"><div class="wrap d-head"><div><div class="crumb"><a href="${esc(back.href)}">${esc(t.nav.cases)}</a><i>/</i>${esc(group.name)}</div><h1>${esc(data.title)}</h1>${data.description?`<p class="lead">${esc(data.description)}</p>`:''}${tags.length?`<div class="d-tags">${tags.map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>`:''}<div class="d-act"><a class="btn btn-b" href="${route(ctx,'page:contact')}">${esc(t.cases.talk)}</a>${mobileActions(ctx)}</div></div><div class="d-cover"><figure class="project-hero-media">${cover?`<img src="${esc(cover)}" alt="${esc(data.coverAlt||data.title)}" decoding="async">`:''}</figure>${note?`<p class="d-note">${note}</p>`:''}</div></div></section>`;
  const main=hero+`<div class="wrap d-body"><article class="prose">${wrapTables(body)}</article>${sidebar(ctx,{headings:ctx.body.headings,back})}</div>`;
  return layout(ctx,{title:data.title+' · '+t.cases.title+' · '+t.siteName,description:data.description||'',main,cta:'case',article:true,bodyClass:'p-case'});
}

// 作品文档章节：左侧章节树（含标题筛选），中间正文与上一篇/下一篇，右侧大纲。
function docDescription(data,body){
  const own=data.description?.trim();if(own)return own;
  const first=/<p\b[^>]*>([\s\S]*?)<\/p>/.exec(body.replace(/<(script|style|pre)\b[\s\S]*?<\/\1>/g,''))?.[1]||'';
  const plain=first.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/gu,' ').trim();
  return [...(plain||data.title)].slice(0,160).join('');
}
function docTree(layout){
  return layout.groups.map(group=>`<div class="dn-grp" data-doc-group><div class="dn-g">${esc(group.title)}</div>${group.chapters.map(c=>`<a href="${esc(c.href)}"${c.current?' class="on" aria-current="page"':''} data-doc-link>${esc(c.title)}</a>`).join('')}</div>`).join('');
}
export function docPage(ctx){
  const t=ui[ctx.locale],d=t.docs,entry=ctx.entry,data=entry.sources[ctx.locale].data,doc=ctx.docLayout;
  const workTitle=doc.back.title||t.nav.works,group=doc.groups.find(g=>g.chapters.some(c=>c.current));
  const tree=docTree(doc);
  const nav=`<aside class="dnav" aria-label="${esc(d.title)}"><a class="dn-back" href="${esc(doc.back.href)}">← ${esc(workTitle)}</a><div class="dn-t">${esc(d.title)}</div><label class="dn-s"><span aria-hidden="true">⌕</span><input type="search" data-doc-search placeholder="${esc(d.search)}" aria-label="${esc(d.search)}"></label><nav data-doc-tree>${tree}<p class="dn-empty" data-doc-empty hidden>${esc(d.empty)}</p></nav></aside>`;
  const hasTitle=ctx.body.headings.some(h=>h.depth===1);
  const crumb=`<div class="crumb"><a href="${esc(doc.back.href)}">${esc(workTitle)}</a><i>/</i>${esc(d.title)}${group?`<i>/</i>${esc(group.title)}`:''}</div>`;
  const pnItem=(item,label,rel,cls)=>item?`<a class="pn-n ${cls}" href="${esc(item.href)}" rel="${rel}"><small>${esc(label)}</small>${rel==='prev'?'← ':''}${esc(item.title)}${rel==='next'?' →':''}</a>`:'<span></span>';
  const pn=doc.previous||doc.next?`<nav class="pn" aria-label="${esc(d.title)}">${pnItem(doc.previous,d.previous,'prev','pn-p')}${pnItem(doc.next,d.next,'next','pn-x')}</nav>`:'';
  const article=`<article class="prose doc-body">${crumb}${hasTitle?'':`<h1 class="d-h1">${esc(data.title)}</h1>`}<details class="dn-m"><summary>${esc(d.menu)}</summary>${tree}</details>${developingNote(t,entry.docPage.work)}${testingNote(t,entry.docPage.work)}${reviewNote(t,entry.docPage.work)}${wrapTables(enhanceProse(ctx.body.code))}${pn}</article>`;
  const back={href:doc.back.href};
  const main=`<div class="wrap docs">${nav}${article}${sidebar(ctx,{headings:ctx.body.headings,back})}</div>`;
  return layout(ctx,{title:data.title+' · '+workTitle+' '+d.title+' · '+t.siteName,description:docDescription(data,ctx.body.code),main,cta:'docs',article:true,bodyClass:'p-doc'});
}

// 首页、联系、支持页的图标（取自效果图）。
const glyph={
  project:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>',
  plugin:'<path d="M9 3v4M15 3v4M7 7h10v5a5 5 0 0 1-10 0z"/><path d="M12 17v4"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.2A8 8 0 1 1 21 12z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  tools:'<path d="M14 6a4 4 0 0 0-5 5L4 16v4h4l5-5a4 4 0 0 0 5-5l-3 1-2-2z"/>',
  game:'<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3M16 12h.01M18 14h.01"/>',
  book:'<path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-4a3 3 0 0 0-3 3"/>',
  video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  tv:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 3l3 3M16 3l-3 3M9 12v2M15 12v2"/>',
  heart:'<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8 4a2 2 0 0 0 0 4M12 8s1.5-4 4-4a2 2 0 0 1 0 4"/>',
  ai:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 11 15.7 7M8.3 13l7.4 4"/>'
};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${glyph[name]}</svg>`;
const ids={contact:'page:contact',cases:'page:cases-index',works:'page:works-index',blog:'page:blog-index',support:'page:support'};
function bySlug(ctx,type,slug){const item=ctx.entries.find(e=>e.type===type&&e.slug===slug);if(!item)throw Error('首页精选内容缺失: '+type+' '+slug);return item;}
function section(h,p,more,href,body,alt){return `<section class="blk${alt?' alt':''}"><div class="wrap"><div class="sh"><div><h2>${esc(h)}</h2><p>${esc(p)}</p></div><a class="more" href="${esc(href)}">${esc(more)}</a></div>${body}</div></section>`;}

const platformIcon={
  bilibili:`<svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z"/></svg>`,
  afdian:`<svg class="pi ln" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/></svg>`,
  github:`<svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`
};
// 平台入口：首页视频下方与联系页共用。
const platformNav=t=>`<nav class="hp" aria-label="${esc(t.contactPage.other)}">${t.contactPage.channels.map(([name,key,text='',hint=''])=>`<a href="${esc(t.links[key])}" target="_blank" rel="noopener noreferrer" title="${esc(hint)}">${platformIcon[key]}<b>${esc(name)}</b><span>${esc(text)}</span></a>`).join('')}</nav>`;

export function homePage(ctx){
  const t=ui[ctx.locale],h=t.home,count=type=>ctx.entries.filter(e=>e.type===type).length;
  const zoomText=ctx.locale.startsWith('zh')?'放大':'Enlarge';
  const zoom=`<button class="reel-z" type="button" data-reel-zoom><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>${zoomText}</span></button>`;
  const hero=`<section class="hero"><div class="wrap"><div><h1>${esc(h.h1[0])}<br><span class="grad">${esc(h.h1[1])}</span></h1><p class="lead">${esc(h.lead)}</p><div class="cta"><a class="btn btn-b" href="${route(ctx,'page:contact')}">${esc(h.primary)}</a><a class="btn btn-g" href="${route(ctx,'page:cases-index')}">${esc(h.secondary)}</a></div></div><div class="hr"><div class="reel"><video autoplay muted loop playsinline preload="metadata" poster="/assets/home/hero-reel.jpg" aria-hidden="true" data-reel><source media="(max-width:760px)" src="/assets/home/hero-reel-m.mp4" type="video/mp4"><source src="/assets/home/hero-reel.mp4" type="video/mp4"></video>${zoom}</div>${platformNav(t)}</div></div></section>`;
  const start=`<section class="start"><div class="wrap"><div class="sh"><div><h2>${esc(h.start)}</h2><p>${esc(h.startP)}</p></div></div><div class="qgrid">${h.quick.map(q=>`<a class="q" href="${route(ctx,ids[q.to])}">${svg(q.icon)}<h3>${esc(q.h)}</h3><p>${esc(q.p)}</p><span class="q-go">${esc(q.go)} →</span></a>`).join('')}</div></div></section>`;
  const caseCard=item=>{const data=item.sources[ctx.locale].data,tags=ctx.contentTags(item,ctx.locale).tags;return `<a class="case content-card" href="${esc(ctx.localeRoute(item,ctx.locale))}">${data.websiteCoverUrl?`<img src="${esc(data.websiteCoverUrl)}" alt="" loading="lazy" decoding="async">`:''}${tags.slice(0,2).map(tag=>`<span class="tag">${esc(tag)}</span>`).join('')}<h3>${esc(data.title)}</h3><p>${esc(data.description||'')}</p></a>`;};
  const works=ctx.entries.filter(e=>e.type==='work').sort((a,b)=>a.cardOrder-b.cardOrder);
  const n=(text,value)=>text.replace('{n}',value);
  const main=hero+start
    +section(h.cases.h,h.cases.p,n(h.cases.more,count('case')),route(ctx,'page:cases-index'),`<div class="cases">${h.cases.items.map(slug=>caseCard(bySlug(ctx,'case',slug))).join('')}</div>`,true)
    +section(h.works.h,n(h.works.p,works.length),n(h.works.more,works.length),route(ctx,'page:works-index'),`<div class="works">${h.works.items.map(slug=>workCard(ctx,bySlug(ctx,'work',slug))).join('')}</div>`)
    +section(h.posts.h,n(h.posts.p,count('blog')),h.posts.more,route(ctx,'page:blog-index'),`<div class="posts3">${h.posts.items.map(slug=>postCard(ctx,bySlug(ctx,'blog',slug))).join('')}</div>`,true);
  return layout(ctx,{title:h.title+' · '+t.siteName,description:h.description,main,cta:'home',bodyClass:'p-home'});
}

export function contactPage(ctx){
  const t=ui[ctx.locale],c=t.contactPage;
  const copyBtn=(value,label,cls)=>`<button type="button" class="btn ${cls}" data-copy="${esc(value)}" data-copied="${esc(t.copied)}">${esc(label)}</button>`;
  const social=`<div class="ct-soc"><small>${esc(c.other)}</small>${platformNav(t)}</div>`;
  const way=`<div class="sp-qr ct-way"><img src="/assets/contact/wechat-personal-qr.webp" width="424" height="424" alt="${esc(c.wechat.alt)}"><small>${esc(c.wechat.label)}</small><b>${esc(t.wechat)}</b>${copyBtn(t.wechat,c.wechat.copy,'btn-b')}<div class="ct-mail"><small>${esc(c.mail.label)} · ${esc(c.mail.hint)}</small><b>${esc(t.email)}</b>${copyBtn(t.email,c.mail.copy,'btn-g')}</div>${social}</div>`;
  const ent=`<div class="ct-ent">${c.entries.map(e=>`<div class="use">${svg(e.icon)}<div><b>${esc(e.h)}</b><span>${esc(e.p)}</span><p>${e.items.map(esc).join(' · ')}</p></div></div>`).join('')}</div>`;
  const chk=`<div class="ct-chk"><h4>${esc(c.check.h.join(''))}</h4><ol>${c.check.items.map((i,n)=>`<li><i>${String(n+1).padStart(2,'0')}</i>${esc(i)}</li>`).join('')}</ol><p>${esc(c.check.p)}</p></div>`;
  const steps=`<p class="ct-flow">${esc(c.flow)}：${c.steps.map(([h])=>esc(h)).join("<i>→</i>")}</p>`;
  const main=`<section class="phero sp-hero"><div class="wrap"><div class="eyebrow">${esc(c.eyebrow)}</div><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p></div></section><section class="blk sp-b"><div class="wrap"><div class="sp-main ct-main"><div class="sp-use"><h3>${esc(c.ask)}</h3>${ent}${chk}</div>${way}</div>${steps}</div></section>`;
  return layout(ctx,{title:c.title+' · '+t.siteName,description:c.description,main,cta:'contact',bodyClass:'p-contact'});
}

export function supportPage(ctx){
  const t=ui[ctx.locale],s=t.supportPage,first=s.qr[0];
  const qr=`<div class="sp-qr" data-qr><div class="seg" role="tablist">${s.qr.map((q,i)=>`<button type="button" role="tab" aria-selected="${i===0}"${i===0?' class="on"':''} data-qr-src="${esc(q.src)}" data-qr-alt="${esc(q.alt)}">${esc(q.label)}</button>`).join('')}</div><img src="${esc(first.src)}" width="424" height="424" alt="${esc(first.alt)}" data-qr-img><p>${esc(s.qrHint)}</p></div>`;
  const uses=`<div class="sp-use"><h3>${esc(s.usesH)}</h3><div class="uses">${s.uses.map(([i,b,p])=>`<div class="use">${svg(i)}<div><b>${esc(b)}</b><p>${esc(p)}</p></div></div>`).join('')}</div>${s.afdian?`<div class="sp-gh">${esc(s.afdian[0])}<a href="${esc(t.links.afdian)}" target="_blank" rel="noopener noreferrer">${esc(s.afdian[1])} ↗</a>${esc(s.afdian[2])}</div>`:''}<div class="sp-gh">${esc(s.sponsors[0])}<a href="${esc(t.links.sponsors)}" target="_blank" rel="noopener noreferrer">${esc(s.sponsors[1])} ↗</a>${esc(s.sponsors[2])}</div></div>`;
  const site='https://mzsh.me/s/';
  const free=`<div class="sub">${esc(s.freeH)}</div><div class="free">${s.free.map(([i,h,p,to])=>{const inner=`${svg(i)}<h3>${esc(h)}</h3><p>${esc(p)}</p>`;return to==='share'?`<button type="button" class="fr" data-copy="${esc(site)}" data-copied="${esc(s.shareCopied)}">${inner}</button>`:`<a class="fr" href="${esc(t.links[to])}" target="_blank" rel="noopener noreferrer">${inner}</a>`;}).join('')}</div>`;
  const main=`<section class="phero sp-hero"><div class="wrap"><div class="eyebrow">${esc(s.eyebrow)}</div><h1>${esc(s.h1)}</h1><p class="lead">${esc(s.lead)}</p></div></section><section class="blk sp-b"><div class="wrap"><div class="sp-main">${qr}${uses}</div>${free}<p class="sp-thanks">${esc(s.thanks)}</p></div></section>`;
  return layout(ctx,{title:s.title+' · '+t.siteName,description:s.description,main,cta:'support',bodyClass:'p-support'});
}

export function notFoundPage(ctx){
  const t=ui[ctx.locale],n=t.notFound;
  const main=`<section class="phero"><div class="wrap"><div class="eyebrow">404</div><h1>${esc(n.h1)}</h1><p class="lead">${esc(n.lead)}</p><div class="cta"><a class="btn btn-b" href="${route(ctx,'page:home')}">${esc(n.home)}</a></div></div></section>`;
  return layout(ctx,{title:n.title+' · '+t.siteName,description:n.description,main,cta:'none',bodyClass:'p-404',noindex:true});
}

const toolPages=tools.createPages({layout,esc,json,asset,route,enhanceProse,siteText:locale=>ui[locale],pageTitle:(locale,slug)=>pageTitles[locale]?.tools[slug]});

export function renderPage(ctx){
  requireUI(ctx.locale);
  if(ctx.entry.id==='page:not-found')return notFoundPage(ctx);
  if(ctx.entry.id==='page:home')return homePage(ctx);
  if(ctx.entry.id==='page:contact')return contactPage(ctx);
  if(ctx.entry.id==='page:support')return supportPage(ctx);
  if(ctx.entry.id===tools.indexId)return toolPages.index(ctx);
  if(tools.slugOf(ctx.entry))return toolPages.tool(ctx);
  if(ctx.entry.docPage)return docPage(ctx);
  if(ctx.entry.id==='page:works-index')return worksIndex(ctx);
  if(ctx.entry.id==='page:cases-index')return casesIndex(ctx);
  if(ctx.entry.id==='page:blog-index')return blogIndex(ctx);
  if(ctx.entry.type==='work')return workDetail(ctx);
  if(ctx.entry.type==='blog')return postDetail(ctx);
  if(ctx.entry.type==='case')return caseDetail(ctx);
  throw Error('新版外壳不认识的页面: '+ctx.entry.id);
}
