/**
 * 维基文库（zh.wikisource.org）内置源。
 * 内容是自由授权（多为 CC BY-SA 4.0 / 公版），适合作为合规内置源。
 * 结构与 Legado 规则差异大（MediaWiki API），所以做成专用适配器而不是书源 JSON。
 */
import { decodeEntities } from '../html.js';

const API = 'https://zh.wikisource.org/w/api.php';
const SITE = 'https://zh.wikisource.org';
const MAX_TEXT = 1_500_000;

// 维基文库对匿名请求有速率限制（实测连续抓取会 429）。
// 用串行 + 间隔 + 指数退避把请求摊开，宁可慢也不要被封。
const MIN_INTERVAL_MS = 350;
let lastCallAt = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 调 MediaWiki API：自动节流，429/5xx 退避重试。 */
async function api(params, attempt = 0) {
  const wait = MIN_INTERVAL_MS - (Date.now() - lastCallAt);
  if (wait > 0) await sleep(wait);
  lastCallAt = Date.now();

  const url = API + '?' + new URLSearchParams({ ...params, format: 'json', formatversion: '2' });
  let res;
  try {
    res = await fetch(url, {
      headers: {
        'user-agent': 'dsh-novel-reader/1.1 (DSH plugin; local use)',
        accept: 'application/json',
      },
      signal: AbortSignal.timeout(25_000),
    });
  } catch (error) {
    if (attempt < 3) { await sleep(600 * (attempt + 1)); return api(params, attempt + 1); }
    throw new Error('维基文库请求失败：' + (error && error.message ? error.message : error));
  }
  // 429（限流）与 503（过载）都退避重试
  if (res.status === 429 || res.status === 503) {
    if (attempt < 5) {
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      await sleep(retryAfter > 0 ? retryAfter * 1000 : 1200 * (attempt + 1));
      return api(params, attempt + 1);
    }
    throw new Error('维基文库限流了，请稍后再试（已重试 ' + attempt + ' 次）');
  }
  if (!res.ok) throw new Error('维基文库返回 HTTP ' + res.status);
  try { return await res.json(); } catch { throw new Error('维基文库返回内容不是合法 JSON'); }
}

/** wikitext/HTML 里去掉模板与标签，得到可读文本。 */
function stripWiki(s) {
  let out = String(s);
  out = out.replace(/<style[\s\S]*?<\/style>/gi, '');
  out = out.replace(/<script[\s\S]*?<\/script>/gi, '');
  out = out.replace(/<sup[^>]*class="reference"[\s\S]*?<\/sup>/gi, ''); // 脚注
  out = out.replace(/<[^>]+>/g, '');
  out = decodeEntities(out);
  out = out.replace(/&#\d+;/g, '');
  return out;
}

/** 把 HTML 正文拆成段落数组（含 wikitext 的 <p>、标题 div、行内 <br> 段落）。 */
function htmlParagraphs(html) {
  const body = String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<sup[^>]*class="reference"[\s\S]*?<\/sup>/gi, '');
  const parts = [];
  // 1) 章节标题：wikitext 的 {{center|'''第X回…'''}} 渲染成 <div class="center"><b>…</b></div>
  for (const m of body.matchAll(/<div[^>]*class="[^"]*center[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)) {
    const text = stripWiki(m[1]).replace(/\s+/g, ' ').trim();
    if (text && /第[零一二三四五六七八九十百0-9]+[回章节卷部篇集]/.test(text)) parts.push('\u0000TITLE\u0000' + text);
  }
  // 2) 正文段落
  for (const m of body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    // 段落里的 <br> 保留为换行（诗词、分行正文）
    const raw = m[1].replace(/<br\s*\/?>/gi, '\n');
    const text = stripWiki(raw).replace(/[ \t]+$/gm, '').trim();
    if (text) parts.push(text);
  }
  if (parts.length) return parts.map((x) => x.startsWith('\u0000TITLE\u0000') ? x.slice(7) : x);
  // 兜底：整段去标签
  return stripWiki(body.replace(/<br\s*\/?>/gi, '\n')).split(/\n+/).map(x => x.trim()).filter(Boolean);
}

