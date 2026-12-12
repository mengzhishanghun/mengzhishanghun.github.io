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
