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
  // 确认真人前的页面存在本标签页，跨页保留，确认后按原打开时间补报
  const pendingKey = 'mzsh-analytics-pending';
  const humanKey = 'mzsh-analytics-human';
  // 新标签页会复制 sessionStorage，已上报的记录在 localStorage 登记，避免两个标签页重复上报
  const sentKey = 'mzsh-analytics-sent';
  const maxSent = 64;
  const pendingMaxAge = 30 * 60;
  const now = () => Math.floor(Date.now() / 1000);
  let session = null;
  try { session = window.sessionStorage ?? null; } catch {}
  const pending = loadPending();
  let lastUrl = '';
  let ready = false;
  let failed = false;
  let sending = false;
  // 首次真人输入前只排队不上报；scroll 可由脚本滚动触发，不算真人
  let human = false;
  try { human = session?.getItem(humanKey) === '1'; } catch {}

  function loadPending() {
    try {
      const saved = JSON.parse(session?.getItem(pendingKey) || '[]');
      if (!Array.isArray(saved)) return [];
      const oldest = now() - pendingMaxAge;
      return saved.filter(item => item && typeof item.key === 'string' && item.event?.website === website &&
        typeof item.event.url === 'string' && Number.isInteger(item.event.timestamp) && item.event.timestamp >= oldest).slice(-maxPending);
    } catch {
      return [];
    }
  }

  function savePending() {
    try {
      if (pending.length) session?.setItem(pendingKey, JSON.stringify(pending));
      else session?.removeItem(pendingKey);
    } catch {}
  }

  // 返回 false 表示别的标签页已上报过这条
  function claim(key) {
    try {
      const storage = window.localStorage;
      const sent = JSON.parse(storage.getItem(sentKey) || '[]');
      const list = Array.isArray(sent) ? sent : [];
      if (list.includes(key)) return false;
      list.push(key);
      storage.setItem(sentKey, JSON.stringify(list.slice(-maxSent)));
    } catch {}
    return true;
  }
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
        const { key, event } = pending[0];
        // 函数形式会合并 Umami 默认载荷，保留屏幕与语言；timestamp 让补报记录保留页面打开时间
        if (claim(key)) await window.umami.track(props => ({ ...props, ...event }));
        pending.shift();
        savePending();
      }
    } catch {
      pending.length = 0;
      savePending();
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
    const timestamp = now();
    pending.push({ key: `${timestamp}-${Math.random().toString(36).slice(2, 10)}`, event: { website, url, title: document.title, referrer, timestamp } });
    savePending();
    void flush();
  }

  function markHuman(event) {
    // 脚本派发的合成事件不算真人
    if (human || event?.isTrusted === false) return;
    human = true;
    try { session?.setItem(humanKey, '1'); } catch {}
    for (const type of humanEvents) window.removeEventListener(type, markHuman, listenerOptions);
    void flush();
  }

  if (!human) for (const type of humanEvents) window.addEventListener(type, markHuman, listenerOptions);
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
      savePending();
    }, { once: true });
    document.head.appendChild(trackerScript);
  } catch {
    failed = true;
    pending.length = 0;
    savePending();
  }
})();
