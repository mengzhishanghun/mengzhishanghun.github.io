import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as lib from './client/lib.js';
import * as md from './client/markdown.js';
import {files,text} from './render.mjs';

const bytes=s=>new TextEncoder().encode(s),image=(width,height,data)=>({width,height,data:Uint8Array.from(data)});
// 按 PNG 规范还原像素，用来核对编码结果。
function readPng(png){
  const buf=Buffer.from(png),chunks={};
  for(let at=8;at<buf.length;){const n=buf.readUInt32BE(at),type=buf.toString('latin1',at+4,at+8);assert.equal(buf.readUInt32BE(at+8+n),zlib.crc32(buf.subarray(at+4,at+8+n)));chunks[type]=buf.subarray(at+8,at+8+n);at+=12+n;}
  const w=chunks.IHDR.readUInt32BE(0),h=chunks.IHDR.readUInt32BE(4),n={0:1,2:3,6:4}[chunks.IHDR[9]],raw=zlib.inflateSync(chunks.IDAT),out=new Uint8Array(w*h*n);
  for(let y=0;y<h;y++)for(let x=0;x<w*n;x++){
    const a=x>=n?out[y*w*n+x-n]:0,b=y?out[(y-1)*w*n+x]:0,c=y&&x>=n?out[(y-1)*w*n+x-n]:0,p=a+b-c,d=[p-a,p-b,p-c].map(Math.abs),f=raw[y*(w*n+1)];
    out[y*w*n+x]=raw[y*(w*n+1)+1+x]+[0,a,b,a+b>>1,d[0]<=d[1]&&d[0]<=d[2]?a:d[1]<=d[2]?b:c][f];
  }
  return {w,h,n,out};
}

