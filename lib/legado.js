/**
 * 阅读3 / Legado 书源兼容层（纯规则子集）。
 * 支持 jsoup 默认规则、CSS、JSONPath、正则；JS/WebView 规则明确拒绝。
 */
import { parseDocument, DomUtils } from 'htmlparser2';
import { render } from 'dom-serializer';
import { fetchText } from './http.js';
import { htmlToText, decodeEntities } from './html.js';

const ACCESSOR = /^(text|textNodes|ownText|html|all|href|src|content|value|title|alt|class|id|attr\([^)]+\))$/;

export function isLegadoSource(spec) {
  return !!(spec && typeof spec === 'object' && !Array.isArray(spec)
    && (spec.bookSourceUrl || spec.bookSourceName)
    && (spec.ruleSearch || spec.ruleToc || spec.ruleContent));
}

/** 校验书源，把不支持的规则明确指出来。 */
export function validateLegado(spec) {
  if (!isLegadoSource(spec)) throw new Error('不是 Legado 书源 JSON');
  const name = String(spec.bookSourceName || spec.bookSourceUrl || '').trim();
  if (!name) throw new Error('缺少 bookSourceName');
  const search = spec.ruleSearch || {}, toc = spec.ruleToc || {}, content = spec.ruleContent || {};
  if (!spec.searchUrl || !search.bookList) throw new Error('缺少 searchUrl 或 ruleSearch.bookList');
  if (!toc.chapterList) throw new Error('缺少 ruleToc.chapterList');
  if (!content.content) throw new Error('缺少 ruleContent.content');
  const rules = [spec.searchUrl, search.bookList, search.name, search.bookUrl,
    toc.chapterList, toc.chapterName, toc.chapterUrl, content.content].filter(Boolean).join(' ');
  if (/@js:|<js[\s>]/i.test(rules)) throw new Error('这个书源使用了 JS 规则，当前版本只支持纯规则书源');
  if (/^\s*\/\//.test(String(toc.chapterList))) throw new Error('ruleToc.chapterList 使用了 XPath，暂不支持');
  const header = String(spec.header || '');
  const charset = /"charset"\s*:\s*"([^"]+)"/.exec(header)?.[1] || '';
  return { name: name.slice(0, 60), base: String(spec.bookSourceUrl || '').trim(),
    searchUrl: spec.searchUrl, search, toc, content, info: spec.ruleBookInfo || {}, charset, header };
}

function collect(nodes) {
  const out = [];
  for (const n of nodes || []) {
    if (!n) continue;
    if (n.type === 'tag' || n.type === 'text') out.push(n);
    if (n.children) out.push(...collect(n.children));
  }
  return out;
}

function absolute(raw, base) {
  try { return new URL(String(raw), base).href; } catch { return ''; }
}

