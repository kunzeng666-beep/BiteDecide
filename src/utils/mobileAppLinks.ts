import type { RestaurantItem } from '../types/restaurant';
import {
  buildAmapNavigationUrl,
  buildAmapSearchFallbackUrl,
  buildDianpingSearchUrl,
  buildMeituanSearchUrl,
} from './amapPlaces';
import type { GeoCoords } from './amapWeather';

export type MobilePlatform = 'ios' | 'android' | 'desktop';
export type ExternalAppTarget = 'amap' | 'dianping' | 'meituan';

export interface LaunchExternalAppResult {
  mode: 'desktop' | 'wechat' | 'app';
  copiedName: boolean;
  notice: string;
}

/** 检测当前运行终端（兼容 iPadOS 桌面 UA 与鸿蒙系统） */
export function detectMobilePlatform(): MobilePlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (
    /Macintosh/i.test(ua) &&
    typeof navigator.maxTouchPoints === 'number' &&
    navigator.maxTouchPoints > 1
  ) {
    return 'ios';
  }
  if (/Android|HarmonyOS|OpenHarmony/i.test(ua)) return 'android';
  return 'desktop';
}

/** 是否位于微信内置浏览器（微信会拦截所有第三方 App URL Scheme） */
export function isWeChatBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /MicroMessenger/i.test(navigator.userAgent || '');
}

/** 尽量在同步用户手势内触发剪贴板复制（不阻塞紧随其后的 Scheme 跳转） */
export function triggerSilentCopy(text: string): boolean {
  if (!text || typeof document === 'undefined') return false;

  try {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {
        // 忽略权限异常
      });
      return true;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/** 构造高德地图原生 App 路径规划 Scheme（坐标已是 GCJ-02，故 dev=0） */
export function buildAmapAppNavigationScheme(
  restaurant: RestaurantItem,
  originCoords: GeoCoords | null,
  platform: 'ios' | 'android'
): string {
  const travelType = restaurant.distanceMeters <= 1500 ? '2' : '0'; // 2=步行，0=驾车
  const params = new URLSearchParams({
    sourceApplication: 'BiteDecide',
    dlat: String(restaurant.location.lat),
    dlon: String(restaurant.location.lng),
    dname: restaurant.name,
    dev: '0',
    t: travelType,
  });

  if (restaurant.id && !restaurant.id.startsWith('poi-')) {
    params.set('did', restaurant.id);
  }

  if (originCoords) {
    params.set('slat', String(originCoords.lat));
    params.set('slon', String(originCoords.lng));
    params.set('sname', '我的位置');
  }

  if (platform === 'ios') {
    params.set('m', '0');
    return `iosamap://path?${params.toString()}`;
  }

  return `amapuri://route/plan/?${params.toString()}`;
}

/** 构造高德地图原生 App 关键词搜店 Scheme */
export function buildAmapAppSearchScheme(
  keyword: string,
  platform: 'ios' | 'android'
): string {
  const params = new URLSearchParams({
    sourceApplication: 'BiteDecide',
    dev: '0',
  });
  if (platform === 'ios') {
    params.set('name', keyword);
    return `iosamap://poi?${params.toString()}`;
  }
  params.set('keywords', keyword);
  return `androidamap://poi?${params.toString()}`;
}

/** 构造大众点评原生 App 搜店 Scheme（App 内已知当前城市，直接搜纯店名命中率更高） */
export function buildDianpingAppScheme(restaurantName: string): string {
  return `dianping://searchshoplist?keyword=${encodeURIComponent(restaurantName)}`;
}

/** 构造大众点评移动端网页兜底链接（旧版 m.dianping.com/shoplist/search 已失效，改用带有效 cityId 的官方搜索页） */
export function buildDianpingMobileWebUrl(restaurant: RestaurantItem): string {
  return buildDianpingSearchUrl(restaurant);
}

/** 构造美团原生 App 搜店 Scheme */
export function buildMeituanAppScheme(restaurantName: string): string {
  return `imeituan://www.meituan.com/search?q=${encodeURIComponent(restaurantName)}`;
}

/**
 * 尝试通过 URL Scheme 唤起原生 App，并在明确未唤起时温和回退网页版：
 * - 监听 visibilitychange / pagehide / blur：一旦切走或弹出系统确认框立刻取消回退
 * - 回退延迟设为 2200ms，兼顾 iOS Safari 系统“是否打开 App”弹窗阅读时间
 * - 结合墙钟时间差判断：若定时回调因切后台被系统挂起，绝不误跳网页
 */
function openSchemeWithFallback(
  schemeUrl: string,
  fallbackWebUrl: string,
  fallbackDelayMs = 2200
): () => void {
  const startTime = Date.now();
  let cancelled = false;

  const cancelFallback = () => {
    if (cancelled) return;
    cancelled = true;
    window.clearTimeout(timerId);
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pagehide', cancelFallback);
    window.removeEventListener('blur', cancelFallback);
  };

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      cancelFallback();
    }
  };

  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', cancelFallback);
  window.addEventListener('blur', cancelFallback);

  const timerId = window.setTimeout(() => {
    if (cancelled) return;
    const elapsed = Date.now() - startTime;
    const stillVisible = document.visibilityState !== 'hidden';
    cancelFallback();

    // 若未切后台且定时器没有明显挂起偏移，说明手机未安装该 App 或被浏览器拦截，回退至网页版
    if (stillVisible && elapsed < fallbackDelayMs + 900) {
      window.location.href = fallbackWebUrl;
    }
  }, fallbackDelayMs);

  // 必须在同步点击手势中直接触发，避免被 iOS Safari 拦截
  window.location.href = schemeUrl;

  return cancelFallback;
}

