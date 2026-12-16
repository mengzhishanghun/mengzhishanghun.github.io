import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {parse} from 'parse5';
import {walk,attrs} from './extract-dom.mjs';
import {buildSite,preflight} from './build.mjs';
import * as builder from './build.mjs';
const site=path.resolve(import.meta.dirname,'../..');
const manifest=JSON.parse(fs.readFileSync(path.join(site,'src/build/manifest.json')));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
test('reprint manifest rejects incomplete media, changed originals, route collisions and traversal',async()=>{
 const {loadReprints}=await import('../blog/reprints.mjs');
 const data=JSON.parse(fs.readFileSync(path.join(site,'src/blog/reprints/manifest.json')));
 for(const [mutate,pattern] of [
  [x=>x.entries[0].media.pop(),/媒体/],
  [x=>x.entries[0].sha256='0'.repeat(64),/hash/],
  [x=>x.entries[0].source='../outside.md',/路径/],
  [x=>x.entries[0].media[0].websiteUrl='/media/../outside.jpg',/路径|媒体/]
 ]){const clone=structuredClone(data);mutate(clone);assert.throws(()=>loadReprints({site,manifest:clone,routes:new Map()}),pattern);}
 assert.throws(()=>loadReprints({site,manifest:data,routes:new Map([['/zh/blog/reprints/'+data.entries[0].slug+'/','existing']])}),/路由/);
});


function returnFixture(){return [{id:'page:blog-index',legacyRoutes:['/blog/'],taxonomy:{categories:[{id:'first',entities:['blog:first']},{id:'second',entities:['blog:member']}],legacyQueries:{old:{entities:['blog:member']},unrelated:{entities:['blog:first']}}}}];}
test('return projection derives membership, first-category order and compatible historical queries',()=>{
 assert.equal(typeof builder.articleReturnTarget,'function');const entries=returnFixture();
 assert.deepEqual(builder.articleReturnTarget({id:'blog:member'},'/zh/blog/','zh',entries),{href:'/zh/blog/?category=second',policy:{path:'/zh/blog/',firstCategory:'first',compatibleCategories:['second','old'],skipCache:false}});
 const unlisted={id:'reprint:other'};assert.equal(builder.articleReturnTarget(unlisted,'/zh/blog/','zh',entries).href,'/zh/blog/?category=first');
 entries[0].taxonomy.categories.reverse();const projected=builder.articleReturnTarget(unlisted,'/zh/blog/','zh',entries);assert.equal(projected.href,'/zh/blog/?category=second');assert.deepEqual(projected.policy.compatibleCategories,[]);assert.equal(projected.policy.skipCache,true);
});
test('return projection preserves explicit and non-list destinations, refuses ambiguity and handles empty lists',()=>{
 assert.equal(typeof builder.articleReturnTarget,'function');const entries=returnFixture(),entry={id:'blog:member'};
 for(const href of ['/zh/blog/?category=old&q=explicit#cards','/zh/blog/#outline','/zh/works/tool/'])assert.deepEqual(builder.articleReturnTarget(entry,href,'zh',entries),{href});
 assert.throws(()=>builder.articleReturnTarget(entry,'/zh/blog/','zh',[]),/返回列表/);
 entries[0].taxonomy.categories[0].entities.push(entry.id);assert.throws(()=>builder.articleReturnTarget(entry,'/zh/blog/','zh',entries),/多个分类/);
 entries[0].taxonomy.categories=[];const result=builder.articleReturnTarget(entry,'/zh/blog/','zh',entries);assert.equal(result.href,'/zh/blog/');assert.equal(result.policy.firstCategory,null);assert.equal(result.policy.skipCache,true);
});

