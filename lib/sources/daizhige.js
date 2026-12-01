import { fetchText } from '../http.js';
import { htmlToText, decodeEntities } from '../html.js';

const BASE = 'https://daizhige.org';
const MAX_TEXT = 1_500_000; // 单本上限：红楼梦约 87 万字，留足余量又避免把超大页面塞给浏览器

/** 把搜索高亮片段（可能带 <em>）压成一行纯文本。 */
function snippetOf(highlight) {
  const parts = Array.isArray(highlight && highlight.content) ? highlight.content : [];
  const plain = parts.map((part) => decodeEntities(String(part)).replace(/<[^>]+>/g, '')).join(' … ');
  return plain.replace(/\s+/g, ' ').trim().slice(0, 120);
}

/** 殆知阁把章节标题拆成『第 一 回』『第四 十 回』，这里把标题内的空格还原。 */
function collapseChapterHeadings(text) {
  return text.split('\n').map((line) => line.replace(
    /^第\s*((?:[零一二三四五六七八九十百千两0-9]\s*)+)\s*([章节回卷部篇集])/,
    (whole, digits, unit) => '第' + digits.replace(/\s+/g, '') + unit,
  )).join('\n');
}

function splitHeading(text) {
  const firstLine = String(text).split('\n')[0] || '';
  const m = /^《([^》]+)》\s*(?:作者[：:]\s*(.+))?$/.exec(firstLine);
  if (!m) return { title: '', author: '' };
  return { title: m[1].trim().slice(0, 80), author: (m[2] || '').trim().slice(0, 40) };
}

export const daizhige = {
  id: 'daizhige',
  name: '殆知阁（古典公版）',
  homepage: BASE,

  /** @param {string} query @param {number} page 0 起 */
  async search(query, page) {
    const url = BASE + '/api/search?q=' + encodeURIComponent(query) + '&page=' + String(page || 0) + '&size=20';
    let payload;
    try { payload = JSON.parse(await fetchText(url, { headers: { accept: 'application/json' } })); }
    catch (error) { throw new Error('书源返回的不是合法 JSON：' + (error && error.message ? error.message : error)); }
    if (!payload || payload.success !== true || !payload.data) throw new Error('书源返回格式异常');
    const items = (payload.data.results || [])
      .map((row) => {
        const source = row.source || {};
        const href = source.url || source.filepath;
        if (!source.title || !href) return null;
        const absolute = new URL(String(href).replace(/^\//, '/'), BASE + '/').href;
        const words = Number(source.char_count || 0);
        const note = [String(source.book_category || '').replace(/^\//, ''), words > 0 ? (words / 10000).toFixed(1) + ' 万字' : '']
          .filter(Boolean).join(' · ');
        return { title: String(source.title).trim().slice(0, 80), url: absolute, note, snippet: snippetOf(row.highlight) };
      })
      .filter(Boolean);
    return { total: Number(payload.data.total || items.length), page: Number(page) || 0, items };
  },

  async book(url) {
    const html = await fetchText(url);
    const start = html.indexOf('<div class="text-content">');
    const end = start >= 0 ? html.indexOf('<div class="document-meta">', start) : -1;
    if (start < 0 || end <= start) throw new Error('这个页面里没有找到正文，可能是站点改版了');
    const full = collapseChapterHeadings(htmlToText(html.slice(start, end)));
    if (full.length < 50) throw new Error('正文内容过短，放弃导入');
    const heading = splitHeading(full);
    const text = full.length > MAX_TEXT ? full.slice(0, MAX_TEXT) : full;
    // 标题抓不到时留空，由客户端回退到搜索结果里的书名，避免书架出现一堆「未命名」
    return { title: heading.title, author: heading.author, text, truncated: full.length > MAX_TEXT };
  },
};
