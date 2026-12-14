import { useEffect } from 'react';
import HomeSplitStage from './components/HomeSplitStage';

export default function App() {
  useEffect(() => {
    const preloader = document.getElementById('app-preloader');
    if (!preloader) return;

    let rafId = 0;
    let delayTimer: number | null = null;
    let removeTimer: number | null = null;

    // 至少保留极短的品牌开屏过渡（约 360ms），避免本地缓存秒开时画面突兀闪烁
    const elapsed = typeof performance !== 'undefined' ? performance.now() : 400;
    const waitMs = Math.max(0, 360 - elapsed);

    const dismiss = () => {
      rafId = window.requestAnimationFrame(() => {
        preloader.classList.add('is-leaving');
        removeTimer = window.setTimeout(() => {
          preloader.remove();
        }, 360);
      });
    };

    delayTimer = window.setTimeout(dismiss, waitMs);

    return () => {
      if (delayTimer !== null) window.clearTimeout(delayTimer);
      if (removeTimer !== null) window.clearTimeout(removeTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <HomeSplitStage />;
}