test('PNG 各通道数写入后像素不变',async()=>{
  for(const n of [1,3,4]){const data=Uint8Array.from({length:13*7*n},(_,i)=>i%5?(i*i*31)&255:i&255),r=readPng(await lib.encodePng(data,13,7,n));assert.deepEqual([r.w,r.h,r.n],[13,7,n]);assert.deepEqual(r.out,data);}
});
test('ZIP 目录、校验值和重名处理',()=>{
  const z=Buffer.from(lib.zip([{name:'图.png',bytes:bytes('one')},{name:'图.PNG',bytes:bytes('two!')}],new Date(2026,0,2)));
  const end=z.length-22;assert.equal(z.readUInt32LE(end),0x06054b50);assert.equal(z.readUInt16LE(end+10),2);
  let at=z.readUInt32LE(end+16);const names=[];
  for(let i=0;i<2;i++){assert.equal(z.readUInt32LE(at),0x02014b50);const n=z.readUInt16LE(at+28),size=z.readUInt32LE(at+24),local=z.readUInt32LE(at+42);names.push(z.toString('utf8',at+46,at+46+n));assert.equal(z.readUInt32LE(local),0x04034b50);const body=z.subarray(local+30+n,local+30+n+size);assert.equal(body.toString(),['one','two!'][i]);assert.equal(z.readUInt32LE(at+16),zlib.crc32(body));at+=46+n;}
  assert.deepEqual(names,['图.png','图 (2).PNG']);
});
test('TGA：方向、压缩、灰度与错误',()=>{
  const head=(type,w,h,bits,flags)=>[0,0,type,0,0,0,0,0,0,0,0,0,w,0,h,0,bits,flags],px=t=>[...lib.decodeTga(Uint8Array.from(t)).data];
  assert.deepEqual(px([...head(2,1,2,24,0),1,2,3,4,5,6]),[6,5,4,255,3,2,1,255]);
  assert.deepEqual(px([...head(2,2,1,32,32),1,2,3,4,5,6,7,8]),[3,2,1,4,7,6,5,8]);
  assert.deepEqual(px([...head(10,3,1,24,32),129,1,2,3,0,9,8,7]),[3,2,1,255,3,2,1,255,7,8,9,255]);
  assert.deepEqual(px([...head(3,2,1,8,32),10,20]),[10,10,10,255,20,20,20,255]);
  assert.throws(()=>px([...head(2,2,2,24,0),1,2]),/tga-broken/);assert.throws(()=>px([...head(10,2,2,24,0)]),/tga-broken/);assert.throws(()=>px(head(1,1,1,8,0)),/tga-unsupported/);
});
test('通道合并、反相、缩放和法线翻转',()=>{
  const a=image(2,1,[10,20,30,0,40,50,60,255]);
  assert.deepEqual([...lib.mergeChannels([{image:a,channel:0},{image:a,channel:3,invert:true},{value:7}],2,1)],[10,255,7,40,0,7]);
  assert.deepEqual([...lib.sampleChannel(a,0,1,1)],[25]);assert.deepEqual([...lib.sampleChannel(a,0,4,1)],[10,18,33,40]);
  assert.deepEqual([...lib.flipGreen(a,true)],[10,235,30,0,40,205,60,255]);assert.equal(lib.hasAlpha(a.data),true);
});
test('清除 JPG、PNG、WebP 的附加信息',()=>{
  const seg=(m,b)=>[0xff,m,(b.length+2)>>8,(b.length+2)&255,...b],exif=o=>[...bytes('Exif\0\0'),0x4d,0x4d,0,42,0,0,0,8,0,1,1,0x12,0,3,0,0,0,1,0,o,0,0],sof=[8,0,2,0,3,3,1,0x11,0,2,0x11,0,3,0x11,0];
  const jpg=(o)=>Uint8Array.from([0xff,0xd8,...seg(0xe1,exif(o)),...seg(0xe2,[...bytes('ICC_PROFILE'),0,1]),...seg(0xfe,bytes('secret')),...seg(0xc0,sof),...seg(0xda,[1,2]),5,6,0xff,0xd9]);
  assert.deepEqual([lib.jpegInfo(jpg(6)).orientation,lib.jpegInfo(jpg(1)).width,lib.jpegInfo(jpg(1)).height],[6,3,2]);
  assert.equal(lib.stripMetadata(jpg(6)),null);
  const clean=Buffer.from(lib.stripMetadata(jpg(1))).toString('latin1');assert.ok(!clean.includes('Exif')&&!clean.includes('secret')&&clean.includes('ICC_PROFILE')&&clean.endsWith('\x05\x06\xff\xd9'));
  // 结尾后的附加内容要去掉；扫描数据里的转义和重启标记不算结尾；没有结尾时不敢直接改。
  const tail=Uint8Array.from([...jpg(1).slice(0,-2),0xff,0,0xff,0xd0,7,0xff,0xd9,...bytes('ftypmp42')]),cut=Buffer.from(lib.stripMetadata(tail)).toString('latin1');assert.ok(cut.endsWith('\xff\x00\xff\xd0\x07\xff\xd9'));assert.equal(lib.stripMetadata(jpg(1).slice(0,-2)),null);
  const split=Uint8Array.from([0xff,0xd8,...seg(0xe2,[...bytes('ICC_PROFILE'),0,2,2,8,9]),...seg(0xe2,[...bytes('ICC_PROFILE'),0,1,2,6,7]),...seg(0xda,[1,2]),0xff,0xd9]);assert.deepEqual([...lib.jpegInfo(split).icc],[6,7,8,9]);
  const chunk=(name,b)=>[...bytes(name),b.length,0,0,0,...b,...(b.length&1?[0]:[])],body=[...bytes('WEBP'),...chunk('VP8X',[8,0,0,0,0,0,0,0,0,0]),...chunk('VP8 ',[1,2,3]),...chunk('EXIF',[1,2])],webp=Uint8Array.from([...bytes('RIFF'),body.length,0,0,0,...body]),out=lib.stripMetadata(webp);
  assert.equal(out.length,webp.length-10);assert.equal(out[4],out.length-8);assert.equal(out[20],0);assert.equal(lib.isAnimated(webp),false);
});
test('尺寸与 PDF 页面布局',()=>{
  assert.deepEqual(lib.fitSize(4000,2000,1000,true),[1000,500]);assert.deepEqual(lib.fitSize(400,200,1000,true),[400,200]);assert.deepEqual(lib.fitSize(400,200,1000,false),[1000,500]);
  const {page,box}=lib.pageLayout({width:200,height:100},{paper:'a4',orientation:'auto',margin:10});assert.ok(page[0]>page[1]);assert.ok(Math.abs(box[0]*2+box[2]-page[0])<1e-6&&Math.abs(box[2]/box[3]-2)<1e-6);
  const pdf=Buffer.from(lib.buildPdf([{jpeg:bytes('J1'),width:1,height:1,page,box,icc:bytes('P1')},{jpeg:bytes('J2'),width:1,height:1,gray:true,page,box},{jpeg:bytes('J3'),width:1,height:1,gray:true,page,box,icc:bytes('P2')}])).toString('latin1'),xref=Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.ok(pdf.startsWith('xref',xref));assert.equal([...pdf.matchAll(/^\d{10} 00000 n/gm)].length,13);assert.ok(pdf.includes('[/ICCBased 12 0 R]')&&pdf.includes('[/ICCBased 13 0 R]')&&pdf.includes('/ColorSpace/DeviceGray'));[...pdf.matchAll(/^(\d{10}) 00000 n/gm)].forEach((m,i)=>assert.ok(pdf.startsWith(`${i+1} 0 obj`,Number(m[1]))));
});
test('转向、翻转与裁剪框同步',()=>{
  // 用一张 4×2 的编号图实际转动像素，核对裁剪框始终框住同一块内容。
  const w=4,h=2,at=(edit,x,y)=>{if(edit.flip)x=lib.orientedSize(w,h,edit)[0]-1-x;for(let r=edit.rot;r--;){[x,y]=[y,(r%2?w:h)-1-x];}return y*w+x;};
  const pick=edit=>{const {crop:c}=lib.planImage(w,h,edit,{mode:'none'}),out=[];for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++)out.push(at(edit,c.x+x,c.y+y));return out;};
  const start={...lib.noEdit(),crop:{x:.25,y:0,w:.5,h:.5}};assert.deepEqual(pick(start),[1,2]);
  assert.deepEqual(pick(lib.turn(start,'right')),[1,2]);assert.deepEqual(pick(lib.turn(start,'left')),[2,1]);assert.deepEqual(pick(lib.turn(start,'fliph')),[2,1]);assert.deepEqual(pick(lib.turn(start,'flipv')),[1,2]);
  for(const steps of [['right','right','right','right'],['left','right'],['fliph','fliph'],['flipv','flipv'],['fliph','flipv','left','left'],['fliph','right','fliph','right'],['right','flipv','left','fliph']]){
    const end=steps.reduce(lib.turn,start);assert.deepEqual([end.rot,end.flip,...['x','y','w','h'].map(k=>+end.crop[k].toFixed(9))],[0,false,.25,0,.5,.5],steps.join());
  }
});
test('裁剪框拖动不越界并保持比例',()=>{
  const box={x:.2,y:.2,w:.4,h:.4};
  assert.deepEqual(lib.dragCrop(box,'move',9,-9),{x:.6,y:0,w:.4,h:.4});
  for(const ratio of [0,.5,2])for(const handle of ['nw','ne','sw','se',...(ratio?[]:['n','s','e','w'])])for(const dx of [-2,-.1,.1,2])for(const dy of [-2,-.1,.1,2]){
    const c=lib.dragCrop(box,handle,dx,dy,ratio),e=1e-9;assert.ok(c.x>=-e&&c.y>=-e&&c.x+c.w<=1+e&&c.y+c.h<=1+e&&c.w>0&&c.h>0,handle);if(ratio)assert.ok(Math.abs(c.w/c.h-ratio)<1e-9);
    if(handle.includes('w'))assert.ok(Math.abs(c.x+c.w-.6)<e);if(handle.includes('e'))assert.ok(Math.abs(c.x-.2)<e);
  }
  assert.equal(lib.cropRatio('16:9',1600,900),1);assert.equal(lib.cropRatio('1:1',200,100),.5);assert.deepEqual(lib.centerCrop(.5),{x:.25,y:0,w:.5,h:1});
});
test('输出尺寸：百分比、指定宽高和填满裁切',()=>{
  const size=o=>lib.planImage(400,200,lib.noEdit(),{limit:0,percent:0,width:0,height:0,fit:'contain',small:true,...o});
  assert.deepEqual(size({mode:'none'}).size,[400,200]);assert.deepEqual(size({mode:'percent',percent:50}).size,[200,100]);assert.deepEqual(size({mode:'longest',limit:100}).size,[100,50]);
  assert.deepEqual(size({mode:'exact',width:100}).size,[100,50]);assert.deepEqual(size({mode:'exact',width:100,height:100}).size,[100,50]);assert.deepEqual(size({mode:'exact',width:100,height:100,fit:'stretch'}).size,[100,100]);
  assert.deepEqual(size({mode:'exact',width:100,height:100,fit:'cover'}),{crop:{x:100,y:0,w:200,h:200},size:[100,100]});
  assert.deepEqual(size({mode:'exact',width:800,height:800,fit:'cover'}).size,[200,200]);assert.deepEqual(size({mode:'exact',width:800,height:800,fit:'cover',small:false}).size,[800,800]);
  assert.deepEqual(size({mode:'percent',percent:400}).size,[1600,800]);assert.ok(Math.max(...lib.planImage(10000,100,lib.noEdit(),{mode:'percent',percent:400}).size)<=16384);
});
test('调色：默认不变，灰度、明暗和透明度正确',()=>{
  const src=[200,100,50,128,0,0,0,255],run=o=>{const d=Uint8ClampedArray.from(src);lib.adjustPixels(d,2,1,o);return [...d];};
  assert.deepEqual(run({}),src);const gray=run({sat:-100});assert.ok(gray[0]===gray[1]&&gray[1]===gray[2]);assert.equal(gray[3],128);
  assert.ok(run({bright:20})[1]>100);assert.ok(run({warm:50})[0]>200&&run({warm:50})[2]<50);const flat=run({contrast:-100});assert.ok(Math.abs(flat[0]-flat[4])<80);
});
test('拼长图：对齐、间距和上限',()=>{
  const free={gap:10,side:65000,area:64e6};
  assert.deepEqual(lib.stripLayout([[100,50],[50,50]],free),{width:100,height:160,boxes:[[0,0,100,50],[0,60,100,100]],scaled:false});
  assert.deepEqual(lib.stripLayout([[100,50],[50,100]],{...free,across:true}),{width:260,height:100,boxes:[[0,0,200,100],[210,0,50,100]],scaled:false});
  const big=lib.stripLayout(Array(30).fill([1000,1000]),{gap:0,side:16383,area:64e6});assert.ok(big.scaled&&big.height<=16383);big.boxes.forEach((b,i)=>i&&assert.equal(b[1],big.boxes[i-1][1]+big.boxes[i-1][3]));
});
test('Markdown：找出各种写法的图片，跳过代码',()=>{
  const src=text=>md.findImages(text).map(i=>i.src);
  assert.deepEqual(src('![a](a.png) ![b](<我 的/b (1).png> "标题") ![c](c d(2).png) ![d](d.png \'t\')![e](e.png)'),['a.png','我 的/b (1).png','c d(2).png','d.png','e.png']);
  assert.deepEqual(src('![[x.png]] ![[图/y.jpg|说明|300]] ![[笔记]] ![[z.png#right]] \\![no](no.png) [链接](l.png)'),['x.png','图/y.jpg','z.png']);
  assert.deepEqual(src('![甲][p] ![P][] ![q]\n\n[p]: 甲.png "t"\n[q]: <q r.png>\n[没用到]: n.png'),['甲.png','q r.png']);
  assert.deepEqual(src('<img alt="a>b" width=3 src="i.png"><img src=\'j&amp;k.png\'/><img\nsrc=l.png><img src="x.png'),['i.png','j&k.png','l.png']);
  assert.deepEqual(src('---\ncover: ![f](f.png)\n---\n`![a](a.png)` ``![b](`b.png)`` \\`![c](c.png)`\n\n```md\n![d](d.png)\n~~~\n```\n~~~\n![e](e.png)\n~~~\n- ```\n  ![g](g.png)\n  ```\n<!-- ![h](h.png) -->\n![z](z.png)'),['c.png','z.png']);
  assert.deepEqual(src('没成对的 ` 反引号\n\n![a](a.png) `x`'),['a.png']);assert.deepEqual(src('[![a](a.png)](https://x.y)'),['a.png']);assert.deepEqual(src('![a [b] c](a.png)'),['a.png']);
  const data='data:image/png;base64,'+'A'.repeat(8e6),big=`![a](${data})\n![b](b.png)`,start=performance.now();assert.deepEqual(src(big).map(s=>s.length),[data.length,5]);assert.ok(performance.now()-start<3000);
  for(const text of ['!['.repeat(20000),'![a]('.repeat(20000),'`'.repeat(1)+' ``'.repeat(20000),'<img '.repeat(20000),'<!--'.repeat(20000)]){const at=performance.now();md.findImages(text);assert.ok(performance.now()-at<4000,text.slice(0,8));}
});
test('Markdown：替换后其余内容不变',()=>{
  const run=(text,url='U')=>md.replaceImages(text,md.findImages(text),i=>i.src.startsWith('no')?'':url);
  assert.equal(run('前![a](a b.png "标题")后\r\n![no](no.png)'),'前![a](U "标题")后\r\n![no](no.png)');
  assert.equal(run('![[图/a.png]] ![[a.png|300]] ![[a.png|说明|300x200]] ![[a.png|说[明]]]'),'![a.png](U) ![a.png|300](U) ![说明|300x200](U) ![说\\[明\\]](U)');
  assert.equal(run('<img src="a.png" alt=x> <img src=b.png>'),'<img src="U" alt=x> <img src="U">');assert.equal(run('![a][p]\n\n[p]: <a b.png> "t"'),'![a][p]\n\n[p]: U "t"');
  assert.equal(md.linkPath('图 片/a(1)#.png'),'图%20片/a%281%29%23.png');
});
test('Markdown：按路径找图片',()=>{
  const index=md.createIndex(['笔记/ue/a.md','笔记/ue/img/a.png','附件/b.png','附件/x/c.png','附件/y/c.png','根.png','附件/50%.png','附件/a#b.png','Caf\u00e9.png'].map(path=>({path})));
  const find=(src,note='笔记/ue/a.md')=>{const r=md.findFile(index,note,src);return [r.files.map(f=>f.path).join(),r.by];};
  assert.deepEqual(find('img/a.png'),['笔记/ue/img/a.png','path']);assert.deepEqual(find('./IMG\\A.PNG'),['笔记/ue/img/a.png','path']);assert.deepEqual(find('../../附件/b.png'),['附件/b.png','path']);
  assert.deepEqual(find('%E9%99%84%E4%BB%B6/b.png?x=1'),['附件/b.png','path']);assert.deepEqual(find('/附件/b.png'),['附件/b.png','path']);assert.deepEqual(find('根.png'),['根.png','path']);
  assert.deepEqual(find('D:\\库\\附件\\b.png'),['附件/b.png','path']);assert.deepEqual(find('file:///D:/%E5%BA%93/附件/x/c.png'),['附件/x/c.png','path']);assert.deepEqual(find('file:///Users/me/库/附件/b.png'),['附件/b.png','path']);
  assert.deepEqual(find('E:\\别处\\b.png'),['附件/b.png','name']);assert.deepEqual(find('b.png'),['附件/b.png','path']);assert.deepEqual(find('c.png'),['附件/x/c.png,附件/y/c.png','path']);assert.deepEqual(find('c.png','附件/y/n.md')[0],'附件/y/c.png');
  assert.deepEqual(find('附件/50%.png'),['附件/50%.png','path']);assert.deepEqual(find('附件/a#b.png'),['附件/a#b.png','path']);assert.deepEqual(find('Cafe\u0301.png'),['Caf\u00e9.png','path']);assert.deepEqual(find('没有.png'),['','']);assert.deepEqual(find('b.png',null),['附件/b.png','path']);
  assert.deepEqual([...md.readData('data:image/png;base64,QUI=').bytes],[65,66]);assert.equal(Buffer.from(md.readData("data:image/svg+xml,%3Csvg%3E").bytes).toString(),'<svg>');assert.equal(md.readData('data:image/png;base64,***'),null);
});
test('页面文件存在，错误码和文案都有对应文字',()=>{
  for(const f of Object.values(files))assert.ok(fs.existsSync(f),f);
  const code=['lib','page','markdown','texture-channels','image','model-viewer','markdown-image-embed'].map(n=>fs.readFileSync(files[`assets/tools/${n}.js`],'utf8')).join('\n');
  for(const [locale,t] of Object.entries(text))for(const [,id] of code.matchAll(/new Error\((?:[^()']*\? )?'([\w-]+)'/g))assert.ok(t.errors[id]||t.tools['model-viewer'].js.errors[id],`${locale} 缺少错误文案 ${id}`);
  for(const t of Object.values(text))for(const [slug,{js}] of Object.entries(t.tools))if(js){const source=fs.readFileSync(files[`assets/tools/${slug}.js`],'utf8');for(const [,key] of source.matchAll(/(?<![\w.$])t\.(\w+)/g))if(key!=='errors')assert.ok(key in js,`${slug} 缺少文案 ${key}`);}
});
