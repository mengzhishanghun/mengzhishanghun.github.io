import { $, $$, download, el, fill, onFiles, say, t } from 'tools/page';
import { answered, bankStats, check, clampClear, exportBank, letter, mergeBank, newRecord, nextRecord, optionOrder, pickQuestions, readBank, readJson, replaceBank, syncBank, types, uniqueName } from 'tools/quiz';

const app = $('.app'), stage = $('[data-stage]'), panel = $('[data-panel]'), input = $('[data-input]');
const modes = ['order', 'random', 'wrong', 'exam', 'star'];
// view 是当前画面；bank 是打开的题库；queue 是等待检查的导入内容；paste 是还没导入的粘贴内容；keys 是当前题目的按键动作。
let banks = [], db = null, view = { name: 'home' }, bank = null, queue = [], paste = '', category = '', timer = 0, draft = 0, keys = {};

/* 保存 */
const wait = (request) => new Promise((done, fail) => { request.onsuccess = () => done(request.result); request.onerror = () => fail(request.error); });
async function openStore() {
  try {
    const open = indexedDB.open('mzsh-question-bank', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('banks', { keyPath: 'id' });
    db = await wait(open);
  } catch (_) { say(t.noStore, true); }
}
const table = (mode) => db.transaction('banks', mode).objectStore('banks');
async function load() {
  if (db) try { banks = await wait(table('readonly').getAll()); } catch (_) { say(t.noStore, true); }
  // 早期试用时存下的题库：去掉不再支持的题型，补上打乱选项的设置。
  for (const b of banks) { b.questions = b.questions.filter((q) => types.includes(q.type)); b.shuffle ??= true; }
  banks.sort((a, b) => b.used - a.used);
}
let saving = Promise.resolve();
function save(b = bank) {
  clearTimeout(draft); draft = 0; b.used = Date.now();
  if (!banks.includes(b)) banks.unshift(b);
  if (!db) return saving;
  return saving = saving.then(async () => {
    const store = table('readwrite'), now = await wait(store.get(b.id));
    if (!now && b.rev) { banks = banks.filter((x) => x !== b); if (bank === b) { go('home', {}, true); say(t.gone, true); } return; }
    // 另一个标签页改过同一个题库时，先把那边较新的记录并进来。
    if (now && now.rev !== b.rev) syncBank(b, now);
    b.rev = (now?.rev || 0) + 1; await wait(store.put(b));
  }).catch(() => say(t.saveFailed, true));
}
function saveSoon() { const b = bank; clearTimeout(draft); draft = setTimeout(() => { draft = 0; if (banks.includes(b)) save(b); }, 400); }
async function removeBank(b) {
  if (!confirm(fill(t.confirmRemove, { name: b.name }))) return;
  const before = banks; banks = banks.filter((x) => x !== b);
  if (db) try { await saving; await wait(table('readwrite').delete(b.id)); } catch (_) { banks = before; say(t.saveFailed, true); return; }
  if (view.name === 'home') draw(); else if (bank === b) up('home');
}

/* 画面切换：浏览器的后退键可以逐级返回 */
const session = () => bank?.sessions[view.mode];
const screens = { home: drawHome, update: drawUpdate, import: drawImport, bank: drawBank, quiz: drawQuiz, result: drawResult };
function draw() {
  clearInterval(timer); app.dataset.view = view.name;
  const [left, right] = screens[view.name]();
  stage.replaceChildren(...left.filter(Boolean)); panel.replaceChildren(...right.filter(Boolean));
}
const toTop = () => { if (stage.getBoundingClientRect().top < 0) app.scrollIntoView(); };
function go(name, extra = {}, replace = false) {
  view = { name, id: bank?.id, from: replace ? view.from : view.name, ...extra };
  history[replace ? 'replaceState' : 'pushState'](view, ''); say(''); draw(); toTop();
}
// 返回上一级：从那里进来的就后退，不在历史里多留一条。
const up = (name) => view.from === name ? history.back() : go(name, {}, true);
function restoreView(state) {
  view = state?.name in screens ? state : { name: 'home' }; bank = banks.find((b) => b.id === view.id) || null;
  const lost = view.name === 'import' ? !queue.length : view.name !== 'home' && (!bank || !['bank', 'update'].includes(view.name) && !session());
  if (lost) { view = bank ? { name: 'bank', id: bank.id } : { name: 'home' }; history.replaceState(view, ''); }
  draw();
}

/* 小部件 */
const button = (text, onclick, className = 'btn btn-g', extra = {}) => el('button', { type: 'button', className, onclick, ...extra }, text);
const main = (text, onclick, extra) => button(text, onclick, 'btn btn-b wide', extra);
const p = (text, className = 'tip') => el('p', { className }, text);
const section = (title, ...children) => el('div', {}, el('h2', {}, title), ...children);
const rows = (list) => el('div', { className: 'kv' }, ...list.map(([k, v]) => el('div', {}, el('span', {}, k), el('b', {}, String(v)))));
const field = (label, control) => el('div', { className: 'fld' }, el('label', {}, label, control));
const number = (value, min, max, onchange) => el('input', { type: 'number', inputMode: 'numeric', min, max, value, onchange });
const bar = (title, sub, ...tools) => el('div', { className: 'tb' }, el('span', { className: 'fn' }, title, el('small', {}, sub)), ...tools);
const line = (title, sub, side, bad, onclick) => { const row = button('', onclick, 'qb-b'); row.append(el('span', { className: 'qb-bn' }, el('b', {}, title), el('small', {}, sub)), el('span', { className: 'qb-bw' + (bad ? ' bad' : '') }, side)); return row; };
const percent = (right, total) => total ? Math.round(right / total * 100) + '%' : '—';
const two = (n) => String(n).padStart(2, '0');
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); };
const day = (time) => new Date(time).toLocaleDateString(document.documentElement.lang);
// order 是选项的显示顺序，字母按显示的位置写。
const answerText = (q, order = q.options?.map((_, i) => i)) => q.options ? order.flatMap((v, i) => q.answer.includes(v) ? `${letter(i)}. ${q.options[v]}` : []).join('\n') : q.answer ? t.yes : t.no;
// 列表很长时先显示一部分。
function longList(items, row, size) {
  const more = button('', () => add(), 'lk qb-more'), box = el('div', { className: 'qb-l' }, more); let at = 0;
  const add = () => { more.before(...items.slice(at, at += size).map(row)); more.hidden = at >= items.length; more.textContent = fill(t.more, { n: items.length - at }); };
  add(); return box;
}
async function copy(text, done) { try { await navigator.clipboard.writeText(text); say(done); } catch (_) { say(t.copyFailed, true); } }
// 复制的就是页面下方“格式说明”里的那一段。
function copyFormat() { const pre = $('.t-help pre'); copy((pre.querySelector('code') || pre).textContent.trim(), t.formatCopied); }

