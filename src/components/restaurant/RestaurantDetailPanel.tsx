import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react';
import type { FoodItem } from '../../types/food';
import type { RestaurantItem } from '../../types/restaurant';
import {
  buildAmapNavigationUrl,
  buildDianpingSearchUrl,
  buildMeituanSearchUrl,
  estimateTravelLabel,
  formatDistance,
} from '../../utils/amapPlaces';
import type { GeoCoords } from '../../utils/amapWeather';
import {
  detectMobilePlatform,
  launchRestaurantApp,
  triggerSilentCopy,
  type ExternalAppTarget,
} from '../../utils/mobileAppLinks';
import {
  ClockIcon,
  CoinIcon,
  InfoIcon,
  MapFoldIcon,
  PhoneIcon,
  PinIcon,
  StarIcon,
} from '../shared/AppIcons';
import WarmImage from '../shared/WarmImage';

interface RestaurantDetailPanelProps {
  restaurant: RestaurantItem;
  food: FoodItem;
  originCoords: GeoCoords | null;
  onClose?: () => void;
  /** 嵌入外层滚动抽屉时隐藏外框阴影与绝对定位关闭按钮，避免横向溢出 */
  embedded?: boolean;
}

/** 高德地图 App 风格矢量小图标 */
function AmapAppIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="w-[22px] h-[22px] shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill="#2B85FF"
        stroke="#3B2314"
        strokeWidth="1.8"
      />
      {/* 底部绿色地图弧线 */}
      <path
        d="M5 21.5 C9.5 18.2 18.5 18.2 23 21.5"
        stroke="#4ADE80"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* 高德标志性白色上指导航箭头 */}
      <path
        d="M14 5.5 L21.2 19.2 L14 15.8 L6.8 19.2 Z"
        fill="#FFFFFF"
        stroke="#1D4ED8"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path d="M14 5.5 L21.2 19.2 L14 15.8 Z" fill="#DBEAFE" />
    </svg>
  );
}

/** 大众点评 App 风格矢量小图标 */
function DianpingAppIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="w-[22px] h-[22px] shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill="#FF6633"
        stroke="#3B2314"
        strokeWidth="1.8"
      />
      {/* 标志性白色笑脸小人剪影 */}
      <circle cx="14" cy="15.2" r="8" fill="#FFFFFF" />
      <path
        d="M11.6 7.8 C12.4 5.4 15.8 5.2 16.4 7.8"
        fill="#FFFFFF"
      />
      {/* 弯弯笑眼与大笑嘴巴 */}
      <path
        d="M10.4 13.8 C11 12.6 12.2 12.6 12.8 13.8"
        stroke="#FF6633"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M15.2 13.8 C15.8 12.6 17 12.6 17.6 13.8"
        stroke="#FF6633"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M10.4 16.6 C11.4 19.6 16.6 19.6 17.6 16.6 Z"
        fill="#FF6633"
      />
    </svg>
  );
}

/** 美团 App 风格矢量小图标（美团黄底 + 标志性深色袋鼠耳朵剪影） */
function MeituanAppIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="w-[22px] h-[22px] shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill="#FFD100"
        stroke="#3B2314"
        strokeWidth="1.8"
      />
      {/* 美团标志性双耳袋鼠剪影 */}
      <path
        d="M9.6 12.2 L7.8 6.4 C7.5 5.4 8.7 4.9 9.5 5.7 L12.6 9.2 C13.5 9 14.5 9 15.4 9.2 L18.5 5.7 C19.3 4.9 20.5 5.4 20.2 6.4 L18.4 12.2 C20 13.6 20.8 15.6 20.4 17.8 C19.8 20.6 17.2 22.2 14 22.2 C10.8 22.2 8.2 20.6 7.6 17.8 C7.2 15.6 8 13.6 9.6 12.2 Z"
        fill="#222222"
      />
      {/* 萌系大眼睛与小鼻子 */}
      <circle cx="11.4" cy="15.2" r="1.4" fill="#FFD100" />
      <circle cx="16.6" cy="15.2" r="1.4" fill="#FFD100" />
      <path
        d="M12.5 18.2 Q14 19.6 15.5 18.2"
        stroke="#FFD100"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 复制店名配套矢量小图标 */
