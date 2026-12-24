// 在线工具页面：汇总页和各工具页的 HTML。文案在 text/<语言>.json，缺少文案的语言不显示工具入口。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),local=file=>path.join(here,file);
export const text=Object.fromEntries(fs.readdirSync(local('text')).filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(local('text/'+f),'utf8'))]));
export const indexId='page:tools-index';
// 汇总页按这里的顺序显示。
const tools=['model-viewer','texture-channels','image-compress','image-to-pdf'];
const categories={'model-viewer':'3d','texture-channels':'3d','image-compress':'image','image-to-pdf':'pdf'};
export const slugOf=entry=>tools.find(slug=>entry.id==='page:tool-'+slug);
export const files={'assets/tools/tools.css':local('client/tools.css'),
  ...Object.fromEntries(['lib','page',...tools].map(name=>[`assets/tools/${name}.js`,local(`client/${name}.js`)])),
  'assets/tools/three-viewer.js':local('vendor/three-viewer.js'),'assets/tools/png-worker.js':local('vendor/png-worker.js'),'assets/tools/draco/draco_decoder.js':local('vendor/draco/draco_decoder.js')};

const paths={
  up:'<path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;

export function createPages({layout,esc,json,asset,route,enhanceProse,siteText}){
  const safe=t=>`<div class="safe">${svg('lock')}${esc(t.safe)}</div>`;
  const head=(ctx,extra='')=>`<link rel="stylesheet" href="${asset(ctx,'/assets/tools/tools.css')}">${extra}`;
  const entryOf=(ctx,slug)=>{const e=ctx.entries.find(e=>e.id==='page:tool-'+slug);if(!e)throw Error('工具页缺失: '+slug);return e;};
  const card=(ctx,slug)=>{
    const t=text[ctx.locale],entry=entryOf(ctx,slug),data=entry.sources[ctx.locale].data,sub=t.cards[slug].sub;
    return `<a class="work it content-card" href="${esc(ctx.localeRoute(entry,ctx.locale))}" data-item data-slug="${slug}" data-category="${categories[slug]}" data-search="${esc([data.title,data.description,sub,t.cards[slug].search].join(' ').toLowerCase())}"><div class="thumb"><img src="${esc(data.websiteCoverUrl)}" alt="" loading="lazy" decoding="async"></div><h3>${esc(data.title)}</h3><p class="sub">${esc(sub)}</p><p>${esc(data.description)}</p><div class="row"><b>${esc(t.open)}</b><span class="st ok">${esc(t.free)}</span></div></a>`;
  };

  function index(ctx){
    const t=text[ctx.locale],site=siteText(ctx.locale),data=ctx.entry.sources[ctx.locale].data;
    const chips=`<button type="button" class="fchip on" data-filter="">${esc(site.all)}</button>`+Object.entries(t.categories).map(([id,name])=>`<button type="button" class="fchip" data-filter="${id}">${esc(name)}</button>`).join('');
    const main=`<section class="phero"><div class="wrap"><div class="eyebrow">${esc(t.eyebrow)}</div><h1>${esc(data.title)}</h1><p class="lead">${esc(data.description)}</p>${safe(t)}</div></section><div class="bar"><div class="wrap">${chips}<label class="search"><span aria-hidden="true">⌕</span><input type="search" data-search placeholder="${esc(t.search)}" aria-label="${esc(t.search)}"></label></div></div><section class="blk" data-list data-legacy="{}"><div class="wrap"><div class="grp" data-group="tools"><div class="works">${tools.map(slug=>card(ctx,slug)).join('')}</div></div><p class="empty" data-empty hidden>${esc(t.empty)}</p></div></section>`;
    return layout(ctx,{title:t.title+' · '+site.siteName,description:data.description,main,cta:t.cta,bodyClass:'p-tools',head:head(ctx)});
  }

  const option=([value,label],i)=>`<option value="${esc(value)}"${i?'':' selected'}>${esc(label)}</option>`;
  const select=(label,attr,options)=>`<div class="fld"><label>${esc(label)}<select ${attr}>${options.map(option).join('')}</select></label></div>`;
  const check=(label,attr,on=false)=>`<label class="sw"><input type="checkbox" ${attr}${on?' checked':''}>${esc(label)}</label>`;
  const seg=(label,items)=>`<div class="seg" role="group" aria-label="${esc(label)}">${items.map(([id,name],i)=>`<button type="button" data-mode="${id}" aria-pressed="${!i}"${i?'':' class="on"'}>${esc(name)}</button>`).join('')}</div>`;
  const kv=rows=>`<div class="kv">${rows.map(([label,attr])=>`<div><span>${esc(label)}</span><b ${attr}>—</b></div>`).join('')}</div>`;
  const file=(accept,attr='data-input',many=true)=>`<input type="file" ${attr} accept="${accept}"${many?' multiple':''} hidden>`;
  const drop=(label,attr='')=>`<button type="button" class="drop" ${attr}>${svg('up')}<span>${esc(label)}</span></button>`;
  const images='image/png,image/jpeg,image/webp';
  const app=(stage,panel,{attrs='',cls=''}={})=>`<div class="app ${cls}" ${attrs}><div class="stage">${stage}</div><div class="panel">${panel}<div class="act">`;

  const bodies={
    'model-viewer':(ctx,u,js)=>app(
      `<div class="tb"><span class="fn"><span data-name>${esc(js.noFile)}</span><small data-bytes></small></span>${seg(u.mode,u.modes)}<button type="button" class="btn btn-g busy-hide" data-open>${esc(u.replace)}</button></div><div class="view"><canvas aria-label="${esc(u.canvas)}"></canvas><div class="pick">${drop(u.drop,'data-open')}<p>${esc(u.formats)}</p><button type="button" class="btn btn-g" data-sample>${esc(u.sample)}</button></div><span class="hint">${esc(u.hint)}</span></div>${file('.glb,.gltf,.bin,.obj,.mtl,.stl,image/*')}`,
      `<div><h2>${esc(u.info)}</h2>${kv(u.infos.map(([k,l])=>[l,`data-info="${k}"`]))}</div><div class="filled"><h2>${esc(u.checks)}</h2><div class="notes" data-checks></div></div><div><h2>${esc(u.display)}</h2>${check(u.spin,'data-spin',true)}${check(u.grid,'data-grid',true)}${check(u.zup,'data-zup')}<div data-play-row hidden>${check(u.play,'data-play',true)}</div></div>`,
      {cls:'blank',attrs:'data-draco="/assets/tools/draco/"'})+`<button type="button" class="btn btn-b wide" data-shot disabled>${esc(u.shot)}</button></div></div></div>`,

    'texture-channels':(ctx,u)=>app(
      `<div class="tb">${seg(u.mode,u.modes)}</div><div class="slots" data-for="merge">${['R','G','B','A'].map((c,i)=>`<div class="slot c-${c.toLowerCase()}" data-slot><div class="slot-h"><b data-label>${c}</b><button type="button" class="lk" data-clear hidden>${esc(u.clear)}</button></div><button type="button" class="slot-v" data-pick>${svg('up')}<span>${esc(u.pick)}</span><canvas width="1" height="1" hidden></canvas></button><p class="slot-n" data-slot-name></p><div class="slot-o" data-from hidden><select data-channel aria-label="${esc(u.from)}">${u.sources.map(option).join('')}</select>${check(u.invert,'data-invert')}</div><label class="slot-o" data-value>${esc(u.value)}<input type="number" min="0" max="255" value="${i===2?0:255}"></label>${file(images+',.tga','',false)}</div>`).join('')}</div><div class="single" data-for="split normal" data-single hidden>${drop(u.single,'data-pick-single')}${file(images+',.tga','',false)}<div data-result hidden><div class="slots" data-for="split">${['R','G','B','A'].map(c=>`<div class="slot c-${c.toLowerCase()}" data-split><div class="slot-h"><b>${c}</b><button type="button" class="lk">${esc(u.download)}</button></div><div class="slot-v"><canvas width="1" height="1"></canvas></div></div>`).join('')}</div><div class="slots two" data-for="normal" hidden><div class="slot"><div class="slot-h"><b>${esc(u.before)}</b></div><div class="slot-v"><canvas width="1" height="1" data-before></canvas></div></div><div class="slot"><div class="slot-h"><b>${esc(u.after)}</b></div><div class="slot-v"><canvas width="1" height="1" data-after></canvas></div></div></div></div></div>`,
      `<div data-for="merge"><h2>${esc(u.output)}</h2>${select(u.preset,'data-preset',u.presetOptions)}${select(u.size,'data-size',u.sizes)}${check(u.alpha,'data-alpha')}<p class="tip" data-merge-info></p></div><div data-for="split normal" hidden><h2>${esc(u.current)}</h2><p class="tip" data-single-name></p></div><div class="note" data-for="merge"><b>${esc(u.ueMerge[0])}</b><br>${esc(u.ueMerge[1])}</div><div class="note" data-for="split" hidden><b>${esc(u.ueSplit[0])}</b><br>${esc(u.ueSplit[1])}</div><div class="note" data-for="normal" hidden><b>${esc(u.ueNormal[0])}</b><br>${esc(u.ueNormal[1])}</div>`)
      +`<button type="button" class="btn btn-b wide" data-merge data-for="merge" disabled>${esc(u.doMerge)}</button><button type="button" class="btn btn-b wide" data-split-all data-for="split" hidden disabled>${esc(u.doSplit)}</button><button type="button" class="btn btn-b wide" data-normal data-for="normal" hidden disabled>${esc(u.doNormal)}</button></div></div></div>`,

    'image-compress':(ctx,u,js)=>app(
      `<div class="tb busy-hide"><span class="fn"><span data-name>${esc(js.noFile)}</span><small data-dim></small></span><button type="button" class="btn btn-g" data-clear-all>${esc(u.clear)}</button></div><div class="cmp busy-hide"><img data-new alt="${esc(js.after)}"><img data-old alt="${esc(js.before)}"><div class="ln"></div><em class="l" data-old-label></em><em class="r" data-new-label></em><input type="range" min="0" max="100" value="50" data-pos aria-label="${esc(u.position)}"></div><div data-rows></div>${drop(u.drop)}${file(images)}`,
      `<div><h2>${esc(u.settings)}</h2>${select(u.format,'data-format',u.formats)}<div class="fld"><label>${esc(u.quality)}<b data-quality-value>80</b><input type="range" min="10" max="100" value="80" data-quality></label></div><div class="fld"><label>${esc(u.limit)}<input type="number" min="1" max="16384" placeholder="${esc(u.limitHint)}" data-limit></label></div>${check(u.small,'data-small',true)}<p class="tip">${esc(u.metadata)}</p></div><div><h2>${esc(u.result)}</h2>${kv([[u.count,'data-count'],[u.fromSize,'data-from-size'],[u.toSize,'data-to-size'],[u.saved,'data-saved class="good"']])}</div>`,
      {cls:'blank',attrs:`data-worker="${asset(ctx,'/assets/tools/png-worker.js')}"`})+`<button type="button" class="btn btn-b wide" data-all disabled>${esc(u.all)}</button></div></div></div>`,

    'image-to-pdf':(ctx,u)=>app(
      `<div class="tb busy-hide"><span class="fn">${esc(u.pages)}<small>${esc(u.order)}</small></span><button type="button" class="btn btn-g" data-clear-all>${esc(u.clear)}</button></div><div class="pages busy-hide" data-pages></div>${drop(u.drop)}${file(images)}`,
      `<div><h2>${esc(u.settings)}</h2>${select(u.paper,'data-paper',u.papers)}${select(u.orientation,'data-orientation',u.orientations)}${select(u.margin,'data-margin',u.margins)}${check(u.compact,'data-compact')}<p class="tip">${esc(u.compactHint)}</p></div><div><h2>${esc(u.result)}</h2>${kv([[u.count,'data-count'],[u.total,'data-total']])}</div>`,
      {cls:'blank'})+`<button type="button" class="btn btn-b wide" data-make disabled>${esc(u.make)}</button></div></div></div>`
  };

  function tool(ctx){
    const slug=slugOf(ctx.entry),t=text[ctx.locale],site=siteText(ctx.locale),data=ctx.entry.sources[ctx.locale].data,{ui,js,lead}=t.tools[slug];
    // 模块之间用固定名字引用，由这里映射到带版本号的地址，更新后浏览器不会混用新旧文件。
    const imports=Object.fromEntries([['tools/lib','lib'],['tools/page','page'],...(slug==='model-viewer'?[['tools/three','three-viewer']]:[])].map(([name,f])=>[name,asset(ctx,`/assets/tools/${f}.js`)]));
    const script=`<script type="importmap">${json({imports})}</script><script type="module" src="${asset(ctx,`/assets/tools/${slug}.js`)}"></script>`;
    const main=`<section class="t-hero"><div class="wrap"><div class="crumb"><a href="${route(ctx,indexId)}">${esc(t.nav)}</a><i>/</i>${esc(t.categories[categories[slug]])}</div><h1>${esc(data.title)}</h1><p class="lead">${esc(lead)}</p>${safe(t)}</div></section><div class="wrap">${bodies[slug](ctx,ui,js)}<p class="note t-msg" data-message role="status" hidden></p><script type="application/json" data-tool-text>${json({...js,errors:{...t.errors,...js.errors}})}</script><noscript><p class="note w t-msg">${esc(t.noscript)}</p></noscript><article class="prose t-help">${enhanceProse(ctx.body.code)}</article></div><section class="t-more"><div class="wrap"><h2 class="sub">${esc(t.more)}</h2><div class="works">${tools.filter(s=>s!==slug).map(s=>card(ctx,s)).join('')}</div></div></section>`;
    return layout(ctx,{title:data.title+' · '+site.siteName,description:data.description,main,cta:t.cta,bodyClass:'p-tool',head:head(ctx,script)});
  }
  return {index,tool};
}
