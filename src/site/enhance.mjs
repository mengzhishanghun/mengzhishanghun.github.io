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
const caseColumns=['负责的实现','难点与处理'];
const heavyTags=['img','video','pre','table','figure'];
export function enhanceCaseBody(html){
  const fragment=parseFragment(html,{sourceCodeLocationInfo:true});
  const nodes=fragment.childNodes.filter(n=>n.tagName),edits=[],slice=n=>html.slice(n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset);
  let note='';
  const first=nodes[0];
  if(first?.tagName==='p'&&first.childNodes[0]?.tagName==='strong'&&/^(演示说明|Demo note)/.test(textOf(first.childNodes[0]))){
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
    const pick=name=>blocks.find(b=>textOf(b[0]).trim()===name);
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
