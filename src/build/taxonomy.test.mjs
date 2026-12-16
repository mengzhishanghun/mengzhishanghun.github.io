import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {preflight} from './build.mjs';
import {generatedPage} from './interaction-fixtures.mjs';
import {projectTaxonomy} from './taxonomy.mjs';
const site=new URL('../../',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1');
test('taxonomy refuses a missing snapshot instead of dropping category controls',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'missing-taxonomy-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  assert.throws(()=>projectTaxonomy({site:root,entries:[],config:{primary:'zh',languages:[]},copy:{}}),/分类快照缺失/);
});
for(const type of ['work','case','blog','doc'])test(`taxonomy refuses a missing ${type} section before projecting any entity`,()=>{
  const taxonomy=JSON.parse(fs.readFileSync(new URL('./taxonomy.json',import.meta.url))),entries=[{id:'work:example',type:'work',slug:'example'}];delete taxonomy.sections[type];
  assert.throws(()=>projectTaxonomy({site,entries,config:{primary:'zh',languages:[]},copy:{},taxonomy}),/分类分区缺失/);
  assert.equal(entries[0].projectedCategory,undefined);
});
test('category projection retains an empty category without creating an entity',()=>{
  const original=preflight({site,manifest:JSON.parse(fs.readFileSync(new URL('./manifest.json',import.meta.url)))}),taxonomy=JSON.parse(fs.readFileSync(new URL('./taxonomy.json',import.meta.url)));
  const section=taxonomy.sections.blog;section.categories.push({id:'empty',name:'Empty',order:Math.max(...section.categories.map(c=>c.order))+1,entities:[],supplements:[]});
  original.copy.en.scriptSlots['category:Empty']='Empty';projectTaxonomy({...original,site,taxonomy});
  assert.deepEqual(original.entries.find(e=>e.id==='page:blog-index').taxonomy.categories.at(-1).entities,[]);
});
