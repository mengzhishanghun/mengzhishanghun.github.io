// 作品正文排版增强：不改 md，按已有结构把功能小节排成卡片、有序列表排成步骤。
import {createRequire} from 'node:module';
import {applyEdits} from '../build/extract-dom.mjs';
const require=createRequire(new URL('../../package.json',import.meta.url));
const {parseFragment}=require('parse5');

const cardBodyTags=new Set(['p','ul']);
const hasTag=(node,tags)=>(node.childNodes||[]).some(child=>tags.includes(child.tagName)||hasTag(child,tags));
// 版面长度：中文按 1、西文按 0.5 计，中英文页面用同一个上限。
const weight=text=>[...text].reduce((sum,ch)=>sum+(/[\u3000-\u9fff\uff00-\uffef]/.test(ch)?1:0.5),0);
const textOf=node=>node.nodeName==='#text'?node.value:(node.childNodes||[]).map(textOf).join('');
// 只有链接和分隔符的段落，例如“查看文档 · 查看示例”。
const linkOnly=node=>node.tagName==='p'&&node.childNodes.some(c=>c.tagName==='a')&&node.childNodes.every(c=>c.tagName==='a'||(c.nodeName==='#text'&&/^[\s·|/、，,]*$/.test(c.value)));

// 案例正文：开头的“演示说明”段落移到标题区；三级小节里“负责的实现 / 难点与处理”两个四级标题排成左右两栏，
// 内容含表格、代码、图片或过长时改为上下两块；“相关博客”列表排成链接卡片。
const caseColumns=[['负责的实现','Implementation'],['难点与处理','Challenges and implementation']];
const heavyTags=['img','video','pre','table','figure'];
export function enhanceCaseBody(html){
  const fragment=parseFragment(html,{sourceCodeLocationInfo:true});
  const nodes=fragment.childNodes.filter(n=>n.tagName),edits=[],slice=n=>html.slice(n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset);
  let note='';
  const first=nodes[0];
  if(first?.tagName==='p'&&first.childNodes[0]?.tagName==='strong'&&/^(演示说明|Demo note|About this demo)/.test(textOf(first.childNodes[0]))){
    note=slice(first).replace(/^<p>\s*<strong>[^<]*<\/strong>\s*[：:]?\s*/,'').replace(/<\/p>$/,'');
    edits.push([first.sourceCodeLocation.startOffset,first.sourceCodeLocation.endOffset,'']);
  }
  // 按 h2/h3 切段，段内按 h4 分块。
  const sections=[];let current=[];
  for(const node of nodes){if(['h2','h3'].includes(node.tagName)){sections.push(current);current=[];}current.push(node);}
  sections.push(current);
  for(const section of sections){
    const blocks=[];
    for(const node of section){if(node.tagName==='h4')blocks.push([node]);else if(blocks.length)blocks.at(-1).push(node);}
    const pick=names=>blocks.find(b=>names.includes(textOf(b[0]).trim()));
    const [done,hard]=caseColumns.map(pick);
    if(done&&hard&&blocks.indexOf(hard)===blocks.indexOf(done)+1){
      const heavy=[done,hard].some(b=>b.slice(1).some(n=>heavyTags.includes(n.tagName)||hasTag(n,heavyTags))||weight(textOf({childNodes:b.slice(1)}))>360);
      const col=b=>`<div>${slice(b[0])}${b.slice(1).map(slice).join('')}</div>`;
      edits.push([done[0].sourceCodeLocation.startOffset,hard.at(-1).sourceCodeLocation.endOffset,`<div class="dif${heavy?' dif-s':''}">${col(done)}${col(hard)}</div>`]);
    }
    const related=blocks.find(b=>/^(相关博客|相关文章|相关技术记录|Related)/.test(textOf(b[0]).trim()));
    const list=related?.find(n=>n.tagName==='ul');
    if(list)edits.push([list.sourceCodeLocation.startOffset,list.sourceCodeLocation.endOffset,slice(list).replace(/^<ul/,'<ul class="rel-l"')]);
  }
  return {note,body:edits.length?applyEdits(html,edits.sort((a,b)=>a[0]-b[0])):html};
}

