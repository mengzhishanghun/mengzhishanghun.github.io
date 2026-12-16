import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function gallery(){
  const listeners={},windows={};let exits=0;
  const video={paused:false,pause(){this.paused=true;}};
  const panels=[{dataset:{galleryPanel:'0'},hidden:false},{dataset:{galleryPanel:'1'},hidden:true}];
  const buttons=[0,1].map(index=>({dataset:{gallerySelect:String(index)},setAttribute(name,value){this[name]=value;}}));
  const root={isConnected:true,querySelectorAll(selector){return selector==='video'?[video]:selector==='[data-gallery-panel]'?panels:buttons;},contains(node){return node===video;}};
  buttons.forEach(button=>button.closest=selector=>selector==='[data-project-gallery]'?root:selector==='[data-gallery-select]'?button:null);
  const document={createElement:()=>({relList:{supports:()=>true}}),fullscreenElement:video,exitFullscreen(){exits++;this.fullscreenElement=null;return Promise.resolve();},querySelectorAll:()=>[root],addEventListener(name,fn){(listeners[name]??=[]).push(fn);}};
  const window={addEventListener(name,fn){(windows[name]??=[]).push(fn);}};
  const context=vm.createContext({document,window});const source=fs.existsSync(new URL('../shared/project-gallery/client.js',import.meta.url))?fs.readFileSync(new URL('../shared/project-gallery/client.js',import.meta.url),'utf8'):'';
  const init=()=>vm.runInContext(source,context);init();
  const fire=(name,event={})=>(listeners[name]||windows[name]||[]).map(fn=>fn(event));
  return {init,listeners,video,panels,buttons,root,context,window,exits:()=>exits,fire,click(index){fire('click',{target:buttons[index],button:0});}};
}
test('switching gallery selection pauses video, leaves fullscreen and updates the visible panel',()=>{const x=gallery();x.click(1);assert.equal(x.video.paused,true);assert.equal(x.exits(),1);assert.equal(x.panels[0].hidden,true);assert.equal(x.panels[1].hidden,false);assert.equal(x.buttons[1]['aria-pressed'],'true');});
test('navigation and pagehide stop current media; repeated initialization adds no handlers',()=>{for(const event of ['astro:before-preparation','pagehide']){const x=gallery();x.init();x.init();x.fire(event);assert.equal(x.video.paused,true);assert.equal(x.exits(),1);assert.equal(x.listeners.click.length,1);}});
test('detached gallery cannot be changed by a stale click',()=>{const x=gallery();x.root.isConnected=false;x.click(1);assert.equal(x.panels[1].hidden,true);assert.equal(x.video.paused,false);});