/** 解析单段选择器：class.x / id.x / tag.x / 带 .N 索引或 !N:M 排除、CSS 片段。 */
function applyStep(nodes, raw) {
  const str = String(raw || '').trim();
  if (!str) return nodes;
  if (str.startsWith('@css:')) return cssSelect(nodes, str.slice(5));
  // 注意：jsoup 默认规则形如 class.x / id.x / tag.x，不能被误判成 CSS 选择器。
  if (!/^(class|id|tag|text|attr)\./.test(str) && /^[a-zA-Z][\w-]*[.#]/.test(str)) return cssSelect(nodes, str);
  const m = /^(class|id|tag|text|attr)\.([\s\S]+)$/.exec(str);
  if (!m) {
    if (/^-?\d+$/.test(str)) { const i = Number(str); return [nodes[i < 0 ? nodes.length + i : i]].filter(Boolean); }
    return collect(nodes).filter(n => n.type === 'text' && n.data.includes(str));
  }
  const kind = m[1];
  let name = m[2], index = null, exclude = null;
  const bang = name.indexOf('!');
  if (bang >= 0) {
    exclude = name.slice(bang + 1).split(':').filter(Boolean).map(Number);
    name = name.slice(0, bang);
  } else {
    const dot = name.lastIndexOf('.');
    if (dot > 0 && /^\d+$/.test(name.slice(dot + 1))) { index = Number(name.slice(dot + 1)); name = name.slice(0, dot); }
  }
  let found;
  if (kind === 'class') found = collect(nodes).filter(n => n.type === 'tag' && (DomUtils.getAttributeValue(n, 'class') || '').split(/\s+/).includes(name));
  else if (kind === 'id') found = collect(nodes).filter(n => n.type === 'tag' && DomUtils.getAttributeValue(n, 'id') === name);
  else if (kind === 'tag') found = DomUtils.getElementsByTagName(name, nodes, true);
  else if (kind === 'text') found = collect(nodes).filter(n => n.type === 'tag' && DomUtils.textContent(n).includes(name));
  else found = collect(nodes).filter(n => n.type === 'tag' && DomUtils.getAttributeValue(n, name) != null);
  if (exclude) found = found.filter((_, i) => !exclude.includes(i));
  if (index != null) found = [found[index]].filter(Boolean);
  return found;
}

/** 简易 CSS：tag / .class / #id / 空格后代 / > 子元素 / :nth-child(N)。 */
function cssSelect(nodes, selector) {
  let cur = nodes;
  for (const part of String(selector).split(/\s+|>/).filter(Boolean)) {
    const mm = /^([a-zA-Z][\w-]*)?((?:[.#][\w-]+)*)(?::(?:nth-child|eq)\((\d+)\))?$/.exec(part);
    if (!mm) continue;
    const tag = mm[1], mods = mm[2], nth = mm[3];
    cur = tag ? DomUtils.getElementsByTagName(tag, cur, true) : collect(cur);
    for (const mod of mods.match(/[.#][\w-]+/g) || []) {
      cur = cur.filter(n => n.type === 'tag' && (mod[0] === '.'
        ? (DomUtils.getAttributeValue(n, 'class') || '').split(/\s+/).includes(mod.slice(1))
        : DomUtils.getAttributeValue(n, 'id') === mod.slice(1)));
    }
    if (nth) { const i = Number(nth) - 1; cur = [cur[i]].filter(Boolean); }
  }
  return cur;
}

function access(node, key, base) {
  if (key === 'text' || key === 'textNodes') return DomUtils.textContent(node).replace(/\s+/g, ' ').trim();
  if (key === 'ownText') return (node.children || []).filter(c => c.type === 'text').map(c => c.data).join('').replace(/\s+/g, ' ').trim();
  if (key === 'html') return render(node.children || [], { decodeEntities: false });
  if (key === 'all') return render(node, { decodeEntities: false });
  const attr = key.startsWith('attr(') ? key.slice(5, -1) : key;
  const value = DomUtils.getAttributeValue(node, attr);
  if (value == null) return '';
  return (attr === 'href' || attr === 'src') ? absolute(value, base) : String(value).trim();
}

/** JSONPath：$ 开头按路径取，否则对当前对象直取字段。 */
function jsonPath(data, path) {
  if (!path || path === '$') return [data];
  const p = String(path).trim();
  if (!p.startsWith('$') && !p.includes('.') && !p.includes('[')) {
    return data && typeof data === 'object' && p in data ? [data[p]] : [];
  }
  if (p.includes('..')) {
    const key = p.split('..').pop();
    const out = [];
    const walk = (v) => {
      if (v && typeof v === 'object') {
        for (const [k, val] of Object.entries(v)) { if (k === key) out.push(val); walk(val); }
      }
    };
    walk(data);
    return out;
  }
  let cur = [data];
  for (const token of p.replace(/^\$\.?/, '').split(/\.(?![^\[]*\])/).filter(Boolean)) {
    const mm = /^([^\[]*)((?:\[[^\]]*\])*)$/.exec(token);
    const key = mm && mm[1];
    const idx = mm && mm[2] ? [...mm[2].matchAll(/\[([^\]]*)\]/g)].map(x => x[1]) : [];
    const next = [];
    for (const item of cur) {
      let v = item;
      if (key) v = v && typeof v === 'object' ? v[key] : undefined;
      for (const one of idx) {
        if (v == null) break;
        if (one === '' || one === '*') continue;
        if (/^-?\d+$/.test(one)) v = v[Number(one)];
        else if (one.startsWith("'") || one.startsWith('"')) v = v[one.slice(1, -1)];
        else v = v[one];
      }
      if (v != null) next.push(v);
    }
    cur = next;
  }
  return cur.flatMap(v => Array.isArray(v) ? v : [v]).filter(v => v != null);
}

function splitClean(rule) {
  const str = String(rule);
  const i = str.indexOf('##');
  if (i < 0) return { expr: str.trim(), cleans: [] };
  const expr = str.slice(0, i).trim();
  const rest = str.slice(i + 2).replace(/###$/, '');
  const parts = rest.split('##');
  const cleans = [];
  for (let j = 0; j + 1 < parts.length; j += 2) cleans.push([parts[j], parts[j + 1]]);
  return { expr, cleans };
}

function cleanValues(values, cleans) {
  let out = values;
  for (const [pattern, replacement] of cleans) {
    let re; try { re = new RegExp(pattern, 'g'); } catch { continue; }
    out = out.map(v => String(v).replace(re, replacement || ''));
  }
  return out;
}

/** 模板插值：{{key}} / {{page}} / {{$.field}} / {{baseUrl}}。 */
function interpolate(tpl, vars, row) {
  return String(tpl).replace(/\{\{([^}]+)\}\}/g, (_, expr) => {
    const e = expr.trim();
    if (e === 'key' || e === 'searchKey') return encodeURIComponent(vars.query || '');
    if (/^java\.encodeURI\(\s*key/i.test(e)) return encodeURIComponent(vars.query || '');
    if (e === 'page') return String(vars.page || 1);
    if (e === 'page-1') return String((vars.page || 1) - 1);
    if (e === 'baseUrl') return vars.base || '';
    if (e.startsWith('$.')) {
      const v = jsonPath(row, e.replace(/^\$\.?/, '')).flat()[0];
      return v == null ? '' : String(v);
    }
    return '';
  });
}

/** 规则求值：返回字符串数组。opts.json=JSON 数据，opts.body=正文优先保留换行。 */
function evalRule(source, rule, base, opts = {}) {
  const parsed = splitClean(rule);
  const expr = parsed.expr, cleans = parsed.cleans;
  if (opts.json || expr.startsWith('@json:') || expr.trim().startsWith('$.')) {
    const data = typeof source === 'string' ? JSON.parse(source) : source;
    return cleanValues(jsonPath(data, expr.replace(/^@json:/, '')).map(v => typeof v === 'object' ? render(v, { decodeEntities: false }) : String(v)), cleans);
  }
  if (expr.startsWith(':')) {
    let re; try { re = new RegExp(expr.slice(1), 'g'); } catch { return []; }
    const out = []; let m;
    while ((m = re.exec(String(source))) !== null) {
      if (!m[0]) { re.lastIndex++; continue; }
      out.push(m[1] || m[0]);
    }
    return cleanValues(out, cleans);
  }
  const parts = expr.split('@').map(x => x.trim()).filter(Boolean);
  let accessor = 'text';
  if (parts.length && ACCESSOR.test(parts[parts.length - 1])) accessor = parts.pop();
  const doc = parseDocument(String(source));
  let nodes = doc.children || [doc];
  for (const part of parts) {
    nodes = nodes.flatMap(n => applyStep([n], part));
    if (!nodes.length) break;
  }
  if (!parts.length) nodes = collect([doc]);
  if (opts.body && (accessor === 'text' || accessor === 'textNodes')) accessor = 'html';
  return cleanValues(nodes.map(n => access(n, accessor, base)).filter(v => v !== ''), cleans);
}

/** 规则组合：|| 取第一个非空，&& 合并。 */
function ruleValues(source, rule, base, opts) {
  for (const alt of String(rule).split('||').filter(Boolean)) {
    const merged = alt.split('&&').filter(Boolean);
    let values = [];
    for (const part of merged) {
      const v = evalRule(source, part, base, opts).filter(x => x != null && String(x).trim() !== '');
      values = merged.length > 1 ? values.concat(v) : v;
    }
    if (values.length) return values;
  }
  return [];
}

const first = (source, rule, base, opts) => ruleValues(source, rule, base, opts)[0] || '';

/** 只做选择器，返回节点（用于列表提取）。 */
function selectNodes(html, rule) {
  let expr = String(rule).replace(/^@css:/, '');
  const i = expr.indexOf('##'); if (i >= 0) expr = expr.slice(0, i).trim();
  const parts = expr.split('@').map(x => x.trim()).filter(Boolean);
  const doc = parseDocument(String(html));
  let nodes = doc.children || [doc];
  for (const part of parts) {
    nodes = nodes.flatMap(n => applyStep([n], part));
    if (!nodes.length) break;
  }
  return nodes;
}

function fieldFrom(row, rule, base, isJson) {
  if (isJson) {
    const t = String(rule);
    if (t.includes('{{')) return interpolate(t, {}, row);
    const v = jsonPath(row, t.replace(/^@json:/, '').replace(/^\$\.?/, '')).flat()[0];
    return v == null ? '' : String(v).trim();
  }
  const frag = typeof row === 'string' ? row : render(row, { decodeEntities: false });
  return first(frag, rule, base);
}

function buildUrl(template, query, page, base) {
  let str = String(template);
  const mm = /,\s*(\{[\s\S]*\})\s*$/.exec(str);
  let options = {};
  if (mm) { try { options = JSON.parse(mm[1]); str = str.slice(0, mm.index); } catch { /* 保留原样 */ } }
  str = str.replace(/<([^,<>]*),([^,<>]*)>/g, (_, a, b) => (page || 1) <= 1 ? a : b);
  const vars = { query, page: page || 1, base };
  const url = interpolate(str, vars, null);
  if (options.body) options.body = interpolate(options.body, vars, null);
  return { url: absolute(url, base) || url, options };
}

export function createLegadoSource(spec) {
  const src = validateLegado(spec);
  const base = src.base || src.searchUrl;
  const fetchOpts = { encoding: src.charset || undefined };

  return {
    id: 'legado:' + src.name,
    name: src.name,
    homepage: src.base,
    isLegado: true,

    async search(query, page) {
      const built = buildUrl(src.searchUrl, query, page, base);
      const raw = await fetchText(built.url, { ...fetchOpts, ...built.options });
      const isJson = /^\s*[\[{]/.test(raw);
      let rows;
      if (isJson) rows = jsonPath(JSON.parse(raw), String(src.search.bookList).replace(/^@json:/, '').replace(/^\$\.?/, ''));
      else rows = selectNodes(raw, src.search.bookList);
      const items = [];
      for (const row of rows) {
        const name = fieldFrom(row, src.search.name || '@text', built.url, isJson);
        const href = fieldFrom(row, src.search.bookUrl || 'a@href', built.url, isJson);
        if (!name || !href) continue;
        items.push({ title: decodeEntities(name).slice(0, 80), url: absolute(href, built.url) || href,
          author: src.search.author ? fieldFrom(row, src.search.author, built.url, isJson) : '',
          // 最近更新 / 更新时间：只在该书源声明了对应规则时取，用于结果排序的热度分
          lastChapter: src.search.lastChapter ? fieldFrom(row, src.search.lastChapter, built.url, isJson) : '',
          updateTime: src.search.updateTime ? fieldFrom(row, src.search.updateTime, built.url, isJson) : '',
          note: src.name, snippet: '' });
      }
      if (!items.length) throw new Error('搜索没有匹配到结果：检查书源规则，或站点需要登录/JS 渲染');
      return { total: items.length, page: Number(page) || 0, items };
    },

    async chapters(url, hint) {
      const html = await fetchText(url, fetchOpts);
      const title = first(html, src.info.name || '', url) || (hint && hint.title) || '';
      const author = first(html, src.info.author || '', url) || (hint && hint.author) || '';
      let tocUrl = url;
      if (src.info.tocUrl && !src.info.tocUrl.startsWith('@js:')) {
        const t = first(html, src.info.tocUrl, url);
        if (t) tocUrl = absolute(t, url) || url;
      }
      const doc = tocUrl === url ? html : await fetchText(tocUrl, fetchOpts);
      const isJson = /^\s*[\[{]/.test(doc);
      const rows = isJson
        ? jsonPath(JSON.parse(doc), String(src.toc.chapterList).replace(/^@json:/, '').replace(/^\$\.?/, ''))
        : selectNodes(doc, src.toc.chapterList);
      const chapters = [];
      for (const row of rows) {
        const name = fieldFrom(row, src.toc.chapterName || 'text', tocUrl, isJson);
        let href = fieldFrom(row, src.toc.chapterUrl || 'a@href', tocUrl, isJson);
        if (href.includes('{{')) href = interpolate(href, {}, row);
        if (!name) continue;
        chapters.push({ title: decodeEntities(name).slice(0, 80), url: absolute(href, tocUrl) || href });
      }
      if (!chapters.length) throw new Error('目录没有匹配到章节：检查 ruleToc 规则');
      return { title, author, chapters };
    },

    async content(url) {
      const raw = await fetchText(url, fetchOpts);
      const isJson = /^\s*[\[{]/.test(raw);
      const rules = String(src.content.content).split('&&').filter(Boolean);
      const parts = rules.map(rule => isJson
        ? ruleValues(raw, rule, url, { json: true }).join('\n\n')
        : ruleValues(raw, rule, url, { body: true }).join('\n\n')).filter(Boolean);
      const plain = htmlToText(parts.join('\n\n'));
      if (plain.length < 20) throw new Error('正文为空或过短：检查 ruleContent.content 规则');
      return { title: src.content.title ? first(raw, src.content.title, url) : '', text: plain };
    },
  };
}
