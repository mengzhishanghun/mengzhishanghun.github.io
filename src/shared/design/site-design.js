// mzsh.me 全站设计层脚本
// 站点用 Astro 无刷新切换页面：本脚本只加载一次，页面级改动放进 initPage，每次切换后重新执行
(() => {
  let zh = true;
  const T = (a, b) => zh ? a : b;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, html = '') => { const e = document.createElement(tag); Object.assign(e, props); if (html) e.innerHTML = html; return e; };
  const base = () => zh ? '/zh' : '/en';

  // ---------- 首页：真实项目拼贴、按钮、事实行、服务条 ----------
  const home = () => {
    const hero = $('.a-hero'); if (!hero) return;
    const copy = $('.a-hero-copy', hero);
    const actions = el('div', {className: 'preview-hero-actions'},
      `<a class="preview-btn primary" href="${base()}/contact/">${T('联系合作', 'Contact me')}</a><a class="preview-btn ghost" href="${base()}/cases/">${T('看看案例', 'See projects')}</a>`);
    // 简介压成一句，联系/赞赏链接由按钮和导航承担（writing.md：简洁、一处一事）
    const coop = $('.hero-cooperation', copy), sup = $('.hero-support', copy);
    if (coop) coop.textContent = T('2018 年起做 UE 开发，做过游戏、驾驶与飞行模拟、数字人、AI 交互、数字孪生和 VR 项目，也开发工具、插件和自动化流程。', 'Since 2018: games, driving and flight simulation, digital humans, AI interaction, digital twins and VR, plus tools, plugins and automation.');
    if (sup) sup.remove();
    copy.appendChild(actions);
    // 真实项目片段剪成的静音循环短片；字幕随片段切换，点进对应案例
    const segs = [[6.25, T('飞行仿真', 'Flight simulation'), 'flight-simulation'], [12.2, T('六轴三屏驾驶模拟器', 'Driving simulator'), 'driving-simulation'], [19.05, T('六轴平台与虚拟拍摄', 'Motion platform filming'), 'motion-platform-filming'], [99, T('中医药可视化展示', 'TCM visualization'), 'herbal-exhibition']];
    const reel = el('figure', {className: 'preview-reel'}, `<video muted loop playsinline preload="none" poster="/assets/home/hero-reel.jpg" aria-label="${T('项目片段集锦', 'Project reel')}"></video><figcaption class="preview-reel-cap"><a href="${base()}/cases/${segs[0][2]}/">${segs[0][1]} <span aria-hidden="true">→</span></a></figcaption><button type="button" class="preview-reel-toggle"></button>`);
    hero.appendChild(reel);
    const v = $('video', reel), cap = $('.preview-reel-cap a', reel), tg = $('.preview-reel-toggle', reel);
    const setTg = on => { tg.textContent = on ? '❚❚' : '▶'; tg.setAttribute('aria-label', on ? T('暂停视频', 'Pause video') : T('播放视频', 'Play video')); };
    let cur = 0;
    v.addEventListener('timeupdate', () => { const i = segs.findIndex(s => v.currentTime < s[0]); if (i !== cur && i >= 0) { cur = i; cap.href = `${base()}/cases/${segs[i][2]}/`; cap.firstChild.textContent = segs[i][1] + ' '; } });
    const load = () => { if (!v.src) v.src = `/assets/home/hero-reel${innerWidth < 720 ? '-m' : ''}.mp4`; };
    tg.onclick = () => { load(); v.paused ? v.play() : v.pause(); };
    v.addEventListener('play', () => setTg(true)); v.addEventListener('pause', () => setTg(false));
    setTg(false);
    // 降低动态效果时只显示首帧；否则页面加载完再拉视频，窄屏用小文件
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = () => { load(); v.play().catch(() => setTg(false)); };
      document.readyState === 'complete' ? start() : addEventListener('load', start, {once: true});
    }
    // 精选按 案例 → 作品 → 博客 排
    const cases = $('#featured-cases-title')?.closest('section'), works = $('#featured-works-title')?.closest('section');
    if (cases && works) works.parentNode.insertBefore(cases, works);
  };
  // ---------- 精选：轮播卡片全部可交互、图片直接加载 ----------
  const features = () => {
    $$('.feature-panel').forEach(p => { p.removeAttribute('inert'); p.removeAttribute('aria-hidden'); p.dataset.active = 'true'; });
    $$('.feature-art img').forEach(i => i.loading = 'eager');
  };

  // ---------- 手机文档/文章页：顶部按钮 + 底部弹层 ----------
  const sheet = (title, nodes) => {
    const s = el('div', {className: 'preview-sheet'});
    s.innerHTML = `<div class="dim"></div><div class="panel" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1"><div class="sheet-title"><span>${title}</span><button type="button">${T('关闭', 'Close')}</button></div></div>`;
    const p = $('.panel', s); nodes.forEach(n => n && p.appendChild(n.cloneNode(true)));
    $$('details', p).forEach(d => d.open = true);
    document.body.appendChild(s); return s;
  };
  const docSheets = () => {
    const docLayout = $('.work-doc-layout'), readSidebar = $('.reading-surface .article-sidebar');
    const content = docLayout ? $('.work-doc-content', docLayout) : readSidebar ? $('.reading-surface .article-content, .reading-surface .reading-main, .reading-surface article') || readSidebar.nextElementSibling : null;
    if (!content) return;
    const bar = el('div', {className: 'preview-docbar'});
    const add = (label, nodes) => {
      if (!nodes.some(Boolean)) return;
      const b = el('button', {type: 'button'}, `<span>${label}</span><span aria-hidden="true">▾</span>`);
      const s = sheet(label.replace(/：.*/, ''), nodes);
      b.setAttribute('aria-expanded', 'false');
      const p = $('.panel', s);
      const close = () => { if (!s.classList.contains('open')) return; s.classList.remove('open'); p.style.transform = ''; b.setAttribute('aria-expanded', 'false'); b.focus(); };
      b.addEventListener('click', () => { s.classList.add('open'); b.setAttribute('aria-expanded', 'true'); p.focus(); });
      s.addEventListener('click', e => { if (e.target.closest('.dim, .sheet-title button, a')) close(); });
      s.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
      // 下滑关闭弹层
      let y0 = null;
      p.addEventListener('touchstart', e => { y0 = p.scrollTop <= 0 ? e.touches[0].clientY : null; }, {passive: true});
      p.addEventListener('touchmove', e => { if (y0 === null) return; const d = e.touches[0].clientY - y0; if (d > 0) p.style.transform = `translateY(${d}px)`; }, {passive: true});
      p.addEventListener('touchend', e => { if (y0 === null) return; const d = e.changedTouches[0].clientY - y0; y0 = null; if (d > 90) close(); else p.style.transform = ''; });
      bar.appendChild(b);
    };
    if (docLayout) {
      const cur = $('.work-doc-tree [aria-current="page"]');
      const group = cur?.closest('ul')?.parentElement?.querySelector(':scope > span')?.textContent?.trim();
      add(T('章节', 'Chapters') + (group ? '：' + group : ''), [$('.work-doc-tree nav'), $('.work-doc-back')]);
      add(T('本页目录', 'On this page'), [$('.work-doc-outline .article-outline')]);
    } else {
      add(T('本页大纲', 'Outline'), [$('.article-outline', readSidebar)]);
    }
    if (bar.children.length) content.insertBefore(bar, content.firstChild);
  };

  // ---------- 作品详情：缩略图条加左右箭头 ----------
  const thumbs = () => $$('.project-gallery-thumbnails').forEach(strip => {
    const wrap = el('div', {className: 'preview-thumbs'});
    strip.parentNode.insertBefore(wrap, strip);
    const prev = el('button', {type: 'button', className: 'preview-thumb-btn', ariaLabel: T('上一组', 'Previous')}, '‹');
    const next = el('button', {type: 'button', className: 'preview-thumb-btn', ariaLabel: T('下一组', 'Next')}, '›');
    wrap.append(prev, strip, next);
    prev.onclick = () => strip.scrollBy({left: -strip.clientWidth * .8, behavior: 'smooth'});
    next.onclick = () => strip.scrollBy({left: strip.clientWidth * .8, behavior: 'smooth'});
    // 放得下就不显示箭头；滚到头的那一侧箭头置灰
    const sync = () => { const over = strip.scrollWidth > strip.clientWidth + 2; wrap.classList.toggle('is-static', !over); prev.disabled = strip.scrollLeft <= 2; next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2; };
    strip.addEventListener('scroll', sync, {passive: true}); new ResizeObserver(sync).observe(strip); sync();
  });

  // ---------- 联系页：合作方式移到联系方式下面；手机上复制微信号 ----------
  const contact = () => {
    const coop = $$('.contact-item').find(li => /^(合作方式|Ways to work together|Engagement)/i.test($('h3', li)?.textContent.trim() || ''));
    const wechat = $('.wechat-card');
    if (coop && wechat) {
      wechat.parentElement.appendChild(el('div', {className: 'preview-coop'}, `<b>${$('h3', coop).textContent}</b>${$('p', coop)?.textContent || ''}`));
      coop.remove();
    }
    // 合作流程：四步，说明合作怎么进行
    const tech = $('.technical-services');
    if (tech && !$('.preview-process')) {
      const steps = [[T('沟通需求', 'Talk it through'), T('通过微信或邮件说明要做什么、时间和预算范围。', 'Tell me what you need, your timeline and budget over WeChat or email.')],
        [T('评估报价', 'Estimate'), T('看完需求后给出实现方案、工期和报价。', 'I review the request and reply with an approach, timeline and quote.')],
        [T('开发同步', 'Build'), T('开发过程中定期同步进度，有调整及时沟通。', 'I share progress regularly and we adjust as we go.')],
        [T('交付维护', 'Deliver'), T('交付成果，后续遇到问题可以继续找我。', 'You get the result, and I am still here if issues come up later.')]];
      tech.after(el('section', {className: 'preview-process'}, `<h2>${T('合作流程', 'How it works')}</h2><ol class="preview-process-list">${steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`));
    }    if (!wechat) return;
    const id = $('.wechat-id', wechat)?.textContent.trim() || 'mengzhishanghun';
    const btn = el('button', {type: 'button', className: 'preview-copy preview-mobile-only'}, T('复制微信号', 'Copy WeChat ID'));
    btn.onclick = async () => { try { await navigator.clipboard.writeText(id); } catch {} btn.textContent = T('已复制，去微信搜索添加', 'Copied — search it in WeChat'); setTimeout(() => btn.textContent = T('复制微信号', 'Copy WeChat ID'), 2400); };
    wechat.appendChild(btn);
    const emailCard = $('.email-card'), mail = $('.email', emailCard || document)?.textContent.trim();
    if (emailCard && mail && !$('.preview-copy', emailCard)) {
      const mb = el('button', {type: 'button', className: 'preview-copy'}, T('复制邮箱', 'Copy email'));
      mb.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(mail); } catch { ok = false; } mb.textContent = ok ? T('已复制邮箱', 'Email copied') : T('复制失败，请手动复制', 'Copy failed — select it manually'); setTimeout(() => mb.textContent = T('复制邮箱', 'Copy email'), 1800); };
      emailCard.appendChild(mb);
    }    wechat.appendChild(el('p', {className: 'preview-hint preview-mobile-only'}, T('或长按保存二维码，在微信扫一扫里从相册选取', 'Or long-press to save the code and scan it from your album in WeChat')));
  };

  // ---------- 列表页：“共 N 件”移到标题右侧（元素本身搬过去，原脚本照常更新计数） ----------
  const listStatus = () => {
    const status = $('.content-filter-status'), title = $('.gallery-page .list-page-title');
    if (!status || !title) return;
    const row = el('div', {className: 'preview-title-row'}), copy = el('span', {className: 'preview-count'});
    title.parentNode.insertBefore(row, title); row.append(title, copy);
    const sync = () => copy.textContent = status.textContent.trim();
    sync(); new MutationObserver(sync).observe(status, {childList: true, characterData: true, subtree: true});
    status.classList.add('preview-moved');
  };

  // ---------- 手机顶部：显示当前栏目（页眉跨页保留，每次换页按当前栏目重写） ----------
  const placeHere = () => {
    $('.preview-here')?.remove();
    const here = $('#main-navigation a[aria-current]'), brand = $('.site-header .brand');
    if (!here || !brand || /^(首页|Home)$/.test(here.textContent.trim())) return;
    const tag = el('span', {className: 'preview-here'}, here.textContent.trim()); tag.setAttribute('aria-hidden', 'true'); tag.style.setProperty('--brand-w', brand.offsetWidth + 'px'); brand.after(tag);
  };

  // ---------- 页脚：座右铭 + 加微信 + 赞赏，三块横排（页脚跨页保留，只建一次） ----------
  const footer = () => {
    const legal = $('.site-footer .legal-footer');
    if (!legal || $('.preview-footer')) return;
    const b = base(), ext = 'target="_blank" rel="noopener noreferrer"', wx = 'mengzhishanghun';
    // 二维码套站点自带的图片查看器（a[data-media-image][data-media-qr]），点击放大
    const qr = (src, alt, size, cls = '') => `<a class="pf-qr-link" href="${src}" data-astro-reload data-media-image data-media-qr data-media-src="${src}" data-media-alt="${alt}" data-media-width="${size}" data-media-height="${size}" aria-label="${T('放大查看图片：', 'Enlarge: ')}${alt}"><img class="pf-qr ${cls}" src="${src}" alt="${alt}" loading="lazy" decoding="async" width="96" height="96"></a>`;
    const box = el('div', {className: 'shell preview-footer'}, `
      <section class="pf-intro">
        <p class="pf-motto">${T('所有复杂，皆可封装；<br>所有重复，皆可自动化。', 'All complexity can be encapsulated;<br>all repetition can be automated.')}</p>
      </section>
      <section class="pf-follow"><h4>${T('关注我', 'Follow')}</h4><nav class="pf-social" aria-label="${T('社交账号', 'Social')}"><a href="https://github.com/mengzhishanghun" ${ext}>GitHub</a><a href="https://space.bilibili.com/189167598" ${ext}>${T('B站', 'Bilibili')}</a><a href="https://www.xiaohongshu.com/user/profile/5fdc77320000000001005771" ${ext}>${T('小红书', 'Xiaohongshu')}</a></nav></section>
      <section class="pf-card pf-contact">
        <div class="pf-pay">${qr('/assets/contact/wechat-personal-qr.webp', T('小毛的个人微信二维码', 'WeChat QR code'), 730)}<small>${T('个人微信', 'WeChat')}</small></div>
        <div class="pf-card-text">
          <h4>${T('加微信聊需求', 'Talk on WeChat')}</h4>
          <span>${T('微信', 'WeChat')} <button type="button" class="pf-copy" title="${T('点击复制微信号', 'Copy')}">${wx}</button><small class="pf-copied" role="status" aria-live="polite"></small></span>
          <span>${T('邮箱', 'Email')} <a class="pf-mail pf-val" href="mailto:mzsh.me@icloud.com">mzsh.me@icloud.com</a></span>
          <a class="pf-more" href="${b}/contact/">${T('了解详情 →', 'Learn more →')}</a>
        </div>
      </section>
      <section class="pf-card pf-support">
        <div class="pf-pay">${qr('/assets/support/wechat-pay-qr.webp', T('微信支付收款码', 'WeChat Pay QR'), 424)}<small>${T('微信', 'WeChat')}</small></div>
        <div class="pf-pay">${qr('/assets/support/alipay-qr.webp', T('支付宝收款码', 'Alipay QR'), 664)}<small>${T('支付宝', 'Alipay')}</small></div>
        <div class="pf-card-text">
          <h4>${T('支持创作', 'Support my work')}</h4>
          <span>${T('觉得有用，随手赞赏', 'If something helped you')}</span>
          <a class="pf-val" href="https://github.com/sponsors/mengzhishanghun" ${ext}>GitHub Sponsors ↗</a>
          <a class="pf-more" href="${b}/support/">${T('了解详情 →', 'Learn more →')}</a>
        </div>
      </section>`);
    const copy = $('.pf-copy', box);
    const tip = $('.pf-copied', box); copy.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(wx); } catch { ok = false; } tip.textContent = ok ? T('已复制', 'Copied') : T('复制失败，请手动复制', 'Copy failed'); clearTimeout(tip._t); tip._t = setTimeout(() => tip.textContent = '', 1800); };
    $('.site-footer').insertBefore(box, legal);
  };

  // ---------- 赞赏页：手机上给二维码加说明 ----------
  const payHints = () => { const g = $('.payment-grid'); if (g) g.after(el('p', {className: 'preview-hint preview-mobile-only preview-pay-hint'}, T('长按二维码保存，再到微信或支付宝的扫一扫里从相册选取。', 'Long-press a code to save it, then scan it from your album in WeChat or Alipay.'))); };
  // 每个页面只执行一次：换页后 body 是新的，标记随之清空
  const initPage = () => {
    if (document.body.dataset.previewInit) return;
    document.body.dataset.previewInit = '1';
    zh = (document.documentElement.lang || '').startsWith('zh');
    [home, features, docSheets, thumbs, contact, listStatus, placeHere, footer, payHints].forEach(f => { try { f(); } catch (e) { console.error('[preview]', f.name, e); } });
  };
  initPage();
  document.addEventListener('astro:page-load', initPage);
  addEventListener('load', placeHere);
})();


