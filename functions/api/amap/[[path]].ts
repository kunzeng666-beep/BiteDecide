/**
 * Cloudflare Pages Function：高德 Web 服务 API 安全代理
 * 路由：/api/amap/<v3|v5>/<endpoint>
 *
 * 环境变量（在 Cloudflare Pages 后台 Settings -> Environment variables 中配置为加密 Secret）：
 * - AMAP_KEY：高德地图「Web 服务」API Key（仅存服务端，不暴露到前端产物）
 * - ALLOWED_ORIGINS（可选）：逗号分隔的额外允许域名（默认已自动放行同源请求）
 */

interface CloudflareGeoProperties {
  country?: string;
  city?: string;
  latitude?: string;
  longitude?: string;
}

interface PagesFunctionContext {
  request: Request & { cf?: CloudflareGeoProperties };
  env: {
    AMAP_KEY?: string;
    ALLOWED_ORIGINS?: string;
  };
  params: {
    path?: string | string[];
  };
}

const ALLOWED_PATHS = new Set<string>([
  'v3/geocode/regeo',
  'v3/geocode/geo',
  'v3/ip',
  'v3/weather/weatherInfo',
  'v3/assistant/inputtips',
  'v3/place/around',
  'v5/place/around',
]);

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  cacheControl = 'private, no-store'
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isOriginAllowed(request: Request, allowedOriginsRaw?: string): boolean {
  const reqHost = new URL(request.url).hostname.toLowerCase();
  const extraHosts = new Set(
    (allowedOriginsRaw ?? '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .map((entry) => {
        try {
          return entry.includes('://') ? new URL(entry).hostname : entry;
        } catch {
          return entry;
        }
      })
  );

  const checkUrlHeader = (headerVal: string | null): boolean => {
    if (!headerVal) return true;
    try {
      const host = new URL(headerVal).hostname.toLowerCase();
      return host === reqHost || extraHosts.has(host);
    } catch {
      return false;
    }
  };

  const origin = request.headers.get('Origin');
  if (origin && !checkUrlHeader(origin)) return false;

  const referer = request.headers.get('Referer');
  if (!origin && referer && !checkUrlHeader(referer)) return false;

  return true;
}

function extractClientIpv4(request: Request): string | null {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (cfIp && IPV4_REGEX.test(cfIp)) return cfIp;

  const xff = request.headers.get('X-Forwarded-For');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first && IPV4_REGEX.test(first)) return first;
  }

  return null;
}

function getCacheControlForPath(endpointPath: string): string {
  if (endpointPath === 'v3/ip') return 'private, no-store';
  if (endpointPath === 'v3/weather/weatherInfo') {
    return 'public, max-age=600, s-maxage=600';
  }
  return 'public, max-age=300, s-maxage=300';
}

export async function onRequest(context: PagesFunctionContext): Promise<Response> {
  const { request, env, params } = context;

  if (request.method !== 'GET') {
    return jsonResponse({ status: '0', info: 'METHOD_NOT_ALLOWED' }, 405);
  }

  if (!isOriginAllowed(request, env.ALLOWED_ORIGINS)) {
    return jsonResponse({ status: '0', info: 'FORBIDDEN_ORIGIN' }, 403);
  }

  const rawPath = Array.isArray(params.path)
    ? params.path.join('/')
    : params.path ?? '';
  const endpointPath = rawPath.replace(/^\/+|\/+$/g, '');

  if (!ALLOWED_PATHS.has(endpointPath)) {
    return jsonResponse({ status: '0', info: 'ENDPOINT_NOT_ALLOWED' }, 403);
  }

  const apiKey = env.AMAP_KEY?.trim();
  if (!apiKey) {
    return jsonResponse({ status: '0', info: 'MISSING_SERVER_AMAP_KEY' }, 503);
  }

  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(`https://restapi.amap.com/${endpointPath}`);

  incomingUrl.searchParams.forEach((value, key) => {
    if (key.toLowerCase() !== 'key') {
      upstreamUrl.searchParams.set(key, value);
    }
  });
  upstreamUrl.searchParams.set('key', apiKey);

  // 高德 IP 定位只支持 IPv4：优先透传客户端真实 IPv4
  if (endpointPath === 'v3/ip' && !upstreamUrl.searchParams.has('ip')) {
    const clientIpv4 = extractClientIpv4(request);
    if (clientIpv4) {
      upstreamUrl.searchParams.set('ip', clientIpv4);
    }
  }

  try {
    const upstreamRes = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const text = await upstreamRes.text();

    // 若国内用户通过 IPv6 访问导致 /v3/ip 无法定位，尝试用 Cloudflare 提供的粗略经纬度反查城市兜底
    if (endpointPath === 'v3/ip') {
      try {
        const parsed = JSON.parse(text) as Record<string, unknown>;
        const hasValidCity =
          typeof parsed.adcode === 'string' && parsed.adcode.length > 0;

        if (!hasValidCity && request.cf?.country === 'CN') {
          const lat = Number.parseFloat(request.cf.latitude ?? '');
          const lng = Number.parseFloat(request.cf.longitude ?? '');
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            const regeoUrl = `https://restapi.amap.com/v3/geocode/regeo?key=${encodeURIComponent(
              apiKey
            )}&location=${lng.toFixed(6)},${lat.toFixed(6)}&extensions=base`;
            const regeoRes = await fetch(regeoUrl);
            const regeoJson = (await regeoRes.json()) as {
              status?: string;
              regeocode?: {
                addressComponent?: {
                  province?: string;
                  city?: string | string[];
                  adcode?: string;
                };
              };
            };
            const comp = regeoJson.regeocode?.addressComponent;
            if (regeoJson.status === '1' && comp?.adcode) {
              const cityVal =
                typeof comp.city === 'string' && comp.city.length > 0
                  ? comp.city
                  : comp.province ?? '';
              return jsonResponse({
                status: '1',
                info: 'OK',
                province: comp.province ?? '',
                city: cityVal,
                adcode: comp.adcode,
                rectangle: `${lng.toFixed(6)},${lat.toFixed(6)};${lng.toFixed(6)},${lat.toFixed(6)}`,
              });
            }
          }
        }
      } catch {
        // 解析失败时直接透传上游原始响应
      }
    }

    return new Response(text, {
      status: upstreamRes.status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': getCacheControlForPath(endpointPath),
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return jsonResponse({ status: '0', info: 'AMAP_UPSTREAM_FAILED' }, 502);
  }
}