const icon = (name) => $(`[data-icon=${name}]`).content.cloneNode(true);
// 选文件、拖入和粘贴，导入和更新共用。
function picker(text) {
  const drop = button('', () => input.click(), 'drop'), area = el('textarea', { className: 'qb-t', rows: 5, placeholder: t.pasteHint, value: paste, oninput: () => { paste = area.value; } });
  drop.append(icon('up'), el('span', {}, text));
  return [drop, el('div', { className: 'qb-p' }, field(t.paste, area), button(t.pasteGo, () => paste.trim() ? addTexts([[paste, '']]) : say(t.pasteEmpty, true)))];
}
const toHome = () => button(t.back, () => up('home'));

/* 首页 */
function bankRow(b) {
  const s = bankStats(b), remove = button('', () => removeBank(b), 'btn btn-g', { title: t.remove, 'aria-label': fill(t.removeOne, { name: b.name }) }); remove.append(icon('trash'));
  const row = el('div', { className: 'qb-i' }, line(b.name, fill(t.bankLine, { total: s.total, done: s.done }), s.wrong ? fill(t.wrongLine, { n: s.wrong }) : '', true, () => { bank = b; category = ''; go('bank'); }),
    button(t.update, () => { bank = b; go('update'); }, 'btn btn-g', { 'aria-label': fill(t.updateOne, { name: b.name }) }), remove);
  // 文件拖到这一行上就是更新这个题库。这里只要拖放，所以给一个空的事件对象代替文件选择框。
  onFiles(row, new EventTarget(), [], (files) => addFiles(files, b.id));
  row.addEventListener('dragover', () => stage.classList.remove('over'));
  return row;
}
function drawHome() {
  bank = null;
  const list = banks.map(bankRow);
  return [
    [list.length ? bar(t.banks, fill(t.bankCount, { n: list.length })) : null, list.length ? el('div', { className: 'qb-l' }, ...list) : null, ...picker(t.drop)],
    [section(t.first, el('ol', { className: 'qb-s' }, ...t.steps.map((s) => el('li', {}, s)))), p(t.keep, 'note'), list.length ? p(t.updateHint, 'note') : null,
      el('div', { className: 'act md-a' }, main(t.copyFormat, copyFormat), list.length ? null : button(t.trySample, () => addTexts([[JSON.stringify(t.sample), '']])))],
  ];
}

