(() => {
  const domains = ['mzsh.me', 'mengzhishanghun.github.io'];
  if (!domains.includes(window.location.hostname)) return;
  // 自动化浏览器不统计
  if (window.navigator?.webdriver) return;
  // 站长排除：网址带 #notrack 后本浏览器不再统计，#track 恢复
  try {
    const storage = window.localStorage;
    if (window.location.hash === '#notrack') storage.setItem('umami.disabled', '1');
    else if (window.location.hash === '#track') storage.removeItem('umami.disabled');
    if (storage.getItem('umami.disabled')) return;
  } catch {}
  if (window.__mzshAnalytics) return;
  window.__mzshAnalytics = true;

  const website = document.currentScript?.dataset.websiteId;
  if (!website) return;

  const maxPending = 32;
  const pending = [];
  let lastUrl = '';
  let ready = false;
  let failed = false;
  let sending = false;
  // 首次真人输入前只排队不上报；scroll 可由脚本滚动触发，不算真人
  let human = false;
  const humanEvents = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];
  const listenerOptions = { capture: true, passive: true };

  function cleanUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(value, window.location.href);
      return url.origin + url.pathname;
    } catch {
      return '';
    }
  }

  async function flush() {
    if (sending || !ready || failed || !human) return;
    sending = true;
    try {
      while (pending.length) {
        if (typeof window.umami?.track !== 'function') throw new Error('Umami unavailable');
        const event = pending.shift();
        // 函数形式会合并 Umami 默认载荷，保留屏幕与语言
        await window.umami.track(props => ({ ...props, ...event }));
      }
    } catch {
      pending.length = 0;
      failed = true;
    } finally {
      sending = false;
    }
  }

  function recordPage() {
    if (failed) return;
    const url = cleanUrl(window.location.href);
    if (!url || url === lastUrl) return;
    // 首次上报优先用平台短链接留下的来源（只用一次）
    let source = '';
    if (!lastUrl) {
      try {
        source = cleanUrl(window.sessionStorage.getItem('mzsh-source'));
        window.sessionStorage.removeItem('mzsh-source');
      } catch {}
    }
    const referrer = lastUrl || source || cleanUrl(document.referrer);
    lastUrl = url;
    if (pending.length === maxPending) pending.shift();
    pending.push({ website, url, title: document.title, referrer });
    void flush();
  }

  function markHuman(event) {
    // 脚本派发的合成事件不算真人
    if (human || event?.isTrusted === false) return;
    human = true;
    for (const type of humanEvents) window.removeEventListener(type, markHuman, listenerOptions);
    void flush();
  }

  for (const type of humanEvents) window.addEventListener(type, markHuman, listenerOptions);
  document.addEventListener('astro:page-load', recordPage);
  recordPage();
  if (window.umami?.track) {
    ready = true;
    void flush();
    return;
  }
  try {
    const trackerScript = document.createElement('script');
    trackerScript.src = 'https://stats.mzsh.me/script.js';
    trackerScript.dataset.websiteId = website;
    trackerScript.dataset.autoTrack = 'false';
    trackerScript.dataset.domains = domains.join(',');
    trackerScript.dataset.excludeSearch = 'true';
    trackerScript.dataset.excludeHash = 'true';
    trackerScript.addEventListener('load', () => {
      ready = true;
      void flush();
    }, { once: true });
    trackerScript.addEventListener('error', () => {
      failed = true;
      pending.length = 0;
    }, { once: true });
    document.head.appendChild(trackerScript);
  } catch {
    failed = true;
    pending.length = 0;
  }
})();