function CopyAppIcon({ copied }: { copied: boolean }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="w-[22px] h-[22px] shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill={copied ? '#4ADE80' : '#FFF3D6'}
        stroke="#3B2314"
        strokeWidth="1.8"
      />
      {copied ? (
        <path
          d="M8.5 14.5 L12.3 18.2 L19.8 10.2"
          stroke="#3B2314"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <>
          <rect
            x="10.5"
            y="9.5"
            width="10"
            height="12"
            rx="2"
            fill="#FFFFFF"
            stroke="#3B2314"
            strokeWidth="1.8"
          />
          <path
            d="M8.2 17.5 H7.8 C6.8 17.5 6 16.7 6 15.7 V7.8 C6 6.8 6.8 6 7.8 6 H14.8 C15.8 6 16.5 6.8 16.5 7.8"
            stroke="#3B2314"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

/**
 * 餐厅详情面板（PC 端常驻右侧分栏，移动端作为弹窗抽屉展示）
 * 包含实景相册（支持后台预加载 + 切图即时加载动效，无实拍时优雅降级为当前锁定菜品手绘插画）、
 * 评分/人均/营业时间/电话/地址，以及高德导航、大众点评、美团搜店与一键复制功能
 */
export default function RestaurantDetailPanel({
  restaurant,
  food,
  originCoords,
  onClose,
  embedded = false,
}: RestaurantDetailPanelProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [loadedPhotoUrls, setLoadedPhotoUrls] = useState<string[]>([]);
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<string[]>([]);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // 静默预加载当前门店的全部实拍图，加速左右切换响应
  useEffect(() => {
    if (restaurant.photos.length === 0) return;
    let active = true;
    const preloaders: HTMLImageElement[] = [];

    for (const url of restaurant.photos) {
      const img = new Image();
      img.onload = () => {
        if (!active) return;
        setLoadedPhotoUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
      };
      img.onerror = () => {
        if (!active) return;
        setFailedPhotoUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
      };
      img.src = url;
      preloaders.push(img);
    }

    return () => {
      active = false;
      for (const img of preloaders) {
        img.onload = null;
        img.onerror = null;
      }
    };
  }, [restaurant.photos]);

  const validPhotos = restaurant.photos.filter(
    (url) => !failedPhotoUrls.includes(url)
  );
  const safeIndex =
    validPhotos.length > 0 ? Math.min(photoIndex, validPhotos.length - 1) : 0;
  const activePhotoUrl = validPhotos[safeIndex] ?? null;
  const isPhotoLoaded =
    activePhotoUrl !== null && loadedPhotoUrls.includes(activePhotoUrl);

  const fullAddress =
    restaurant.district &&
    restaurant.address &&
    !restaurant.address.includes(restaurant.district)
      ? `${restaurant.district} ${restaurant.address}`
      : restaurant.address || restaurant.district || '地址以高德地图详情为准';

  const phoneList = restaurant.tel
    ? restaurant.tel
        .split(/[;；,/]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 2)
    : [];

  const amapUrl = buildAmapNavigationUrl(restaurant, originCoords);
  const dianpingUrl = buildDianpingSearchUrl(restaurant);
  const meituanUrl = buildMeituanSearchUrl();

  const showNotice = (message: string) => {
    setLaunchNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setLaunchNotice(null);
    }, 5500);
  };

  const handleExternalAppClick = (
    e: MouseEvent<HTMLAnchorElement>,
    target: ExternalAppTarget
  ) => {
    // PC 桌面端：高德与大众点评保留新标签页打开；美团已下线 PC 搜店，拦截跳转并直接提示使用手机搜索
    if (detectMobilePlatform() === 'desktop') {
      if (target === 'meituan') {
        e.preventDefault();
        const copiedOk = triggerSilentCopy(restaurant.name);
        showNotice(
          copiedOk
            ? `当前电脑端已不支持跳转美团看店，请用手机搜索（已为您复制店名「${restaurant.name}」）。`
            : '当前电脑端已不支持跳转美团看店，请用手机搜索。'
        );
      }
      return;
    }

    e.preventDefault();
    const res = launchRestaurantApp({ target, restaurant, originCoords });
    if (res.notice) {
      showNotice(res.notice);
    }
  };

  const handleCopy = async () => {
    const text = restaurant.name;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 忽略剪贴板权限拒绝
    }
  };

  return (
    <div
      className={
        embedded
          ? 'bg-[#fffdf9] p-3.5 sm:p-5 flex flex-col gap-3 sm:gap-4 relative'
          : 'sketch-box bg-[#fffdf9] p-3.5 sm:p-5 flex flex-col gap-3 sm:gap-4 relative'
      }
    >
      {/* 独立面板关闭按钮（embedded 模式下由外层抽屉固定顶栏提供常驻关闭按钮） */}
      {onClose && !embedded && (
        <button
          type="button"
          onClick={onClose}
          title="关闭详情"
          aria-label="关闭详情"
          className="absolute -top-2.5 -right-2.5 sm:-top-3 sm:-right-3 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[2.5px] border-[#3b2314] shadow-[0_2.5px_0_#3b2314] bg-[#fff1d6] hover:bg-[#fde68a] font-black text-sm flex items-center justify-center cursor-pointer transition-all"
        >
          ✕
        </button>
      )}

      {/* 1. 门店实景图（16:9 完整适配，切图即时呈现手绘加载态，无实拍时优雅回退至锁定美食的手绘插画） */}
      <div className="w-full aspect-video bg-[#fff8eb] rounded-2xl border border-[#3b2314]/14 overflow-hidden relative group">
        {activePhotoUrl ? (
          <>
            <img
              key={activePhotoUrl}
              src={activePhotoUrl}
              alt={restaurant.name}
              decoding="async"
              draggable={false}
              onLoad={() =>
                setLoadedPhotoUrls((prev) =>
                  prev.includes(activePhotoUrl) ? prev : [...prev, activePhotoUrl]
                )
              }
              onError={() =>
                setFailedPhotoUrls((prev) =>
                  prev.includes(activePhotoUrl) ? prev : [...prev, activePhotoUrl]
                )
              }
              className={`w-full h-full object-cover object-center transition-[opacity,transform] duration-300 ease-out ${
                isPhotoLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
              }`}
            />

            {/* 切图 / 首图下载中：立刻展示暖系手绘加载覆盖层，避免卡在旧图 */}
            {!isPhotoLoaded && (
              <div className="absolute inset-0 bg-[#fff6e5] flex flex-col items-center justify-center gap-2 overflow-hidden">
                <div
                  className="animate-shimmer absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(105deg, transparent 18%, rgba(253, 230, 138, 0.52) 50%, transparent 82%)',
                  }}
                />
                <div className="static-pill relative z-10 inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#fffdf9]/95 shadow-[0_4px_12px_rgba(59,35,20,0.08)] text-[12.5px] font-black text-[#3b2314]">
                  <span className="inline-block w-3.5 h-3.5 rounded-full border-[2.5px] border-[#f59e0b] border-t-transparent animate-spin" />
                  <span>
                    正在加载门店实拍
                    {validPhotos.length > 1
                      ? ` (${safeIndex + 1}/${validPhotos.length})`
                      : '…'}
                  </span>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <WarmImage src={food.visual.image} alt={food.name} />
            {food.visual.image && (
              <span className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full bg-[#3b2314]/82 text-[#fffbeb] text-[11px] font-bold">
                菜品示意（暂无门店实拍）
              </span>
            )}
          </>
        )}

        {/* 多图切换控制（z-20 置于加载层之上，允许加载中途继续切换下一张） */}
        {validPhotos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setPhotoIndex(
                  (prev) => (prev - 1 + validPhotos.length) % validPhotos.length
                )
              }
              aria-label="上一张门店图片"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#fff1d6]/95 hover:bg-[#fde047] border-2 border-[#3b2314] shadow-[0_2px_0_#3b2314] font-black text-sm flex items-center justify-center cursor-pointer transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() =>
                setPhotoIndex((prev) => (prev + 1) % validPhotos.length)
              }
              aria-label="下一张门店图片"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#fff1d6]/95 hover:bg-[#fde047] border-2 border-[#3b2314] shadow-[0_2px_0_#3b2314] font-black text-sm flex items-center justify-center cursor-pointer transition-colors"
            >
              ›
            </button>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3b2314]/65">
              {validPhotos.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setPhotoIndex(idx)}
                  aria-label={`查看第 ${idx + 1} 张照片`}
                  className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'bg-[#fde047] w-4'
                      : 'bg-white/70 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* 2. 店名与核心指标（评分 / 人均 / 距离） */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <h3 className="text-[19px] sm:text-[22px] font-black text-[#3b2314] leading-snug">
          {restaurant.name}
        </h3>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[13px] font-extrabold">
          <span className="static-pill inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 bg-[#fef3c7]/90 text-[#92400e]">
            <StarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>
              {restaurant.rating !== null
                ? `${restaurant.rating.toFixed(1)} 分`
                : '暂无评分'}
            </span>
          </span>

          <span className="static-pill inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 bg-[#ffedd5]/90 text-[#9a3412]">
            <CoinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>
              {restaurant.cost !== null ? `人均 ¥${restaurant.cost}` : '人均待定'}
            </span>
          </span>

          <span className="static-pill inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 bg-[#ecfccb]/90 text-[#3f6212]">
            <PinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>
              {formatDistance(restaurant.distanceMeters)} ·{' '}
              {estimateTravelLabel(restaurant.distanceMeters)}
            </span>
          </span>
        </div>

        {/* 商圈与菜系标签（静态只读元数据） */}
        {(restaurant.businessArea || restaurant.tags.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {restaurant.businessArea && (
              <span className="static-pill px-2.5 py-0.5 bg-[#f7ede0]/80 text-[12px] font-bold text-[#6e4730]">
                {restaurant.businessArea}
              </span>
            )}
            {restaurant.tags.map((tag) => (
              <span
                key={tag}
                className="static-pill px-2.5 py-0.5 bg-[#f7ede0]/80 text-[12px] font-bold text-[#6e4730]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 3. 2×2 实体功能按键区（彩色/暖杏底色 + 深咖清晰描边 + 按压厚度，绝不使用白矩形） */}
      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={handleCopy}
          className="sketch-btn sketch-btn-soft rounded-2xl py-2 sm:py-2.5 px-2 sm:px-3 text-[12.5px] sm:text-[14px] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
        >
          <CopyAppIcon copied={copied} />
          <span>{copied ? '已复制店名' : '复制店名'}</span>
        </button>

        <a
          href={amapUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handleExternalAppClick(e, 'amap')}
          className="sketch-btn rounded-2xl bg-[#e0f2fe] hover:bg-[#bae6fd] py-2 sm:py-2.5 px-2 sm:px-3 text-[12.5px] sm:text-[14px] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap no-underline"
        >
          <AmapAppIcon />
          <span>高德地图导航</span>
        </a>

        <a
          href={dianpingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handleExternalAppClick(e, 'dianping')}
          className="sketch-btn rounded-2xl bg-[#ffedd5] hover:bg-[#fed7aa] py-2 sm:py-2.5 px-2 sm:px-3 text-[12.5px] sm:text-[14px] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap no-underline"
        >
          <DianpingAppIcon />
          <span>大众点评搜店</span>
        </a>

        <a
          href={meituanUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => handleExternalAppClick(e, 'meituan')}
          className="sketch-btn rounded-2xl bg-[#fef3c7] hover:bg-[#fde68a] py-2 sm:py-2.5 px-2 sm:px-3 text-[12.5px] sm:text-[14px] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap no-underline"
        >
          <MeituanAppIcon />
          <span>美团看店</span>
        </a>
      </div>

      {/* 移动端唤起 App 时的轻提示（含静默复制店名或微信内置浏览器提示） */}
      {launchNotice && (
        <div
          role="status"
          className="rounded-xl bg-[#fef3c7]/85 border border-[#3b2314]/15 px-3 py-2 text-[12.5px] font-bold text-[#6e4730] leading-snug"
        >
          {launchNotice}
        </div>
      )}

      {/* 4. 默认收起的「详细信息」下拉菜单（置于跳转按钮下方，点击展开营业时间 / 门店地址 / 联系电话） */}
      <div className="rounded-2xl bg-[#fff8eb]/80 border border-[#3b2314]/15 overflow-hidden">
        <button
          type="button"
          onClick={() => setDetailsExpanded((prev) => !prev)}
          aria-expanded={detailsExpanded}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-[13.5px] font-black text-[#3b2314] bg-[#fff3dc]/70 hover:bg-[#fde68a]/60 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <InfoIcon className="w-4 h-4 shrink-0" />
            <span>详细信息</span>
          </span>
          <span
            className={`text-xs text-[#92400e] transition-transform duration-200 ${
              detailsExpanded ? 'rotate-180' : 'rotate-0'
            }`}
          >
            ▼
          </span>
        </button>

        {detailsExpanded && (
          <div className="px-3.5 pb-3 pt-2 border-t border-[#e7cfa8] flex flex-col gap-2 text-[13.5px] font-semibold text-[#5c3a21]">
            <div className="flex items-start gap-2">
              <ClockIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong className="text-[#3b2314]">营业时间：</strong>
                {restaurant.openTimeToday || '以门店实际营业时间为准'}
              </span>
            </div>

            <div className="flex items-start gap-2">
              <MapFoldIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong className="text-[#3b2314]">门店地址：</strong>
                {fullAddress}
              </span>
            </div>

            {phoneList.length > 0 && (
              <div className="flex items-start gap-2">
                <PhoneIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="text-[#3b2314]">联系电话：</strong>
                  {phoneList.map((tel, idx) => (
                    <Fragment key={tel}>
                      {idx > 0 && (
                        <span className="text-[#b89778] font-bold select-none">
                          {' / '}
                        </span>
                      )}
                      <a
                        href={`tel:${tel}`}
                        className="underline decoration-[#f59e0b] decoration-2 underline-offset-2 text-[#92400e] hover:text-[#3b2314]"
                      >
                        {tel}
                      </a>
                    </Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
