import { useState, type ReactNode } from 'react';
import { LOADED_IMAGE_CACHE } from '../../utils/imageCache';
import FoodImagePlaceholder from './FoodImagePlaceholder';

interface WarmImageProps {
  src?: string | null;
  alt: string;
  compact?: boolean;
  loading?: 'lazy' | 'eager';
  className?: string;
  fallback?: ReactNode;
  onError?: () => void;
}

function WarmImageInner({
  src,
  alt,
  compact = false,
  loading,
  className = 'w-full h-full object-cover object-center',
  fallback,
  onError,
}: Omit<WarmImageProps, 'src'> & { src: string }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(() =>
    LOADED_IMAGE_CACHE.has(src) ? 'loaded' : 'loading'
  );

  if (status === 'error') {
    return <>{fallback ?? <FoodImagePlaceholder compact={compact} />}</>;
  }

  const isLoaded = status === 'loaded';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#fff6e5]">
      {/* 暖系扫光骨架 + 极简餐盖轻盈呼吸加载动画 */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#fff6e5] overflow-hidden"
        >
          <div
            className="animate-shimmer absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(105deg, transparent 18%, rgba(253, 230, 138, 0.52) 50%, transparent 82%)',
            }}
          />

          {compact ? (
            <div className="relative z-10 w-5 h-5 rounded-full border-2 border-[#f59e0b]/40 border-t-[#b45309] animate-spin" />
          ) : (
            <div className="relative z-10 flex flex-col items-center gap-1.5 animate-cloche-breath">
              <svg
                viewBox="0 0 44 36"
                fill="none"
                className="w-10 h-8 sm:w-11 sm:h-9"
              >
                <circle
                  cx="22"
                  cy="7.5"
                  r="3"
                  fill="#EF5B44"
                  stroke="#3B2314"
                  strokeWidth="2"
                />
                <path
                  d="M7 26 C7 16 13.5 10.5 22 10.5 C30.5 10.5 37 16 37 26 Z"
                  fill="#FDE68A"
                  stroke="#3B2314"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M12.5 21.5 C13.5 16.5 17 14 21 13.5"
                  stroke="#FFFDF9"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <rect
                  x="4"
                  y="26"
                  width="36"
                  height="4.2"
                  rx="2.1"
                  fill="#3B2314"
                />
              </svg>
            </div>
          )}
        </div>
      )}

      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        draggable={false}
        onLoad={() => {
          LOADED_IMAGE_CACHE.add(src);
          setStatus('loaded');
        }}
        onError={() => {
          setStatus('error');
          onError?.();
        }}
        className={`${className} transition-[opacity,transform] duration-300 ease-out ${
          isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
        }`}
      />
    </div>
  );
}

/**
 * 全站统一暖系图片组件：
 * - 未加载完成时呈现暖金扫光骨架 + 极简餐盖微动效（紧凑缩略图自动切换轻盈微环）
 * - 加载完成平滑淡入；已缓存或预加载图片即时展示不闪白
 * - 切图时通过 key 自动重置状态，绝不残留上一张旧图
 */
export default function WarmImage({
  src,
  alt,
  compact = false,
  loading,
  className,
  fallback,
  onError,
}: WarmImageProps) {
  const cleanSrc = src?.trim();
  if (!cleanSrc) {
    return <>{fallback ?? <FoodImagePlaceholder compact={compact} />}</>;
  }

  return (
    <WarmImageInner
      key={cleanSrc}
      src={cleanSrc}
      alt={alt}
      compact={compact}
      loading={loading}
      className={className}
      fallback={fallback}
      onError={onError}
    />
  );
}
