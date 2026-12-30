import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {pathToFileURL} from 'node:url';
import {attrs,walk,applyEdits} from './extract-dom.mjs';
import {readLanguages,languageSource,publicLanguages,primaryOnlyManifest} from './languages.mjs';
import {mapMedia,projectImageViewers,mediaDimensions} from './media.mjs';
import {assertPublicFields} from './source-schema.mjs';
import {articleTypes,validateArticleIdentities,shareRoute} from '../engagement/article-identities.mjs';
import {loadResources,regularPath,resourcePath,safeRelative} from './resources.mjs';
import {loadReprints,isReprintHTML} from '../blog/reprints.mjs';
import {projectBlogTopics} from '../blog/topics.mjs';
import {projectContentTopics} from './content-topics.mjs';
import {projectTaxonomy} from './taxonomy.mjs';
import {loadProjectGalleries,projectGallery} from './project-gallery.mjs';
import {projectPublication,filterPublicationHTML} from './publication.mjs';
import {documentCatalog,documentLayout,projectDocumentAnchorAliases,resolveDocumentAlias,validateDocumentSource} from './work-documents.mjs';
import * as siteRenderer from '../site/render.mjs';
const require = createRequire(new URL('../../package.json',import.meta.url));
const YAML = require('yaml');
const {parse,parseFragment,serialize} = require('parse5');
const here = path.dirname(fileURLToPath(import.meta.url));
const {createMarkdownProcessor} = await import(pathToFileURL(require.resolve('@astrojs/markdown-remark')));
const {default:rehypeExpressiveCode} = await import(pathToFileURL(require.resolve('rehype-expressive-code')));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJSON = value => JSON.stringify(value).replace(/</g,'\\u003c');
export const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export const textHash = value => hash(String(value).replaceAll('\r\n','\n'));
export function boundedPath(root,relative,label='路径') {
  try{safeRelative(relative);}catch{throw new Error(`${label}越界: ${relative}`);}
  const result = path.resolve(root,relative);
  if (!result.startsWith(path.resolve(root)+path.sep)) throw new Error(`${label}越界: ${relative}`);
  return result;
}
export function localeRoute(entry,locale) {
  if(entry.original)return entry.route;
  if(entry.docPage)return `/${locale}/works/${entry.docPage.work}/docs/${entry.docPage.slug}/`;
  const original = entry.legacyRoutes[0];
  if (original === '/') return `/${locale}/`;
  if (original === '/docs/404.html') return `/${locale}/docs/404.html`;
  return `/${locale}` + original.replace(/^\/docs\/(?:zh|en)\//,'/docs/');
}
export function readSource(vault,relative,label) {
  const abs = boundedPath(vault,relative,'来源路径');
  if (!fs.existsSync(abs)) throw new Error(`${label}缺失: ${relative}`);
  regularPath(vault,relative);const bytes = fs.readFileSync(abs), raw = bytes.toString('utf8');
  const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/);
  if (!match) throw new Error(`frontmatter缺失: ${relative}`);
  return {abs,bytes,raw,data:YAML.parse(match[1]),body:raw.slice(match[0].length)};
}
export function sourceTags(source) {
  const tags=source.data.tags ?? [],search=source.data.searchTags ?? [];
  if(![tags,search].every(list=>Array.isArray(list) && list.every(value=>typeof value==='string' && value.trim())))throw new Error('来源标签必须为字符串数组');
  return {tags:[...new Set(tags)],searchTags:[...new Set([...tags,...search])]};
}
export function contentTags(entry,locale) {
  return entry.projectedTags?.[locale] || sourceTags(entry.sources[locale]);
}
export function preflight({sourceRoot,site,manifest,primaryOnly=false}) {
  validateArticleIdentities(manifest.entries,JSON.parse(fs.readFileSync(path.join(here,'../engagement/article-identities.json'),'utf8')));
  sourceRoot ||= path.join(site,'src');
  const config=readLanguages(sourceRoot,manifest.entries.map(e=>e.id),{primaryOnly}),{primary,languages}=config;
  if(primaryOnly)manifest=primaryOnlyManifest(manifest,primary);
  const codes=languages.map(l=>l.code),routes=new Map(),entries=[],ids=new Set();
  documentCatalog(manifest.entries,manifest.docGroups,codes);
  const verifyTranslation=(source,original,key,label)=>{
    if(source.data.translationKey!==key)throw new Error(label+'身份不符');
    if(source.data.sourceHash!==textHash(original.raw) || source.data.translationStatus!=='translated')throw new Error(label+'过期');
    if(source.data.generatedBodyHash!==textHash(source.body.trim()))throw new Error(label+'存在人工修改，保留并等待审核');
  };
  const validList=list=>Array.isArray(list) && list.every(v=>typeof v==='string' && v.trim()) && new Set(list).size===list.length;
  for(const entry of manifest.entries) {
    if(ids.has(entry.id))throw new Error('内容ID重复: '+entry.id);ids.add(entry.id);
    for(const route of [...entry.legacyRoutes,...codes.map(code=>localeRoute(entry,code))]) {
      if(!/^\/[a-zA-Z0-9/_-]*(?:\.html)?\/?$/.test(route))throw new Error('非法路由: '+route);
      if(routes.has(route) && routes.get(route)!==entry.id)throw new Error('路由重复: '+route);routes.set(route,entry.id);
    }
    mapMedia(entry,{site});
    if(entry.cover){
      if(!/^\/(?:assets|media)\//.test(entry.cover.websiteUrl || '') || /[?#]|\/\.\.\//.test(entry.cover.websiteUrl))throw new Error('封面地址越界');
      if(hash(fs.readFileSync(resourcePath(site,entry.cover.websiteUrl.slice(1))))!==entry.cover.sha256)throw new Error('封面hash漂移');
    }
    const sources=Object.fromEntries(languages.map(lang=>[lang.code,readSource(sourceRoot,languageSource(lang,lang.sources[entry.id]),lang.code===primary?'来源':'译文')]));
    for(const lang of languages) {
      assertPublicFields(sources[lang.code].data);
      validateDocumentSource(sources[lang.code].data,entry);
      if(entry.docPage&&sources[lang.code].data.sitePublish!==true)throw Error('章节来源未获公开授权: '+entry.id);
      if(sources[lang.code].data.translationKey!==(entry.translationKey || entry.id))throw new Error('来源身份不符: '+entry.id);
      if(sources[lang.code].data.draft===true)throw new Error('草稿不得发布: '+entry.id);
      if((lang.code!==primary || sources[lang.code].data.lang!==undefined) && sources[lang.code].data.lang!==lang.code)throw new Error('来源语言不符: '+entry.id);
      sourceTags(sources[lang.code]);
      if(entry.cover && sources[lang.code].data.websiteCoverUrl!==entry.cover.websiteUrl)throw new Error('来源封面地址不符');
      if(lang.code!==primary)verifyTranslation(sources[lang.code],sources[primary],entry.translationKey || entry.id,'译文');
    }
    const lists=Object.fromEntries(languages.map(lang=>[lang.code,sources[lang.code].data.supplementSources ?? []])),keys=entry.supplementTranslationKeys ?? [];
    if(!validList(keys) || languages.some(l=>!validList(lists[l.code]) || lists[l.code].length!==keys.length))throw new Error('补充来源列表不符: '+entry.id);
    const supplements=keys.map((key,index)=>{
      const pair=Object.fromEntries(languages.map(lang=>{
        const relative=lists[lang.code][index];
        if(lang.root&&!relative.startsWith(lang.root+'/'))throw new Error('补充译文路径越界');
        const source=readSource(sourceRoot,relative,lang.code===primary?'补充来源':'补充译文');
        assertPublicFields(source.data);
        if(source.data.translationKey!==key)throw new Error('补充译文身份不符');
        if(source.data.draft===true)throw new Error('补充草稿不得发布: '+entry.id);
        if(source.data.lang!==lang.code)throw new Error('补充译文身份不符');
        return [lang.code,source];
      }));
      for(const lang of languages)if(lang.code!==primary)verifyTranslation(pair[lang.code],pair[primary],key,'补充译文');
      return pair;
    });
    // works.json 标了 hidden 的作品连同文档章节不进正式产物；本地中文预览照常渲染。
    const siteHidden=!primaryOnly&&siteRenderer.hiddenWorks.has(entry.docPage?.work??(entry.type==='work'?entry.slug:undefined));
    entries.push({...entry,sources,supplements,languageCodes:codes,...(siteHidden?{siteHidden}:{})});
  }
  const common=Object.fromEntries(languages.map(lang=>[lang.code,readSource(sourceRoot,languageSource(lang,lang.commonSource),'公共来源')]));
  for(const lang of languages) {
    assertPublicFields(common[lang.code].data,true);
    if(common[lang.code].data.translationKey!=='site-copy')throw new Error('公共来源身份不符');
    if(common[lang.code].data.language?.code!==lang.code)throw new Error('公共来源语言不符');
    if(lang.code!==primary)verifyTranslation(common[lang.code],common[primary],'site-copy','公共译文');
  }
  const copy=Object.fromEntries(languages.map(lang=>[lang.code,common[lang.code].data]));
  for(const lang of languages) {
    const item=copy[lang.code],base=copy[primary];
    if(typeof item.languageLabels?.group!=='string' || typeof item.languageLabels?.switchAria!=='string' || !item.languageLabels.switchAria.includes('{language}'))throw new Error('公共语言文案缺失');
    for(const group of ['scriptSlots','bodyUtilitySlots']) {
      if(!item[group] || typeof item[group]!=='object')throw new Error('公共文案槽缺失: '+group);
      const checkSlots=(original,translated)=>{for(const [key,value] of Object.entries(original)){if(typeof value==='string'){if(typeof translated?.[key]!=='string')throw new Error('公共文案槽缺失: '+key)}else if(value && typeof value==='object')checkSlots(value,translated?.[key])}};
      checkSlots(base[group],item[group]);
    }
  }
  projectBlogTopics({site,entries,config,copy});
  projectContentTopics({site,entries,config,copy,type:'work',indexId:'page:works-index',topicsPath:'src/works/topics.json',labelPrefix:'work-topic',maxTopics:3});
  projectContentTopics({site,entries,config,copy,type:'case',indexId:'page:cases-index',topicsPath:'src/cases/topics.json',labelPrefix:'case-topic',maxTopics:5});
  projectTaxonomy({site,entries,config,copy});
  const galleries=loadProjectGalleries({site,entries,codes});
  const reprints=loadReprints({site,routes});
  return {routes,entries,config,copy,galleries,reprints,manifest};
}
function routeFile(route) { return route.slice(1) + (route.endsWith('.html') ? '' : 'index.html'); }
const legacyDocsIndex=/^\/(?:(?:[a-z][a-z0-9-]*\/)?docs|docs\/[a-z][a-z0-9-]*)\/$/;
function mapURL(url,locale,entries,documentRedirects) {
  if (!url || /^(?:mailto:|tel:|data:|#)/i.test(url)) return url;
  const local = url.replace(/^https:\/\/mzsh\.me(?=\/)/,'');
  if (!local.startsWith('/') || local.startsWith('//')) return url;
  const match = local.match(/^([^?#]+)(.*)$/), pathname = match[1], suffix = match[2];
  const alias=documentRedirects?.get(pathname);
  if(alias){
    const reference=new URL(local,'https://mzsh.me'),anchor=decodeURIComponent(reference.hash.slice(1));
    const map=alias.anchorOverrides?.[locale],entry=entries.find(item=>item.id===alias.id);
    if(!map||!Object.hasOwn(map,anchor))return localeRoute(entry,locale)+suffix;
    const target=map[anchor];
    if(typeof target==='string')return localeRoute(entry,locale)+reference.search+'#'+encodeURIComponent(target);
    const resolved=resolveDocumentAlias(target,{entries,locale,route:localeRoute,work:entry.docPage.work});
    return resolved.path+reference.search+(resolved.anchor?'#'+encodeURIComponent(resolved.anchor):'');
  }
  for (const entry of entries) {
    if ([...entry.legacyRoutes,...(entry.languageCodes || []).map(l => localeRoute(entry,l))].includes(pathname)) return localeRoute(entry,locale)+suffix;
    if (pathname.startsWith('/docs/en/') && entry.legacyRoutes.includes(pathname.replace('/docs/en/','/docs/zh/'))) return localeRoute(entry,locale)+suffix;
  }
  if (legacyDocsIndex.test(pathname)) {
    const first = entries.find(e => e.id === 'page:works-index');
    if (first) return localeRoute(first,locale)+suffix;
  }
  if (pathname === '/blog/rss.xml') return `/${locale}/blog/rss.xml`+suffix;
  return url;
}
function withoutSourceAttribution(source) {
  const body=source.body,last=body.trim().split(/\n\s*\n/).at(-1);
  if(source.data.sourceUrl && source.data.date && last?.includes(source.data.sourceUrl) && last.includes(String(source.data.date)))return body.slice(0,body.lastIndexOf(last));
  return body;
}
function removeLegacyBlogFooter(tree) {
  const footer=tree.children.at(-1);
  if(footer?.type!=='blockquote' || footer.children.length!==1 || footer.children[0].type!=='paragraph')return;
  const links=footer.children[0].children.filter(node=>node.type==='link');
  if(links.length!==1 || links[0].url!=='https://raw.githubusercontent.com/mengzhishanghun/mengzhishanghun/refs/heads/main/Donate/WeChat.jpg?raw=true')return;
  const text=node=>node.type==='break'?' ':node.type==='text'?node.value:(node.children || []).map(text).join('');
  const content=text(footer).replace(/\s+/g,' ').trim();
  const chinese=content.startsWith('感谢阅读，欢迎点赞、关注、收藏，有问题可在评论区交流。') && content.endsWith('如果本文对你有帮助，点击这里捐赠支持作者。');
  const english=/^Thanks for reading[.!] /.test(content) && content.endsWith('If this article helped you, click here to donate and support the author.');
  if(!chinese && !english)return;
  tree.children.pop();
  if(tree.children.at(-1)?.type==='thematicBreak')tree.children.pop();
}
export async function renderBody(entry,locale,processor,site) {
  const source = entry.sources[locale];
  let mediaOrdinal=0;
  const tokens=[];
  const mediaPlugin = () => tree => {
    if(entry.type==='blog' && !entry.original)removeLegacyBlogFooter(tree);
    const visit = node => {
      if (node.type === 'html' && !(entry.original && isReprintHTML(node.value))) throw new Error('来源含未批准HTML: '+entry.id);
      if (node.type === 'image') {
        if(entry.original){const url=entry.mediaMap.get(decodeURIComponent(node.url));if(!url)throw new Error('转载媒体未登记');node.url=url;return;}
        if(entry.mediaOccurrences) {
          const occurrence=entry.mediaOccurrences[mediaOrdinal++];
          if(!occurrence || '/media-occurrence/'+encodeURIComponent(occurrence.id)!==node.url)throw new Error('媒体occurrence歧义: '+entry.id+' '+mediaOrdinal);
          if(!occurrence.utilityId){if(occurrence.state!=='public')throw new Error('隐藏媒体缺占位模板');node.url=occurrence.websiteUrl;return;}
          const token='MZSH_MEDIA_OCCURRENCE_'+mediaOrdinal;
          tokens.push({token,occurrence});
          node.type='text';node.value=token;delete node.url;delete node.alt;
          return;
        }
        throw new Error('未知媒体公开权限: '+entry.id);
      }
      if (node.type === 'link') {
        if(entry.original && node.children?.length===1 && node.children[0].type==='image') {
          const url=entry.mediaMap.get(decodeURIComponent(node.children[0].url));
          if(!url)throw new Error('转载媒体未登记');
          node.url=url;
        }
        else if(entry.relativeLinkTargets?.[node.url])node.url=entry.relativeLinkTargets[node.url];
        else if(/^(?:\.{1,2}\/)*CHANGELOG\.md$/i.test(node.url)) {
          const note=processor.copy[locale].missingPublicFileNote;
          if(typeof note!=='string')throw new Error('缺失公共文件提示来源: '+entry.id);
          const label=(node.children || []).map(n=>n.value || '').join('');
          node.type='text';node.value=label+note;delete node.url;delete node.children;
        } else {if(/^(?:javascript|data|file|obsidian):/i.test(node.url))throw new Error('不安全链接');node.url = mapURL(node.url,locale,processor.entries,processor.documentRedirects);}
      }
      if (node.type === 'heading' && entry.type==='blog' && !entry.original) node.depth=Math.min(6,node.depth+1);
      if (node.type === 'code' && node.lang==='blueprint')node.lang='text';
      if (node.type === 'code' && node.lang==='C')node.lang='plaintext';
      for (const child of node.children || []) visit(child);
    }; visit(tree);
  };
  const markdown = await createMarkdownProcessor({syntaxHighlight:entry.type==='blog'?'shiki':false,shikiConfig:{theme:'github-dark'},remarkPlugins:[mediaPlugin],rehypePlugins:entry.type==='blog'?[]:[[rehypeExpressiveCode,{themes:['github-dark','github-light'],useDarkModeMediaQuery:false,themeCssSelector:theme=>`[data-theme='${theme.type}']`}]]});
  let body = entry.original?source.body:withoutSourceAttribution(source);
  if(!entry.original&&!entry.docPage)body=body.replace(/^\s*# [^\n]+\n/,'');
  if(entry.type==='page' && entry.slug==='not-found')body=source.body.trim().split(/\n\s*\n/).at(-1);
  if(entry.type==='blog')body=body.replace(/^(`{3,})C\+\+\s*$/gm,'$1cpp');
  if(entry.type==='blog'&&!entry.original)body=body.replace(/\n原文于 \d{4}-\d{2}-\d{2} 发表于\[[^\]]+\]\([^\n]+\)\。?\s*$/,'');
  if(entry.supplements?.length) {
    const headingRecords=JSON.parse(fs.readFileSync(path.join(here,'heading-scaffolds.json'),'utf8'))[entry.id];
    const delimiter=headingRecords.find(r=>r.oldId==='使用说明补充');
    const labels=Object.values(processor.copy[locale].bodyUtilitySlots?.[delimiter?.utilityId] || {});
    const label=labels.map(v=>v.match(/“([^”]+)”/)?.[1]).find(Boolean);
    if(!label)throw new Error('补充章节辅助来源缺失: '+entry.id);
    body+='\n\n'+(entry.supplementDivider?'---\n\n':'')+'## '+label;
    for(const supplemental of entry.supplements)body+='\n\n'+withoutSourceAttribution(supplemental[locale]).replace(/^\s*# ([^\n]+)\n/,'## $1\n');
  }
  const result = await markdown.render(body);
  let code=result.code;
  if(entry.bodyTitle) {
    const first=source.body.match(/^\s*# ([^\n]+)/)?.[1];
    if(!first)throw new Error('来源首标题缺失: '+entry.id);
    const titleProcessor=await createMarkdownProcessor({syntaxHighlight:false});
    const titleHTML=(await titleProcessor.render(first)).code.replace(/^<p>|<\/p>\s*$/g,'');
    code=entry.bodyTitle.template.replace('{{sourceTitleMarkup}}',titleHTML)+code;
  }
  const scaffoldFile=path.join(here,'body-utility-scaffolds.json');
  const scaffolds=tokens.length?JSON.parse(fs.readFileSync(scaffoldFile,'utf8')):{};
  for(const {token,occurrence} of tokens) {
    const slots=processor.copy[locale].bodyUtilitySlots?.[occurrence.utilityId];
    if(!slots)throw new Error('正文媒体辅助译文缺失: '+occurrence.utilityId);
    let markup=scaffolds[occurrence.utilityId].replace(/\{\{text:([^}]+)\}\}/g,(_,key)=>{if(typeof slots[key]!=='string')throw new Error('正文辅助slot缺失: '+occurrence.utilityId+' '+key);return escapeHTML(slots[key]);});
    if(markup.startsWith('<p>')) {
      const fragment=parseFragment(markup,{sourceCodeLocationInfo:true});let anchor;
      walk(fragment,n=>{if(n.tagName==='a' && (attrs(n).class || '').split(/\s+/).includes('media-image-trigger'))anchor=n;});
      if(anchor)markup=markup.slice(anchor.sourceCodeLocation.startOffset,anchor.sourceCodeLocation.endOffset);
    }
    code=code.includes('<p>'+token+'</p>') && /^<(?:figure|div)\b/.test(markup) ? code.replace('<p>'+token+'</p>',markup) : code.replace(token,markup);
  }
  code=serialize(parseFragment(code));
  const codeScaffoldFile=path.join(here,'code-scaffolds.json');
  const codeScaffolds=fs.existsSync(codeScaffoldFile)?JSON.parse(fs.readFileSync(codeScaffoldFile,'utf8'))[entry.id]:null;
  if(codeScaffolds) {
    const fragment=parseFragment(code,{sourceCodeLocationInfo:true}),edits=[];
    const text=node=>node.nodeName==='#text'?node.value:(node.childNodes || []).map(text).join('');
    const normalized=value=>value.replace(/\r\n/g,'\n').replace(/\n$/,'');
    let ordinal=0;
    walk(fragment,node=>{
      if(node.tagName!=='pre')return;
      const content=node.childNodes.find(n=>n.tagName==='code');if(!content)return;
      const record=codeScaffolds[ordinal++],lines=[];
      walk(content,n=>{if((attrs(n).class || '').split(/\s+/).includes('ec-line'))lines.push(text(n));});
      if(!record || normalized(record.code)!==normalized(lines.length?lines.join('\n'):text(content)))return;
      if((record.markup.match(/data-language="([^"]*)"/)?.[1]||'plaintext')!==(attrs(node)['data-language']||'plaintext'))return;
      let root=node;
      if(node.parentNode?.tagName==='figure' && (attrs(node.parentNode.parentNode).class || '').split(/\s+/).includes('expressive-code'))root=node.parentNode.parentNode;
      const loc=root.sourceCodeLocation;edits.push([loc.startOffset,loc.endOffset,record.markup]);
    });code=applyEdits(code,edits);
  }
  if(entry.type==='doc') {
    const labels=processor.copy[locale].codeLabels;
    if(!labels)throw new Error('代码辅助文案缺失: '+locale);
    const fragment=parseFragment(code,{sourceCodeLocationInfo:true}),edits=[];
    walk(fragment,node=>{
      const a=attrs(node),loc=node.sourceCodeLocation;
      if(!loc)return;
      if(node.tagName==='figure' && (a.class || '').split(/\s+/).includes('frame') && !(a.class || '').split(/\s+/).includes('not-content') && loc.attrs?.class)edits.push([loc.attrs.class.startOffset,loc.attrs.class.endOffset,`class="${escapeHTML(a.class+' not-content')}"`]);
      if(node.nodeName==='#text' && ['Terminal window',processor.copy[processor.primary].codeLabels.terminalWindow].includes(node.value))edits.push([loc.startOffset,loc.endOffset,escapeHTML(labels.terminalWindow)]);
      if(node.tagName==='button' && (attrs(node.parentNode).class || '').split(/\s+/).includes('copy'))for(const [key,value] of [['title',labels.copyTitle],['data-copied',labels.copied]]) {
        const at=loc.attrs?.[key];if(at)edits.push([at.startOffset,at.endOffset,`${key}="${escapeHTML(value)}"`]);
      }
    });code=applyEdits(code,edits);
  }
  if(entry.mediaOccurrences && mediaOrdinal!==entry.mediaOccurrences.length)throw new Error('媒体occurrence数量漂移: '+entry.id);
  const headings=result.metadata.headings;
  if(!entry.docPage && ['doc','blog'].includes(entry.type) && !entry.original) {
    const records=JSON.parse(fs.readFileSync(path.join(here,'heading-scaffolds.json'),'utf8'))[entry.id];
    if(records?.length!==headings.length)throw new Error('heading结构不能唯一配对: '+entry.id+' source='+headings.length+' DOM='+records?.length);
    const fragment=parseFragment(code,{sourceCodeLocationInfo:true}),nodes=[];
    walk(fragment,node=>{if(/^h[1-6]$/.test(node.tagName || ''))nodes.push(node)});
    const edits=[];
    nodes.forEach((node,i)=>{
      const record=records[i],loc=node.sourceCodeLocation;
      const id=locale===processor.primary?record.oldId:headings[i].slug;
      let template=record.template.replaceAll('{{headingId}}',escapeHTML(id)).replace('{{headingMarkup}}',code.slice(loc.startTag.endOffset,loc.endTag.startOffset));
      if(record.utilityId) {
        const slots=processor.copy[locale].bodyUtilitySlots[record.utilityId];
        let anchor=scaffolds[record.utilityId] || JSON.parse(fs.readFileSync(scaffoldFile,'utf8'))[record.utilityId];
        anchor=anchor.replace(/\{\{text:([^}]+)\}\}/g,(_,key)=>escapeHTML(slots[key]));
        anchor=anchor.replace(/href="#[^"]*"/,`href="#${escapeHTML(id)}"`);
        template=template.replace('{{anchor}}',anchor);
      }
      edits.push([loc.startOffset,loc.endOffset,template]);headings[i]={...headings[i],slug:id,depth:record.depth};
    });
    code=applyEdits(code,edits);
  }
  return {code,headings};
}
export function articleReturnTarget(entry,href,locale,entries){
  const target=new URL(href,'https://mzsh.me');
  if(target.origin!=='https://mzsh.me')return {href};
  const match=target.pathname.match(new RegExp('^/(?:'+locale+'/)?(blog|works|cases)/$'));
  if(!match)return {href};
  const indexes=entries.filter(item=>item.id==='page:'+match[1]+'-index');
  if(indexes.length!==1||!Array.isArray(indexes[0].taxonomy?.categories))throw Error('返回列表不存在或分类缺失: '+target.pathname);
  if(target.search||target.hash)return {href};
  const index=indexes[0],categories=index.taxonomy.categories,members=categories.filter(category=>category.entities.includes(entry.id));
  if(members.length>1)throw Error('返回文章属于多个分类: '+entry.id);
  const firstCategory=categories[0]?.id??null,category=members[0]?.id??firstCategory,path=localeRoute(index,locale);
  const compatibleCategories=members.length?[...new Set([members[0].id,...Object.entries(index.taxonomy.legacyQueries||{}).filter(([,query])=>query.entities.includes(entry.id)).map(([id])=>id)])]:[];
  return {href:path+(category?'?category='+encodeURIComponent(category):''),policy:{path,firstCategory,compatibleCategories,skipCache:!members.length}};
}
function redirect({pathname,entry,explicitLocale=null,anchors={},config,labels,source}) {
  const locale=config.languages.find(l=>l.code===(explicitLocale || config.primary));
  const urls=Object.fromEntries(config.languages.map(l=>[l.code,entry?localeRoute(entry,l.code):'/'+l.code+'/']));
  const target=urls[locale.code],runtime={...publicLanguages(config),urls,anchors,labels,redirect:{pathname,locale:explicitLocale,...(source?{source}:{})}};
  return '<!DOCTYPE html><html lang="'+locale.htmlLang+'"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://mzsh.me'+target+'"><title>'+escapeHTML(labels.group)+'</title></head><body><a href="'+target+'">'+escapeHTML(locale.label)+'</a><script type="application/json" data-site-language>'+safeJSON(runtime)+'</script><script defer src="/assets/site-ui/language-switch.js"></script></body></html>';
}
// 根首页给搜索引擎和关闭脚本的访客看：有标题、简介和各语言入口；正常访问由脚本按语言跳转。
function rootPage(config,labels) {
  const primary=config.languages.find(l=>l.code===config.primary),home=code=>siteRenderer.ui[code].home;
  const urls=Object.fromEntries(config.languages.map(l=>[l.code,'/'+l.code+'/'])),runtime={...publicLanguages(config),urls,anchors:{},labels,redirect:{pathname:'/',locale:null}};
  const title=escapeHTML(home(primary.code).title+' · '+siteRenderer.ui[primary.code].siteName),description=escapeHTML(home(primary.code).description);
  const alternates=config.languages.map(l=>'<link rel="alternate" hreflang="'+l.code+'" href="https://mzsh.me'+urls[l.code]+'">').join('')+'<link rel="alternate" hreflang="x-default" href="https://mzsh.me/">';
  const sections=config.languages.map((l,i)=>{const h=i?'h2':'h1';return '<section lang="'+l.htmlLang+'"><'+h+'>'+escapeHTML(home(l.code).title)+'</'+h+'><p>'+escapeHTML(home(l.code).description)+'</p><p><a href="'+urls[l.code]+'" hreflang="'+l.code+'">'+escapeHTML(l.label)+'</a></p></section>';}).join('');
  return '<!DOCTYPE html><html lang="'+primary.htmlLang+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><meta name="description" content="'+description+'"><link rel="canonical" href="https://mzsh.me/">'+alternates+'<link rel="icon" href="/favicon.svg" type="image/svg+xml"></head><body>'+sections+'<script type="application/json" data-site-language>'+safeJSON(runtime)+'</script><script defer src="/assets/site-ui/language-switch.js"></script></body></html>';
}
export async function buildSite(options) {
  const {site,output,check=false,primaryOnly=false}=options;
  const validated=preflight(options),{config,copy,galleries,manifest}=validated,{primary,languages}=config,codes=languages.map(l=>l.code);
  for(const code of codes)siteRenderer.requireUI(code);
  const publication=projectPublication({...validated,site,redirects:manifest.redirects}),{entries,redirects}=publication;
  const documents=documentCatalog(validated.entries,manifest.docGroups,codes);
  const documentAnchorAliases=new Map(entries.map(entry=>[entry.id,projectDocumentAnchorAliases(entry,{entries,codes,route:localeRoute})]));
  const documentRedirects=new Map(redirects.filter(alias=>entries.some(entry=>entry.docPage&&entry.id===alias.id)).map(alias=>[alias.route,alias]));
  config.shareAliases=redirects.map(alias=>alias.route);
  config.documentRedirects=documentRedirects;
  const resources = loadResources({site}), files=new Map(), rendered = new Map();
  const resourceVersions=new Map([...resources].filter(([file])=>/\.(css|js)$/.test(file)).map(([file,bytes])=>['/'+file,hash(bytes).slice(0,12)]));
  const imageDimensions=mediaDimensions(entries,resources);
  for(const [target,source] of Object.entries(siteRenderer.clientFiles)){const bytes=fs.readFileSync(source);files.set(target,bytes);resourceVersions.set('/'+target,hash(bytes).slice(0,12));}
  const pageEntries=[...entries,...validated.reprints];
  for (const entry of pageEntries) for (const locale of entry.languageCodes) rendered.set(entry.id+':'+locale,await renderBody(entry,locale,{entries,copy,primary,publication,documentRedirects},site));
  const orderedWorks=entries.filter(e=>e.type==='work').sort((a,b)=>(a.sources[primary].data.categoryOrder ?? 0)-(b.sources[primary].data.categoryOrder ?? 0)||(a.sources[primary].data.order ?? 0)-(b.sources[primary].data.order ?? 0));
  orderedWorks.forEach((e,i)=>e.cardOrder=i);
  for(const entry of entries) {
    entry.searchBodies={};
    for(const locale of codes) {
      let text='';
      const visit=node=>{if(['script','style'].includes(node.tagName))return;if(node.nodeName==='#text')text+=node.value+' ';else for(const child of node.childNodes || [])visit(child)};
      visit(parseFragment(rendered.get(entry.id+':'+locale).code));entry.searchBodies[locale]=text.trim();
    }
  }
  for (const entry of pageEntries) for (const locale of entry.languageCodes) {
    const pageConfig=entry.original?{...config,primary:'zh',fallback:'zh',languages:languages.filter(l=>l.code==='zh')}:config;
    const pageCodes=entry.languageCodes;
    const result=rendered.get(entry.id+':'+locale), other=rendered.get(entry.id+':'+primary);
    if (result.headings.length!==other.headings.length) throw new Error('章节映射歧义: '+entry.id);
      const urls=Object.fromEntries(pageConfig.languages.map(l=>[l.code,localeRoute(entry,l.code)]));
      const anchors=Object.fromEntries(pageCodes.map(l=>[l,Object.fromEntries(result.headings.map((h,i)=>[h.slug,rendered.get(entry.id+':'+l).headings[i].slug]))]));
      const article=articleTypes.has(entry.type),neutral=article&&!entry.docPage?(entry.original?entry.route:shareRoute(entry,locale,urls[locale])):urls[locale];
      if(article&&!entry.docPage&&!entry.original&&![...entry.legacyRoutes,...(config.shareAliases||[])].includes(neutral))throw new Error('通用分享入口未登记: '+neutral);
      const engagement=article&&!entry.original?{id:entry.id,origin:'https://mzsh.me',url:'https://mzsh.me/s'+neutral,title:(entry.sources[entry.docPage?locale:config.fallback]||entry.sources[locale]).data.title,labels:copy[locale].engagementLabels}:null;
      const docLayout=entry.docPage?documentLayout(entry,locale,entries,documents,localeRoute):null;
      let html=siteRenderer.renderPage({entry,locale,entries,config:pageConfig,urls,docLayout,versions:resourceVersions,localeRoute,contentTags,articleReturnTarget,body:result,engagement,engagementLabels:copy[locale].engagementLabels,
        runtime:{...publicLanguages(pageConfig),locale,urls,anchors,anchorAliases:documentAnchorAliases.get(entry.id),labels:copy[locale].languageLabels}});
      html=html.replace(/(<a\b[^>]*?\bhref=")([^"]*)"/g,(all,head,value)=>{const raw=value.replaceAll('&amp;','&');if(Object.values(urls).includes(raw))return all;const mapped=mapURL(raw,locale,entries,config.documentRedirects);return mapped===raw?all:head+escapeHTML(mapped)+'"';});
      html=projectGallery(html,entry,locale,galleries);
      html=projectImageViewers(html,locale,imageDimensions);
      html=filterPublicationHTML(html,publication);
      files.set(routeFile(localeRoute(entry,locale)),Buffer.from(html));
  }
  for(const entry of validated.reprints)for(const media of entry.media){const target=media.websiteUrl.slice(1);if(files.has(target)||resources.has(target))throw Error('转载媒体输出冲突');files.set(target,fs.readFileSync(regularPath(path.join(site,'src/blog/reprints'),media.source)));}
  const aliases=new Map();
  for(const alias of [...entries.flatMap(e=>e.legacyRoutes.filter(route=>route!=='/').map(route=>({route,id:e.id}))),...redirects]) {
    if(!/^\/[a-zA-Z0-9/_-]*(?:\.html)?\/?$/.test(alias.route))throw new Error('旧链路径无效');
    const entry=entries.find(e=>e.id===alias.id);if(!entry)throw new Error('旧链目标缺失: '+alias.route);
    if(files.has(routeFile(alias.route)))throw new Error('旧链覆盖正文或资源: '+alias.route);
    if(aliases.has(alias.route) && aliases.get(alias.route).id!==entry.id)throw new Error('旧链目标冲突');
    aliases.set(alias.route,{...alias,entry});
  }
  const aliasPageIDs=new Map();
  for(const entry of entries)for(const code of codes){
    const ids=new Map();walk(parse(files.get(routeFile(localeRoute(entry,code))).toString()),node=>{const id=attrs(node).id;if(id)ids.set(id,(ids.get(id)||0)+1)});
    aliasPageIDs.set(entry.id+':'+code,ids);
  }
  for(const entry of entries)if(documentAnchorAliases.get(entry.id)!==undefined)projectDocumentAnchorAliases(entry,{entries,codes,route:localeRoute,pageIds:aliasPageIDs});
  for(const [pathname,{entry,anchorOverrides}]of aliases) {
    const oldCode=pathname.match(/^\/docs\/([^/]+)\//)?.[1] || pathname.split('/')[1],explicitLocale=codes.includes(oldCode)?oldCode:null;
    const source=rendered.get(entry.id+':'+(explicitLocale || primary)).headings,anchors={};
    for(const code of codes){const target=rendered.get(entry.id+':'+code).headings,map=Object.create(null);
      if(source.length!==target.length)throw new Error('旧链章节映射歧义');
      const sourceIDs=aliasPageIDs.get(entry.id+':'+(explicitLocale || primary)),targetIDs=aliasPageIDs.get(entry.id+':'+code);
      source.forEach((h,i)=>{if(!sourceIDs.has(h.slug))return;if(sourceIDs.get(h.slug)!==1 || targetIDs.get(target[i].slug)!==1 || (map[h.slug] && map[h.slug]!==target[i].slug))throw new Error('旧链章节映射缺失或歧义');map[h.slug]=target[i].slug});anchors[code]=map;
      const url=localeRoute(entry,code);if(!files.has(routeFile(url)) || url===pathname)throw new Error('旧链目标缺失或循环');
    }
    if(anchorOverrides!==undefined){
      const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
      if(!object(anchorOverrides))throw new Error('旧链锚点覆盖配置无效');
      for(const [code,map]of Object.entries(anchorOverrides)){
        if(!codes.includes(code)||!object(map))throw new Error('旧链锚点覆盖语言或映射无效');
        for(const [oldId,newId]of Object.entries(map)){
          if(entry.docPage&&object(newId)&&oldId.trim()){
            const split=resolveDocumentAlias(newId,{entries,locale:code,route:localeRoute,pageIds:aliasPageIDs,work:entry.docPage.work});
            if(!files.has(routeFile(split.path))||split.path===pathname)throw Error('旧章节链接目标缺失或循环');
            anchors[code][oldId]=split;continue;
          }
          if(!oldId.trim()||typeof newId!=='string'||!newId.trim()||aliasPageIDs.get(entry.id+':'+code).get(newId)!==1)throw new Error('旧链锚点覆盖目标缺失或歧义');
          anchors[code][oldId]=newId;
        }
      }
    }
    files.set(routeFile(pathname),Buffer.from(redirect({pathname,entry,explicitLocale,anchors,config,labels:copy[explicitLocale || primary].languageLabels})));
  }
  files.set('index.html',Buffer.from(rootPage(config,copy[primary].languageLabels)));
  // 平台短链接：/b/、/b/原路径 都不生成页面，统一由全站 404 页按语言跳转并把平台记为统计来源；/s/ 是站内分享按钮复制出去的链接。
  const shortLinksFile=path.join(site,'src/build/short-links.json'),shortLinks={};
  for(const [code,domain] of Object.entries(fs.existsSync(shortLinksFile)?JSON.parse(fs.readFileSync(shortLinksFile,'utf8')):{})){
    if(!/^[a-z]$/.test(code)||!/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(domain))throw new Error('短链接配置无效: '+code);
    shortLinks[code]='https://'+domain+'/';
    if(files.has(code+'/index.html'))throw new Error('短链接与已有路径冲突: '+code);
  }
  // 全站 404：/字母/原路径 的短链接按语言跳到原路径并记来源，其余地址转到对应语言的“页面不存在”。
  {
    const locale=config.languages.find(l=>l.code===primary),urls=Object.fromEntries(config.languages.map(l=>[l.code,'/'+l.code+'/docs/404.html']));
    const runtime={...publicLanguages(config),urls,anchors:{},labels:copy[primary].languageLabels,notFound:{shortLinks}};
    files.set('404.html',Buffer.from('<!DOCTYPE html><html lang="'+locale.htmlLang+'"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><title>404</title></head><body><a href="'+urls[primary]+'">404</a><script type="application/json" data-site-language>'+safeJSON(runtime)+'</script><script defer src="/assets/site-ui/language-switch.js"></script></body></html>'));
  }
  files.set('.nojekyll',Buffer.alloc(0));
  // 发布工具不接受这个文件，误拿预览产物去发布会直接报错。
  if(primaryOnly)files.set('.preview',Buffer.alloc(0));
  files.set('site-languages.json',Buffer.from(safeJSON(publicLanguages(config))+'\n'));
  // IndexNow 验证文件：放在语言目录下，只对该目录内的网址有效，根目录无需新增公开文件。
  const indexNowFile=path.join(site,'src/deploy/indexnow.json');
  if(fs.existsSync(indexNowFile)){
    const {key}=JSON.parse(fs.readFileSync(indexNowFile,'utf8'));
    if(!/^[a-f0-9]{32}$/.test(key))throw new Error('IndexNow 密钥格式无效');
    for(const code of codes)files.set(code+'/'+key+'.txt',Buffer.from(key));
  }
  files.set('robots.txt',Buffer.from('User-agent: *\nAllow: /\nSitemap: https://mzsh.me/sitemap.xml\n'));
  const xDefault='<xhtml:link rel="alternate" hreflang="x-default" href="https://mzsh.me/"/>',homeAlternates=codes.map(a=>'<xhtml:link rel="alternate" hreflang="'+a+'" href="https://mzsh.me/'+a+'/"/>').join('')+xDefault;
  files.set('sitemap.xml',Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"><url><loc>https://mzsh.me/</loc>'+homeAlternates+'</url>'+entries.filter(e=>e.slug!=='not-found').flatMap(e=>codes.map(l=>'<url><loc>https://mzsh.me'+localeRoute(e,l)+'</loc>'+codes.map(a=>'<xhtml:link rel="alternate" hreflang="'+a+'" href="https://mzsh.me'+localeRoute(e,a)+'"/>').join('')+(e.id==='page:home'?xDefault:'')+'</url>')).join('')+'</urlset>\n'));
  for(const locale of codes) {
    const blogs=entries.filter(e=>e.type==='blog').sort((a,b)=>String(b.sources[locale].data.date || '').localeCompare(String(a.sources[locale].data.date || '')));
    const rssTitle=siteRenderer.requireUI(locale).blog.title;
    const rss='<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>'+escapeHTML(rssTitle)+'</title><link>https://mzsh.me/'+locale+'/blog/</link><description>'+escapeHTML(rssTitle)+'</description><language>'+locale+'</language>'+blogs.map(e=>'<item><title>'+escapeHTML(e.sources[locale].data.title)+'</title><link>https://mzsh.me'+localeRoute(e,locale)+'</link><guid>https://mzsh.me'+localeRoute(e,locale)+'</guid><description>'+escapeHTML(e.sources[locale].data.description || '')+'</description></item>').join('')+'</channel></rss>\n';
    files.set(locale+'/blog/rss.xml',Buffer.from(rss));
    // 旧版根路径 /blog/rss.xml 已有人订阅，继续提供主语言内容。
    if(locale===primary)files.set('blog/rss.xml',Buffer.from(rss));
  }
  for(const [relative,bytes]of resources){if(publication.hiddenResources.has('/'+relative))continue;if(files.has(relative))throw new Error('生成产物覆盖资源: '+relative);files.set(relative,bytes);}
  const differences=[];
  const registry=Buffer.from(JSON.stringify({version:1,articleIds:entries.filter(e=>articleTypes.has(e.type)).map(e=>e.id)},null,2)+'\n');
  const registryOutput=options.registryOutput || path.join(site,'dist/services/engagement/articles.json');
  if(path.resolve(registryOutput).startsWith(path.resolve(output)+path.sep))throw new Error('服务registry不得进入静态输出');
  if(fs.existsSync(output)){
    if(fs.lstatSync(output).isSymbolicLink())throw new Error('输出目录不得为符号链接');
    const existing=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(item=>{const file=path.join(directory,item.name);if(item.isSymbolicLink()||!item.isDirectory()&&!item.isFile())throw new Error('输出不得含非普通文件');return item.isDirectory()?existing(file):[path.relative(output,file).replaceAll('\\','/')];});
    const extra=existing(output).filter(relative=>!files.has(relative));
    if(primaryOnly&&!check)for(const relative of extra)fs.unlinkSync(boundedPath(output,relative));
    else if(extra.length&&!check)throw new Error('未登记输出，保留原文件并停止: '+extra.join(', '));
    differences.push(...extra.map(relative=>'extra:'+relative));
  }
  for (const [relative,bytes] of files) {
    const file=boundedPath(output,relative);
    if (!fs.existsSync(file)||!fs.readFileSync(file).equals(bytes)) differences.push(relative);
  }
  if (!check) for (const [relative,bytes] of files) {
    const file=boundedPath(output,relative);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);
  }
  if(!check){fs.mkdirSync(path.dirname(registryOutput),{recursive:true});fs.writeFileSync(registryOutput,registry);}
  return {pages:entries.length*codes.length+validated.reprints.length,differences,files:[...files.keys()]};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), value = name => args[args.indexOf(name)+1];
  if (args.includes('--vault')) throw new Error('--vault仅用于显式手动导入；构建仅读取仓库src/');
  const manifest = JSON.parse(fs.readFileSync(path.join(here,'manifest.json'),'utf8'));
  if(args.includes('--preview')){
    // 只出中文的本地预览：固定写到 dist/preview，与正式产物分开，不能用来发布。
    if(args.includes('--check')||args.includes('--output'))throw new Error('--preview 不能和 --check、--output 一起使用');
    const output=path.resolve(here,'../../dist/preview');
    const result=await buildSite({sourceRoot:path.resolve(here,'..'),site:path.resolve(here,'../..'),manifest,output,registryOutput:path.resolve(here,'../../dist/services/preview/articles.json'),primaryOnly:true});
    console.log(`中文预览 ${result.pages} 页，更新 ${result.differences.length} 个文件，输出 ${output}`);
  } else {
  const result=await buildSite({sourceRoot:path.resolve(here,'..'),site:path.resolve(here,'../..'),manifest,output:args.includes('--output') ? path.resolve(value('--output')) : path.resolve(here,'../../dist/site'),check:args.includes('--check')});
  console.log(`语言页面 ${result.pages}，受管产物 ${result.files.length}，${args.includes('--check')?'差异':'写出'} ${result.differences.length}`);
  if(args.includes('--check') && result.differences.length)process.exitCode=1;
  }
}
