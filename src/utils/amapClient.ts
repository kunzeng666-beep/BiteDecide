/**
 * 高德 Web 服务 API 统一请求地址构造器：
 * - 生产环境（Cloudflare Pages）：默认走同源服务端安全代理 `/api/amap/*`，
 *   高德 Key 仅保存在服务端环境变量 `AMAP_KEY` 中，绝不打包暴露到前端代码。
 * - 本地开发（npm run dev）：若 `.env.local` 配置了 `VITE_AMAP_KEY`，直接兼容直连调用。
 */

function getDirectAmapKey(): string {
  return (import.meta.env.VITE_AMAP_KEY as string | undefined)?.trim() ?? '';
}

function getProxyBase(): string {
  return (
    (import.meta.env.VITE_AMAP_PROXY_BASE as string | undefined)?.trim() ?? ''
  );
}

/** 是否可使用高德服务（本地有直连 Key、显式配了代理、或处于线上生产代理环境） */
export function isAmapAvailable(): boolean {
  return Boolean(getProxyBase() || getDirectAmapKey() || import.meta.env.PROD);
}

/** 构造高德 REST API 请求 URL（自动区分服务端代理模式与本地直连模式） */
export function buildAmapApiUrl(
  endpointPath: string,
  params: Record<string, string | number | undefined> = {}
): string {
  const cleanPath = endpointPath.replace(/^\/+/, '');
  const search = new URLSearchParams();

  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      search.set(k, String(v));
    }
  }

  const proxyBase = getProxyBase();
  const directKey = getDirectAmapKey();

  // 优先走同源代理：显式设置了 VITE_AMAP_PROXY_BASE，或生产构建未注入前端直连 Key
  if (proxyBase || (import.meta.env.PROD && !directKey)) {
    const base = (proxyBase || '/api/amap').replace(/\/+$/, '');
    const qs = search.toString();
    return qs ? `${base}/${cleanPath}?${qs}` : `${base}/${cleanPath}`;
  }

  if (directKey) {
    search.set('key', directKey);
  }
  return `https://restapi.amap.com/${cleanPath}?${search.toString()}`;
}