/* 更新：先选新内容，再到检查画面确认 */
function drawUpdate() {
  return [[bar(fill(t.updateTitle, { name: bank.name }), '', toHome()), ...picker(t.updateDrop)], [section(t.update, p(t.updateTip))]];
}

/* 导入 */
// 正在更新某个题库时，新选的内容也用来更新它。
const updating = () => view.name === 'update' ? bank.id : view.name === 'import' ? queue[0]?.into : undefined;
async function addFiles(files, into = updating()) {
  const read = [], bad = [];
  for (const file of files) {
    if (file.size > 30e6) { bad.push(fill(t.tooBig, { name: file.name })); continue; }
    try { read.push([await file.text(), file.name.replace(/\.[^.]+$/, '')]); } catch (_) { bad.push(fill(t.unreadable, { name: file.name })); }
  }
  addTexts(read, bad, into);
}
function addTexts(list, bad = [], into = updating()) {
  // 上次没确认的内容不再保留，以免混进这一次。
  if (view.name !== 'import') queue = [];
  for (const [text, name] of list) {
    const data = readJson(text), result = data ? readBank(data) : { error: 'json' };
    if (result.error) bad.push(name ? fill(t.fileError, { name, text: t.fileErrors[result.error] }) : t.fileErrors[result.error]); else queue.push({ ...result, name: result.name || name.slice(0, 60) || t.untitled, into, more: queue.some((one) => one.into === into) });
  }
  if (draft) save();
  if (queue.length) go('import', {}, ['import', 'update'].includes(view.name));
  if (bad.length) say(bad.join(' '), true);
}
function nextImport() { queue.shift(); if (queue.length) go('import', {}, true); else { paste = ''; go(bank ? 'bank' : 'home', {}, true); } }
// 导入总是新建题库；从题库的“更新”进来时，item.into 是要更新的题库。
function drawImport() {
  const item = queue[0], into = banks.find((b) => b.id === item.into), names = banks.map((b) => b.name), ids = new Set(into?.questions.map((q) => q.id));
  const total = item.questions.length, same = item.questions.filter((q) => ids.has(q.id)).length, gone = ids.size - same;
  const name = el('input', { type: 'text', maxLength: 60, value: uniqueName(item.name, names), oninput: () => { item.name = name.value; } });
  // 一次选了几份文件时，后面几份默认接着加，不去掉前一份的题。
  const mode = el('select', {}, el('option', { value: '' }, t.useNew), el('option', { value: 'keep', selected: !!item.more }, t.keepOld));
  const start = () => {
    const replace = into && !mode.value;
    if (into) { bank = into; (replace ? replaceBank : mergeBank)(into, item); }
    else bank = { id: Date.now().toString(36) + Math.random().toString(36).slice(2), rev: 0, name: uniqueName(name.value.trim() || t.untitled, names), questions: item.questions, exams: item.exams, clear: item.clear, shuffle: item.shuffle, sessions: {}, backup: 0, since: 0 };
    category = ''; save(); navigator.storage?.persist?.().catch(() => {}); nextImport();
    say(into ? fill(t.updated, { added: total - same, same, gone: replace ? gone : 0 }) : fill(t.imported, { n: total }));
  };
  const problems = item.problems.map((one) => ({ ...one, text: fill(t.problems[one.code], { other: one.other }) }));
  const report = () => copy([t.reportHead, ...problems.map((one) => fill(t.reportLine, { n: one.n, text: one.text, question: one.question.slice(0, 80) }))].join('\n'), t.reportCopied);
  const kinds = types.map((k) => [t.types[k], item.questions.filter((q) => q.type === k).length]).filter(([, n]) => n);
  return [
    [bar(into ? fill(t.updateTitle, { name: into.name }) : t.checkTitle, queue.length > 1 ? fill(t.queue, { n: queue.length - 1 }) : '', toHome()),
      problems.length ? el('div', { className: 'qb-e' }, el('div', { className: 'qb-eh' }, el('b', {}, fill(t.problemCount, { n: problems.length })), button(t.report, report, 'lk')), longList(problems, (one) => el('p', {}, el('b', {}, fill(t.nth, { n: one.n })), ' ' + one.text, el('small', {}, one.question)), 20)) : null,
      item.questions.length ? longList(item.questions, (q) => el('div', { className: 'qb-q' }, el('span', { className: 'qb-k' }, t.types[q.type]), el('div', {}, el('p', {}, q.question), el('p', { className: 'qb-a' }, answerText(q)))), 50) : p(t.noneOk, 'note w qb-in')],
    [section(t.summary, rows([[t.usable, item.questions.length], ...kinds, ...(item.hasRecords ? [[t.records, t.included]] : [])])),
      into ? section(t.update, rows([[t.addedCount, total - same], [t.sameCount, same], [t.goneCount, gone]]), field(t.updateMode, mode), same ? null : p(t.noneSame, 'note w'))
        : section(t.saveTo, field(t.name, name), names.includes(item.name) ? p(t.renamed) : null), item.hasRecords ? null : p(t.aiNote, 'note'),
      el('div', { className: 'act md-a' }, main(into ? t.doUpdate : t.doImport, start, { disabled: !item.questions.length }), button(into ? t.skipUpdate : t.skip, nextImport))],
  ];
}

