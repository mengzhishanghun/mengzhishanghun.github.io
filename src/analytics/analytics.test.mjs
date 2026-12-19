import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { injectHtml, isPublicHtml, isPublicPath,publicLanguageCodes } from './inject.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, 'client/analytics.js');
const id = '123e4567-e89b-42d3-a456-426614174000';
const defaults = { screen: '1440x900', language: 'zh-CN', hostname: 'mzsh.me', url: '/ignored', referrer: 'ignored' };
const humanEvents = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];

test('public language metadata admits configured future routes without exposing source directories',()=>{
  const config={version:1,primary:'zh',fallback:'en',languages:['zh','en','fr'].map(code=>({code,label:code,htmlLang:code,searchLanguage:code,browserTags:[code]}))};
  assert.equal(isPublicPath('fr/works/index.html',config),true);
  for(const relative of ['001-zh/notes.md','网站/000-languages.md','private/file.md','fr/../private','fr\\private'])assert.equal(isPublicPath(relative,config),false);
  assert.throws(()=>publicLanguageCodes({...config,languages:[...config.languages,{code:'fr'}]}),/code无效/);
  assert.throws(()=>publicLanguageCodes({...config,languages:config.languages.map(l=>({...l,root:'private'}))}),/来源字段/);
});
test('only the exact about alias joins public analytics paths while refresh pages remain excluded',()=>{assert.equal(isPublicPath('about/index.html'),true);for(const p of ['zh/about/index.html','en/about/index.html'])assert.equal(isPublicPath(p),true);for(const p of ['about/extra.html','about/profile.json','about/client.js','src/about/profile.json'])assert.equal(isPublicPath(p),false);assert.equal(isPublicHtml('about/index.html','<html><meta http-equiv="refresh" content="0;url=/zh/about/"></html>'),false);});

function browser(url = 'https://mzsh.me/a/?q=1#top', options = {}) {
  const listeners = new Map();
  const windowListeners = new Map();
  const scripts = [];
  const calls = [];
  const location = new URL(url);
  const storage = options.storage ?? new Map();
  const document = {
    title: 'A', referrer: options.referrer ?? 'https://search.example/results?q=private',
    currentScript: { dataset: { websiteId: options.websiteId ?? id } },
    querySelector() { return null; },
    head: { appendChild(script) { scripts.push(script); } },
    createElement(tag) {
      assert.equal(tag, 'script');
      const handlers = new Map();
      return {
        dataset: {},
        addEventListener(type, fn) { handlers.set(type, fn); },
        emit(type) { handlers.get(type)?.(); },
      };
    },
    addEventListener(type, fn) { listeners.set(type, fn); },
  };
  const window = {
    location, document, umami: options.umami, URL,
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) },
    ...(options.session ? { sessionStorage: { getItem: k => options.session.get(k) ?? null, setItem: (k, v) => options.session.set(k, String(v)), removeItem: k => options.session.delete(k) } } : {}),
    navigator: { webdriver: options.webdriver ?? false },
    addEventListener(type, fn) { windowListeners.set(type, fn); },
    removeEventListener(type, fn) { if (windowListeners.get(type) === fn) windowListeners.delete(type); },
  };
  vm.runInNewContext(fs.readFileSync(script, 'utf8'), { window, document, URL, Promise });
  const page = {
    calls, window, document, scripts, windowListeners,
    interact(type = 'pointermove', isTrusted = true) { windowListeners.get(type)?.({ type, isTrusted }); },
    emit(type) { listeners.get(type)?.(); },
    load() { scripts[0]?.emit('load'); },
    fail() { scripts[0]?.emit('error'); },
    navigate(pathname, title, event = 'astro:page-load') {
      window.location = new URL(pathname, window.location);
      document.title = title;
      this.emit(event);
    },
    setTracker(track = value => { calls.push(typeof value === 'function' ? value({ ...defaults }) : value); }) { window.umami = { track }; },
  };
  if (options.human !== false) page.interact();
  return page;
}

const sent = calls => JSON.parse(JSON.stringify(calls)).map(({ website, url, title, referrer }) => ({ website, url, title, referrer }));

