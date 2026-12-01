import { fetchText } from '../http.js';
import { htmlToText, sliceByRegex, pageTitle, decodeEntities } from '../html.js';

/** 校验并规范化用户书源 spec，失败时抛出可以直接展示给用户的中文原因。 */
export function validateSpec(spec) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) throw new Error('书源必须是一个 JSON 对象');
  const name = String(spec.name || '').trim();
  if (!name) throw new Error('缺少 name');
  const search = spec.search || {};
  const book = spec.book || {};
  if (typeof search.url !== 'string' || !search.url.includes('{q}')) throw new Error('search.url 必须包含 {q} 占位符');
  if (typeof search.item !== 'string' || !search.item.trim()) throw new Error('search.item 必须是正则字符串');
  if (typeof book.content !== 'string' || !book.content.trim()) throw new Error('book.content 必须是正则字符串');
  assertRegex(search.item, 'search.item');
  assertRegex(book.content, 'book.content');
  return {
    name: name.slice(0, 40),
    homepage: String(spec.homepage || ''),
    encoding: String(spec.encoding || '').trim(),
    search: { url: search.url, item: search.item },
    book: { content: book.content },
  };
}

function assertRegex(source, field) {
  try { new RegExp(source, 's'); } catch (error) {
    throw new Error(field + ' 不是合法正则：' + (error && error.message ? error.message : error));
  }
}

function plainTitle(value) {
  return decodeEntities(String(value || '')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * 把一份用户 spec 变成可用书源。
 * 约定：search.item 必须带命名组 (?<url>…) 与 (?<title>…)；book.content 可带 (?<body>…)。
 */
export function createCustomSource(spec) {
  return {
    id: 'custom',
    name: spec.name,
    homepage: spec.homepage,

    async search(query, page) {
      const pageUrl = spec.search.url
        .replace('{q}', encodeURIComponent(query))
        .replace('{page}', String(page || 0));
      const html = await fetchText(pageUrl, { encoding: spec.encoding });
      const re = new RegExp(spec.search.item, 'gs');
      const items = [];
      let match;
      while ((match = re.exec(html)) !== null) {
        if (!match[0]) { re.lastIndex++; continue; }
        const groups = match.groups || {};
        const title = plainTitle(groups.title);
        const href = String(groups.url || '').trim();
        if (!title || !href) continue;
        let absolute;
        try { absolute = new URL(href, pageUrl).href; } catch { continue; }
        items.push({ title: title.slice(0, 80), url: absolute, note: spec.name, snippet: '' });
      }
      if (!items.length) throw new Error('搜索页没有匹配到结果：检查 search.item 正则，或站点需要登录/JS 渲染');
      return { total: items.length, page: Number(page) || 0, items };
    },

    async book(url) {
      const html = await fetchText(url, { encoding: spec.encoding });
      const fragment = sliceByRegex(html, spec.book.content);
      if (fragment == null) throw new Error('正文正则没有匹配到内容：检查 book.content');
      const text = htmlToText(fragment);
      if (text.length < 50) throw new Error('正文内容过短，放弃导入');
      return { title: pageTitle(html) || '未命名', author: '', text, truncated: false };
    },
  };
}
