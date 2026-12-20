/** 记录本次会话已加载完成的图片 URL，再次渲染或经预加载后可直接零闪烁秒显 */
export const LOADED_IMAGE_CACHE = new Set<string>();

/** 静默预加载指定图片列表（用于扭蛋摇奖期间、主理人下一题提前缓存） */
export function preloadImageUrls(urls: readonly (string | undefined | null)[]) {
  if (typeof Image === 'undefined') return;
  for (const raw of urls) {
    const url = raw?.trim();
    if (!url || LOADED_IMAGE_CACHE.has(url)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      LOADED_IMAGE_CACHE.add(url);
    };
    img.src = url;
  }
}