export function enhanceWorkBody(html){
  const fragment=parseFragment(html,{sourceCodeLocationInfo:true});
  const nodes=fragment.childNodes.filter(n=>n.tagName),edits=[];
  // 按二级标题切成小节。
  const sections=[];let current=[];
  for(const node of nodes){if(node.tagName==='h2'){sections.push(current);current=[];}current.push(node);}
  sections.push(current);
  for(const section of sections){
    const h3s=section.filter(n=>n.tagName==='h3');
    if(h3s.length<2)continue;
    const first=section.indexOf(h3s[0]),blocks=[];
    for(const node of section.slice(first)){if(node.tagName==='h3')blocks.push([node]);else blocks.at(-1).push(node);}
    // 每块只有短文字（段落、无序列表），没有图片、代码、表格时才排成卡片。
    const fits=blocks.every(block=>block.slice(1).every(n=>cardBodyTags.has(n.tagName)&&!hasTag(n,['img','video','pre','table','figure']))&&weight(textOf({childNodes:block.slice(1)}))<=420);
    if(!fits)continue;
    const start=blocks[0][0].sourceCodeLocation.startOffset,end=blocks.at(-1).at(-1).sourceCodeLocation.endOffset;
    const cards=blocks.map(block=>{
      const [heading,...rest]=block,slice=n=>html.slice(n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset);
      const links=rest.filter(linkOnly),body=rest.filter(n=>!linkOnly(n));
      return `<div class="fcard">${slice(heading)}${body.map(slice).join('')}${links.map(n=>slice(n).replace(/^<p>/,'<p class="fcard-l">')).join('')}</div>`;
    });
    edits.push([start,end,`<div class="fgrid">${cards.join('')}</div>`]);
  }
  for(const node of nodes){
    if(node.tagName!=='ol'||hasTag(node,['img','pre','table','ol','ul']))continue;
    const loc=node.sourceCodeLocation;
    let list=html.slice(loc.startOffset,loc.endOffset).replace(/^<ol/,'<ol class="steps-v"');
    // 条目以加粗短句开头时作为步骤标题，去掉句末标点。
    list=list.replace(/<li><strong>([^<]{1,40}?)[。.：:]?<\/strong>\s*/g,'<li><b>$1</b>');
    edits.push([loc.startOffset,loc.endOffset,list]);
  }
  return edits.length?applyEdits(html,edits):html;
}

// 通用正文（博客、作品、文档）：沿用案例“负责的实现 / 难点与处理”的排法。
// 二级标题按意思分三种语气：问题类（金色）、解决类（青色）、环境说明类（中性）；
// 小节短且没有图片、代码、表格时，正文放进同色提示块，否则只给标题加色标。
// 引用块以“注意 / 警告 / 提示”开头时分别上色；文档里的版本号标题排成版本标签。
const tones=[
  ['warn',/^(具体问题|问题现象|问题描述|已知问题|常见问题|难点|注意事项|注意|适用范围与边界|适用范围|限制|边界)/],
  ['ok',/^(解决方案|解决办法|解决方法|处理方法|处理办法|结论|总结)/],
  ['info',/^(复现环境|环境|运行环境|兼容性|开发状态|开发方向|前提条件|准备工作)/],
];
const addClass=(tag,cls)=>/\sclass="/.test(tag)?tag.replace(/\sclass="/,` class="${cls} `):tag.replace(/^<(\w+)/,`<$1 class="${cls}"`);
// 表格统一套横向滚动容器，过宽时只在容器内滚动，不压到右侧大纲；
// UE 版本对照表（六列以上“UE x.y”表头）另加 tbl-ver，收窄版本列。
export function wrapTables(html){
  return html.replace(/<table[\s>][\s\S]*?<\/table>/g,table=>{
    const versions=(table.match(/<th[^>]*>\s*UE\s*\d+\.\d+\s*<\/th>/g)||[]).length;
    return `<div class="tbl${versions>=6?' tbl-ver':''}" tabindex="0">${table}</div>`;
  });
}

export function enhanceProse(html){
  const fragment=parseFragment(html,{sourceCodeLocationInfo:true});
  const nodes=fragment.childNodes.filter(n=>n.tagName),edits=[],slice=n=>html.slice(n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset);
  const openTag=n=>{const l=n.sourceCodeLocation.startTag;return [l.startOffset,l.endOffset];};
  nodes.forEach((node,i)=>{
    if(node.tagName==='h2'){
      const text=textOf(node).trim();
      if(/^v?\d+\.\d+(\.\d+)?\b/i.test(text)){const [a,b]=openTag(node);edits.push([a,b,addClass(html.slice(a,b),'h-ver')]);return;}
      const tone=tones.find(([,re])=>re.test(text))?.[0];
      if(!tone)return;
      const body=[];for(let k=i+1;k<nodes.length&&!['h1','h2'].includes(nodes[k].tagName);k++)body.push(nodes[k]);
      const [a,b]=openTag(node);
      edits.push([a,b,addClass(html.slice(a,b),'h-tone h-'+tone)]);
      const light=body.length&&body.every(n=>['p','ul','ol','h3','h4'].includes(n.tagName)&&!hasTag(n,heavyTags))&&weight(textOf({childNodes:body}))<=520;
      if(light)edits.push([body[0].sourceCodeLocation.startOffset,body.at(-1).sourceCodeLocation.endOffset,`<div class="co co-${tone}">${body.map(slice).join('')}</div>`]);
    }
    if(node.tagName==='blockquote'){
      const text=textOf(node).trim(),tone=/^(注意|警告|重要|Warning|Caution)/i.test(text)?'warn':/^(提示|说明|Tip|Note)/i.test(text)?'ok':'';
      if(tone){const [a,b]=openTag(node);edits.push([a,b,addClass(html.slice(a,b),'q-'+tone)]);}
    }
  });
  return edits.length?applyEdits(html,edits.sort((a,b)=>a[0]-b[0])):html;
}
