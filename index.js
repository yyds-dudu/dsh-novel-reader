/**
 * Host 半：注册两条同源路由，浏览器半通过 /api/dsh-novel-reader/* 调用。
 * 这里只负责取干净文本（抓页面、解编码、抽正文），排版与阅读都在客户端。
 */
import { resolveSource, BUILTIN_SOURCES, communityList } from './lib/sources/index.js';
import { createLegadoSource, isLegadoSource } from './lib/legado.js';

const PREFIX = '/api/dsh-novel-reader';
const MAX_TEXT = 1_500_000;

function errorMessage(error) {
  const raw = error instanceof Error ? error.message : String(error);
  if (/aborted|timeout/i.test(raw)) return '请求超时或网络不可达';
  if (/fetch failed|ENOTFOUND|ECONN|EAI_AGAIN|socket/i.test(raw)) return '网络不可达，请稍后再试';
  return raw.slice(0, 300);
}

function fail(error) {
  return Response.json({ ok: false, error: errorMessage(error) }, { status: 502 });
}

async function readBody(request) {
  try { return await request.json(); } catch { throw new Error('请求体不是合法 JSON'); }
}

/** 书源清单：内置源 + 社区源（社区只给元数据，规则留在宿主侧）。 */
async function handleSources() {
  return Response.json({ ok: true, builtin: BUILTIN_SOURCES, community: communityList() });
}

/**
 * 书源体检：对指定社区源跑一次「搜索 → 目录 → 正文」，回报实时可用性。
 * 客户端可以一键刷新所有源的健康状态。
 */
async function handleHealth(request) {
  try {
    const body = await readBody(request);
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    const query = String(body.query || '剑来').trim();
    if (!ids.length) throw new Error('缺少要体检的书源 id');
    const list = communityList();
    const byId = new Map(list.map((s) => [s.id, s]));
    const results = [];
    // 串行体检，避免一次性打出几十个并发请求
    for (const id of ids.slice(0, 60)) {
      const meta = byId.get(id);
      const rec = { id, name: meta ? meta.name : id, status: 'fail', search: 0, chapters: 0, contentLen: 0 };
      if (!meta) { rec.error = '未知书源'; results.push(rec); continue; }
      const withTimeout = (p, ms) => Promise.race([
        p,
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)),
      ]);
      try {
        const src = resolveSource({ id });
        const r = await withTimeout(src.search(query, 0), 12_000);
        rec.search = (r.items || []).length;
        if (rec.search) {
          const toc = await withTimeout(src.chapters(r.items[0].url, { title: r.items[0].title }), 15_000);
          rec.chapters = (toc.chapters || []).length;
          if (rec.chapters) {
            const c = await withTimeout(src.content(toc.chapters[Math.min(2, toc.chapters.length - 1)].url), 15_000);
            rec.contentLen = String(c.text || '').length;
          }
        }
        rec.status = rec.search && rec.chapters && rec.contentLen > 200 ? 'ok' : (rec.search ? 'partial' : 'fail');
      } catch (error) {
        rec.error = errorMessage(error);
      }
      results.push(rec);
    }
    return Response.json({ ok: true, items: results });
  } catch (error) { return fail(error); }
}

async function handleSearch(request) {
  try {
    const body = await readBody(request);
    const query = String(body.query || '').trim();
    if (!query) throw new Error('搜索词不能为空');
    const page = Math.max(0, Math.min(50, Number(body.page) || 0));
    const result = await resolveSource(body.source).search(query, page);
    return Response.json({ ok: true, ...result });
  } catch (error) { return fail(error); }
}

async function handleBook(request) {
  try {
    const body = await readBody(request);
    const url = String(body.url || '').trim();
    if (!url) throw new Error('缺少书籍地址');
    const source = resolveSource(body.source);
    if (typeof source.book !== 'function') throw new Error('这个书源不支持整本导入，请用在线阅读');
    const result = await source.book(url);
    const text = result.text.length > MAX_TEXT ? result.text.slice(0, MAX_TEXT) : result.text;
    return Response.json({
      ok: true,
      title: result.title,
      author: result.author || '',
      text,
      truncated: !!result.truncated || result.text.length > MAX_TEXT,
    });
  } catch (error) { return fail(error); }
}

/** 在线阅读：取章节目录（不抓正文）。hint 为搜索结果里的书名/作者，用于兜底标题。 */
async function handleChapters(request) {
  try {
    const body = await readBody(request);
    const url = String(body.url || '').trim();
    if (!url) throw new Error('缺少书籍地址');
    const source = resolveSource(body.source);
    if (typeof source.chapters !== 'function') throw new Error('这个书源不支持在线章节阅读');
    const result = await source.chapters(url, body.hint || {});
    return Response.json({
      ok: true, title: result.title || '', author: result.author || '',
      chapters: (result.chapters || []).slice(0, 10000),
    });
  } catch (error) { return fail(error); }
}

/** 在线阅读：批量取正文（书源支持 contents 时走这条，显著减少请求数）。 */
async function handleContents(request) {
  try {
    const body = await readBody(request);
    const urls = Array.isArray(body.urls) ? body.urls.map((u) => String(u || '').trim()).filter(Boolean) : [];
    if (!urls.length) throw new Error('缺少章节地址');
    const source = resolveSource(body.source);
    if (typeof source.contents !== 'function') throw new Error('这个书源不支持批量取正文');
    const map = await source.contents(urls.slice(0, 200));
    const texts = {};
    for (const [url, text] of Object.entries(map || {})) texts[url] = String(text || '').slice(0, MAX_TEXT);
    return Response.json({ ok: true, texts });
  } catch (error) { return fail(error); }
}

/** 在线阅读：取单章正文。 */
async function handleContent(request) {
  try {
    const body = await readBody(request);
    const url = String(body.url || '').trim();
    if (!url) throw new Error('缺少章节地址');
    const source = resolveSource(body.source);
    if (typeof source.content !== 'function') throw new Error('这个书源不支持在线章节阅读');
    const result = await source.content(url);
    const text = String(result.text || '').slice(0, MAX_TEXT);
    return Response.json({ ok: true, title: result.title || '', text });
  } catch (error) { return fail(error); }
}

// 浏览器半通过 connection 的 fetch 通道访问同源路由；不声明 inject 会在构造时抛错，
// 导致整条插件条目不激活（客户端半也随之消失）。
export const inject = ['connection'];

export function apply(ctx) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/sources',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleSources,
  }), 'dsh-novel-reader: 书源清单路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/health',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleHealth,
  }), 'dsh-novel-reader: 书源体检路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/search',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleSearch,
  }), 'dsh-novel-reader: 搜索路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/book',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleBook,
  }), 'dsh-novel-reader: 正文路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/chapters',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleChapters,
  }), 'dsh-novel-reader: 章节目录路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/contents',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleContents,
  }), 'dsh-novel-reader: 批量正文路由');
  ctx.effect(() => ctx.connection.fetch.register({
    path: PREFIX + '/content',
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleContent,
  }), 'dsh-novel-reader: 单章正文路由');
}
