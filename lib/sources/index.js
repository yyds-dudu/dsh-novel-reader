import { daizhige } from './daizhige.js';
import { wikisource } from './wikisource.js';
import { createCustomSource, validateSpec } from './custom.js';
import { createLegadoSource, isLegadoSource } from '../legado.js';
import { COMMUNITY_SOURCES } from '../community-sources.js';

const BUILTIN = { daizhige, wikisource };
// 社区书源：按 id 索引，供 { id: 'src:xxx' } 或 { spec } 解析
const COMMUNITY = new Map(COMMUNITY_SOURCES.map((s) => [s.id, s]));

/** 内置源清单（殆知阁 / 维基文库），客户端下拉框用。 */
export const BUILTIN_SOURCES = Object.values(BUILTIN).map((s) => ({ id: s.id, name: s.name, homepage: s.homepage }));

/** 社区书源清单（不含规则本体，避免每次传输几十 KB）。 */
export function communityList() {
  return COMMUNITY_SOURCES.map((s) => ({
    id: s.id, name: s.name, host: s.host, group: s.group, status: s.status, enabled: s.enabled, stats: s.stats,
  }));
}

/** 路由里的 source 形态：{ id } 内置/社区，或 { spec } 用户自填（含阅读3/Legado）。 */
export function resolveSource(source) {
  if (!source || typeof source !== 'object') throw new Error('缺少书源参数');
  if (source.spec) {
    if (isLegadoSource(source.spec)) return createLegadoSource(source.spec);
    return createCustomSource(validateSpec(source.spec));
  }
  const id = String(source.id || '');
  const builtin = BUILTIN[id];
  if (builtin) return builtin;
  const community = COMMUNITY.get(id);
  if (community) return createLegadoSource(community.spec);
  throw new Error('未知书源：' + id);
}
