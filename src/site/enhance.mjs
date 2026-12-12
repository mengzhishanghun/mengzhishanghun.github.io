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