/* 题库页 */
function begin(mode, { ids, size, minutes } = {}) {
  ids ||= pickQuestions(bank, mode, { category, size }); if (!ids.length) return;
  const old = bank.sessions[mode], start = Date.now();
  if (old && !old.done && Object.keys(old.answers).length && !confirm(t.confirmRestart)) return;
  const all = byId(), orders = Object.fromEntries(ids.map((id) => all.get(id)).filter((q) => q?.options).map((q) => [q.id, optionOrder(q, bank.shuffle)]));
  bank.sessions[mode] = { ids, orders, at: 0, answers: {}, category, start, end: minutes ? start + minutes * 60000 : 0, done: false };
  save(); go('quiz', { mode }, view.name !== 'bank');
}
function drawBank() {
  const s = bankStats(bank), names = [...new Set(bank.questions.map((q) => q.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!names.includes(category)) category = '';
  const setup = bank.setup || { size: 50, minutes: 60 };
  const cards = modes.map((mode) => {
    const n = pickQuestions(bank, mode, { category }).length, live = bank.sessions[mode], open = live && !live.done, [title, tip] = t.modes[mode];
    const box = el('div', { className: 'qb-c' }, el('b', {}, title), p(fill(tip, { n: bank.clear }))), actions = el('div', { className: 'qb-ca' }); let options = () => ({});
    if (mode === 'exam') {
      const size = number(Math.min(setup.size, n), 1, n, () => keep()), minutes = number(setup.minutes, 0, 600, () => keep());
      const keep = () => { bank.setup = { size: Math.max(1, Math.floor(+size.value) || 1), minutes: Math.max(0, Math.min(600, Math.floor(+minutes.value) || 0)) }; saveSoon(); return bank.setup; };
      options = keep; box.append(el('div', { className: 'qb-2' }, field(t.examSize, size), field(t.examTime, minutes)));
    }
    if (open) actions.append(button(fill(t.resume, { done: Object.values(live.answers).filter((a) => a.ok !== undefined || mode === 'exam').length, total: live.ids.length }), () => go('quiz', { mode }), 'btn btn-b'));
    actions.append(button(open ? t.restart : mode === 'exam' ? t.startExam : fill(t.start, { n }), () => begin(mode, options()), open ? 'btn btn-g' : 'btn btn-b', { disabled: !n }));
    box.append(actions); return box;
  });
  const pick = names.length ? el('select', { onchange: () => { category = pick.value; draw(); }, 'aria-label': t.category }, el('option', { value: '' }, t.allCategories), ...names.map((c) => el('option', { value: c, selected: c === category }, c))) : null;
  const name = el('input', { type: 'text', maxLength: 60, value: bank.name, onchange: () => { bank.name = name.value.trim() || bank.name; save(); draw(); } });
  const clear = number(bank.clear, 1, 10, () => { bank.clear = clampClear(clear.value); save(); draw(); });
  const mix = el('input', { type: 'checkbox', checked: bank.shuffle, onchange: () => { bank.shuffle = mix.checked; save(); } });
  const out = (full) => {
    const d = new Date(), file = bank.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_');
    download(new Blob([exportBank(bank, full)], { type: 'application/json' }), `${file}-${full ? `${t.fileFull}-${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}` : t.fileOnly}.json`);
    if (full) { bank.backup = Date.now(); bank.since = 0; save(); draw(); }
  };
  const reset = () => {
    if (!confirm(t.confirmReset)) return;
    for (const q of bank.questions) if (q.record?.star) q.record = { ...newRecord(), star: true, time: Date.now() }; else delete q.record;
    bank.exams = []; bank.sessions = {}; save(); draw();
  };
  return [
    [bar(bank.name, fill(t.bankLine, { total: s.total, done: s.done }), pick, toHome()), el('div', { className: 'qb-m' }, ...cards)],
    [section(t.stats, rows([[t.done, `${s.done} / ${s.total}`], [t.accuracy, percent(s.right, s.times)], [t.wrongBook, s.wrong], [t.starred, s.star]])),
      bank.exams.length ? section(t.history, rows(bank.exams.slice(-5).reverse().map((e) => [day(e.time), fill(t.score, { score: percent(e.right, e.total), right: e.right, total: e.total })]))) : null,
      section(t.settings, field(t.name, name), field(t.clear, clear), el('label', { className: 'sw' }, mix, t.shuffle), p(t.shuffleTip)),
      section(t.save, p(bank.backup ? fill(t.lastBackup, { day: day(bank.backup), n: bank.since }) : t.noBackup, bank.since >= 100 ? 'tip bad' : 'tip')),
      el('div', { className: 'act md-a' }, main(t.exportAll, () => out(true)), button(t.exportOnly, () => out(false)), el('div', { className: 'qb-d' }, button(t.reset, reset, 'lk'), button(t.remove, () => removeBank(bank), 'lk')))],
  ];
}

/* 做题 */
function grade(q, a, ok) {
  a.ok = ok; bank.since++; q.record = nextRecord(q.record, ok, bank.clear, Date.now());
}
const byId = () => new Map(bank.questions.map((q) => [q.id, q]));
const tally = (s) => { const list = s.ids.map((id) => s.answers[id]?.ok); return { right: list.filter((v) => v === true).length, wrong: list.filter((v) => v === false).length, open: list.filter((v) => v === undefined).length }; };
function finish(mode) {
  const s = bank.sessions[mode], all = byId(); if (s.done) return;
  s.done = true; s.used = Math.min(Date.now(), s.end || Infinity) - s.start;
  if (mode === 'exam') {
    for (const id of s.ids) {
      const q = all.get(id), a = s.answers[id] ||= {};
      // 没答的算错，但不进错题本。
      if (!q || !answered(q, a.value)) a.ok = false; else grade(q, a, check(q, a.value));
    }
    bank.exams = [...bank.exams, { time: s.start, total: s.ids.length, right: tally(s).right, used: s.used }].slice(-50);
  }
  save(); go('result', { mode }, true);
}
function drawQuiz() {
  const s = session(), all = byId(), mode = view.mode, exam = mode === 'exam' && !s.done, size = s.ids.length;
  s.at = Math.max(0, Math.min(s.at, size - 1));
  const q = all.get(s.ids[s.at]), a = s.answers[s.ids[s.at]] || {}, last = s.at === size - 1, locked = s.done || a.ok !== undefined;
  const put = () => { s.answers[q.id] = a; }, move = (to) => { s.at = to; save(); draw(); toTop(); }, result = () => go('result', { mode }, true);
  const settle = () => { put(); grade(q, a, check(q, a.value)); save(); draw(); };
  const submit = () => { const n = s.ids.filter((id) => !all.has(id) || !answered(all.get(id), s.answers[id]?.value)).length; if (confirm(n ? fill(t.confirmOpen, { n }) : t.confirmSubmit)) finish('exam'); };
  const next = () => {
    if (!last) return move(s.at + 1); if (s.done) return result(); if (exam) return submit();
    const { open } = tally(s); if (!open || confirm(fill(t.confirmEnd, { n: open }))) finish(mode);
  };
  keys = { enter: locked || exam ? next : null, left: () => s.at && move(s.at - 1), right: () => !last && move(s.at + 1), pick: null };
  const body = [], foot = [];
  if (!q) body.push(p(t.missing, 'note w'));
  else {
    body.push(el('div', { className: 'qb-h' }, el('span', { className: 'qb-k' }, t.types[q.type]), el('small', {}, q.category || '')), el('p', { className: 'qb-x', id: 'qb-x' }, q.question));
    const order = q.options && (s.orders?.[q.id] || q.options.map((_, i) => i)), values = order || [true, false], many = q.type === 'multiple', confirmed = many && !locked && !exam;
    const chosen = (v) => q.options ? !!a.value?.includes(v) : a.value === v, right = (v) => q.options ? q.answer.includes(v) : q.answer === v;
    keys.pick = (i) => {
      if (locked || i >= values.length) return; const v = values[i];
      a.value = many ? (chosen(v) ? a.value.filter((x) => x !== v) : [...(a.value || []), v]) : q.options ? [v] : v; put();
      if (exam || many) { saveSoon(); draw(); $$('.qb-o', stage)[i].focus({ preventScroll: true }); } else settle();
    };
    if (many) body.push(p(t.manyTip));
    body.push(el('div', { className: 'qb-os', role: 'group', 'aria-labelledby': 'qb-x' }, ...values.map((v, i) => {
      const mark = !locked ? '' : right(v) ? ' ok' : chosen(v) ? ' no' : '';
      return el('button', { type: 'button', className: 'qb-o' + (chosen(v) ? ' on' : '') + mark, onclick: () => keys.pick(i), disabled: locked, 'aria-pressed': chosen(v) }, el('i', {}, q.options ? letter(i) : v ? '✓' : '✕'), el('span', {}, q.options ? q.options[v] : v ? t.yes : t.no), mark ? el('em', {}, right(v) ? t.markRight : t.markWrong) : null);
    })));
    if (confirmed) { keys.enter = () => a.value?.length && settle(); foot.push(button(t.confirm, keys.enter, 'btn btn-b', { disabled: !a.value?.length })); }
    if (locked) {
      const skipped = !answered(q, a.value);
      body.push(el('div', { className: 'qb-r' + (a.ok === true ? ' ok' : a.ok === false ? ' no' : ''), role: 'status' }, el('b', {}, skipped ? t.skipped : a.ok ? t.right : t.wrong),
        a.ok ? null : el('p', {}, el('span', {}, t.answer), answerText(q, order))));
      if (q.explanation) body.push(el('div', { className: 'qb-r why', role: 'status' }, el('b', {}, t.explanation), el('p', {}, q.explanation)));
    }
  }
  if (exam && last) foot.push(button(t.submit, submit, 'btn btn-b')); else if (!q || locked || exam) foot.push(button(last ? t.seeResult : t.next, next, foot.length ? 'btn btn-g' : 'btn btn-b')); else if (!last) foot.unshift(button(t.later, () => move(s.at + 1)));
  const left = el('b', { className: 'qb-time', role: 'timer' });
  if (exam && s.end) { const tick = () => { const ms = s.end - Date.now(); left.textContent = clock(ms); left.classList.toggle('bad', ms < 60000); if (ms <= 0) { clearInterval(timer); finish('exam'); say(t.timeUp, true); } }; left.textContent = clock(s.end - Date.now()); timer = setInterval(tick, 250); }
  const star = q && button(q.record?.star ? '★ ' + t.starredOne : '☆ ' + t.star, () => { const on = !q.record?.star; q.record = { ...(q.record || newRecord()), star: on, time: Date.now() }; save(); draw(); }, 'btn btn-g', { 'aria-pressed': !!q.record?.star });
  // 题号每 100 题一组。
  const from = Math.floor(s.at / 100) * 100, jump = size > 100 ? el('select', { 'aria-label': t.sheet, onchange: () => move(+jump.value) }, ...Array.from({ length: Math.ceil(size / 100) }, (_, i) => el('option', { value: i * 100, selected: i * 100 === from }, `${i * 100 + 1}–${Math.min(size, i * 100 + 100)}`))) : null;
  const filled = (id) => all.has(id) && answered(all.get(id), s.answers[id]?.value);
  const sheet = el('div', { className: 'qb-g' }, ...s.ids.slice(from, from + 100).map((id, i) => { const ok = s.answers[id]?.ok; return el('button', { type: 'button', className: (from + i === s.at ? 'now ' : '') + (ok === true ? 'ok' : ok === false ? 'no' : filled(id) ? 'on' : ''), onclick: () => move(from + i), 'aria-label': fill(t.nth, { n: from + i + 1 }), 'aria-current': from + i === s.at }, String(from + i + 1)); }));
  const sum = tally(s);
  return [
    [bar(t.modes[mode][0], [`${s.at + 1} / ${size}`, s.category].filter(Boolean).join(' · '), exam && s.end ? left : null, star, button(s.done ? t.toResult : t.leave, () => s.done ? result() : up('bank'))),
      el('div', { className: 'qb-w' }, ...body.filter(Boolean)), el('div', { className: 'qb-n' }, button(t.prev, () => move(s.at - 1), 'btn btn-g', { disabled: !s.at }), ...foot)],
    [section(t.progress, rows(exam ? [[t.filled, `${s.ids.filter(filled).length} / ${size}`]] : [[t.rightCount, sum.right], [t.wrongCount, sum.wrong], [t.openCount, sum.open]])), section(t.sheet, jump ? el('div', { className: 'fld' }, jump) : null, sheet), p(t.keysTip, 'tip qb-keys'),
      exam ? el('div', { className: 'act' }, main(t.submit, submit)) : s.done || sum.open === size ? null : el('div', { className: 'act' }, button(t.endNow, () => finish(mode), 'btn btn-g wide'))],
  ];
}

/* 结果 */
function drawResult() {
  const s = session(), all = byId(), mode = view.mode, exam = mode === 'exam', sum = tally(s), total = exam ? s.ids.length : sum.right + sum.wrong;
  const list = s.ids.map((id, i) => ({ i, q: all.get(id), a: s.answers[id] || {} })).filter(({ q, a }) => q && a.ok === false), wrong = list.map(({ q }) => q.id);
  const open = (i) => { s.at = i; go('quiz', { mode }, true); };
  return [
    [bar(t.modes[mode][0], s.category || '', button(t.toBank, () => up('bank')), toHome()), el('div', { className: 'qb-big' }, el('b', {}, percent(sum.right, total)), el('span', {}, fill(t.resultLine, { right: sum.right, total }))),
      list.length ? longList(list, ({ i, q, a }) => line(`${i + 1}. ${q.question.slice(0, 120)}`, t.types[q.type], answered(q, a.value) ? t.wrong : t.skipped, true, () => open(i)), 50) : p(total ? t.allRight : t.nothing, 'note qb-in')],
    [section(t.summary, rows([[t.rightCount, sum.right], [t.wrongCount, sum.wrong], exam ? [t.used, clock(s.used)] : [t.openCount, sum.open]])),
      el('div', { className: 'act md-a' }, wrong.length ? main(fill(t.drill, { n: wrong.length }), () => begin('wrong', { ids: wrong })) : null, button(t.review, () => open(0)), exam ? null : button(t.again, () => { category = s.category; begin(mode); }, 'btn btn-g', { disabled: !pickQuestions(bank, mode, { category: s.category }).length }))],
  ];
}

/* 键盘：数字或字母选答案，回车确认或下一题，左右键换题 */
addEventListener('keydown', (e) => {
  const at = e.target, name = e.key;
  if (view.name !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat || at !== document.body && !stage.contains(at)) return;
  if (name === 'Enter') { if (at.matches('textarea,select,button:not(.qb-o)')) return; e.preventDefault(); keys.enter?.(); return; }
  if (at.matches('input,textarea,select')) return;
  if (name === 'ArrowLeft') keys.left(); else if (name === 'ArrowRight') keys.right();
  else if (keys.pick && /^[1-9a-z]$/i.test(name)) { e.preventDefault(); keys.pick(/\d/.test(name) ? +name - 1 : name.toLowerCase().charCodeAt(0) - 97); }
});
addEventListener('popstate', (e) => { say(''); restoreView(e.state); });
addEventListener('pagehide', () => { if (draft && bank) save(); });
// 回到这个标签页时，显示其他标签页的最新进度。
document.addEventListener('visibilitychange', async () => {
  const idle = () => !document.hidden && db && ['home', 'bank'].includes(view.name) && !document.activeElement?.matches('input,textarea,select');
  if (!idle() || draft) return;
  await saving; await load(); if (idle()) restoreView(view);
});

onFiles(stage, input, [], addFiles);
openStore().then(load).then(() => restoreView(history.state));
