// 在线工具页面：汇总页和各工具页的 HTML。文案在 text/<语言>.json，缺少文案的语言不显示工具入口。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),local=file=>path.join(here,file);
export const text=Object.fromEntries(fs.readdirSync(local('text')).filter(f=>f.endsWith('.json')).map(f=>[f.slice(0,-5),JSON.parse(fs.readFileSync(local('text/'+f),'utf8'))]));
export const indexId='page:tools-index';
// 汇总页按这里的顺序显示。
const tools=['model-viewer','texture-channels','image','markdown-image-embed','question-bank'];
const categories={'model-viewer':'3d','texture-channels':'3d',image:'image','markdown-image-embed':'doc','question-bank':'study'};
// 各工具额外用到的模块。
const modules={'model-viewer':[['tools/three','three-viewer']],'markdown-image-embed':[['tools/markdown','markdown'],['tools/marked','marked']],'question-bank':[['tools/quiz','quiz']]};
// 有独立网址、但打开同一个工具的页面：tab 是默认标签，汇总页不单独列出。
const aliases={'image-to-pdf':{tool:'image',tab:'pdf'}};
export const slugOf=entry=>[...tools,...Object.keys(aliases)].find(slug=>entry.id==='page:tool-'+slug);
export const files={'assets/tools/tools.css':local('client/tools.css'),
  ...Object.fromEntries(['lib','page','markdown','quiz',...tools].map(name=>[`assets/tools/${name}.js`,local(`client/${name}.js`)])),
  'assets/tools/three-viewer.js':local('vendor/three-viewer.js'),'assets/tools/marked.js':local('vendor/marked.js'),'assets/tools/png-worker.js':local('vendor/png-worker.js'),'assets/tools/draco/draco_decoder.js':local('vendor/draco/draco_decoder.js')};

