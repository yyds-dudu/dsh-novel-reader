const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
  middot: '·', hellip: '…', mdash: '—', ldquo: '“', rdquo: '”',
  lsquo: '‘', rsquo: '’', times: '×', copy: '©', reg: '®', deg: '°',
};

/** 解码 HTML 实体：命名实体 + 十进制/十六进制数字实体。 */
export function decodeEntities(text) {
  return String(text).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (whole, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : whole;
    }
    const value = NAMED_ENTITIES[body.toLowerCase()];
    return value == null ? whole : value;
  });
}

/**
 * 用一条正则从 HTML 里截取目标片段。优先取命名组 body，
 * 没有命名组时取整个匹配，便于用户直接抄站点原来的一段正则。
 */
export function sliceByRegex(html, source) {
  const re = new RegExp(source, 's');
  const match = re.exec(html);
  if (!match) return null;
  return match.groups && match.groups.body != null ? match.groups.body : match[0];
}

/** 片段 → 段落文本：去脚本样式、块级标签转换行、剥标签、解实体。段落之间空一行。 */
export function htmlToText(fragment) {
  const plain = decodeEntities(
    String(fragment)
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|tr|section|article|blockquote|dd|dt)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  );
  const lines = plain
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/^[\s\u3000]+|[\s\u3000]+$/g, ''))
    .filter(Boolean);
  return lines.join('\n\n');
}

/** 从 <title> 或 og:title 取书名，兜底返回空串。 */
export function pageTitle(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html));
  return m ? decodeEntities(m[1]).replace(/\s+/g, ' ').trim().slice(0, 80) : '';
}
