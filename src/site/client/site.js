/* 新版网站交互：语言菜单、大纲、列表筛选与搜索、返回列表、复制、大图查看。 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const languageData = () => { try { return JSON.parse($('script[data-site-language]')?.textContent || 'null'); } catch (_) { return null; } };
  const storeKey = 'mzsh-list:';

  function toast(text) {
    const node = document.createElement('div');
    node.className = 'toast'; node.textContent = text; node.setAttribute('role', 'status');
    document.body.append(node); setTimeout(() => node.remove(), 1600);
  }

  // 语言菜单：切换时保留同篇章节锚点，并记住选择。
  function initLanguage() {
    const menu = $('[data-lang-menu]');
    if (!menu) return;
    const button = $('.lng-b', menu);
    const close = () => { menu.classList.remove('open'); button.setAttribute('aria-expanded', 'false'); };
    button.addEventListener('click', (event) => { event.stopPropagation(); button.setAttribute('aria-expanded', String(menu.classList.toggle('open'))); });
    document.addEventListener('click', (event) => { if (!menu.contains(event.target)) close(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });
    for (const link of $$('a[data-site-locale]', menu)) link.addEventListener('click', (event) => {
      const api = window.SiteLanguage, data = languageData(), code = link.dataset.siteLocale;
      if (!api || !data) return;
      const target = api.targetUrl(data, code, window.location.href);
      if (!target) return;
      event.preventDefault(); api.savePreference(code, data); window.location.assign(target);
    });
  }

  // 详情页右栏：起始位置与正文顶部对齐，滚动后停在视口垂直居中处（吸顶距离按右栏实际高度计算）。
  function initSideCenter() {
    const side = $('.d-body > .side');
    if (!side) return;
    const set = () => side.style.setProperty('--side-top', Math.max(72, Math.round((innerHeight + 72 - side.offsetHeight) / 2)) + 'px');
    set(); addEventListener('resize', set);
    if ('ResizeObserver' in window) new ResizeObserver(set).observe(side);
  }

  // 右侧大纲：点击平滑跳转，滚动时高亮当前章节。
  function initToc() {
    const toc = $('[data-toc]');
    if (!toc) return;
    const links = $$('a[href^="#"]', toc);
    const idOf = (link) => decodeURIComponent(link.hash.slice(1));
    const targets = links.map((link) => document.getElementById(idOf(link))).filter(Boolean);
    const mark = (id) => links.forEach((link) => link.classList.toggle('on', idOf(link) === id));
    for (const link of links) link.addEventListener('click', (event) => {
      const target = document.getElementById(idOf(link));
      if (!target) return;
      event.preventDefault();
      locked = target.id; clearTimeout(unlockTimer); unlockTimer = setTimeout(() => { locked = ''; }, 1200);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(history.state, '', link.hash); mark(target.id);
    });
    // 点击跳转的平滑滚动期间保持点中的项，滚动结束后再按位置计算。
    let ticking = false, locked = '', unlockTimer = 0;
    // 滚动途中上方图片加载会让目标偏离，结束时按标题的 scroll-margin 再对齐一次。
    window.addEventListener('scrollend', () => {
      if (!locked) return;
      const target = document.getElementById(locked);
      if (target) {
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (!atBottom && Math.abs(target.getBoundingClientRect().top - margin) > 8) { target.scrollIntoView({ block: 'start' }); return; }
      }
      clearTimeout(unlockTimer); unlockTimer = setTimeout(() => { locked = ''; }, 50);
    });
    const update = () => {
      ticking = false;
      if (locked) { mark(locked); return; }
      let current = targets[0];
      for (const target of targets) if (target.getBoundingClientRect().top <= 120) current = target;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = targets.at(-1);
      if (current) mark(current.id);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // 列表：分类筛选、搜索、URL 同步；进入详情前记下位置。
  function initList() {
    const list = $('[data-list]');
    if (!list) return;
    const chips = $$('[data-filter]'), input = $('[data-search]'), items = $$('[data-item]', list), groups = $$('[data-group]', list), empty = $('[data-empty]', list);
    let legacy = {};
    try { legacy = JSON.parse(list.dataset.legacy || '{}'); } catch (_) { /* 忽略 */ }
    const params = new URLSearchParams(window.location.search);
    let category = params.get('category') || '', legacySlugs = null;
    // 旧链接里的分类 id（按作品类型分类）或更早的分类 slug，换算成作品清单筛选。
    if (category && !chips.some((chip) => chip.dataset.filter === category)) {
      const taxon = items.filter((item) => item.dataset.taxon === category).map((item) => item.dataset.slug);
      legacySlugs = taxon.length ? taxon : (legacy[category] || null);
      if (!legacySlugs) category = '';
    }
    const initialQuery = params.get('q') || params.get('tag');
    if (input && initialQuery) input.value = initialQuery;
    const apply = (sync) => {
      const query = (input?.value || '').trim().toLowerCase();
      let shown = 0;
      for (const item of items) {
        const inCategory = legacySlugs ? legacySlugs.includes(item.dataset.slug) : (!category || item.dataset.category === category);
        const ok = inCategory && (!query || query.split(/\s+/).every((word) => item.dataset.search.includes(word)));
        item.classList.toggle('hide', !ok);
        if (ok) shown++;
      }
      for (const group of groups) {
        const visible = $$('[data-item]:not(.hide)', group).length;
        group.classList.toggle('hide', !visible);
        const count = $('.cnt', group);
        if (count) count.textContent = visible;
      }
      // 有筛选或搜索时不折叠，结果全部显示。
      list.classList.toggle('filtering', Boolean(category || legacySlugs || query));
      chips.forEach((chip) => chip.classList.toggle('on', !legacySlugs && chip.dataset.filter === category));
      if (empty) empty.hidden = shown > 0;
      if (sync) {
        const url = new URL(window.location.href);
        if (category) url.searchParams.set('category', category); else url.searchParams.delete('category');
        if (query) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
        url.searchParams.delete('tag');
        history.replaceState(history.state, '', url);
      }
    };
    $$('.grp-more', list).forEach((button) => button.addEventListener('click', () => {
      const group = button.closest('[data-group]'), open = group.classList.toggle('open');
      button.textContent = open ? button.dataset.less : button.dataset.more.replace('{n}', $$('[data-item]', group).length);
      if (!open) group.scrollIntoView({ block: 'start' });
    }));
    chips.forEach((chip) => chip.addEventListener('click', () => { category = chip.dataset.filter; legacySlugs = null; apply(true); }));
    input?.addEventListener('input', () => apply(true));
    apply(false);
    // 通过“返回”链接回到列表时恢复滚动位置；浏览器后退由浏览器自己恢复。
    const key = storeKey + window.location.pathname;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved && saved.search === window.location.search && !window.location.hash) requestAnimationFrame(() => window.scrollTo(0, saved.y));
    } catch (_) { /* 存储不可用时跳过 */ }
    list.addEventListener('click', (event) => {
      if (!event.target.closest('[data-item]')) return;
      try { sessionStorage.setItem(key, JSON.stringify({ search: window.location.search, y: window.scrollY })); } catch (_) { /* 忽略 */ }
    });
  }

  // 详情页“返回”：上一页就是同一个列表时直接后退，保留筛选和滚动。
  function initBack() {
    for (const link of $$('a.article-back')) link.addEventListener('click', (event) => {
      let policy = null;
      try { policy = JSON.parse(link.dataset.returnPolicy || 'null'); } catch (_) { /* 忽略 */ }
      const path = policy?.path || new URL(link.href).pathname;
      let previous = null;
      try { previous = document.referrer ? new URL(document.referrer) : null; } catch (_) { /* 忽略 */ }
      if (previous && previous.origin === window.location.origin && previous.pathname === path && history.length > 1) {
        event.preventDefault(); history.back();
      }
    });
  }

  function initCopy() {
    document.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-copy]');
      if (!button) return;
      try { await navigator.clipboard.writeText(button.dataset.copy); toast(button.dataset.copied || 'OK'); }
      catch (_) { toast(button.dataset.copy); }
    });
    // 博客代码块加复制按钮（文档代码块自带）。
    const zh = (document.documentElement.lang || '').startsWith('zh');
    document.querySelectorAll('.prose pre.astro-code').forEach((pre) => {
      const wrap = document.createElement('div'); wrap.className = 'code-wrap';
      pre.parentNode.insertBefore(wrap, pre); wrap.appendChild(pre);
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'code-copy'; btn.textContent = zh ? '复制' : 'Copy';
      btn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(pre.innerText); toast(zh ? '已复制' : 'Copied'); } catch (_) { toast(zh ? '复制失败' : 'Copy failed'); }
      });
      wrap.appendChild(btn);
    });
  }

  // 放大层：图片和首页视频共用，只用关闭按钮或 Esc 关闭，关闭后焦点回到触发元素。
  function openBox(media, label, trigger, onClose) {
    const box = document.createElement('div');
    box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', label);
    const closeButton = document.createElement('button');
    closeButton.type = 'button'; closeButton.className = 'lb-x'; closeButton.textContent = '×'; closeButton.setAttribute('aria-label', (document.documentElement.lang || '').startsWith('zh') ? '关闭' : 'Close');
    box.append(media, closeButton); document.body.append(box); document.body.style.overflow = 'hidden'; closeButton.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const close = () => { box.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); trigger.focus(); onClose?.(); };
    document.addEventListener('keydown', onKey);
    closeButton.addEventListener('click', close);
    return box;
  }

  // 放大层里的图片：滚轮以光标为中心缩放（1–8 倍），放大后可用鼠标拖动；触屏用系统双指缩放。
  function enableZoom(box, image) {
    let scale = 1, x = 0, y = 0;
    const apply = () => { image.style.transform = scale === 1 ? '' : `translate(${x}px,${y}px) scale(${scale})`; box.classList.toggle('zoom', scale > 1); };
    box.addEventListener('wheel', (e) => {
      e.preventDefault();
      const next = Math.min(8, Math.max(1, scale * Math.exp(-Math.sign(e.deltaY) * .18)));
      const rect = image.getBoundingClientRect();
      const px = e.clientX - (rect.left + rect.width / 2 - x), py = e.clientY - (rect.top + rect.height / 2 - y);
      x = next === 1 ? 0 : px - (px - x) * next / scale; y = next === 1 ? 0 : py - (py - y) * next / scale;
      scale = next; apply();
    }, { passive: false });
    image.draggable = false;
    image.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && scale > 1) image.setPointerCapture(e.pointerId); });
    image.addEventListener('pointermove', (e) => { if (image.hasPointerCapture(e.pointerId)) { x += e.movementX; y += e.movementY; apply(); } });
  }

  // 正文和图库图片：点击打开放大层。
  function initViewer() {
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('a[data-media-image]');
      if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const image = document.createElement('img');
      image.src = trigger.dataset.mediaSrc || trigger.href; image.alt = trigger.dataset.mediaAlt || '';
      enableZoom(openBox(image, image.alt, trigger), image);
    });
  }

  // 文档章节树：按标题筛选，没有命中的分组整组隐藏。
  function initDocSearch() {
    const input = $('[data-doc-search]'), tree = $('[data-doc-tree]');
    if (!input || !tree) return;
    const empty = $('[data-doc-empty]', tree);
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      for (const group of $$('[data-doc-group]', tree)) {
        let hits = 0;
        for (const link of $$('[data-doc-link]', group)) { const hit = !q || link.textContent.toLowerCase().includes(q); link.hidden = !hit; if (hit) hits++; }
        group.hidden = !hits; shown += hits;
      }
      if (empty) empty.hidden = shown > 0;
    });
  }

  // 手机端标题区的分享、点赞按钮转交给右栏互动区，并同步点赞数与状态。
  function initProxy() {
    const proxies = $$('[data-proxy]');
    if (!proxies.length) return;
    for (const proxy of proxies) proxy.addEventListener('click', () => $(proxy.dataset.proxy)?.click());
    const like = $('[data-engagement-like]'), count = $('[data-engagement-count]'), mirror = $('[data-proxy="[data-engagement-like]"]');
    if (!like || !mirror) return;
    const sync = () => {
      mirror.hidden = like.hidden;
      mirror.setAttribute('aria-pressed', like.getAttribute('aria-pressed') || 'false');
      const target = $('[data-proxy-count]', mirror);
      if (target && count) target.textContent = count.textContent;
    };
    new MutationObserver(sync).observe(like, { attributes: true, childList: true, subtree: true, characterData: true });
    sync();
  }

  // 支持页：微信 / 支付宝收款码切换。
  function initQr() {
    for (const box of $$('[data-qr]')) {
      const image = $('[data-qr-img]', box), tabs = $$('[data-qr-src]', box);
      for (const tab of tabs) tab.addEventListener('click', () => {
        for (const other of tabs) { other.classList.toggle('on', other === tab); other.setAttribute('aria-selected', String(other === tab)); }
        image.src = tab.dataset.qrSrc; image.alt = tab.dataset.qrAlt || '';
      });
    }
  }

  // 首页循环视频：系统要求减少动态效果时停在封面帧；点击后在放大层静音循环播放。
  function initReel() {
    const video = $('[data-reel]');
    if (video && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
    const zoom = $('[data-reel-zoom]');
    if (!video || !zoom) return;
    zoom.addEventListener('click', () => {
      const wasPlaying = !video.paused, large = document.createElement('video');
      Object.assign(large, { loop: true, muted: true, playsInline: true, poster: video.poster, src: video.currentSrc || $('source:last-of-type', video).src });
      large.addEventListener('loadedmetadata', () => { large.currentTime = video.currentTime; }, { once: true });
      video.pause();
      openBox(large, zoom.textContent, zoom, () => { large.pause(); if (wasPlaying) video.play().catch(() => {}); });
      large.play().catch(() => {});
    });
  }

  const start = () => { initLanguage(); initSideCenter(); initToc(); initList(); initBack(); initCopy(); initViewer(); initDocSearch(); initProxy(); initQr(); initReel(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