const paths={
  play:'<path class="i-play" d="M8 5v14l11-7z"/><path class="i-pause" d="M8 5v14M16 5v14"/>',
  up:'<path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;

export function createPages({layout,esc,json,asset,route,enhanceProse,siteText,pageTitle}){
  const safe=t=>`<div class="safe">${svg('lock')}${esc(t.safe)}</div>`;
  const head=(ctx,extra='')=>`<link rel="stylesheet" href="${asset(ctx,'/assets/tools/tools.css')}">${extra}`;
  const entryOf=(ctx,slug)=>{const e=ctx.entries.find(e=>e.id==='page:tool-'+slug);if(!e)throw Error('工具页缺失: '+slug);return e;};
  // 说明还没有译文的工具，在该语言里不列出。
  const listed=ctx=>tools.filter(slug=>entryOf(ctx,slug).sources[ctx.locale]);
  const card=(ctx,slug)=>{
    const t=text[ctx.locale],entry=entryOf(ctx,slug),data=entry.sources[ctx.locale].data,sub=t.cards[slug].sub;
    return `<a class="work it content-card" href="${esc(ctx.localeRoute(entry,ctx.locale))}" data-item data-slug="${slug}" data-category="${categories[slug]}" data-search="${esc([data.title,data.description,sub,t.cards[slug].search].join(' ').toLowerCase())}"><div class="thumb"><img src="${esc(data.websiteCoverUrl)}" alt="" loading="lazy" decoding="async"></div><h3>${esc(data.title)}</h3><p class="sub">${esc(sub)}</p><p>${esc(data.description)}</p><div class="row"><b>${esc(t.open)}</b><span class="st ok">${esc(t.free)}</span></div></a>`;
  };

  function index(ctx){
    const t=text[ctx.locale],site=siteText(ctx.locale),data=ctx.entry.sources[ctx.locale].data;
    const chips=`<button type="button" class="fchip on" data-filter="">${esc(site.all)}</button>`+Object.entries(t.categories).filter(([id])=>listed(ctx).some(slug=>categories[slug]===id)).map(([id,name])=>`<button type="button" class="fchip" data-filter="${id}">${esc(name)}</button>`).join('');
    const main=`<section class="phero"><div class="wrap"><div class="eyebrow">${esc(t.eyebrow)}</div><h1>${esc(data.title)}</h1><p class="lead">${esc(data.description)}</p>${safe(t)}</div></section><div class="bar"><div class="wrap">${chips}<label class="search"><span aria-hidden="true">⌕</span><input type="search" data-search placeholder="${esc(t.search)}" aria-label="${esc(t.search)}"></label></div></div><section class="blk" data-list data-legacy="{}"><div class="wrap"><div class="grp" data-group="tools"><div class="works">${listed(ctx).map(slug=>card(ctx,slug)).join('')}</div></div><p class="empty" data-empty hidden>${esc(t.empty)}</p></div></section>`;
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
  const range=(label,name,min,max,value)=>`<div class="fld"><label>${esc(label)}<b data-v="${name}">${value}</b><input type="range" min="${min}" max="${max}" value="${value}" data-f="${name}"></label></div>`;
  const number=(label,name,{min=1,max=16384,value='',hint='',when=''}={})=>`<div class="fld"${when&&` data-when="${when}"`}><label>${esc(label)}<input type="number" min="${min}" max="${max}" value="${value}" placeholder="${esc(hint)}" data-f="${name}"></label></div>`;
  const pick=(label,name,options)=>select(label,`data-f="${name}"`,options);
  const color=(label,name,value)=>`<div class="fld"><label>${esc(label)}<input type="color" value="${value}" data-f="${name}"></label></div>`;
  const small=(label,attr)=>`<button type="button" class="btn btn-g" ${attr}>${esc(label)}</button>`;
  const app=(stage,panel,{attrs='',cls=''}={})=>`<div class="app ${cls}" ${attrs}><div class="stage">${stage}</div><div class="panel">${panel}<div class="act">`;

  const bodies={
    'model-viewer':(ctx,u,js)=>app(
      `<div class="tb"><span class="fn"><span data-name>${esc(js.noFile)}</span><small data-bytes></small></span>${seg(u.mode,u.modes)}<button type="button" class="btn btn-g busy-hide" data-open>${esc(u.replace)}</button></div><div class="view"><canvas role="img" aria-label="${esc(u.canvas)}"></canvas><div class="pick">${drop(u.drop,'data-open')}<p>${esc(u.formats)}</p><button type="button" class="btn btn-g" data-sample>${esc(u.sample)}</button></div><span class="hint">${esc(u.hint)}</span></div><div class="anim" data-anim hidden><button type="button" class="anim-p" data-play>${svg('play')}</button><select data-clip aria-label="${esc(u.clip)}"></select><input type="range" min="0" max="1" step="0.01" value="0" data-time aria-label="${esc(u.time)}"><span data-clock></span><select data-speed aria-label="${esc(u.speed)}">${['0.25','0.5','1','1.5','2'].map(v=>`<option value="${v}"${v==='1'?' selected':''}>${v}×</option>`).join('')}</select></div>${file('.glb,.gltf,.bin,.fbx,.obj,.mtl,.stl,.tga,image/*')}`,
      `<div><h2>${esc(u.info)}</h2>${kv(u.infos.map(([k,l])=>[l,`data-info="${k}"`]))}</div><div class="filled"><h2>${esc(u.checks)}</h2><div class="notes" data-checks></div></div><div><h2>${esc(u.display)}</h2>${check(u.spin,'data-spin',true)}${check(u.grid,'data-grid',true)}${check(u.zup,'data-zup')}<div data-bones-row hidden>${check(u.bones,'data-bones')}</div></div>`,
      {cls:'blank',attrs:'data-draco="/assets/tools/draco/"'})+`<button type="button" class="btn btn-b wide" data-shot disabled>${esc(u.shot)}</button></div></div></div>`,

    'texture-channels':(ctx,u)=>app(
      `<div class="tb">${seg(u.mode,u.modes)}</div><div class="slots" data-for="merge">${['R','G','B','A'].map((c,i)=>`<div class="slot c-${c.toLowerCase()}" data-slot><div class="slot-h"><b data-label>${c}</b><button type="button" class="lk" data-clear hidden>${esc(u.clear)}</button></div><button type="button" class="slot-v" data-pick>${svg('up')}<span>${esc(u.pick)}</span><canvas width="1" height="1" hidden></canvas></button><p class="slot-n" data-slot-name></p><div class="slot-o" data-from hidden><select data-channel aria-label="${esc(u.from)}">${u.sources.map(option).join('')}</select>${check(u.invert,'data-invert')}</div><label class="slot-o" data-value>${esc(u.value)}<input type="number" min="0" max="255" value="${i===2?0:255}"></label>${file(images+',.tga','',false)}</div>`).join('')}</div><div class="single" data-for="split normal" data-single hidden>${drop(u.single,'data-pick-single')}${file(images+',.tga','',false)}<div data-result hidden><div class="slots" data-for="split">${['R','G','B','A'].map(c=>`<div class="slot c-${c.toLowerCase()}" data-split><div class="slot-h"><b>${c}</b><button type="button" class="lk">${esc(u.download)}</button></div><div class="slot-v"><canvas width="1" height="1"></canvas></div></div>`).join('')}</div><div class="slots two" data-for="normal" hidden><div class="slot"><div class="slot-h"><b>${esc(u.before)}</b></div><div class="slot-v"><canvas width="1" height="1" data-before></canvas></div></div><div class="slot"><div class="slot-h"><b>${esc(u.after)}</b></div><div class="slot-v"><canvas width="1" height="1" data-after></canvas></div></div></div></div></div>`,
      `<div data-for="merge"><h2>${esc(u.output)}</h2>${select(u.preset,'data-preset',u.presetOptions)}${select(u.size,'data-size',u.sizes)}${check(u.alpha,'data-alpha')}<p class="tip" data-merge-info></p></div><div data-for="split normal" hidden><h2>${esc(u.current)}</h2><p class="tip" data-single-name></p></div><div class="note" data-for="merge"><b>${esc(u.ueMerge[0])}</b><br>${esc(u.ueMerge[1])}</div><div class="note" data-for="split" hidden><b>${esc(u.ueSplit[0])}</b><br>${esc(u.ueSplit[1])}</div><div class="note" data-for="normal" hidden><b>${esc(u.ueNormal[0])}</b><br>${esc(u.ueNormal[1])}</div>`)
      +`<button type="button" class="btn btn-b wide" data-merge data-for="merge" disabled>${esc(u.doMerge)}</button><button type="button" class="btn btn-b wide" data-split-all data-for="split" hidden disabled>${esc(u.doSplit)}</button><button type="button" class="btn btn-b wide" data-normal data-for="normal" hidden disabled>${esc(u.doNormal)}</button></div></div></div>`,

    'markdown-image-embed':(ctx,u)=>app(
      `<div class="tb busy-hide"><span class="fn"><span data-folder></span><small data-count></small></span>${small(u.refresh,'data-refresh')}${small(u.change,'data-open')}${small(u.close,'data-close')}</div><div class="md-in"><div class="pick">${drop(u.open,'data-open')}<p>${esc(u.openTip)}</p><div class="md-b">${small('','data-resume hidden')}${small(u.files,'data-files')}</div></div><div class="busy-hide" data-list><input type="search" class="md-s" data-find placeholder="${esc(u.search)}" aria-label="${esc(u.search)}"><div class="md-l" data-notes></div><p class="tip" data-more></p></div><div class="busy-hide" data-note hidden><div class="md-h"><button type="button" class="lk" data-back>${esc(u.back)}</button><b data-title></b><small data-path></small></div><div class="md-l" data-images></div><p class="tip" data-none hidden>${esc(u.none)}</p></div></div><div class="busy-hide">${drop(u.add,'data-files')}</div>${file('.md,.markdown,image/*')}${file('image/*','data-one',false)}<input type="file" data-dir webkitdirectory hidden>`,
      `<div><h2>${esc(u.options)}</h2>${select(u.limit,'data-limit',u.limits)}<p class="tip">${esc(u.limitTip)}</p>${check(u.web,'data-web')}<p class="tip">${esc(u.webTip)}</p></div><div class="sum"><h2>${esc(u.result)}</h2>${kv([[u.total,'data-total'],[u.ok,'data-ok'],[u.size,'data-size']])}<p class="tip bad" data-lost hidden></p></div>`,
      {cls:'blank'})+`<div class="md-a"><button type="button" class="btn btn-b wide" data-out data-copy-md disabled>${esc(u.copy)}</button>${small(u.md,'data-out data-md disabled')}${small(u.html,'data-out data-html disabled')}${small(u.zip,'data-out data-zip disabled')}</div></div></div></div>`,

    // 训练题库的各个画面由脚本生成，这里只放容器、文件选择框和图标。
    'question-bank':()=>`<div class="app" data-view="home"><div class="stage" data-stage></div><div class="panel" data-panel></div></div>${file('.json,.txt,.md,application/json')}${['up','trash'].map(n=>`<template data-icon="${n}">${svg(n)}</template>`).join('')}`,

    image:(ctx,u,js,tab='format')=>{
      const edit='format size crop adjust water',merge='strip pdf',names=Object.keys(u.tabs);
      const pane=(name,body,reset=true)=>`<div class="pane" data-pane="${name}" data-on="${name}" role="tabpanel" id="pane-${name}" aria-labelledby="tab-${name}"${name===tab?'':' hidden'}>${body}${reset?`<button type="button" class="lk" data-reset>${esc(u.reset)}</button>`:''}</div>`;
      return app(
      `<div class="tb busy-hide"><span class="fn" data-on="${edit}"><span data-name>${esc(js.noFile)}</span><small data-dim></small></span><span class="fn" data-on="${merge}">${esc(u.pages)}<small>${esc(u.order)}</small></span>${small(u.clear,'data-clear-all')}</div><div class="cmp busy-hide" data-on="format size adjust water"><img data-new alt="${esc(js.after)}"><canvas width="1" height="1" data-old aria-label="${esc(js.before)}"></canvas><div class="ln"></div><em class="l" data-old-label></em><em class="r" data-new-label></em><input type="range" min="0" max="100" value="50" data-pos aria-label="${esc(u.position)}"></div><div class="crop busy-hide" data-on="crop"><div class="crop-a" data-crop-area><canvas width="1" height="1" aria-label="${esc(u.cropCanvas)}"></canvas><div class="crop-b" data-crop-box tabindex="0" role="group" aria-label="${esc(u.cropBox)}">${['nw','n','ne','e','se','s','sw','w'].map(h=>`<i data-h="${h}"></i>`).join('')}</div></div></div><div data-rows data-on="${edit}"></div><div class="pages busy-hide" data-pages data-on="${merge}"></div>${drop(u.drop)}${file(images+',image/avif,image/bmp')}`,
      `<div class="tabs" role="tablist" aria-label="${esc(u.tabsLabel)}">${names.map(name=>`<button type="button" role="tab" id="tab-${name}" aria-controls="pane-${name}" data-tab="${name}" aria-selected="${name===tab}">${esc(u.tabs[name])}</button>`).join('')}</div>`
      +pane('format',pick(u.format,'format',u.formats)+range(u.quality,'quality',10,100,80)+number(u.target,'target',{max:102400,hint:u.targetHint})+`<p class="tip">${esc(u.formatTip)}</p>`)
      +pane('size',pick(u.mode,'mode',u.modes)+number(u.limit,'limit',{value:1920,when:'mode=longest'})+number(u.percent,'percent',{max:400,value:50,when:'mode=percent'})+`<div class="two" data-when="mode=exact">${number(u.width,'width')}${number(u.height,'height')}</div><div data-when="mode=exact">${pick(u.fit,'fit',u.fits)}</div><div data-when="mode=longest,exact">${check(u.small,'data-f="small"',true)}</div><p class="tip">${esc(u.sizeTip)}</p>`)
      +pane('crop',`<fieldset><div class="btns">${u.turns.map(([id,name])=>small(name,`data-turn="${id}"`)).join('')}</div>${select(u.ratio,'data-ratio',u.ratios)}<div class="two">${[['w',u.width],['h',u.height]].map(([id,name])=>`<div class="fld"><label>${esc(name)}<input type="number" min="1" data-crop-${id}></label></div>`).join('')}</div><div class="btns one">${small(u.cropAll,'data-crop-all')}</div><button type="button" class="lk" data-crop-reset>${esc(u.cropReset)}</button></fieldset><p class="tip">${esc(u.cropTip)}</p>`,false)
      +pane('adjust',u.adjusts.map(([name,label,min])=>range(label,name,min,100,0)).join(''))
      +pane('water',pick(u.wtype,'wtype',u.wtypes)+`<div data-when="wtype=text"><div class="fld"><label>${esc(u.wtext)}<input type="text" maxlength="80" placeholder="${esc(u.wtextHint)}" data-f="wtext"></label></div>${color(u.wcolor,'wcolor','#ffffff')}</div><div class="fld" data-when="wtype=image">${small(u.logo,'data-logo')}<input type="file" data-logo-input accept="${images}" hidden><p class="tip" data-logo-name></p></div>`+pick(u.wpos,'wpos',u.positions)+range(u.wsize,'wsize',2,30,5)+range(u.walpha,'walpha',5,100,60))
      +pane('strip',pick(u.sdir,'sdir',u.dirs)+number(u.sgap,'sgap',{min:0,max:1000,value:0})+color(u.sback,'sback','#ffffff')+`<p class="tip">${esc(u.stripTip)}</p><p class="tip" data-strip-note hidden>${esc(u.stripNote)}</p>`,false)
      +pane('pdf',pick(u.paper,'paper',u.papers)+pick(u.orientation,'orientation',u.orientations)+pick(u.margin,'margin',u.margins)+check(u.compact,'data-f="compact"')+`<p class="tip">${esc(u.compactHint)}</p>`,false)
      +`<div class="sum"><h2>${esc(u.result)}</h2><div class="kv"><div><span>${esc(u.count)}</span><b data-count>—</b></div><div><span>${esc(u.fromSize)}</span><b data-from-size>—</b></div><div data-on="${edit}"><span>${esc(u.toSize)}</span><b data-to-size>—</b></div><div data-on="${edit}"><span>${esc(u.saved)}</span><b class="good" data-saved>—</b></div><div data-on="strip"><span>${esc(u.stripSize)}</span><b data-strip-size>—</b></div></div></div>`,
      {cls:'blank',attrs:`data-tab="${tab}" data-worker="${asset(ctx,'/assets/tools/png-worker.js')}"`})+`<button type="button" class="btn btn-b wide" data-go data-all data-on="${edit}" disabled>${esc(u.all)}</button><button type="button" class="btn btn-b wide" data-go data-strip data-on="strip" disabled>${esc(u.doStrip)}</button><button type="button" class="btn btn-b wide" data-go data-make data-on="pdf" disabled>${esc(u.make)}</button></div></div></div>`;
    }
  };

  function tool(ctx){
    const page=slugOf(ctx.entry),{tool:slug=page,tab}=aliases[page]||{},t=text[ctx.locale],site=siteText(ctx.locale),data=ctx.entry.sources[ctx.locale].data,{ui,js}=t.tools[slug],{lead}=t.tools[page];
    // 模块之间用固定名字引用，由这里映射到带版本号的地址，更新后浏览器不会混用新旧文件。
    const imports=Object.fromEntries([['tools/lib','lib'],['tools/page','page'],...(modules[slug]||[])].map(([name,f])=>[name,asset(ctx,`/assets/tools/${f}.js`)]));
    const script=`<script type="importmap">${json({imports})}</script><script type="module" src="${asset(ctx,`/assets/tools/${slug}.js`)}"></script>`;
    const main=`<section class="t-hero"><div class="wrap"><div class="crumb"><a href="${route(ctx,indexId)}">${esc(t.nav)}</a><i>/</i>${esc(t.categories[categories[slug]])}</div><h1>${esc(data.title)}</h1><p class="lead">${esc(lead)}</p>${safe(t)}</div></section><div class="wrap">${bodies[slug](ctx,ui,js,tab)}<p class="note t-msg" data-message role="status" hidden></p><script type="application/json" data-tool-text>${json({...js,errors:{...t.errors,...js.errors}})}</script><noscript><p class="note w t-msg">${esc(t.noscript)}</p></noscript><article class="prose t-help">${enhanceProse(ctx.body.code)}</article></div><section class="t-more"><div class="wrap"><h2 class="sub">${esc(t.more)}</h2><div class="works">${listed(ctx).filter(s=>s!==slug).map(s=>card(ctx,s)).join('')}</div></div></section>`;
    return layout(ctx,{title:(pageTitle(ctx.locale,page)||data.title)+' · '+site.siteName,description:data.description,main,cta:t.cta,bodyClass:'p-tool',head:head(ctx,script)});
  }
  return {index,tool};
}