// ===================== 2026-12 新风格：顶栏按钮、语言下拉、页脚引导 =====================
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const zh = () => (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const T = (a, b) => zh() ? a : b;
  const base = () => zh() ? '/zh' : '/en';
  // 页面类型按网址判断
  const kind = () => {
    const p = location.pathname.replace(/^\/(zh|en)(?=\/)/, '').replace(/index\.html$/, '');
    if (/^\/works\/[^/]+\/docs\//.test(p)) return 'docs';
    const m = p.match(/^\/(works|cases|blog)\/([^/]+\/)?$/);
    if (m) return m[2] ? {works: 'work', cases: 'case', blog: 'post'}[m[1]] : m[1];
    if (/^\/contact\//.test(p)) return 'contact';
    if (/^\/support\//.test(p)) return 'support';
    return 'home';
  };
  const MAIL = 'mzsh.me@icloud.com';
  const wxId = () => $('.wechat-id')?.textContent.trim() || 'mengzhishanghun';
  const copyTo = async (btn, text) => { const old = btn.textContent; let ok = true; try { await navigator.clipboard.writeText(text); } catch { ok = false; } btn.textContent = ok ? T('已复制', 'Copied') : T('复制失败', 'Copy failed'); setTimeout(() => btn.textContent = old, 1600); };
  const mk = (tag, props) => Object.assign(document.createElement(tag), props);

  const header = () => {
    const nav = $('#main-navigation'), act = $('.site-header .header-actions');
    if (!nav || !act) return;
    // 联系、赞赏在桌面端改为右侧按钮，手机菜单里仍保留
    $$('a', nav).forEach(a => { if (/\/(contact|support)\/$/.test(new URL(a.href, location.href).pathname)) a.classList.add('nx-hide'); });
    $$('.nx-head-btn', act).forEach(n => n.remove());
    const k = kind();
    const c = mk('a', {className: 'nx-btn b nx-head-btn', href: base() + '/contact/', textContent: T('联系合作', 'Contact')});
    const s = mk('a', {className: 'nx-btn o nx-head-btn', href: base() + '/support/', textContent: T('支持创作', 'Support')});
    if (k === 'contact') c.setAttribute('aria-current', 'page');
    if (k === 'support') s.setAttribute('aria-current', 'page');
    act.append(c, s);
    const src = $('.site-language-switch', act), sel = src && $('select', src);
    if (!sel || $('.nx-lng', act)) return;
    src.classList.add('nx-lng-src');
    const box = mk('div', {className: 'nx-lng'});
    const sub = o => /^zh/i.test(o.value) || /中文/.test(o.text) ? '简体中文' : o.text;
    box.innerHTML = `<button type="button" class="nx-lng-b" aria-haspopup="true" aria-expanded="false" aria-label="${T('切换语言', 'Change language')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span></span><svg class="car" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="nx-lng-m" role="menu"></div>`;
    $('.nx-lng-b span', box).textContent = sel.options[sel.selectedIndex]?.text || '';
    const menu = $('.nx-lng-m', box);
    [...sel.options].forEach((o, i) => {
      const it = mk('button', {type: 'button'});
      it.setAttribute('role', 'menuitemradio'); it.setAttribute('aria-checked', String(i === sel.selectedIndex));
      it.innerHTML = '<b></b><small></small><i aria-hidden="true">✓</i>';
      $('b', it).textContent = o.text; $('small', it).textContent = sub(o);
      it.onclick = () => { close(); if (i === sel.selectedIndex) return; sel.selectedIndex = i; sel.dispatchEvent(new Event('change', {bubbles: true})); };
      menu.appendChild(it);
    });
    act.insertBefore(box, act.firstChild);
    const b = $('.nx-lng-b', box);
    function close() { box.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
    b.onclick = e => { e.stopPropagation(); const o = !box.classList.contains('open'); box.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); };
    document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); b.focus(); } });
  };

  // 每页页脚引导：[中文标题, 中文说明], [英文标题, 英文说明], 按钮
  // 按钮：['contact', 中, 英] 联系页；['list', 中, 英, 路径] 站内；['ext', 中, 英, 网址] 外链；['mail'] / ['wx'] 复制
  const FC = {
    home: [['有 UE 项目要做？', '游戏、仿真、数字人、插件定制，聊聊需求，不收费。'], ['Have a UE project?', 'Games, simulation, digital humans, custom plugins. Talking it through is free.'], [['contact'], ['mail']]],
    cases: [['有类似的项目？', '仿真、数字人、动捕、展陈，完整项目或单个功能模块都可以聊。'], ['Working on something similar?', 'Simulation, digital humans, motion capture, exhibitions: a full project or a single module.'], [['contact', '聊聊你的项目', 'Talk about your project'], ['wx']]],
    case: [['有类似的项目？', '驾驶、飞行、运动平台、多屏仿真，完整项目或单个模块都可以聊。'], ['Working on something similar?', 'Driving, flight, motion platforms, multi-screen simulation: a full project or a single module.'], [['contact', '聊聊你的项目', 'Talk about your project'], ['list', '更多案例', 'More projects', '/cases/']]],
    works: [['需要定制插件？', '现有插件改造、新功能定制、版本迁移；买过的插件，售后也直接找我。'], ['Need a custom plugin?', 'Changes to existing plugins, new features, engine upgrades. Support for purchased plugins too.'], [['contact'], ['mail']]],
    work: [['想要不一样的功能？', '插件改造、新增工具、适配其他引擎版本，都可以定制。'], ['Need something different?', 'Plugin changes, new tools, other engine versions: all can be customized.'], [['contact'], ['list', '看看其他作品', 'More works', '/works/']]],
    docs: [['文档里没找到答案？', '把报错、引擎版本和操作步骤发给我，买过的插件直接售后。'], ['Not in the docs?', 'Send me the error, engine version and steps. Purchased plugins get direct support.'], [['contact', '联系我', 'Contact me'], ['mail']]],
    blog: [['遇到类似的问题？', '文章没覆盖到的情况，把报错和工程情况发给我。'], ['Running into something similar?', 'If the posts do not cover it, send me the error and project details.'], [['contact', '发给我看看', 'Send it to me'], ['mail']]],
    post: [['遇到类似的问题？', '文章没覆盖到的情况，把报错和工程情况发给我。'], ['Running into something similar?', 'If the post does not cover it, send me the error and project details.'], [['contact', '发给我看看', 'Send it to me'], ['list', '更多文章', 'More posts', '/blog/']]],
    contact: [['想先看看我做过什么？', '过往的项目案例和在售插件，看完再决定怎么合作。'], ['Want to see my work first?', 'Past projects and published plugins, then decide how to work together.'], [['list', '查看案例', 'See projects', '/cases/'], ['list', '查看作品', 'See works', '/works/']]],
    support: [['喜欢这些内容？', '文章和工具会持续更新，关注一下，更新第一时间能看到。'], ['Like what you see?', 'Posts and tools keep coming. Follow along for updates.'], [['ext', 'B站关注 ↗', 'Bilibili ↗', 'https://space.bilibili.com/189167598'], ['ext', 'GitHub 关注 ↗', 'GitHub ↗', 'https://github.com/mengzhishanghun']]]
  };
  const footer = () => {
    const ft = $('.site-footer'), legal = ft && $('.legal-footer', ft);
    if (!legal) return;
    $('.nx-fcta', ft)?.remove();
    const [zhT, enT, btns] = FC[kind()] || FC.home, [h, p] = zh() ? zhT : enT;
    const box = mk('div', {className: 'shell nx-fcta'});
    box.innerHTML = '<div><h2></h2><p></p></div><div class="nx-cta"></div>';
    $('h2', box).textContent = h; $('p', box).textContent = p;
    const row = $('.nx-cta', box);
    btns.forEach(([t, a, b, href], i) => {
      let n;
      if (t === 'contact') n = mk('a', {href: base() + '/contact/', textContent: a ? T(a, b) : T('联系合作', 'Contact me')});
      else if (t === 'list') n = mk('a', {href: base() + href, textContent: T(a, b)});
      else if (t === 'ext') n = mk('a', {href, textContent: T(a, b), target: '_blank', rel: 'noopener noreferrer'});
      else { n = mk('button', {type: 'button', textContent: t === 'mail' ? T('复制邮箱', 'Copy email') : T('复制微信号', 'Copy WeChat ID')}); n.onclick = () => copyTo(n, t === 'mail' ? MAIL : wxId()); }
      n.className = 'nx-btn ' + (i ? 'g' : 'b');
      row.appendChild(n);
    });
    ft.insertBefore(box, legal);
    const first = legal.firstElementChild;
    if (first && first.tagName === 'SPAN' && /^©\s*MZSH$/.test(first.textContent.trim())) first.textContent = '© 2026 MZSH';
  };

  const init = () => [header, footer].forEach(f => { try { f(); } catch (e) { console.error('[nx]', e); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('astro:page-load', init);
})();

// ===================== 2026-12 新风格：作品详情标题区（状态、规格行、按钮文案） =====================
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const zh = () => (document.documentElement.lang || '').toLowerCase().startsWith('zh');
  const T = (a, b) => zh() ? a : b;
  const GH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  const workHero = () => {
    const hero = $('.work-information-card');
    if (!hero || hero.dataset.nx) return;
    hero.dataset.nx = '1';
    const prim = $('.work-action-primary', hero), href = prim?.href || '';
    const isGh = /github\.com/i.test(href), isFab = /fab\.com/i.test(href);
    const tags = $('.work-card-tags', hero);
    if (tags && (isGh || isFab)) {
      const li = document.createElement('li');
      li.className = 'nx-st' + (isGh ? ' gh' : '');
      li.innerHTML = isGh ? GH + '<span></span>' : '<span></span>';
      li.lastChild.textContent = isGh ? T('GitHub 开源', 'Open source on GitHub') : T('Fab 在售', 'On Fab');
      tags.insertBefore(li, tags.firstChild);
    }
    if (prim && isFab) prim.textContent = T('在 Fab 购买 ↗', 'Buy on Fab ↗');
    if (prim && isGh) prim.textContent = T('GitHub 查看源码 ↗', 'View source on GitHub ↗');
    const docs = [...hero.querySelectorAll('.work-action')].find(a => a !== prim && /\/docs\//.test(a.getAttribute('href') || ''));
    if (docs) docs.textContent = T('使用文档', 'Docs');
    // 规格行：只取正文里能确定的信息（支持的引擎版本范围、工具数量）
    const prose = $('.master-panel .prose');
    if (!prose || !tags) return;
    const spec = [];
    const cell = [...prose.querySelectorAll('th,td')].map(c => c.textContent.trim()).filter(t => /^UE\s?5\.\d$/.test(t)).map(t => +t.split('.')[1]);
    if (cell.length) { const lo = Math.min(...cell), hi = Math.max(...cell); spec.push(lo === hi ? `UE 5.${lo}` : `UE 5.${lo} – 5.${hi}`); }
    if (!spec.length) return;
    const p = document.createElement('p'); p.className = 'nx-spec';
    spec.forEach((s, i) => { if (i) p.appendChild(document.createElement('i')); const sp = document.createElement('span'); sp.textContent = s; p.appendChild(sp); });
    tags.after(p);
  };
  const init = () => { try { workHero(); } catch (e) { console.error('[nx]', e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('astro:page-load', init);
})();
