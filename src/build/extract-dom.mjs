// 解析后的 HTML 节点工具：属性读取、遍历与按偏移批量替换。
export const attrs = node => Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]));
export function walk(node, fn, key = 'root') {
  fn(node, key);
  (node.childNodes || []).forEach((child, i) => walk(child, fn, `${key}.${child.tagName || child.nodeName}:${i}`));
}
export function applyEdits(html, edits) {
  let last = html.length;
  for (const [start, end, value] of edits.sort((a,b) => b[0] - a[0])) {
    if (end > last || start > end) throw new Error('模板编辑边界重叠');
    html = html.slice(0,start) + value + html.slice(end);
    last = start;
  }
  return html;
}
