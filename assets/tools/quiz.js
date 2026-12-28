// 训练题库的数据处理：读取 JSON、检查题目、判分、错题规则和合并。不依赖页面，可直接在 Node 里测试。
export const types = ['single', 'multiple', 'judge'];
const typeNames = { 单选: 'single', 多选: 'multiple', 不定项: 'multiple', 判断: 'judge', choice: 'single', boolean: 'judge', truefalse: 'judge' };
const yes = ['true', '对', '正确', '是', '√', '✓', '✔', 't', 'yes', '1'], no = ['false', '错', '错误', '否', '不对', '不正确', '×', '✗', '✘', 'x', 'f', 'no', '0'];
export const letter = (i) => String.fromCharCode(65 + i);
const str = (v) => typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '';
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

// 从文件或 AI 的回复里取出 JSON：允许前后有说明文字，也允许分成几个代码块。
export function readJson(text) {
  text = text.replace(/^\uFEFF/, '').trim();
  const tries = (s) => { try { const v = JSON.parse(s); return v && typeof v === 'object' ? v : undefined; } catch (_) { return undefined; } };
  const whole = tries(text); if (whole) return whole;
  const blocks = [...text.matchAll(/^[ \t]*```[^\n]*\n([\s\S]*?)^[ \t]*```[ \t]*$/gm)].map((m) => m[1].trim()).filter((s) => /^[[{]/.test(s));
  const parsed = blocks.map(tries);
  if (blocks.length && parsed.every(Boolean)) {
    if (parsed.length === 1) return parsed[0];
    const lists = parsed.map((v) => Array.isArray(v) ? v : v.questions);
    if (lists.every(Array.isArray)) return { ...parsed.find(isObject), questions: lists.flat() };
  }
  const start = text.search(/[[{]/), end = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'));
  return start >= 0 && !blocks.length ? tries(text.slice(start, end + 1)) : undefined;
}

// 选择题答案：优先认字母，其次认选项原文。
function choices(answer, options) {
  const list = Array.isArray(answer) ? answer.map(str) : [str(answer)], found = [];
  for (const one of list) {
    const compact = one.replace(/[\s,，、;；和]/g, ''), at = [...compact.toUpperCase()].map((c) => c.charCodeAt(0) - 65);
    if (/^[A-Za-z]+$/.test(compact) && at.every((i) => i < options.length) && new Set(at).size === at.length) found.push(...at);
    else { const i = options.indexOf(one); if (i < 0) return null; found.push(i); }
  }
  return [...new Set(found)].sort((a, b) => a - b);
}
const toBool = (v) => { const s = str(v).toLowerCase(); return yes.includes(s) ? true : no.includes(s) ? false : null; };
const count = (v) => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
export const newRecord = () => ({ right: 0, wrong: 0, streak: 0, inWrong: false, star: false, time: 0 });
function readRecord(v) {
  if (!isObject(v)) return null;
  const r = { right: count(v.right), wrong: count(v.wrong), streak: count(v.streak), inWrong: v.inWrong === true, star: v.star === true, time: count(v.time) };
  return r.right || r.wrong || r.star || r.inWrong ? r : null;
}
// 同一道题的编号由题型、题目和选项算出，重新导入时能对上原来的记录。
export function questionId(q) {
  const s = [q.type, q.question, ...(q.options || [])].join('\u0001').replace(/\s+/g, ' ');
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// 把一道题整理成统一格式；有问题时返回 { problem }。
export function readQuestion(v) {
  if (!isObject(v)) return { problem: 'shape' };
  const question = str(v.question); if (!question) return { problem: 'question' };
  let options = isObject(v.options) ? Object.values(v.options) : Array.isArray(v.options) ? v.options : [];
  options = options.map(str);
  if (options.length && options.every((o, i) => new RegExp(`^${letter(i)}\\s*[.．、:：)）]\\s*\\S`, 'i').test(o))) options = options.map((o) => o.replace(/^[A-Za-z]\s*[.．、:：)）]\s*/, ''));
  const none = v.answer == null || v.answer === '' || Array.isArray(v.answer) && !v.answer.length, named = str(v.type).toLowerCase().replace(/[\s_-]|题$/g, '');
  let type = types.includes(named) ? named : typeNames[named];
  if (named && !type) return { problem: 'type', question };
  if (none) return { problem: 'answer', question };
  if (!type) type = options.length ? (choices(v.answer, options)?.length > 1 ? 'multiple' : 'single') : toBool(v.answer) !== null ? 'judge' : '';
  if (!type) return { problem: 'type', question };
  const q = { type, question }; let answer;
  if (type !== 'judge') {
    if (options.length < 2 || options.length > 26 || options.some((o) => !o)) return { problem: 'options', question };
    if (new Set(options).size < options.length) return { problem: 'same', question };
    q.options = options; answer = choices(v.answer, options);
    if (!answer) return { problem: 'match', question };
    if (type === 'single' && answer.length > 1) return { problem: 'many', question };
  } else {
    answer = toBool(options.length === 2 && /^[AB]$/i.test(str(v.answer)) ? options[str(v.answer).toUpperCase() === 'A' ? 0 : 1] : v.answer);
    if (answer === null) return { problem: 'judge', question };
  }
  q.answer = answer;
  for (const key of ['explanation', 'category']) if (str(v[key])) q[key] = str(v[key]);
  q.id = questionId(q);
  const record = readRecord(v.record); if (record) q.record = record;
  return q;
}

// 检查整份题库。problems 里的题不会导入，n 是它在文件里的序号。
export function readBank(data) {
  const list = Array.isArray(data) ? data : data?.questions;
  if (!Array.isArray(list)) return { error: 'format' };
  if (!list.length) return { error: 'none' };
  const questions = [], problems = [], seen = new Map();
  list.forEach((v, i) => {
    const q = readQuestion(v);
    if (q.problem) { problems.push({ n: i + 1, code: q.problem, question: q.question || '' }); return; }
    const old = seen.get(q.id);
    if (old) { problems.push({ n: i + 1, code: JSON.stringify(old.q.answer) === JSON.stringify(q.answer) ? 'repeat' : 'conflict', question: q.question, other: old.n }); return; }
    seen.set(q.id, { q, n: i + 1 }); questions.push(q);
  });
  const exams = (Array.isArray(data.exams) ? data.exams : []).filter(isObject).map((e) => ({ time: count(e.time), total: count(e.total), right: Math.min(count(e.right), count(e.total)), used: count(e.used) })).filter((e) => e.total && e.time);
  return { name: str(data.name).slice(0, 60), questions, problems, exams, clear: clampClear(data.clear), shuffle: data.shuffle !== false, hasRecords: exams.length > 0 || questions.some((q) => q.record) };
}
export const clampClear = (n) => Number.isFinite(+n) && +n >= 1 ? Math.min(10, Math.floor(+n)) : 3;

// 导出：选项答案写成字母，和格式说明一致；full 时带上记录。
export function exportBank(bank, full) {
  const out = { name: bank.name };
  if (full) { out.clear = bank.clear; out.shuffle = bank.shuffle; if (bank.exams.length) out.exams = bank.exams; }
  out.questions = bank.questions.map((q) => {
    const v = { type: q.type, question: q.question };
    if (q.options) v.options = q.options;
    v.answer = q.type === 'single' ? letter(q.answer[0]) : q.type === 'multiple' ? q.answer.map(letter) : q.answer;
    if (q.explanation) v.explanation = q.explanation;
    if (q.category) v.category = q.category;
    if (full && q.record) v.record = q.record;
    return v;
  });
  return JSON.stringify(out, null, 2);
}

// 重名时在后面加序号：题库、题库 (1)、题库 (2)。
export function uniqueName(name, names) {
  let one = name;
  for (let n = 1; names.includes(one); n++) one = `${name.slice(0, 54)} (${n})`;
  return one;
}

const contents = ['question', 'options', 'answer', 'explanation', 'category'];
// 每道题的记录取较新的一份。
const keepNewer = (mine, q) => { if (q.record && (!mine.record || q.record.time > mine.record.time)) mine.record = q.record; };
function joinExams(bank, exams = []) {
  const times = new Set(bank.exams.map((e) => e.time));
  bank.exams = [...bank.exams, ...exams.filter((e) => !times.has(e.time))].sort((a, b) => a.time - b.time).slice(-50);
}
// 合并：题目以新内容为准，原来的题都保留。返回新增的题数。
export function mergeBank(bank, next) {
  const old = new Map(bank.questions.map((q) => [q.id, q])); let added = 0;
  for (const q of next.questions) {
    const mine = old.get(q.id);
    if (!mine) { bank.questions.push(q); added++; continue; }
    for (const key of contents) if (q[key] !== undefined) mine[key] = q[key];
    keepNewer(mine, q);
  }
  joinExams(bank, next.exams);
  return added;
}
// 替换：题目、顺序和解析都以新内容为准，新内容里没有的题去掉，相同的题保留记录。cut 记下替换的时间，供 syncBank 判断。
export function replaceBank(bank, next, cut = Date.now()) {
  const old = new Map(bank.questions.map((q) => [q.id, q])); let added = 0;
  bank.questions = next.questions.map((q) => {
    const mine = old.get(q.id);
    if (!mine) { added++; return q; }
    for (const key of contents) if (q[key] === undefined) delete mine[key]; else mine[key] = q[key];
    keepNewer(mine, q); return mine;
  });
  joinExams(bank, next.exams); bank.cut = cut;
  return added;
}
// 两个标签页改过同一个题库：一边替换过题目时，以较晚替换的那份题目为准，免得去掉的题又回来。
export function syncBank(mine, saved) {
  const a = mine.cut || 0, b = saved.cut || 0;
  if (a === b) mergeBank(mine, saved);
  else if (a < b) replaceBank(mine, saved, b);
  else {
    const old = new Map(saved.questions.map((q) => [q.id, q]));
    for (const q of mine.questions) if (old.has(q.id)) keepNewer(q, old.get(q.id));
    joinExams(mine, saved.exams);
  }
}

// value：选择题是序号数组，判断题是 true/false。
export function check(q, value) {
  if (q.type === 'judge') return value === q.answer;
  return !!value && value.length === q.answer.length && q.answer.every((i) => value.includes(i));
}
export const answered = (q, value) => q.type === 'judge' ? typeof value === 'boolean' : !!value?.length;

// 答完一题后的新记录：答错进错题本，连续答对 clear 次移出。
export function nextRecord(record, ok, clear, time) {
  const r = { ...(record || newRecord()), time };
  if (!ok) return { ...r, wrong: r.wrong + 1, streak: 0, inWrong: true };
  r.right++;
  if (r.inWrong && ++r.streak >= clear) { r.inWrong = false; r.streak = 0; }
  return r;
}
export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
// 选项或解析里提到了“以上都对”“选 B”“第二项”这类位置时，打乱后意思会错，保持原来的顺序。
const byPlace = /(以上|上述)(?=都|均|全|皆|选项|答案|说法|各|[一二两三四五六]|\d)|[前后][两二三四五][项个]|第[一二三四五六\d]+(项|个选项)|\b(all|none|both|any|neither) of (the |these)/i;
const byLetter = /(^|[^A-Za-z0-9])(?!A\s+(?!(is|are|and|or|was|has|does)\b)[a-z])[A-Z]{1,6}(?![A-Za-z0-9])/g;
export function keepsOrder(q) {
  const n = q.options.length, letters = (s) => (s.match(byLetter) || []).some((m) => { const at = [...m.replace(/[^A-Z]/g, '')].map((c) => c.charCodeAt(0) - 65); return at.every((i, k) => i < n && (!k || i > at[k - 1])); });
  return [...q.options, q.explanation || ''].some((s) => byPlace.test(s) || letters(s));
}
// 选项的显示顺序：第 i 个位置显示原来的第几个选项。判分始终用原来的序号，所以打乱不影响答案。
export const optionOrder = (q, mix, random) => { const list = q.options.map((_, i) => i); return mix && !keepsOrder(q) ? shuffle(list, random) : list; };
// 各种练习用到的题：顺序、随机、易错、收藏、考试。
export function pickQuestions(bank, mode, { category = '', size = 0 } = {}, random) {
  let list = bank.questions.filter((q) => (!category || q.category === category) && (mode !== 'wrong' || q.record?.inWrong) && (mode !== 'star' || q.record?.star));
  if (mode !== 'order' && mode !== 'star') list = shuffle(list, random);
  return (size ? list.slice(0, size) : list).map((q) => q.id);
}
export function bankStats(bank) {
  const s = { total: bank.questions.length, done: 0, wrong: 0, star: 0, right: 0, times: 0 };
  for (const { record: r } of bank.questions) if (r) { if (r.right + r.wrong) s.done++; if (r.inWrong) s.wrong++; if (r.star) s.star++; s.right += r.right; s.times += r.right + r.wrong; }
  return s;
}