/**
 * 统一入口：拉起高德地图 / 大众点评 / 美团（手机端直跳原生 App，桌面端新标签页打开网页）
 */
export function launchRestaurantApp(params: {
  target: ExternalAppTarget;
  restaurant: RestaurantItem;
  originCoords: GeoCoords | null;
}): LaunchExternalAppResult {
  const { target, restaurant, originCoords } = params;
  const platform = detectMobilePlatform();

  const webUrl =
    target === 'amap'
      ? buildAmapNavigationUrl(restaurant, originCoords)
      : target === 'dianping'
        ? buildDianpingSearchUrl(restaurant)
        : buildMeituanSearchUrl();

  // 1. 桌面端：美团不跳转，直接提示请用手机搜索；高德与大众点评新标签页打开对应网页
  if (platform === 'desktop') {
    if (target === 'meituan') {
      const copied = triggerSilentCopy(restaurant.name);
      return {
        mode: 'desktop',
        copiedName: copied,
        notice: copied
          ? `当前电脑端已不支持跳转美团看店，请用手机搜索（已为您复制店名「${restaurant.name}」）。`
          : '当前电脑端已不支持跳转美团看店，请用手机搜索。',
      };
    }
    window.open(webUrl, '_blank', 'noopener,noreferrer');
    return {
      mode: 'desktop',
      copiedName: false,
      notice: '',
    };
  }

  const appLabel =
    target === 'amap'
      ? '高德地图'
      : target === 'dianping'
        ? '大众点评'
        : '美团';

  // 点评/美团顺手静默复制店名，确保即使个别版本只进了首页也能一键粘贴搜索
  const copiedName =
    target === 'dianping' || target === 'meituan'
      ? triggerSilentCopy(restaurant.name)
      : false;

  // 2. 微信内置浏览器：微信屏蔽第三方 Scheme，高德直接跳官方 H5（带 callnative），点评/美团提示复制店名并可去浏览器打开
  if (isWeChatBrowser()) {
    if (target === 'amap') {
      window.location.href = webUrl;
      return {
        mode: 'wechat',
        copiedName: false,
        notice: '正在打开高德地图网页版…',
      };
    }

    return {
      mode: 'wechat',
      copiedName,
      notice: copiedName
        ? `微信内无法直跳${appLabel} App，已复制「${restaurant.name}」，可打开${appLabel}直接粘贴搜店，或点右上角用浏览器打开。`
        : `微信内无法直跳${appLabel} App，请点右上角「在浏览器中打开」后再试。`,
    };
  }

  // 3. 手机系统浏览器（iOS Safari / Android 浏览器）：直接用 URL Scheme 唤起原生 App
  const schemeUrl =
    target === 'amap'
      ? buildAmapAppNavigationScheme(restaurant, originCoords, platform)
      : target === 'dianping'
        ? buildDianpingAppScheme(restaurant.name)
        : buildMeituanAppScheme(restaurant.name);

  const mobileFallbackUrl =
    target === 'dianping' ? buildDianpingMobileWebUrl(restaurant) : webUrl;

  openSchemeWithFallback(schemeUrl, mobileFallbackUrl);

  return {
    mode: 'app',
    copiedName,
    notice: copiedName
      ? `正在唤起${appLabel} App（已顺手复制店名，若未自动带入可直接粘贴）`
      : `正在唤起${appLabel} App（未安装将自动切换网页版）`,
  };
}

/** 统一入口：兜底直接去高德搜索菜名（手机端优先拉起高德 App） */
export function launchAmapKeywordSearch(keyword: string): void {
  const webUrl = buildAmapSearchFallbackUrl(keyword);
  const platform = detectMobilePlatform();

  if (platform === 'desktop') {
    window.open(webUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  if (isWeChatBrowser()) {
    window.location.href = webUrl;
    return;
  }

  const schemeUrl = buildAmapAppSearchScheme(keyword, platform);
  openSchemeWithFallback(schemeUrl, webUrl);
}
