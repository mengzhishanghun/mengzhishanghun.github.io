import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as lib from './client/lib.js';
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
  const chunk=(name,b)=>[...bytes(name),b.length,0,0,0,...b,...(b.length&1?[0]:[])],body=[...bytes('WEBP'),...chunk('VP8X',[8,0,0,0,0,0,0,0,0,0]),...chunk('VP8 ',[1,2,3]),...chunk('EXIF',[1,2])],webp=Uint8Array.from([...bytes('RIFF'),body.length,0,0,0,...body]),out=lib.stripMetadata(webp);
  assert.equal(out.length,webp.length-10);assert.equal(out[4],out.length-8);assert.equal(out[20],0);assert.equal(lib.isAnimated(webp),false);
});
test('尺寸与 PDF 页面布局',()=>{
  assert.deepEqual(lib.fitSize(4000,2000,1000,true),[1000,500]);assert.deepEqual(lib.fitSize(400,200,1000,true),[400,200]);assert.deepEqual(lib.fitSize(400,200,1000,false),[1000,500]);
  const {page,box}=lib.pageLayout({width:200,height:100},{paper:'a4',orientation:'auto',margin:10});assert.ok(page[0]>page[1]);assert.ok(Math.abs(box[0]*2+box[2]-page[0])<1e-6&&Math.abs(box[2]/box[3]-2)<1e-6);
  const pdf=Buffer.from(lib.buildPdf([{jpeg:bytes('J1'),width:1,height:1,page,box}])).toString('latin1'),xref=Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.ok(pdf.startsWith('xref',xref));[...pdf.matchAll(/^(\d{10}) 00000 n/gm)].forEach((m,i)=>assert.ok(pdf.startsWith(`${i+1} 0 obj`,Number(m[1]))));
});
test('页面文件存在，错误码和文案都有对应文字',()=>{
  for(const f of Object.values(files))assert.ok(fs.existsSync(f),f);
  const code=['lib','page','texture-channels','image-compress','image-to-pdf','model-viewer'].map(n=>fs.readFileSync(files[`assets/tools/${n}.js`],'utf8')).join('\n');
  for(const [locale,t] of Object.entries(text))for(const [,id] of code.matchAll(/new Error\((?:[^()']*\? )?'([\w-]+)'/g))assert.ok(t.errors[id]||t.tools['model-viewer'].js.errors[id],`${locale} 缺少错误文案 ${id}`);
  for(const slug of Object.keys(text.zh.tools)){const js=text.zh.tools[slug].js,source=fs.readFileSync(files[`assets/tools/${slug}.js`],'utf8');for(const [,key] of source.matchAll(/(?<![\w.$])t\.(\w+)/g))if(key!=='errors')assert.ok(key in js,`${slug} 缺少文案 ${key}`);}
});
