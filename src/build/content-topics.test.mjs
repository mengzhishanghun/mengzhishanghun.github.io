import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {preflight} from './build.mjs';import {generatedPage} from './interaction-fixtures.mjs';
import {projectContentTopics} from './content-topics.mjs';
import {projectPublication} from './publication.mjs';
const site=new URL('../../',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1'),manifest=JSON.parse(fs.readFileSync(new URL('./manifest.json',import.meta.url)));
test('verified work and case projections use the approved themes and preserve source search terms',()=>{
  const {entries}=preflight({site,manifest});
  for(const [type,slug,zh,en]of [['work','simple-config-exclude',['数据与配置','开发与发布','Simple 系列'],['Data & Configuration','Development & Release','Simple series']],['case','driving-simulation',['仿真控制','驾驶训练','多屏显示','记录回放'],['Simulation control','Driver training','Multi-screen display','Recording & replay']]]){
    const entry=entries.find(e=>e.type===type&&e.slug===slug);assert.deepEqual(entry.projectedTags?.zh?.tags,zh);assert.deepEqual(entry.projectedTags?.en?.tags,en);
    for(const locale of ['zh','en'])for(const word of [...entry.sources[locale].data.tags||[],...entry.sources[locale].data.searchTags||[]])assert.ok(entry.projectedTags[locale].searchTags.includes(word));
  }
});
test('generic work projection rejects missing mappings, missing labels and ambiguous legacy names',()=>{
  const original=preflight({site,manifest}),data=JSON.parse(fs.readFileSync(new URL('../works/topics.json',import.meta.url))),id='work:simple-config-exclude';
  for(const [change,message]of [[topics=>delete topics.articles[id],/映射缺失/],[(_topics,copy)=>delete copy.en.scriptSlots['work-topic:editor-assets'],/译名缺失/],[(_topics,copy)=>copy.en.scriptSlots['work-topic:editor-assets']=original.copy.zh.scriptSlots['work-topic:data-configuration'],/跨语别名冲突/],[(_topics,copy)=>copy.en.scriptSlots['work-topic:editor-assets']=original.entries.find(e=>e.id===id).sources.zh.data.tags[0],/同名集合冲突/]]){const topics=structuredClone(data),copy=structuredClone(original.copy);change(topics,copy);assert.throws(()=>projectContentTopics({site,entries:original.entries,config:original.config,copy,topics,type:'work',indexId:'page:works-index',topicsPath:'src/works/topics.json',labelPrefix:'work-topic',maxTopics:3}),message);}
});

test('work series allow a third theme while the generic projection retains its default limit',()=>{
 const original=preflight({site,manifest}),topics=JSON.parse(fs.readFileSync(new URL('../works/topics.json',import.meta.url))),id='work:simple-config-exclude';
 topics.articles[id].topics=['data-configuration','development-release','simple-series'];
 const args={site,entries:original.entries,config:original.config,copy:original.copy,topics,type:'work',indexId:'page:works-index',labelPrefix:'work-topic'};
 assert.throws(()=>projectContentTopics(args),/映射缺失/);
 assert.doesNotThrow(()=>projectContentTopics({...args,maxTopics:3}));
});
