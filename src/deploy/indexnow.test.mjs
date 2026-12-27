import test from 'node:test';
import assert from 'node:assert/strict';
import {changedUrls,payloads,staleUrls} from './indexnow.mjs';

const page=(title,text,version='1')=>`<html><head><title>${title}</title><meta name="description" content="d"><script src="/a.js?v=${version}"></script></head><body><main><p>${text}</p></main></body></html>`;
const map=(...urls)=>urls.map(u=>`<url><loc>https://mzsh.me${u}</loc></url>`).join('');

test('only pages with visible changes that are listed in the sitemap are reported',()=>{
  const files={
    base:{'sitemap.xml':map('/zh/a/','/zh/b/','/en/old/'),'zh/a/index.html':page('A','旧'),'zh/b/index.html':page('B','同','1'),'zh/hidden/index.html':page('H','旧')},
    head:{'sitemap.xml':map('/zh/a/','/zh/b/','/en/new/'),'zh/a/index.html':page('A','新'),'zh/b/index.html':page('B','同','2'),'zh/hidden/index.html':page('H','新'),'en/new/index.html':page('N','new')},
  };
  const changes=[['M','zh/a/index.html'],['M','zh/b/index.html'],['M','zh/hidden/index.html'],['A','en/new/index.html'],['D','en/old/index.html'],['M','sitemap.xml'],['A','assets/x.js']].map(([status,file])=>({status,file}));
  const urls=changedUrls({changes,read:(side,file)=>files[side][file]});
  assert.deepEqual(urls,['https://mzsh.me/en/new/','https://mzsh.me/en/old/','https://mzsh.me/zh/a/']);
});

test('each language directory uses its own key file and the root page is left out',()=>{
  const groups=payloads(['https://mzsh.me/','https://mzsh.me/en/a/','https://mzsh.me/zh/a/'],'k',['zh','en','fr']);
  assert.deepEqual(groups.map(g=>[g.host,g.keyLocation,g.urlList]),[
    ['mzsh.me','https://mzsh.me/zh/k.txt',['https://mzsh.me/zh/a/']],
    ['mzsh.me','https://mzsh.me/en/k.txt',['https://mzsh.me/en/a/']],
  ]);
});

test('old, missing or still served deleted pages block the notification',async()=>{
  const files={'sitemap.xml':map('/zh/a/','/zh/b/','/zh/c/'),'zh/a/index.html':page('A','新','1'),'zh/b/index.html':page('B','新'),'zh/c/index.html':page('C','新')};
  const live={'/zh/a/':[200,page('A','新','2')],'/zh/b/':[200,page('B','旧')],'/zh/c/':[404,''],'/zh/gone/':[404,''],'/zh/kept/':[200,page('K','旧')]};
  const get=async url=>{const [status,body]=live[new URL(url).pathname];return new Response(body,{status});};
  const stale=await staleUrls(Object.keys(live).map(p=>'https://mzsh.me'+p),(side,file)=>files[file],get);
  assert.deepEqual(stale,['https://mzsh.me/zh/b/','https://mzsh.me/zh/c/','https://mzsh.me/zh/kept/']);
});
