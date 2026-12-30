import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import YAML from 'yaml';
import {createMarkdownProcessor} from '@astrojs/markdown-remark';
import {publicFields,commonFields,assertPublicFields} from '../build/source-schema.mjs';
import {createLinkResolver} from './links.mjs';
import {resourcePath} from '../build/resources.mjs';
import {createTaxonomy,documentRecords,validatePendingSources} from './taxonomy.mjs';
import {normalizeDocumentSource} from './document-source.mjs';
import {createMediaPlan} from './project-media.mjs';
import {prepareReprints} from './reprints.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
export const canonicalText=value=>String(value).replaceAll('\r\n','\n');
export const canonicalTextHash=value=>createHash('sha256').update(canonicalText(value)).digest('hex');
const safePath=(root,relative)=>{
  if(typeof relative!=='string'||!relative||path.isAbsolute(relative)||relative.includes('\\')||relative.split('/').some(p=>!p||p==='.'||p==='..'))throw new Error('同步路径越界');
  const file=path.resolve(root,relative);if(!file.startsWith(path.resolve(root)+path.sep))throw new Error('同步路径越界');
  let current=path.resolve(root);for(const part of relative.split('/')){current=path.join(current,part);if(fs.existsSync(current)&&fs.lstatSync(current).isSymbolicLink())throw new Error('同步符号链接越界');}
  if(fs.existsSync(file)&&!fs.realpathSync(file).startsWith(fs.realpathSync(root)+path.sep))throw new Error('同步路径越界');return file;
};
export function parseSource(raw){
  const match=raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/);if(!match)throw new Error('frontmatter缺失');
  return {raw,data:YAML.parse(match[1]),body:raw.slice(match[0].length)};
}
export const sourceText=(data,body)=>'---\n'+YAML.stringify(data,{lineWidth:0})+'---\n\n'+canonicalText(body).replace(/^\n/,'');
// 键顺序不影响页面，比较时忽略；数组顺序与正文仍须一致。
const sortKeys=value=>Array.isArray(value)?value.map(sortKeys):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,sortKeys(value[key])])):value;
const equivalentSource=(a,b)=>{const [x,y]=[a,b].map(parseSource);return JSON.stringify(sortKeys(x.data))===JSON.stringify(sortKeys(y.data))&&canonicalText(x.body).replace(/^\n/,'')===canonicalText(y.body).replace(/^\n/,'');};
const configNote='本机中文手动同步配置；包含私有路径与媒体权限，禁止提交。\n';
const binaryHash=bytes=>createHash('sha256').update(bytes).digest('hex');
const validateFrozenProjection=(raw,record)=>{
  if(Object.hasOwn(record,'frozenProjectionSha256')&&(raw===null||canonicalTextHash(raw)!==record.frozenProjectionSha256))throw Error('章节冻结投影不符: '+record.id);
};
export async function projectSource(source,record,site,resolveLink,preparedCover=false){
  if(source.data.draft===true)throw new Error('草稿不得同步');
  if(source.data.lang!==undefined && source.data.lang!==record.lang)throw new Error('同步语言身份不符');
  if(record.slug && source.data.slug!==undefined && source.data.slug!==record.slug)throw new Error('同步slug身份不符');
  if(!preparedCover && record.cover && (source.data.cover!==record.cover.source || source.data.websiteCoverUrl!==record.cover.websiteUrl))throw new Error('封面授权漂移');
  if(!preparedCover && record.cover && site && binaryHash(fs.readFileSync(resourcePath(site,record.cover.websiteUrl.slice(1))))!==record.cover.publicSha256)throw new Error('封面hash漂移');
  const data=Object.fromEntries((record.kind==='common'?commonFields:publicFields).filter(k=>source.data[k]!==undefined).map(k=>[k,source.data[k]]));
  if(preparedCover&&record.cover)data.websiteCoverUrl=record.cover.websiteUrl;
  assertPublicFields(data,record.kind==='common');
  if(record.kind!=='common' && !record.cover){delete data.coverAlt;delete data.websiteCoverUrl;}
  if(record.kind!=='common')data.lang=record.lang;
  if(record.translationKey)data.translationKey=record.translationKey;
  if(record.supplements?.length)data.supplementSources=record.supplements;
  let body=source.body,ordinal=0;const edits=[];
  const projector=()=>tree=>{
    const visit=node=>{
      if(node.type==='html')throw new Error('来源原始HTML未授权');
      if(node.type==='imageReference')throw new Error('媒体引用未登记');
      if(node.type==='image'){
        const image=record.images?.[ordinal++];
        if(!image || image.id!==record.id+':media:'+image.ordinal || decodeURIComponent(image.source)!==decodeURIComponent(node.url))throw new Error('媒体occurrence身份或数量不符');
        if(!['public','withheld'].includes(image.state)||image.state==='withheld'&&(image.websiteUrl||image.publicSha256))throw new Error('媒体权限无效');
        if(image.state==='public'){
          if(!/^\/(?:assets|media|_astro)\//.test(image.websiteUrl||'') || /[?#]|\/\.\.\//.test(image.websiteUrl))throw new Error('公开媒体地址越界');
          if(site && binaryHash(fs.readFileSync(resourcePath(site,decodeURIComponent(image.websiteUrl.slice(1)))))!==image.publicSha256)throw new Error('公开媒体hash漂移');
        }
        const replacement=image.utilityId||image.state==='withheld'?'![](/media-occurrence/'+encodeURIComponent(image.id)+')':'!['+(node.alt||'')+'](/media-occurrence/'+encodeURIComponent(image.id)+')';
        edits.push([node.position.start.offset,node.position.end.offset,replacement]);
      }
      if(node.type==='link' && /^(?:javascript|data|file|obsidian):/i.test(node.url))throw new Error('不安全链接');
      if(resolveLink && ['link','definition'].includes(node.type)){
        const url=resolveLink(node.url,record);
        if(url!==node.url){
          const segment=body.slice(node.position.start.offset,node.position.end.offset),start=node.type==='definition'?segment.indexOf(':')+1:segment.lastIndexOf('](')+2;
          const offset=segment.indexOf(node.url,start);
          if(offset<start||start<1)throw new Error('链接URL位置不能唯一定位');
          edits.push([node.position.start.offset+offset,node.position.start.offset+offset+node.url.length,url]);
        }
      }
      for(const child of node.children||[])visit(child);
    };visit(tree);
  };
  const processor=await createMarkdownProcessor({syntaxHighlight:false,remarkPlugins:[projector]});await processor.render(body);
  if(ordinal!==(record.images||[]).length)throw new Error('媒体occurrence数量不符');
  for(const [start,end,value]of edits.sort((a,b)=>b[0]-a[0]))body=body.slice(0,start)+value+body.slice(end);
  const raw=sourceText(data,body);
  validateFrozenProjection(raw,record);
  return {data,body:canonicalText(body),raw};
}
export async function importContent({site,vault,sync,check=false,taxonomyOnly=false,only,approveMedia=false,approveForeign=false}){
  const configFile=sync?path.resolve(sync):safePath(site,'src/import/000-sync.local');
  if(!fs.existsSync(configFile))throw new Error('本机中文同步配置缺失；请配置 src/import/000-sync.local 或显式指定 --sync');
  if(fs.lstatSync(configFile).isSymbolicLink())throw Error('同步配置符号链接越界');
  const configRaw=fs.readFileSync(configFile),initial=new Map([[configFile,configRaw]]);
  const config=parseSource(configRaw.toString('utf8')).data;
  if(taxonomyOnly&&(approveMedia||only!==undefined))throw Error('--taxonomy-only不能与媒体审批或选择导入组合');
  if(approveForeign&&(taxonomyOnly||approveMedia||only!==undefined))throw Error('--approve-foreign只能单独使用或与--check组合');
  if(config.version!==1||config.primary!=='zh'||!Array.isArray(config.records))throw new Error('中文同步配置无效');
  if(config.records.some(record=>!['blog','work','case','doc','supplement'].includes(record.kind)||record.id==='site-copy'||record.id?.startsWith('page:')))throw new Error('页面与公共文案仅在网站仓库维护，不得从笔记库同步');
  const contentRoot=path.join(site,'src'),files=new Map(),updates=[];
  const foreignDrift=[];
  for(const [relative,fingerprint]of Object.entries(config.foreignFingerprints||{})){
    const file=safePath(contentRoot,relative);
    if(!fs.existsSync(file))throw new Error('外语来源缺失: '+relative);
    const current=canonicalTextHash(fs.readFileSync(file,'utf8'));
    if(current!==fingerprint)foreignDrift.push([relative,current]);
  }
  if(approveForeign){
    for(const [relative,current]of foreignDrift)config.foreignFingerprints[relative]=current;
    if(!check&&foreignDrift.length){
      if(!fs.readFileSync(configFile).equals(configRaw))throw Error('写入前目标发生人工漂移: '+configFile);
      fs.writeFileSync(configFile,sourceText(config,configNote));
    }
    return {files:Object.keys(config.foreignFingerprints||{}).length,differences:foreignDrift.map(([relative])=>relative)};
  }
  if(foreignDrift.length)throw new Error('外语来源存在人工修改，审核后用 --approve-foreign 更新同步指纹: '+foreignDrift.map(([relative])=>relative).join('、'));
  const manifestFile=safePath(site,'src/build/manifest.json'),manifestRaw=fs.readFileSync(manifestFile);initial.set(manifestFile,manifestRaw);
  const manifest=JSON.parse(manifestRaw);
  const chapters=documentRecords({config,manifest});
  if(taxonomyOnly){
    for(const record of config.records){
      const output=safePath(contentRoot,record.output);safePath(vault,record.source);
      if(record.publishedFingerprint||Object.hasOwn(record,'frozenProjectionSha256')){
        const raw=fs.existsSync(output)?fs.readFileSync(output,'utf8'):null;
        if(record.publishedFingerprint&&(raw===null||canonicalTextHash(raw)!==record.publishedFingerprint))throw Error('公开中文来源存在人工修改，保留并等待审核');
        validateFrozenProjection(raw,record);
      }
    }
    const target=safePath(site,'src/build/taxonomy.json'),previous=fs.existsSync(target)?JSON.parse(fs.readFileSync(target,'utf8')):undefined;
    const raw=JSON.stringify(createTaxonomy({site,vault,config,manifest,parseSource,previous}),null,2)+'\n';
    const differences=!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==raw?['build/taxonomy.json']:[];
    if(!check)fs.writeFileSync(target,raw);return {files:1,differences};
  }
  validatePendingSources({vault,config});
  const ids=only===undefined?undefined:new Set(Array.isArray(only)?only:String(only).split(','));
  const reprintRecords=config.reprints??[];
  if(!Array.isArray(reprintRecords)||reprintRecords.some(record=>typeof record?.id!=='string'||!/^reprint:[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.id))||new Set(reprintRecords.map(record=>record.id)).size!==reprintRecords.length)throw Error('转载同步配置无效');
  if(ids&&(!ids.size||[...ids].some(id=>!id||![...config.records,...reprintRecords].some(r=>r.id===id))))throw Error('--only包含未知记录');
  if(approveMedia&&!ids)throw Error('--approve-media必须显式指定--only');
  const selectedReprints=reprintRecords.filter(record=>!ids||ids.has(record.id));
  if(approveMedia&&selectedReprints.length)throw Error('媒体审批不支持转载');
  const selected=config.records.filter(record=>!ids||ids.has(record.id));
  if(approveMedia&&selected.some(record=>!['work','case'].includes(record.kind)))throw Error('媒体审批仅允许作品与案例');
  const resolveLink=createLinkResolver({site,vault,records:config.records.map(record=>selected.includes(record)?record:{...record,attachments:[]}),manifest});
  const media=createMediaPlan({site,vault,manifest});
  const publishedDrift=[];
  for(const record of selected){
    if(record.lang!==config.primary)throw new Error('同步仅允许中文来源');
    const output=safePath(contentRoot,record.output),input=safePath(vault,record.source);
    if(files.has(output))throw new Error('同步输出重复');
    initial.set(output,fs.existsSync(output)?fs.readFileSync(output):null);
    const published=fs.existsSync(output)?fs.readFileSync(output,'utf8'):null;
    if(record.publishedFingerprint&&published===null)throw new Error('公开中文来源存在人工修改，保留并等待审核: '+record.id);
    const raw=fs.readFileSync(input,'utf8'),source=normalizeDocumentSource(parseSource(raw),record,chapters.get(record.source));
    if(['work','case'].includes(record.kind)&&approveMedia){media.approve(source,record);continue;}
    const managed=['work','case'].includes(record.kind)&&record.projectMedia?.some(item=>item.role==='cover')===true;
    if(['work','case'].includes(record.kind))media.project(source,record);
    const projection=await projectSource(source,record,site,resolveLink,managed);
    // 与现有公开页内容一致时沿用原文件，避免只因字段顺序改写页面并使译文 sourceHash 失效。
    const unchanged=published!==null&&equivalentSource(published,projection.raw);
    if(!unchanged&&record.publishedFingerprint&&canonicalTextHash(published)!==record.publishedFingerprint){publishedDrift.push(record.id);continue;}
    const next=unchanged?published:projection.raw;
    files.set(output,next);updates.push({record,publishedFingerprint:canonicalTextHash(next),sourceFingerprint:binaryHash(Buffer.from(raw))});
  }
  if(publishedDrift.length)throw new Error('公开中文来源存在人工修改，保留并等待审核: '+publishedDrift.join('、'));
  if(!approveMedia){for(const [file,bytes]of media.finish())files.set(file,bytes);for(const [file,bytes]of media.initial)if(!initial.has(file))initial.set(file,bytes);}
  const reprints=prepareReprints({site,vault,records:selectedReprints,ordinaryRecords:config.records});
  for(const [file,bytes]of reprints.files){if(files.has(file))throw Error('转载同步输出冲突');files.set(file,bytes);}
  for(const [file,bytes]of reprints.initial)if(!initial.has(file))initial.set(file,bytes);
  updates.push(...reprints.updates);
  for(const update of updates)Object.assign(update.record,{publishedFingerprint:update.publishedFingerprint,sourceFingerprint:update.sourceFingerprint});
  files.set(configFile,sourceText(config,configNote));
  const changed=[...files].filter(([file,bytes])=>!fs.existsSync(file)||!fs.readFileSync(file).equals(Buffer.isBuffer(bytes)?bytes:Buffer.from(bytes)));
  const differences=changed.map(([file])=>path.relative(site,file).replaceAll('\\','/'));
  if(!check){
    const originals=new Map(changed.map(([file])=>[file,initial.has(file)?initial.get(file):fs.existsSync(file)?fs.readFileSync(file):null])),written=[];
    try{for(const [file,bytes]of changed){
      const previous=originals.get(file),current=fs.existsSync(file)?fs.readFileSync(file):null;
      if(previous===null?current!==null:current===null||!previous.equals(current))throw Error('写入前目标发生人工漂移: '+file);
      fs.mkdirSync(path.dirname(file),{recursive:true});written.push(file);fs.writeFileSync(file,bytes);
    }}catch(error){
      const failures=[];
      for(const file of written.reverse())try{const original=originals.get(file);if(original===null)fs.rmSync(file,{force:true});else fs.writeFileSync(file,original);}catch(restore){failures.push(file+': '+restore.message);}
      if(failures.length)throw new AggregateError([error],'写入失败且回滚恢复失败: '+failures.join('; '),{cause:error});throw error;
    }
  }
  return {files:files.size,differences};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),at=args.indexOf('--vault');
  if(at<0||!args[at+1])throw new Error('手动导入必须指定 --vault <中文笔记库>；静态构建请运行 src/build/build.mjs');
  if(args.includes('--only')&&(!args[args.indexOf('--only')+1]||args[args.indexOf('--only')+1].startsWith('--')))throw Error('--only必须指定记录ID列表');
  const syncAt=args.indexOf('--sync');if(syncAt>=0&&!args[syncAt+1])throw new Error('--sync 必须指定配置文件路径');
  const result=await importContent({site:path.resolve(here,'../..'),vault:path.resolve(args[at+1]),sync:syncAt>=0?args[syncAt+1]:undefined,check:args.includes('--check'),taxonomyOnly:args.includes('--taxonomy-only'),approveMedia:args.includes('--approve-media'),approveForeign:args.includes('--approve-foreign'),only:args.includes('--only')?args[args.indexOf('--only')+1]:undefined});
  console.log(args.includes('--approve-foreign')?`外语来源 ${result.files}，${args.includes('--check')?'待核准':'已核准'} ${result.differences.length}`:`中文公开来源 ${result.files}，差异 ${result.differences.length}`);
  for(const file of result.differences)console.log('  '+file);
if(args.includes('--check')&&result.differences.length)process.exitCode=1;
}
