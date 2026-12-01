const MAX_BYTES = 8 * 1024 * 1024;
const TIMEOUT_MS = 20_000;
// 只跑在本机，但仍然拒绝内网/回环地址：书源 spec 来自用户粘贴的 JSON，
// 别让它变成内网探测工具（也避免访问路由器、本机服务）。
const PRIVATE_HOST = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|::1)/i;

/** 校验地址必须是公网 http(s)，返回 URL 对象。 */
export function assertPublicUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new Error('地址不合法：' + raw); }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('只支持 http/https 地址');
  if (PRIVATE_HOST.test(url.hostname)) throw new Error('不允许访问内网地址');
  return url;
}

/** 按 charset 解码；未声明时先严格 UTF-8，失败再按 GBK。 */
export function decodeBytes(bytes, encoding) {
  const tryDecode = (label) => {
    try { return new TextDecoder(label).decode(bytes); } catch { return null; }
  };
  const declared = encoding ? tryDecode(String(encoding).toLowerCase()) : null;
  if (declared != null) return declared;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    const gbk = tryDecode('gbk');
    if (gbk != null) return gbk;
    throw new Error('无法解码页面内容');
  }
}

function charsetOf(contentType) {
  const m = /charset=([\w-]+)/i.exec(contentType || '');
  return m ? m[1].toLowerCase() : '';
}

/**
 * 取一个公网页面并解码为文本。
 * @param {string} raw 目标地址
 * @param {{ encoding?: string, timeoutMs?: number, headers?: Record<string,string> }} options
 */
export async function fetchText(raw, options = {}) {
  const target = assertPublicUrl(raw);
  const response = await fetch(target, {
    headers: {
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      ...(options.headers || {}),
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(options.timeoutMs || TIMEOUT_MS),
  });
  // 跟随重定向后确认落点仍是公网，避免用 302 绕开上面的校验
  assertPublicUrl(response.url || String(target));
  if (!response.ok) throw new Error('页面请求失败：HTTP ' + response.status);
  const declaredLength = Number(response.headers.get('content-length') || 0);
  if (declaredLength > MAX_BYTES) throw new Error('页面过大，已放弃');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES) throw new Error('页面过大，已放弃');
  return decodeBytes(bytes, options.encoding || charsetOf(response.headers.get('content-type')));
}
