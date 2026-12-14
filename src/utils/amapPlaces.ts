import type { FoodCategory, FoodItem } from '../types/food';
import type {
  ActiveLocation,
  LocationSuggestion,
  RestaurantItem,
  RestaurantSearchResult,
  RestaurantSortMode,
  SearchRadius,
} from '../types/restaurant';
import { getBrowserCoordinates, type GeoCoords } from './amapWeather';

const CATERING_POI_TYPE = '050000';

const CATEGORY_FALLBACK_KEYWORDS: Record<FoodCategory, string> = {
  hotpot: '火锅',
  noodle: '面馆',
  rice: '中餐馆',
  fastfood: '西式快餐',
  snack: '小吃快餐',
  bbq: '烧烤',
  porridge: '粥店',
  light: '甜品轻食',
};

const DISH_SUFFIX_FALLBACKS: readonly { suffix: string; keyword: string }[] = [
  { suffix: '火锅', keyword: '火锅' },
  { suffix: '串串', keyword: '串串香' },
  { suffix: '麻辣烫', keyword: '麻辣烫' },
  { suffix: '香锅', keyword: '麻辣香锅' },
  { suffix: '拉面', keyword: '日式拉面' },
  { suffix: '米线', keyword: '米线' },
  { suffix: '米粉', keyword: '米粉' },
  { suffix: '凉皮', keyword: '凉皮' },
  { suffix: '意面', keyword: '西餐' },
  { suffix: '面', keyword: '面馆' },
  { suffix: '粉', keyword: '米粉' },
  { suffix: '煲仔饭', keyword: '煲仔饭' },
  { suffix: '盖饭', keyword: '盖浇饭' },
  { suffix: '炒饭', keyword: '炒饭' },
  { suffix: '咖喱', keyword: '咖喱饭' },
  { suffix: '饭', keyword: '快餐简餐' },
  { suffix: '汉堡', keyword: '汉堡' },
  { suffix: '披萨', keyword: '披萨' },
  { suffix: '炸鸡', keyword: '炸鸡' },
  { suffix: '牛排', keyword: '牛排' },
  { suffix: '烧烤', keyword: '烧烤' },
  { suffix: '烤肉', keyword: '烤肉' },
  { suffix: '烤鱼', keyword: '烤鱼' },
  { suffix: '小龙虾', keyword: '小龙虾' },
  { suffix: '粥', keyword: '粥店' },
  { suffix: '汤', keyword: '汤馆' },
  { suffix: '饺', keyword: '饺子馆' },
  { suffix: '馄饨', keyword: '馄饨' },
  { suffix: '包子', keyword: '包子铺' },
  { suffix: '寿司', keyword: '日料' },
  { suffix: '刺生', keyword: '日料' },
  { suffix: '刺身', keyword: '日料' },
  { suffix: '沙拉', keyword: '轻食沙拉' },
  { suffix: '蛋糕', keyword: '蛋糕甜品' },
  { suffix: '奶茶', keyword: '奶茶' },
  { suffix: '甜品', keyword: '甜品' },
  { suffix: '冰', keyword: '甜品冰品' },
  { suffix: '吐司', keyword: '面包烘焙' },
  { suffix: '面包', keyword: '面包烘焙' },
  { suffix: '饼', keyword: '小吃' },
];

function getAmapKey(): string {
  return (import.meta.env.VITE_AMAP_KEY as string | undefined)?.trim() ?? '';
}

/** 高德接口在空字段时可能返回 "" 或 []，统一安全转字符串 */
function asCleanString(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return '';
}

function asPositiveNumber(val: unknown): number | null {
  const str = asCleanString(val);
  if (!str) return null;
  const num = Number.parseFloat(str);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseLocationString(loc: unknown): GeoCoords | null {
  const str = asCleanString(loc);
  if (!str.includes(',')) return null;
  const [lngStr, latStr] = str.split(',');
  const lng = Number.parseFloat(lngStr);
  const lat = Number.parseFloat(latStr);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null;
  return { lng, lat };
}

/** 提取干净可读的餐饮标签，剔除“餐饮服务”等泛词 */
function extractTags(
  typeStr: string,
  keytag: string,
  rectag: string
): string[] {
  const rawParts = [
    ...keytag.split(/[;；,，、|]/),
    ...rectag.split(/[;；,，、|]/),
    ...typeStr.split(/[;；|]/),
  ];

  const ignored = new Set([
    '餐饮服务',
    '中餐厅',
    '外国餐厅',
    '快餐厅',
    '餐饮相关场所',
    '综合菜',
  ]);

  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of rawParts) {
    const clean = part.trim();
    if (!clean || clean.length > 10 || ignored.has(clean) || seen.has(clean)) {
      continue;
    }
    seen.add(clean);
    result.push(clean);
    if (result.length >= 3) break;
  }

  return result;
}