test('first load, soft navigation, back and refresh record explicit sanitized snapshots', async () => {
  const page = browser();
  page.setTracker(); page.load();
  page.navigate('/b/?x=2#hash', 'B');
  page.navigate('/a/', 'A again');
  await new Promise(setImmediate);
  assert.deepEqual(sent(page.calls), [
    { website: id, url: 'https://mzsh.me/a/', title: 'A', referrer: 'https://search.example/results' },
    { website: id, url: 'https://mzsh.me/b/', title: 'B', referrer: 'https://mzsh.me/a/' },
    { website: id, url: 'https://mzsh.me/a/', title: 'A again', referrer: 'https://mzsh.me/b/' },
  ]);
  const refreshCalls = [];
  const refreshed = browser('https://mzsh.me/a/', { umami: { track: value => refreshCalls.push(value) } });
  refreshed.load(); await new Promise(setImmediate);
  assert.equal(refreshCalls.length, 1);
});

test('query/hash and duplicate initialization do not add pageviews', async () => {
  const page = browser(); page.setTracker(); page.load();
  page.navigate('/a/?q=2#next', 'A changed');
  vm.runInNewContext(fs.readFileSync(script, 'utf8'), { window: page.window, document: page.document, URL, Promise });
  page.emit('astro:page-load'); await new Promise(setImmediate);
  assert.equal(page.calls.length, 1);
});

test('local preview makes no tracking call', async () => {
  const page = browser('http://localhost:4321/a/'); page.setTracker(); page.load();
  page.navigate('/b/', 'B'); await new Promise(setImmediate);
  assert.equal(page.calls.length, 0);
  assert.equal(page.scripts.length, 0);
});

test('backup domain shares the existing website while preserving hostname and language path', async () => {
  const websiteId = '9cca2387-fae9-4a77-8e5e-40dfd9897fce';
  const page = browser('https://mengzhishanghun.github.io/en/blog/note/?private=1#top', { websiteId });
  assert.equal(page.scripts.length, 1);
  assert.equal(page.scripts[0].dataset.websiteId, websiteId);
  assert.equal(page.scripts[0].dataset.domains, 'mzsh.me,mengzhishanghun.github.io');
  page.setTracker(); page.load();
  page.navigate('/zh/blog/note/?other=1#next', 'Chinese note');
  vm.runInNewContext(fs.readFileSync(script, 'utf8'), { window: page.window, document: page.document, URL, Promise });
  page.emit('astro:page-load'); await new Promise(setImmediate);
  assert.deepEqual(sent(page.calls), [
    { website: websiteId, url: 'https://mengzhishanghun.github.io/en/blog/note/', title: 'A', referrer: 'https://search.example/results' },
    { website: websiteId, url: 'https://mengzhishanghun.github.io/zh/blog/note/', title: 'Chinese note', referrer: 'https://mengzhishanghun.github.io/en/blog/note/' },
  ]);
  assert.equal(page.scripts.length, 1);
});

test('other GitHub Pages and production subdomains do not request the tracker', () => {
  for (const url of ['https://other.github.io/a/', 'https://preview.mzsh.me/a/', 'http://127.0.0.1:4321/a/']) {
    assert.equal(browser(url).scripts.length, 0);
  }
});

test('official tracker loads once on production domain with manual pageview settings', () => {
  const page = browser();
  assert.equal(page.scripts.length, 1);
  assert.equal(page.scripts[0].src, 'https://stats.mzsh.me/script.js');
  assert.equal(page.scripts[0].dataset.websiteId, id);
  assert.equal(page.scripts[0].dataset.autoTrack, 'false');
  assert.equal(page.scripts[0].dataset.domains, 'mzsh.me,mengzhishanghun.github.io');
  assert.equal(page.scripts[0].dataset.excludeSearch, 'true');
  assert.equal(page.scripts[0].dataset.excludeHash, 'true');
  vm.runInNewContext(fs.readFileSync(script, 'utf8'), { window: page.window, document: page.document, URL, Promise });
  assert.equal(page.scripts.length, 1);
});

test('slow load keeps ordered snapshots of rapid navigation', async () => {
  const page = browser();
  page.navigate('/b/?secret=1', 'B'); page.navigate('/c/', 'C');
  page.setTracker(); page.load(); await new Promise(setImmediate);
  assert.deepEqual(page.calls.map(value => value.url), ['https://mzsh.me/a/', 'https://mzsh.me/b/', 'https://mzsh.me/c/']);
  assert.deepEqual(page.calls.map(value => value.title), ['A', 'B', 'C']);
});

