// 把两次发布之间内容有变化的网址通知给 IndexNow（Bing 等搜索引擎）。
// 用法：node src/deploy/indexnow.mjs --base <上次发布提交> --head <本次发布提交> [--submit]
// 默认只列出网址；加 --submit 才会发送，且会先确认线上已是本次发布。
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

const origin='https://mzsh.me',endpoint='https://api.indexnow.org/indexnow';

// 只比较读者和搜索引擎看得到的部分；脚本、样式的版本号变化不算内容变化。
export function pageContent(html){
  const pick=re=>re.exec(html)?.[1]||'';
  const main=pick(/<main\b[^>]*>([\s\S]*?)<\/main>/)||pick(/<body\b[^>]*>([\s\S]*)<\/body>/);
  const text=main.replace(/<(script|style)\b[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  return JSON.stringify([pick(/<title>([\s\S]*?)<\/title>/),pick(/<meta name="description" content="([^"]*)"/),text]);
}
export function sitemapUrls(xml){return new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));}

// changes 为 [{status,file}]；read(side,file) 返回该版本的文件内容。
export function changedUrls({changes,read}){
  const before=sitemapUrls(read('base','sitemap.xml')),after=sitemapUrls(read('head','sitemap.xml')),urls=[];
  for(const {status,file} of changes){
    if(!/(^|\/)index\.html$/.test(file))continue;
    const url=origin+'/'+file.slice(0,-'index.html'.length);
    if(status==='D'){if(before.has(url)&&!after.has(url))urls.push(url);continue;}
    if(!after.has(url))continue;
    if(status==='A'||!before.has(url)||pageContent(read('base',file))!==pageContent(read('head',file)))urls.push(url);
  }
  return urls.sort();
}
// 验证文件在语言目录下，协议只允许它为同目录网址作证，所以按语言分组；根首页等不在语言目录内的不发送。
export function payloads(urls,key,codes){
  return codes.map(code=>({host:new URL(origin).host,key,keyLocation:`${origin}/${code}/${key}.txt`,urlList:urls.filter(u=>u.startsWith(`${origin}/${code}/`))})).filter(p=>p.urlList.length);
}

// 逐页核对线上内容与本次发布一致，避免让搜索引擎抓到旧页面；已删除的页面应返回 404 或 410。
export async function staleUrls(urls,read,get=fetch){
  const listed=sitemapUrls(read('head','sitemap.xml')),queue=[...urls],stale=[];
  await Promise.all(Array.from({length:8},async()=>{
    for(let url;(url=queue.shift());){
      const response=await get(url,{cache:'no-store'}),html=await response.text();
      const current=listed.has(url)?response.status===200&&pageContent(html)===pageContent(read('head',url.slice(origin.length+1)+'index.html')):[404,410].includes(response.status);
      if(!current)stale.push(url);
    }
  }));
  return stale.sort();
}

async function main(args){
  const site=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
  const value=name=>{const v=args[args.indexOf(name)+1];if(!args.includes(name)||!/^[a-f0-9]{40}$/.test(v||''))throw new Error(name+' 须为 40 位提交号');return v;};
  const commits={base:value('--base'),head:value('--head')};
  const git=(...a)=>execFileSync('git',a,{cwd:site,encoding:'utf8',maxBuffer:1<<28});
  const changes=git('diff','--no-renames','--name-status','-z',commits.base,commits.head).split('\0').filter(Boolean).reduce((out,item,i,all)=>(i%2||out.push({status:item,file:all[i+1]}),out),[]);
  // 一次取出两版全部相关文件；逐个执行 git show 在全站改动时要一分多钟。
  const wanted=[...['sitemap.xml','site-languages.json'].flatMap(file=>[['base',file],['head',file]]),
    ...changes.filter(c=>c.file.endsWith('index.html')).flatMap(({status,file})=>[...(status==='A'?[]:[['base',file]]),...(status==='D'?[]:[['head',file]])])];
  const blob=execFileSync('git',['cat-file','--batch'],{cwd:site,input:wanted.map(([side,file])=>commits[side]+':'+file).join('\n')+'\n',maxBuffer:1<<30});
  const cache=new Map();let at=0;
  for(const [side,file] of wanted){
    const end=blob.indexOf(10,at),header=blob.toString('utf8',at,end);at=end+1;
    const size=/ blob (\d+)$/.exec(header)?.[1];
    if(size===undefined)continue;
    cache.set(side+':'+file,blob.toString('utf8',at,at+Number(size)));at+=Number(size)+1;
  }
  const read=(side,file)=>{const text=cache.get(side+':'+file);if(text===undefined)throw new Error('提交中缺少文件: '+file);return text;};
  const {key}=JSON.parse(fs.readFileSync(path.join(site,'src/deploy/indexnow.json'),'utf8'));
  const codes=JSON.parse(read('head','site-languages.json')).languages.map(l=>l.code);
  const groups=payloads(changedUrls({changes,read}),key,codes),total=groups.reduce((n,g)=>n+g.urlList.length,0);
  for(const g of groups)console.log(g.urlList.join('\n'));
  console.log(`共 ${total} 个网址`);
  if(!args.includes('--submit')){console.log('仅列出，未发送；加 --submit 才会通知搜索引擎');return;}
  const stale=await staleUrls(groups.flatMap(g=>g.urlList),read);
  if(stale.length)throw new Error(`线上有 ${stale.length} 个网址与本次发布不一致，未发送: ${stale.slice(0,3).join(' ')}`);
  for(const g of groups){
    const proof=await fetch(g.keyLocation);
    if(!proof.ok||(await proof.text()).trim()!==key)throw new Error('线上验证文件不可用，未发送: '+g.keyLocation);
  }
  for(const g of groups){
    const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify(g)});
    if(![200,202].includes(response.status))throw new Error(`IndexNow 返回 ${response.status}: ${(await response.text()).slice(0,300)}`);
    console.log(`已通知 ${g.urlList.length} 个网址（${response.status}）: ${g.keyLocation}`);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