/** 从子页面标题里取章节名，如 紅樓夢/第001回 → 第001回。 */
function chapterLabel(title) {
  const i = String(title).lastIndexOf('/');
  return i >= 0 ? title.slice(i + 1) : title;
}

/** wikitext → 可读纯文本：去模板、去链接语法、去标题标记。 */
function wikitextToText(src) {
  let s = String(src);
  s = s.replace(/<ref[\s\S]*?<\/ref>/gi, '').replace(/<ref[^>]*\/>/gi, ''); // 脚注
  s = s.replace(/<[^>]+>/g, ''); // 残留 HTML
  s = s.replace(/-\{([^{}]*?)\}-/g, '$1'); // 语言转换标记 -{云}- → 云
  s = s.replace(/\{\{~~\|([\s\S]*?)\}\}/g, '$1'); // {{~~|正文}} 是正文，不是模板
  // {{center|'''第X回　回目'''}} 这类标题模板：现在这里被整段剥掉会导致回目丢失，
  // 所以先把 center 模板里的内容取出来当成一行标题
  s = s.replace(/\{\{\s*center\s*\|([\s\S]*?)\}\}/gi, (m, inner) => '\n' + inner.replace(/'{2,}/g, '').trim() + '\n');
  // 剥模板：从内到外多轮，直到没有 {{ }}
  for (let i = 0; i < 8; i++) {
    const next = s.replace(/\{\{[^{}]*\}\}/g, '');
    if (next === s) break;
    s = next;
  }
  s = s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1'); // [[a|b]] → b
  s = s.replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1'); // [url 文本] → 文本
  s = s.replace(/'''?/g, ''); // 粗斜体
  s = s.replace(/^=+\s*(.*?)\s*=+$/gm, '$1'); // 标题
  s = s.replace(/^----+$/gm, ''); // 水平线
  s = s.replace(/^[*#:;]+\s?/gm, ''); // 列表符
  s = decodeEntities(s);
  return s
    .split('\n')
    .map((line) => line.replace(/^[\s\u3000]+|[\s\u3000]+$/g, ''))
    .filter((line) => {
      if (!line) return false;
      // 导航行变体很多：『上一回　回目录　高續下一回』『原著第八十回　回目录　下一回』……
      // 判定：整行不含正文特征，且去掉导航词与标点后几乎为空。
      if (!/(回目录|上一回|下一回|目錄|目录)/.test(line)) return true;
      const rest = line
        .replace(/(回目录|上一回|下一回|目錄|目录)/g, '')
        .replace(/原著|高續|高续|續|续|第[零一二三四五六七八九十百]+回/g, '')
        .replace(/[\s\u3000·・、,，。.\-—_]+/g, '');
      return rest.length > 0; // 只剩导航词 → 是导航行，丢掉
    })
    .join('\n');
}

export const wikisource = {
  id: 'wikisource',
  name: '维基文库（自由授权）',
  homepage: SITE,

  async search(query, page) {
    const data = await api({
      action: 'query', list: 'search',
      srsearch: query, srlimit: '20',
      sroffset: String((Number(page) || 0) * 20),
      srnamespace: '0',
    });
    const hits = (data.query && data.query.search) || [];
    const items = hits.map((row) => ({
      title: String(row.title || '').slice(0, 80),
      url: SITE + '/wiki/' + encodeURIComponent(String(row.title || '').replace(/ /g, '_')),
      note: '维基文库 · 自由授权',
      snippet: stripWiki(row.snippet || '').replace(/\s+/g, ' ').trim().slice(0, 120),
    }));
    return { total: Number((data.query && data.query.searchinfo && data.query.searchinfo.totalhits) || items.length), page: Number(page) || 0, items };
  },

  /** 目录：找「书名/第NN回」这类子页面；没有子页就当整本一页。 */
  async chapters(url, hint) {
    const title = decodeURIComponent(String(url).split('/wiki/')[1] || '').replace(/_/g, ' ');
    if (!title) throw new Error('无法从地址解析书名');
    // allpages 单次最多 500 条，大部头要顺着 continue 取完
    const pages = [];
    let cont = null;
    for (let round = 0; round < 20; round++) {
      const params = { action: 'query', list: 'allpages', apprefix: title + '/', aplimit: '500', apnamespace: '0' };
      if (cont) params.apcontinue = cont;
      let data = null;
      try { data = await api(params); } catch { data = null; }
      if (!data) break;
      for (const p of (data.query && data.query.allpages) || []) {
        const t = String(p.title || '');
        if (t.startsWith(title + '/')) pages.push(t);
      }
      cont = data.continue && data.continue.apcontinue;
      if (!cont) break;
    }
    if (pages.length >= 2) {
      // 子页面存在：按自然顺序（第001回、第002回…）排
      pages.sort((a, b) => a.localeCompare(b, 'zh-Hans-CN', { numeric: true }));
      return {
        title: (hint && hint.title) || title,
        author: (hint && hint.author) || '',
        chapters: pages.map((t) => ({
          title: chapterLabel(t),
          url: SITE + '/wiki/' + encodeURIComponent(t.replace(/ /g, '_')),
        })),
      };
    }
    // 没有子页面：整本当一章
    return {
      title: (hint && hint.title) || title,
      author: (hint && hint.author) || '',
      chapters: [{ title: title || '正文', url }],
    };
  },

  /**
   * 批量取正文：MediaWiki 一次可查多页，把 120 次请求压到几次，避免触发限流。
   * @param {string[]} urls 章节地址
   * @returns {Promise<Object<string,string>>} 地址 → 正文
   */
  async contents(urls) {
    const out = {};
    const list = (urls || []).filter(Boolean);
    const titleOf = (u) => decodeURIComponent(String(u).split('/wiki/')[1] || '').replace(/_/g, ' ');
    // 每批 20 个标题（MediaWiki titles 上限 50，留余量）
    for (let i = 0; i < list.length; i += 20) {
      const batch = list.slice(i, i + 20);
      const titles = batch.map(titleOf).join('|');
      let data;
      try {
        data = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles });
      } catch (error) {
        // 批量失败就退回逐章，保证功能可用
        for (const u of batch) {
          try { const one = await this.content(u); out[u] = one.text; } catch { /* 跳过失败章 */ }
        }
        continue;
      }
      const pages = (data && data.query && data.query.pages) || [];
      for (const page of pages) {
        const url = SITE + '/wiki/' + encodeURIComponent(String(page.title || '').replace(/ /g, '_'));
        const raw = page.revisions && page.revisions[0] && page.revisions[0].slots
          && page.revisions[0].slots.main && page.revisions[0].slots.main.content;
        if (!raw) continue;
        const text = wikitextToText(raw).slice(0, MAX_TEXT);
        if (text.length >= 20) out[url] = text;
      }
    }
    return out;
  },

  async content(url) {
    const title = decodeURIComponent(String(url).split('/wiki/')[1] || '').replace(/_/g, ' ');
    if (!title) throw new Error('无法从地址解析页面名');
    const data = await api({ action: 'parse', page: title, prop: 'text', disableeditsection: '1', disabletoc: '1' });
    const html = data && data.parse && data.parse.text;
    if (!html) throw new Error('维基文库没有返回正文');
    const paragraphs = htmlParagraphs(html)
      // 去掉导航行（回目录 / 上一回 / 下一回）
      .filter((p) => !/^(回目录|上一回|下一回|目錄|目录)(\s*(回目录|上一回|下一回|目錄|目录))*$/.test(p));
    const text = paragraphs.join('\n\n').slice(0, MAX_TEXT);
    if (text.length < 20) throw new Error('这一页没有可读正文');
    return { title: (data.parse && data.parse.title) || title, text };
  },
};