test('failed load drops queue and never replays it', async () => {
  const page = browser(); page.navigate('/b/', 'B'); page.fail();
  page.setTracker(); page.load(); page.navigate('/c/', 'C');
  await new Promise(setImmediate);
  assert.equal(page.calls.length, 0);
});

test('rejected tracking clears pending events without interrupting navigation', async () => {
  const page = browser();
  page.navigate('/b/', 'B');
  page.setTracker(() => Promise.reject(new Error('offline')));
  page.load();
  await new Promise(setImmediate);
  page.navigate('/c/', 'C');
  page.setTracker();
  page.load();
  await new Promise(setImmediate);
  assert.equal(page.document.title, 'C');
  assert.equal(page.calls.length, 0);
});

test('temporary queue is bounded during delayed load', async () => {
  const page = browser();
  for (let i = 0; i < 40; i++) page.navigate(`/p${i}/`, `P${i}`);
  page.setTracker(); page.load(); await new Promise(setImmediate);
  assert.equal(page.calls.length, 32);
  assert.equal(page.calls[0].url, 'https://mzsh.me/p8/');
  assert.equal(page.calls.at(-1).url, 'https://mzsh.me/p39/');
});

test('pageviews wait for the first human interaction and keep default screen and language', async () => {
  const page = browser(undefined, { human: false });
  page.navigate('/b/', 'B');
  page.setTracker(); page.load(); await new Promise(setImmediate);
  assert.equal(page.calls.length, 0);
  page.interact('wheel'); await new Promise(setImmediate);
  assert.deepEqual(page.calls.map(value => value.url), ['https://mzsh.me/a/', 'https://mzsh.me/b/']);
  for (const value of page.calls) {
    assert.equal(value.screen, defaults.screen);
    assert.equal(value.language, defaults.language);
    assert.equal(value.hostname, defaults.hostname);
  }
  for (const type of humanEvents) assert.equal(page.windowListeners.has(type), false);
  page.navigate('/c/', 'C'); await new Promise(setImmediate);
  assert.equal(page.calls.length, 3);
});

test('every listed interaction counts as human and none fires without it', async () => {
  for (const type of humanEvents) {
    const page = browser(undefined, { human: false }); page.setTracker(); page.load();
    page.interact(type); await new Promise(setImmediate);
    assert.equal(page.calls.length, 1, type);
  }
  const idle = browser(undefined, { human: false }); idle.setTracker(); idle.load();
  for (let i = 0; i < 5; i++) idle.navigate(`/p${i}/`, `P${i}`);
  await new Promise(setImmediate);
  assert.equal(idle.calls.length, 0);
});

test('script scrolling and synthetic events do not count as human', async () => {
  const page = browser(undefined, { human: false }); page.setTracker(); page.load();
  page.interact('scroll');
  for (const type of humanEvents) page.interact(type, false);
  await new Promise(setImmediate);
  assert.equal(page.calls.length, 0);
  page.interact('pointerdown'); await new Promise(setImmediate);
  assert.equal(page.calls.length, 1);
});

test('pages opened before human input are replayed with their original time once a later page confirms', async () => {
  const session = new Map();
  const storage = new Map();
  const first = browser('https://mzsh.me/a/', { session, storage, human: false });
  first.setTracker(); first.load(); await new Promise(setImmediate);
  assert.equal(first.calls.length, 0);
  const saved = JSON.parse(session.get('mzsh-analytics-pending'));
  saved[0].event.timestamp -= 60;
  session.set('mzsh-analytics-pending', JSON.stringify(saved));
  const second = browser('https://mzsh.me/b/', { session, storage, human: false, referrer: 'https://mzsh.me/a/' });
  second.setTracker(); second.load(); await new Promise(setImmediate);
  assert.equal(second.calls.length, 0);
  second.interact('touchstart'); await new Promise(setImmediate);
  assert.deepEqual(sent(second.calls).map(value => value.url), ['https://mzsh.me/a/', 'https://mzsh.me/b/']);
  assert.equal(second.calls[0].timestamp, saved[0].event.timestamp);
  assert.ok(second.calls[1].timestamp - second.calls[0].timestamp >= 60);
  assert.equal(second.calls[0].key, undefined);
  assert.equal(session.has('mzsh-analytics-pending'), false);
  const third = browser('https://mzsh.me/c/', { session, storage, human: false });
  third.setTracker(); third.load(); await new Promise(setImmediate);
  assert.deepEqual(third.calls.map(value => value.url), ['https://mzsh.me/c/']);
  assert.equal(third.windowListeners.size, 0);
});