function normalizePhotoUrls(rawPhotos: unknown): string[] {
  if (!Array.isArray(rawPhotos)) return [];
  const urls: string[] = [];
  for (const item of rawPhotos) {
    if (!item || typeof item !== 'object') continue;
    const rawUrl = asCleanString((item as Record<string, unknown>).url);
    if (!rawUrl) continue;
    // 强制升级 http 图片链接为 https，避免浏览器混合内容拦截
    const secureUrl = rawUrl.replace(/^http:\/\//i, 'https://');
    if (!urls.includes(secureUrl)) {
      urls.push(secureUrl);
    }
    if (urls.length >= 4) break;
  }
  return urls;
}

function parseV5Poi(raw: Record<string, unknown>): RestaurantItem | null {
  const id = asCleanString(raw.id);
  const name = asCleanString(raw.name);
  const location = parseLocationString(raw.location);
  if (!id || !name || !location) return null;

  const business =
    raw.business && typeof raw.business === 'object'
      ? (raw.business as Record<string, unknown>)
      : {};

  const distance = Math.max(
    0,
    Math.round(Number.parseFloat(asCleanString(raw.distance)) || 0)
  );
  const rating = asPositiveNumber(business.rating);
  const cost = asPositiveNumber(business.cost);
  const openTimeToday =
    asCleanString(business.opentime_today) ||
    asCleanString(business.opentime_week);
  const tel = asCleanString(business.tel);
  const businessArea = asCleanString(business.business_area);
  const keytag = asCleanString(business.keytag);
  const rectag = asCleanString(business.rectag);

  return {
    id,
    name,
    address: asCleanString(raw.address) || asCleanString(raw.adname),
    cityName: asCleanString(raw.cityname),
    district: asCleanString(raw.adname),
    businessArea,
    location,
    distanceMeters: distance,
    rating: rating !== null ? Number(rating.toFixed(1)) : null,
    cost: cost !== null ? Math.round(cost) : null,
    openTimeToday,
    tel,
    tags: extractTags(asCleanString(raw.type), keytag, rectag),
    photos: normalizePhotoUrls(raw.photos),
  };
}

function parseV3Poi(raw: Record<string, unknown>): RestaurantItem | null {
  const id = asCleanString(raw.id);
  const name = asCleanString(raw.name);
  const location = parseLocationString(raw.location);
  if (!id || !name || !location) return null;

  const bizExt =
    raw.biz_ext && typeof raw.biz_ext === 'object'
      ? (raw.biz_ext as Record<string, unknown>)
      : {};

  const distance = Math.max(
    0,
    Math.round(Number.parseFloat(asCleanString(raw.distance)) || 0)
  );
  const rating = asPositiveNumber(bizExt.rating);
  const cost = asPositiveNumber(bizExt.cost);

  return {
    id,
    name,
    address: asCleanString(raw.address) || asCleanString(raw.adname),
    cityName: asCleanString(raw.cityname),
    district: asCleanString(raw.adname),
    businessArea: asCleanString(raw.business_area),
    location,
    distanceMeters: distance,
    rating: rating !== null ? Number(rating.toFixed(1)) : null,
    cost: cost !== null ? Math.round(cost) : null,
    openTimeToday: asCleanString(bizExt.open_time),
    tel: asCleanString(raw.tel),
    tags: extractTags(asCleanString(raw.type), asCleanString(raw.tag), ''),
    photos: normalizePhotoUrls(raw.photos),
  };
}

function dedupeRestaurants(list: RestaurantItem[]): RestaurantItem[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const deduped: RestaurantItem[] = [];

  for (const item of list) {
    const normalizedName = item.name.replace(/\s+/g, '').toLowerCase();
    if (seenIds.has(item.id) || seenNames.has(normalizedName)) continue;
    seenIds.add(item.id);
    seenNames.add(normalizedName);
    deduped.push(item);
  }
  return deduped;
}

/** 构造菜品的高德兜底检索关键词（当冷门地方菜附近无结果时自动回退） */
export function getFallbackKeyword(food: FoodItem): string {
  for (const rule of DISH_SUFFIX_FALLBACKS) {
    if (food.name.includes(rule.suffix) && rule.keyword !== food.name) {
      return rule.keyword;
    }
  }
  return CATEGORY_FALLBACK_KEYWORDS[food.category] ?? '美食';
}

async function queryAmapAroundOnce(params: {
  apiKey: string;
  coords: GeoCoords;
  keyword: string;
  radius: number;
  signal?: AbortSignal;
}): Promise<{ ok: boolean; items: RestaurantItem[]; error?: string }> {
  const { apiKey, coords, keyword, radius, signal } = params;
  const locStr = `${coords.lng},${coords.lat}`;

  // 优先请求高德 POI 2.0 (v5/place/around)，字段更规范且支持营业时间与高清图
  const v5Url =
    `https://restapi.amap.com/v5/place/around?key=${encodeURIComponent(apiKey)}` +
    `&location=${encodeURIComponent(locStr)}` +
    `&keywords=${encodeURIComponent(keyword)}` +
    `&types=${CATERING_POI_TYPE}` +
    `&radius=${radius}` +
    `&sortrule=weight` +
    `&page_size=20&page_num=1` +
    `&show_fields=business,photos`;

  try {
    const res = await fetch(v5Url, { signal });
    const data = (await res.json()) as Record<string, unknown>;
    if (data.status === '1' && Array.isArray(data.pois)) {
      const parsed = data.pois
        .map((p) => parseV5Poi(p as Record<string, unknown>))
        .filter((x): x is RestaurantItem => x !== null);
      return { ok: true, items: dedupeRestaurants(parsed) };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    // 静默回退至 v3 接口
  }

  // 自动降级：高德 v3 周边搜索（extensions=all）
  const v3Url =
    `https://restapi.amap.com/v3/place/around?key=${encodeURIComponent(apiKey)}` +
    `&location=${encodeURIComponent(locStr)}` +
    `&keywords=${encodeURIComponent(keyword)}` +
    `&types=${CATERING_POI_TYPE}` +
    `&radius=${radius}` +
    `&sortrule=weight` +
    `&offset=20&page=1` +
    `&extensions=all`;

  try {
    const res = await fetch(v3Url, { signal });
    const data = (await res.json()) as Record<string, unknown>;
    if (data.status === '1' && Array.isArray(data.pois)) {
      const parsed = data.pois
        .map((p) => parseV3Poi(p as Record<string, unknown>))
        .filter((x): x is RestaurantItem => x !== null);
      return { ok: true, items: dedupeRestaurants(parsed) };
    }
    const info = asCleanString(data.info) || '高德地图检索返回异常';
    return { ok: false, items: [], error: info };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      ok: false,
      items: [],
      error: '网络连接不稳定，暂时无法获取周边餐厅数据',
    };
  }
}

/**
 * 检索指定美食附近的优质餐厅：
 * 1. 首先按精确菜名 + 用户选定半径搜索
 * 2. 若无结果，自动按智能兜底词（如「火锅」「面馆」「甜品」）重试
 * 3. 若当前半径 < 5km 且仍无结果，自动扩大到 5km 兜底，尽量避免空白页
 */
export async function searchNearbyRestaurants(params: {
  food: FoodItem;
  coords: GeoCoords;
  radius: SearchRadius;
  signal?: AbortSignal;
}): Promise<RestaurantSearchResult> {
  const { food, coords, radius, signal } = params;
  const apiKey = getAmapKey();

  if (!apiKey) {
    return {
      items: [],
      usedKeyword: food.name,
      usedFallbackKeyword: false,
      usedRadius: radius,
      expandedRadius: false,
      error: '尚未配置高德地图 API Key（VITE_AMAP_KEY）',
    };
  }

  // 第 1 轮：精确菜名 + 指定半径
  const primary = await queryAmapAroundOnce({
    apiKey,
    coords,
    keyword: food.name,
    radius,
    signal,
  });

  if (!primary.ok) {
    return {
      items: [],
      usedKeyword: food.name,
      usedFallbackKeyword: false,
      usedRadius: radius,
      expandedRadius: false,
      error: primary.error,
    };
  }

  if (primary.items.length > 0) {
    return {
      items: primary.items,
      usedKeyword: food.name,
      usedFallbackKeyword: false,
      usedRadius: radius,
      expandedRadius: false,
    };
  }

  // 第 2 轮：精确菜名在当前半径无结果 → 尝试通用兜底词
  const fallbackKeyword = getFallbackKeyword(food);
  if (fallbackKeyword !== food.name) {
    const fallbackRes = await queryAmapAroundOnce({
      apiKey,
      coords,
      keyword: fallbackKeyword,
      radius,
      signal,
    });
    if (fallbackRes.ok && fallbackRes.items.length > 0) {
      return {
        items: fallbackRes.items,
        usedKeyword: fallbackKeyword,
        usedFallbackKeyword: true,
        usedRadius: radius,
        expandedRadius: false,
      };
    }
  }

  // 第 3 轮：若用户选的半径小于 5km，则扩大到 5km 再试一次
  if (radius < 5000) {
    const expandedPrimary = await queryAmapAroundOnce({
      apiKey,
      coords,
      keyword: food.name,
      radius: 5000,
      signal,
    });
    if (expandedPrimary.ok && expandedPrimary.items.length > 0) {
      return {
        items: expandedPrimary.items,
        usedKeyword: food.name,
        usedFallbackKeyword: false,
        usedRadius: 5000,
        expandedRadius: true,
      };
    }

    if (fallbackKeyword !== food.name) {
      const expandedFallback = await queryAmapAroundOnce({
        apiKey,
        coords,
        keyword: fallbackKeyword,
        radius: 5000,
        signal,
      });
      if (expandedFallback.ok && expandedFallback.items.length > 0) {
        return {
          items: expandedFallback.items,
          usedKeyword: fallbackKeyword,
          usedFallbackKeyword: true,
          usedRadius: 5000,
          expandedRadius: true,
        };
      }
    }
  }

  return {
    items: [],
    usedKeyword: food.name,
    usedFallbackKeyword: false,
    usedRadius: radius,
    expandedRadius: false,
  };
}

/** 对已获取的餐厅列表进行客户端实时排序 */
export function sortRestaurants(
  items: RestaurantItem[],
  sortMode: RestaurantSortMode
): RestaurantItem[] {
  const copy = [...items];
  if (sortMode === 'distance') {
    return copy.sort((a, b) => a.distanceMeters - b.distanceMeters);
  }
  if (sortMode === 'price') {
    return copy.sort((a, b) => {
      if (a.cost !== null && b.cost !== null) {
        if (a.cost !== b.cost) return a.cost - b.cost;
        return a.distanceMeters - b.distanceMeters;
      }
      if (a.cost !== null) return -1;
      if (b.cost !== null) return 1;
      return a.distanceMeters - b.distanceMeters;
    });
  }
  // 默认：综合评分优先（有评分的排前面，同分按距离由近到远）
  return copy.sort((a, b) => {
    const rA = a.rating ?? -1;
    const rB = b.rating ?? -1;
    if (rA !== rB) return rB - rA;
    return a.distanceMeters - b.distanceMeters;
  });
}

async function queryInputTipsOnce(
  apiKey: string,
  keyword: string,
  city?: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const url =
    `https://restapi.amap.com/v3/assistant/inputtips?key=${encodeURIComponent(apiKey)}` +
    `&keywords=${encodeURIComponent(keyword)}` +
    (city ? `&city=${encodeURIComponent(city)}` : '') +
    `&datatype=all`;

  const res = await fetch(url, { signal });
  const data = (await res.json()) as Record<string, unknown>;
  if (data.status !== '1' || !Array.isArray(data.tips)) return [];

  const suggestions: LocationSuggestion[] = [];
  for (let i = 0; i < data.tips.length; i += 1) {
    const tip = data.tips[i] as Record<string, unknown>;
    const name = asCleanString(tip.name);
    if (!name) continue;
    suggestions.push({
      id: asCleanString(tip.id) || `tip-${i}-${name}`,
      name,
      district: asCleanString(tip.district),
      address: asCleanString(tip.address),
      adcode: asCleanString(tip.adcode),
      location: parseLocationString(tip.location),
    });
    if (suggestions.length >= 6) break;
  }
  return suggestions;
}

/** 高德地名联想（优先同城，同城无匹配时自动回退全国联想） */
export async function fetchLocationSuggestions(
  query: string,
  cityHint?: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const apiKey = getAmapKey();
  const trimmed = query.trim();
  if (!apiKey || !trimmed) return [];

  const cleanCity = cityHint
    ? cityHint.split('·')[0].replace(/定位失败|待配置Key/g, '').trim()
    : '';

  try {
    if (cleanCity) {
      const localTips = await queryInputTipsOnce(apiKey, trimmed, cleanCity, signal);
      if (localTips.length > 0) return localTips;
    }
    return await queryInputTipsOnce(apiKey, trimmed, undefined, signal);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return [];
  }
}

async function queryGeocodeOnce(
  apiKey: string,
  address: string,
  city?: string
): Promise<GeoCoords | null> {
  const url =
    `https://restapi.amap.com/v3/geocode/geo?key=${encodeURIComponent(apiKey)}` +
    `&address=${encodeURIComponent(address)}` +
    (city ? `&city=${encodeURIComponent(city)}` : '');
  const res = await fetch(url);
  const data = (await res.json()) as Record<string, unknown>;
  if (
    data.status === '1' &&
    Array.isArray(data.geocodes) &&
    data.geocodes.length > 0
  ) {
    const first = data.geocodes[0] as Record<string, unknown>;
    return parseLocationString(first.location);
  }
  return null;
}

/** 若联想项未携带经纬度或用户直接回车切换：优先按高德热度联想解析（更符合“三里屯/春熙路”等商圈简称），再回退地理编码 */
export async function resolveLocationCoordinates(
  addressQuery: string,
  cityHint?: string
): Promise<GeoCoords | null> {
  const apiKey = getAmapKey();
  const trimmed = addressQuery.trim();
  if (!apiKey || !trimmed) return null;

  const cleanCity = cityHint
    ? cityHint.split('·')[0].replace(/定位失败|待配置Key/g, '').trim()
    : '';

  try {
    if (cleanCity) {
      const localTips = await queryInputTipsOnce(apiKey, trimmed, cleanCity);
      const localMatch = localTips.find((t) => t.location !== null);
      if (localMatch?.location) return localMatch.location;
    }

    const globalTips = await queryInputTipsOnce(apiKey, trimmed);
    const globalMatch = globalTips.find((t) => t.location !== null);
    if (globalMatch?.location) return globalMatch.location;

    if (cleanCity) {
      const localGeo = await queryGeocodeOnce(apiKey, trimmed, cleanCity);
      if (localGeo) return localGeo;
    }

    return await queryGeocodeOnce(apiKey, trimmed);
  } catch {
    return null;
  }
}

/** 重新获取当前浏览器 GPS 精确位置与可读地名 */
export async function requestFreshGpsLocation(): Promise<ActiveLocation | null> {
  const coords = await getBrowserCoordinates();
  if (!coords) return null;

  const apiKey = getAmapKey();
  if (!apiKey) {
    return {
      label: '当前定位',
      cityHint: '',
      coords,
      source: 'gps',
    };
  }

  try {
    const regeoUrl = `https://restapi.amap.com/v3/geocode/regeo?key=${encodeURIComponent(
      apiKey
    )}&location=${coords.lng},${coords.lat}&extensions=base`;
    const res = await fetch(regeoUrl);
    const data = (await res.json()) as Record<string, unknown>;
    const regeocode = data.regeocode as Record<string, unknown> | undefined;
    const comp = regeocode?.addressComponent as
      | Record<string, unknown>
      | undefined;

    const cityStr = asCleanString(comp?.city) || asCleanString(comp?.province);
    const districtStr = asCleanString(comp?.district);
    const township = asCleanString(comp?.township);

    const shortLabel =
      districtStr && township
        ? `${districtStr}·${township}`
        : cityStr && districtStr
          ? `${cityStr.replace(/市$/, '')}·${districtStr}`
          : cityStr || '当前定位';

    return {
      label: shortLabel,
      cityHint: cityStr,
      coords,
      source: 'gps',
    };
  } catch {
    return {
      label: '当前定位',
      cityHint: '',
      coords,
      source: 'gps',
    };
  }
}

export function formatDistance(meters: number): string {
  if (meters <= 0) return '附近';
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

export function estimateTravelLabel(meters: number): string {
  if (meters <= 0) return '就在附近';
  if (meters <= 1500) {
    const walkMins = Math.max(1, Math.round(meters / 75));
    return `步行约 ${walkMins} 分钟`;
  }
  const rideMins = Math.max(5, Math.round(meters / 260));
  return `骑行/驾车约 ${rideMins} 分钟`;
}

/** 构造高德 URI 导航链接（1.5km 内默认步行，超过 1.5km 默认驾车） */
export function buildAmapNavigationUrl(
  restaurant: RestaurantItem,
  originCoords: GeoCoords | null
): string {
  const mode = restaurant.distanceMeters <= 1500 ? 'walk' : 'car';
  const toParam = `${restaurant.location.lng},${restaurant.location.lat},${restaurant.name}`;
  const fromParam = originCoords
    ? `&from=${encodeURIComponent(`${originCoords.lng},${originCoords.lat},我的位置`)}`
    : '';

  return `https://uri.amap.com/navigation?to=${encodeURIComponent(toParam)}${fromParam}&mode=${mode}&coordinate=gaode&callnative=1&src=BiteDecide`;
}

/** 构造兜底的高德关键词搜索链接 */
export function buildAmapSearchFallbackUrl(keyword: string): string {
  return `https://uri.amap.com/search?keyword=${encodeURIComponent(keyword)}&callnative=1&src=BiteDecide`;
}

/**
 * 大众点评 PC 端搜索路由 `/search/keyword/<cityId>/0_<关键词>` 必须传入有效的非零 cityId，
 * 传入 `0` 会被直接 302 重定向至首页并丢弃关键词。此处覆盖全国主要直辖市、省会及热门城市。
 */
const DIANPING_CITY_ID_MAP: Record<string, number> = {
  上海: 1,
  北京: 2,
  杭州: 3,
  广州: 4,
  南京: 5,
  苏州: 6,
  深圳: 7,
  成都: 8,
  重庆: 9,
  天津: 10,
  宁波: 11,
  扬州: 12,
  无锡: 13,
  福州: 14,
  厦门: 15,
  武汉: 16,
  西安: 17,
  沈阳: 18,
  大连: 19,
  青岛: 21,
  济南: 22,
  海口: 23,
  石家庄: 24,
  太原: 35,
  呼和浩特: 47,
  长春: 70,
  哈尔滨: 79,
  合肥: 110,
  南昌: 134,
  郑州: 160,
  珠海: 206,
  佛山: 208,
  东莞: 219,
  南宁: 221,
  三亚: 235,
  贵阳: 258,
  昆明: 267,
  香港: 341,
  澳门: 342,
  长沙: 344,
  拉萨: 345,
  兰州: 361,
  西宁: 374,
  银川: 381,
  乌鲁木齐: 387,
};

function resolveDianpingCityId(cityName: string): number | null {
  const normalized = cityName
    .trim()
    .replace(/(特别行政区|市|地区)$/u, '');
  if (!normalized) return null;
  return DIANPING_CITY_ID_MAP[normalized] ?? null;
}

/** 构造大众点评搜店链接（按餐厅所在城市匹配有效 cityId，避免 cityId=0 被重定向回首页） */
export function buildDianpingSearchUrl(restaurant: RestaurantItem): string {
  const cleanName = restaurant.name.replace(/[/\\]+/g, ' ').trim();
  const matchedCityId = resolveDianpingCityId(restaurant.cityName);

  if (matchedCityId !== null) {
    return `https://www.dianping.com/search/keyword/${matchedCityId}/0_${encodeURIComponent(cleanName)}`;
  }

  // 未命中小城市时仍使用有效 cityId=1，并在关键词中带上城市名确保直达搜索页而非首页
  const fallbackQuery = restaurant.cityName
    ? `${restaurant.cityName} ${cleanName}`
    : cleanName;
  return `https://www.dianping.com/search/keyword/1/0_${encodeURIComponent(fallbackQuery)}`;
}

/**
 * 构造美团网页端入口链接：
 * 美团已下线 PC 端 `/s/<关键词>/` 网页搜店路由（访问会 301 跳转至 /error/404），
 * 故桌面端与网页兜底统一跳转美团官方首页（HTTP 200），并配合自动复制店名引导。
 */
export function buildMeituanSearchUrl(): string {
  return 'https://www.meituan.com/';
}