test('a tab opened from an unconfirmed page does not report the copied queue twice', async () => {
  const storage = new Map();
  const origin = new Map();
  browser('https://mzsh.me/a/', { session: origin, storage, human: false });
  const left = browser('https://mzsh.me/b/', { session: new Map(origin), storage, human: false });
  const right = browser('https://mzsh.me/c/', { session: new Map(origin), storage, human: false });
  for (const page of [left, right]) { page.setTracker(); page.load(); page.interact(); }
  await new Promise(setImmediate);
  const urls = [...left.calls, ...right.calls].map(value => value.url).sort();
  assert.deepEqual(urls, ['https://mzsh.me/a/', 'https://mzsh.me/b/', 'https://mzsh.me/c/']);
});

test('unconfirmed pages older than thirty minutes are dropped', async () => {
  const session = new Map([['mzsh-analytics-pending', JSON.stringify([{ key: 'old', event: { website: id, url: 'https://mzsh.me/old/', title: 'Old', referrer: '', timestamp: Math.floor(Date.now() / 1000) - 31 * 60 } }])]]);
  const page = browser('https://mzsh.me/a/', { session });
  page.setTracker(); page.load(); await new Promise(setImmediate);
  assert.deepEqual(page.calls.map(value => value.url), ['https://mzsh.me/a/']);
});

test('short link source becomes the first referrer only once', async () => {
  const session = new Map([['mzsh-source', 'https://bilibili.com/']]);
  const page = browser('https://mzsh.me/zh/', { session });
  page.setTracker(); page.load(); page.interact();
  page.navigate('/zh/blog/', 'B'); await new Promise(setImmediate);
  assert.deepEqual(page.calls.map(value => value.referrer), ['https://bilibili.com/', 'https://mzsh.me/zh/']);
  assert.equal(session.has('mzsh-source'), false);
});

test('#notrack opts this browser out until #track restores it', async () => {
  const storage = new Map();
  const off = browser('https://mzsh.me/a/#notrack', { storage });
  assert.equal(storage.get('umami.disabled'), '1');
  assert.equal(off.scripts.length, 0);
  const later = browser('https://mzsh.me/b/', { storage });
  later.setTracker(); later.load(); await new Promise(setImmediate);
  assert.equal(later.scripts.length, 0);
  assert.equal(later.calls.length, 0);
  const on = browser('https://mzsh.me/c/#track', { storage });
  assert.equal(storage.has('umami.disabled'), false);
  assert.equal(on.scripts.length, 1);
});

test('automated browsers neither load the tracker nor record pageviews', async () => {
  const page = browser(undefined, { webdriver: true });
  page.setTracker(); page.load(); page.navigate('/b/', 'B'); page.interact(); await new Promise(setImmediate);
  assert.equal(page.scripts.length, 0);
  assert.equal(page.calls.length, 0);
});

test('injection selects public HTML and stays idempotent', () => {
  const html = '<html><head><title>A</title></head><body>A</body></html>';
  assert.equal(isPublicPath('index.html'), true);
  assert.equal(isPublicPath('assets/analytics.js'), true);
  assert.equal(isPublicPath('design-preview/index.html'), false);
  assert.equal(isPublicPath('design-preview/docs/index.html'), false);
  assert.equal(isPublicPath('tools/analytics/inject.mjs'), false);
  assert.equal(isPublicHtml('index.html', html), true);
  assert.equal(isPublicHtml('design-preview/index.html', html), false);
  assert.equal(isPublicHtml('design-preview/docs/index.html', html), false);
  assert.equal(isPublicHtml('zh/index.html', '<meta http-equiv="refresh" content="0;url=/">'), false);
  assert.equal(isPublicHtml('docs/404.html', html), false);
  const once = injectHtml(html, id);
  assert.equal(injectHtml(once, id), once);
  assert.match(once, /src="\/assets\/analytics.js"/);
  assert.match(once, new RegExp(`data-website-id="${id}"`));
  assert.doesNotMatch(once, /stats\.mzsh\.me/);
});
