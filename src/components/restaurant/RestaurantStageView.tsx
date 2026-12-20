import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import type { FoodItem } from '../../types/food';
import type {
  ActiveLocation,
  LocationSuggestion,
  RestaurantItem,
  RestaurantSearchResult,
  RestaurantSortMode,
  SearchRadius,
} from '../../types/restaurant';
import {
  buildAmapSearchFallbackUrl,
  fetchLocationSuggestions,
  formatDistance,
  requestFreshGpsLocation,
  resolveLocationCoordinates,
  searchNearbyRestaurants,
  sortRestaurants,
} from '../../utils/amapPlaces';
import type { EnvironmentContextData } from '../../utils/amapWeather';
import {
  detectMobilePlatform,
  launchAmapKeywordSearch,
} from '../../utils/mobileAppLinks';
import {
  BulbIcon,
  CompassIcon,
  HomeIcon,
  MapFoldIcon,
  PinIcon,
  RefreshIcon,
  SearchIcon,
  SignalIcon,
  StarIcon,
} from '../shared/AppIcons';
import WarmImage from '../shared/WarmImage';
import RestaurantBackdrop from './RestaurantBackdrop';
import RestaurantDetailPanel from './RestaurantDetailPanel';

interface RestaurantStageViewProps {
  food: FoodItem;
  envContext: EnvironmentContextData | null;
  savedLocation?: ActiveLocation | null;
  onLocationChange?: (loc: ActiveLocation) => void;
  onBackToStage: () => void;
  onBackToHome: () => void;
}

const RADIUS_OPTIONS: readonly { value: SearchRadius; label: string }[] = [
  { value: 1000, label: '1km' },
  { value: 3000, label: '3km' },
  { value: 5000, label: '5km' },
];

const SORT_OPTIONS: readonly { value: RestaurantSortMode; label: string }[] = [
  { value: 'rating', label: '综合评分' },
  { value: 'distance', label: '距离优先' },
  { value: 'price', label: '人均优先' },
];

/** 地图通用 GPS 定位准星图标（替代容易让人误解的飞镖 emoji） */
function GpsLocateIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="w-4 h-4 shrink-0"
    >
      <circle
        cx="12"
        cy="12"
        r="6.5"
        stroke="#3B2314"
        strokeWidth="2.2"
      />
      <circle cx="12" cy="12" r="2.2" fill="#EF5B44" />
      <path
        d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5"
        stroke="#3B2314"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RestaurantCardThumbnail({
  photoUrl,
  food,
}: {
  photoUrl?: string;
  food: FoodItem;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);

  if (photoUrl && !photoFailed) {
    return (
      <WarmImage
        src={photoUrl}
        alt=""
        compact
        loading="lazy"
        onError={() => setPhotoFailed(true)}
      />
    );
  }

  return (
    <WarmImage
      src={food.visual.image}
      alt={food.name}
      compact
      loading="lazy"
    />
  );
}

function buildInitialLocation(
  envContext: EnvironmentContextData | null
): ActiveLocation {
  const rawCity = envContext?.city?.trim() ?? '';
  const hasValidLabel =
    Boolean(rawCity) &&
    !rawCity.includes('待配置') &&
    !rawCity.includes('定位失败');

  return {
    label: hasValidLabel ? rawCity : '请搜索或开启定位',
    cityHint: hasValidLabel ? rawCity.split('·')[0] : '',
    coords: envContext?.coords ?? null,
    source: envContext?.coordsSource ?? (envContext?.coords ? 'ip' : 'none'),
  };
}

/**
 * 模式 3：一锤定食后的全屏手绘「附近好店」推荐舞台
 * - 自动复用首页定位，支持高德地名联想切换商圈/学校、重新 GPS 定位、1/3/5km 半径切换与评分/距离/人均排序
 * - PC 端左列表 + 右常驻详情面板，移动端点击卡片弹出完整详情抽屉
 */
export default function RestaurantStageView({
  food,
  envContext,
  savedLocation,
  onLocationChange,
  onBackToStage,
  onBackToHome,
}: RestaurantStageViewProps) {
  const [activeLocation, setActiveLocation] = useState<ActiveLocation>(
    () => savedLocation ?? buildInitialLocation(envContext)
  );

  const updateLocation = (next: ActiveLocation) => {
    setActiveLocation(next);
    onLocationChange?.(next);
  };
  const [radius, setRadius] = useState<SearchRadius>(3000);
  const [sortMode, setSortMode] = useState<RestaurantSortMode>('rating');
  const [searchTick, setSearchTick] = useState(0);

  // 搜索结果与加载状态
  const [loading, setLoading] = useState(false);
  const [searchResult, setSearchResult] =
    useState<RestaurantSearchResult | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  // 顶部地点搜索联想与地址切换加载状态
  const [locationQuery, setLocationQuery] = useState('');
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [resolvingLocationLabel, setResolvingLocationLabel] = useState<
    string | null
  >(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  // 点击外部自动收起地名联想下拉
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 移动端详情抽屉打开时支持 Esc 键关闭，且视口切回宽屏（≥1024px）时自动收起避免阻塞底层交互
  useEffect(() => {
    if (!mobileDetailOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileDetailOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileDetailOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileDetailOpen]);

  // 地名联想（300ms 防抖 + 实时加载态反馈）
  useEffect(() => {
    const trimmed = locationQuery.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const tips = await fetchLocationSuggestions(
          trimmed,
          activeLocation.cityHint,
          controller.signal
        );
        if (cancelled) return;
        setSuggestions(tips);
        setShowDropdown(true);
      } catch {
        // 忽略已取消请求
      } finally {
        if (!cancelled) {
          setSuggestionsLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [locationQuery, activeLocation.cityHint]);

  // 周边餐厅主搜索（随菜品 / 坐标 / 半径 / 手动重试触发）
  useEffect(() => {
    if (!activeLocation.coords) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      try {
        const res = await searchNearbyRestaurants({
          food,
          coords: activeLocation.coords!,
          radius,
          signal: controller.signal,
        });
        if (cancelled) return;
        setSearchResult(res);
        setSelectedId(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (cancelled) return;
        setSearchResult({
          items: [],
          usedKeyword: food.name,
          usedFallbackKeyword: false,
          usedRadius: radius,
          expandedRadius: false,
          error: '搜索附近餐厅时出现异常，请稍后重试',
        });
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [food, activeLocation.coords, radius, searchTick]);

  const sortedItems = useMemo(
    () => sortRestaurants(searchResult?.items ?? [], sortMode),
    [searchResult, sortMode]
  );

  const activeRestaurant: RestaurantItem | null = useMemo(() => {
    if (sortedItems.length === 0) return null;
    if (selectedId) {
      const found = sortedItems.find((item) => item.id === selectedId);
      if (found) return found;
    }
    return sortedItems[0];
  }, [sortedItems, selectedId]);

  const handleSelectSuggestion = async (tip: LocationSuggestion) => {
    setShowDropdown(false);
    setLocationQuery('');
    setSuggestions([]);
    setSuggestionsLoading(false);
    setLocationFeedback(null);
    setResolvingLocationLabel(tip.name);

    try {
      let coords = tip.location;
      if (!coords) {
        const fullQuery = tip.district ? `${tip.district}${tip.name}` : tip.name;
        coords = await resolveLocationCoordinates(
          fullQuery,
          activeLocation.cityHint
        );
      }

      if (!coords) {
        setLocationFeedback(
          `暂时无法解析「${tip.name}」的坐标，请换个具体商圈或地铁站`
        );
        return;
      }

      const cityMatch = tip.district.match(/^([^省]+省)?([^市]+市)/);
      const nextCityHint = cityMatch?.[2] ?? activeLocation.cityHint;

      updateLocation({
        label: tip.name,
        cityHint: nextCityHint,
        coords,
        source: 'manual',
      });
      setSearchTick((prev) => prev + 1);
    } finally {
      setResolvingLocationLabel(null);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = locationQuery.trim();
    if (!trimmed) return;

    if (suggestions.length > 0 && !suggestionsLoading) {
      await handleSelectSuggestion(suggestions[0]);
      return;
    }

    setLocationFeedback(null);
    setShowDropdown(false);
    setSuggestionsLoading(false);
    setResolvingLocationLabel(trimmed);

    try {
      const coords = await resolveLocationCoordinates(
        trimmed,
        activeLocation.cityHint
      );
      if (!coords) {
        setLocationFeedback(
          `未找到「${trimmed}」，试试输入“城市 + 商圈/学校/地铁站”`
        );
        return;
      }

      setLocationQuery('');
      setSuggestions([]);
      updateLocation({
        label: trimmed,
        cityHint: activeLocation.cityHint,
        coords,
        source: 'manual',
      });
      setSearchTick((prev) => prev + 1);
    } finally {
      setResolvingLocationLabel(null);
    }
  };

  const handleRefreshGps = async () => {
    if (locatingGps) return;
    setLocatingGps(true);
    setLocationFeedback(null);
    setResolvingLocationLabel('当前位置');
    try {
      const fresh = await requestFreshGpsLocation();
      if (fresh) {
        updateLocation(fresh);
        setSearchTick((prev) => prev + 1);
      } else {
        setLocationFeedback('浏览器定位未开启或超时，可直接输入商圈/学校搜索');
      }
    } finally {
      setLocatingGps(false);
      setResolvingLocationLabel(null);
    }
  };

  const isSwitchingOrLoading = Boolean(resolvingLocationLabel) || loading;
  const activeLoadingLabel = resolvingLocationLabel
    ? `正在切换定位至「${resolvingLocationLabel}」…`
    : `正在搜索「${activeLocation.label}」附近 ${radius / 1000}km 的「${food.name}」好店…`;

  const handleSelectCard = (item: RestaurantItem) => {
    setSelectedId(item.id);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const amapFallbackSearchUrl = buildAmapSearchFallbackUrl(food.name);

  const handleAmapFallbackClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (detectMobilePlatform() === 'desktop') return;
    e.preventDefault();
    launchAmapKeywordSearch(food.name);
  };

  return (
    <div
      className={`fixed inset-0 z-50 h-[100dvh] ${
        mobileDetailOpen ? 'overflow-hidden' : 'overflow-y-auto'
      } lg:overflow-hidden flex flex-col text-[#3b2314] select-text`}
    >
      {/* 1. 全屏柔焦暖系手绘街区背景 */}
      <RestaurantBackdrop />

      {/* 2. 前景主体容器（窄屏允许整页顺滑滚动，宽屏锁定双栏各自独立滚动；抽屉展开时隔离底层焦点） */}
      <div
        aria-hidden={mobileDetailOpen}
        inert={mobileDetailOpen}
        className="relative z-10 w-full max-w-[1160px] mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-5 lg:pb-4 lg:flex-1 lg:min-h-0 flex flex-col gap-2.5 sm:gap-3.5"
      >
        {/* ---------- 顶部导航栏 + 锁定美食展示 ---------- */}
        <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onBackToStage}
              className="sketch-btn sketch-btn-soft px-3.5 py-1.5 sm:px-4 sm:py-2 text-[13px] sm:text-[14px] inline-flex items-center gap-1 sm:gap-1.5"
            >
              <span>←</span>
              <span>返回继续挑</span>
            </button>

            <button
              type="button"
              onClick={onBackToHome}
              className="sketch-btn sketch-btn-soft px-3.5 py-1.5 sm:px-4 sm:py-2 text-[13px] sm:text-[14px] inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
            >
              <HomeIcon className="w-4 h-4 shrink-0" />
              <span>首页</span>
            </button>
          </div>

          {/* 右侧：纯标题排版（无卡片边框与阴影，明确区隔于左侧可点击按钮） */}
          <h1 className="pointer-events-none select-none px-1 inline-flex items-baseline gap-0.5 max-w-full">
            <span className="text-[17px] sm:text-[20px] font-black text-[#3b2314] tracking-wide truncate max-w-[160px] sm:max-w-[280px] underline decoration-[#f59e0b]/60 decoration-[4px] underline-offset-4">
              {food.name}
            </span>
            <span className="text-[13.5px] sm:text-[15px] font-extrabold text-[#92400e] shrink-0">
              ·附近好店
            </span>
          </h1>
        </header>

        {/* ---------- 控制面板：位置切换 + 距离半径 + 排序（高于下方列表与详情相册箭头） ---------- */}
        <section className="sketch-box bg-[#fffdf9] px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col gap-2 sm:gap-2.5 relative z-30 overflow-visible">
          {/* 第一行：当前位置展示 + 手动商圈搜索框 + 重新定位 */}
          <div className="flex flex-col md:flex-row md:items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-2 shrink-0">
              <span className="static-pill inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 bg-[#f6ebd8]/80 text-[12.5px] sm:text-[13.5px] font-black text-[#5c3a21]">
                {isSwitchingOrLoading ? (
                  <span className="inline-block w-3.5 h-3.5 rounded-full border-[2.5px] border-[#b45309] border-t-transparent animate-spin shrink-0" />
                ) : (
                  <PinIcon className="w-4 h-4 shrink-0" />
                )}
                <span className="max-w-[190px] sm:max-w-[180px] truncate">
                  {resolvingLocationLabel || activeLocation.label}
                </span>
              </span>
              {activeLocation.source === 'ip' && !isSwitchingOrLoading && (
                <span className="hidden xl:inline text-[12px] font-bold text-[#9a6b48]">
                  城市估算定位，输入商圈更精准
                </span>
              )}
            </div>

            {/* 地点联想搜索框 */}
            <div ref={searchBoxRef} className="relative flex-1 min-w-0">
              <form onSubmit={handleManualSubmit} className="flex gap-1.5 sm:gap-2">
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLocationQuery(val);
                      if (!val.trim()) {
                        setSuggestions([]);
                        setSuggestionsLoading(false);
                        setShowDropdown(false);
                      } else {
                        setSuggestionsLoading(true);
                        setShowDropdown(true);
                      }
                    }}
                    onFocus={() => {
                      if (
                        locationQuery.trim() &&
                        (suggestionsLoading || suggestions.length > 0)
                      ) {
                        setShowDropdown(true);
                      }
                    }}
                    placeholder="搜附近商圈/地点"
                    className="w-full h-9 sm:h-10 pl-3.5 pr-8 sm:pl-4 sm:pr-9 rounded-full border-[1.5px] border-[#3b2314]/25 bg-[#fffaf0] focus:bg-white focus:border-[#3b2314] focus:outline-none text-[13px] sm:text-[13.5px] font-bold text-[#3b2314] placeholder:text-[#9c7858] transition-colors"
                  />
                  {locationQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setLocationQuery('');
                        setSuggestions([]);
                        setSuggestionsLoading(false);
                        setShowDropdown(false);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-[#7c563a] hover:text-[#3b2314] cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={Boolean(resolvingLocationLabel) || !locationQuery.trim()}
                  className="sketch-chip-btn shrink-0 px-3.5 sm:px-4 h-9 sm:h-10 bg-[#fde047] hover:bg-[#facc15] text-[12.5px] sm:text-[13px] disabled:opacity-55 inline-flex items-center gap-1.5"
                >
                  {resolvingLocationLabel && !locatingGps ? (
                    <>
                      <span className="inline-block w-3 h-3 rounded-full border-2 border-[#3b2314] border-t-transparent animate-spin" />
                      <span>切换中</span>
                    </>
                  ) : (
                    <span>切换</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRefreshGps}
                  disabled={locatingGps || Boolean(resolvingLocationLabel)}
                  title="重新获取当前位置"
                  className="sketch-chip-btn shrink-0 px-3 sm:px-3.5 h-9 sm:h-10 bg-[#fff1d6] hover:bg-[#fde68a] text-[12.5px] sm:text-[13px] disabled:opacity-55 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  {locatingGps ? (
                    <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-[#3b2314] border-t-transparent animate-spin" />
                  ) : (
                    <GpsLocateIcon />
                  )}
                  <span className="sm:hidden">
                    {locatingGps ? '定位中' : '定位'}
                  </span>
                  <span className="hidden sm:inline">
                    {locatingGps ? '定位中…' : '重新定位'}
                  </span>
                </button>
              </form>

              {/* 高德地名联想下拉列表（含联想加载态与无结果反馈） */}
              {showDropdown && locationQuery.trim() && (
                <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 sketch-box bg-[#fffdf9] p-1.5 max-h-64 overflow-y-auto">
                  {suggestionsLoading ? (
                    <div className="px-3 py-3 flex items-center gap-2 text-[13px] font-bold text-[#7c563a]">
                      <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-[#f59e0b] border-t-transparent animate-spin shrink-0" />
                      <span>正在联想「{locationQuery.trim()}」附近地点…</span>
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="px-3 py-2.5 text-[12.5px] font-bold text-[#9a6b48]">
                      暂无联想候选，可直接点击右侧「切换」按关键词解析
                    </div>
                  ) : (
                    suggestions.map((tip) => (
                      <button
                        key={tip.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(tip)}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#fef3c7] transition-colors flex flex-col gap-0.5 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[14px] font-black text-[#3b2314] max-w-full">
                          <PinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{tip.name}</span>
                        </span>
                        {(tip.district || tip.address) && (
                          <span className="text-[12px] font-semibold text-[#7c563a] truncate">
                            {[tip.district, tip.address]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {locationFeedback && (
            <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#b45309] px-1">
              <BulbIcon className="w-4 h-4 shrink-0" />
              <span>{locationFeedback}</span>
            </div>
          )}

          {/* 第二行：距离半径 + 排序模式 + 结果计数与智能兜底提示 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 border-t border-[#f3e1c2]">
            <div className="flex flex-wrap items-center gap-3">
              {/* 距离半径 */}
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-black text-[#7c563a]">
                  范围
                </span>
                {RADIUS_OPTIONS.map((opt) => {
                  const active = radius === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRadius(opt.value)}
                      className={`px-2.5 py-1 rounded-full text-[12px] font-black cursor-pointer transition-all ${
                        active
                          ? 'bg-[#fde047] text-[#3b2314] border-[2px] border-[#3b2314] shadow-[0_2px_0_#3b2314]'
                          : 'bg-[#fff3db] text-[#6e4730] border-[1.5px] border-[#3b2314]/35 hover:border-[#3b2314] hover:bg-[#fde68a]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* 排序模式 */}
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-black text-[#7c563a]">
                  排序
                </span>
                {SORT_OPTIONS.map((opt) => {
                  const active = sortMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSortMode(opt.value)}
                      className={`px-2.5 py-1 rounded-full text-[12px] font-black cursor-pointer transition-all ${
                        active
                          ? 'bg-[#f59e0b] text-white border-[2px] border-[#3b2314] shadow-[0_2px_0_#3b2314]'
                          : 'bg-[#fff3db] text-[#6e4730] border-[1.5px] border-[#3b2314]/35 hover:border-[#3b2314] hover:bg-[#fde68a]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 数量与扩展搜索提示 */}
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold text-[#6e4730]">
              {!isSwitchingOrLoading && searchResult && sortedItems.length > 0 && (
                <span>
                  共找到 <strong className="text-[#3b2314]">{sortedItems.length}</strong> 家附近好店
                </span>
              )}
              {!isSwitchingOrLoading &&
                searchResult &&
                (searchResult.usedFallbackKeyword ||
                  searchResult.expandedRadius) &&
                sortedItems.length > 0 && (
                  <span className="static-pill px-2.5 py-0.5 bg-[#ffedd5]/85 text-[11.5px] font-extrabold text-[#9a3412]">
                    {searchResult.usedFallbackKeyword
                      ? `已扩展搜索「${searchResult.usedKeyword}」`
                      : `已自动扩至 ${searchResult.usedRadius / 1000}km`}
                  </span>
                )}
            </div>
          </div>
        </section>

        {/* ---------- 主内容区：加载态 / 缺定位态 / 报错空态 / 双栏餐厅列表与详情 ---------- */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col">
          {isSwitchingOrLoading ? (
            <div className="flex flex-col gap-3 flex-1 min-h-0">
              {/* 顶部显式加载提示条（切换地址 / 检索好店时即时反馈，绝不假死） */}
              <div className="sketch-box bg-[#fef9c3] px-4 py-2.5 flex items-center gap-2.5 text-[14px] font-black text-[#3b2314]">
                <span className="inline-block w-4 h-4 rounded-full border-[3px] border-[#b45309] border-t-transparent animate-spin shrink-0" />
                <span className="truncate">{activeLoadingLabel}</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] gap-4 flex-1 min-h-0">
                <div className="flex flex-col gap-3 overflow-hidden">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="sketch-box bg-[#fffdf9] p-3.5 flex items-center gap-3.5 relative overflow-hidden"
                    >
                      <div
                        className="animate-shimmer absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(100deg, transparent 20%, rgba(253, 230, 138, 0.35) 50%, transparent 80%)',
                        }}
                      />
                      <div className="w-28 sm:w-32 aspect-video rounded-xl bg-[#fde68a]/65 border-2 border-[#3b2314]/20 shrink-0" />
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="h-5 w-2/3 rounded-lg bg-[#fde68a]/70" />
                        <div className="h-4 w-1/2 rounded-lg bg-[#fef3c7]" />
                        <div className="h-3.5 w-4/5 rounded-lg bg-[#fff8eb]" />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="hidden lg:flex sketch-box bg-[#fffdf9] p-5 flex-col gap-4 relative overflow-hidden">
                  <div
                    className="animate-shimmer absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(100deg, transparent 20%, rgba(253, 230, 138, 0.35) 50%, transparent 80%)',
                    }}
                  />
                  <div className="w-full aspect-video rounded-2xl bg-[#fde68a]/55 border-2 border-[#3b2314]/20" />
                  <div className="h-6 w-2/3 rounded-lg bg-[#fde68a]/70" />
                  <div className="h-24 w-full rounded-2xl bg-[#fff8eb]" />
                  <div className="h-12 w-full rounded-xl bg-[#fde047]/60" />
                </div>
              </div>
            </div>
          ) : !activeLocation.coords ? (
            <div className="sketch-box bg-[#fffdf9] p-8 my-auto mx-auto max-w-md w-full text-center flex flex-col items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-[#fef3c7] border border-[#3b2314]/12 shadow-[0_6px_16px_rgba(245,158,11,0.14)] flex items-center justify-center">
                <MapFoldIcon className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-black text-[#3b2314]">
                先告诉我你在哪儿吧！
              </h3>
              <p className="text-[14px] font-semibold text-[#6e4730] leading-relaxed">
                当前还没有拿到位置坐标。你可以点击下方一键定位，或直接在顶部搜索框输入附近的商圈、学校或地铁站。
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleRefreshGps}
                  disabled={locatingGps}
                  className="sketch-btn bg-[#fde047] hover:bg-[#facc15] px-5 py-2.5 text-[14.5px] inline-flex items-center gap-1.5"
                >
                  {locatingGps ? (
                    <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-[#3b2314] border-t-transparent animate-spin" />
                  ) : (
                    <GpsLocateIcon />
                  )}
                  <span>{locatingGps ? '定位中…' : '获取当前位置'}</span>
                </button>
                <a
                  href={amapFallbackSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleAmapFallbackClick}
                  className="sketch-btn sketch-btn-soft px-5 py-2.5 text-[14.5px] no-underline inline-flex items-center gap-1.5"
                >
                  <CompassIcon className="w-4 h-4 shrink-0" />
                  <span>直接去高德搜「{food.name}」</span>
                </a>
              </div>
            </div>
          ) : searchResult?.error || sortedItems.length === 0 ? (
            <div className="sketch-box bg-[#fffdf9] p-8 my-auto mx-auto max-w-md w-full text-center flex flex-col items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-[#fef3c7] border border-[#3b2314]/12 shadow-[0_6px_16px_rgba(245,158,11,0.14)] flex items-center justify-center">
                {searchResult?.error ? (
                  <SignalIcon className="w-9 h-9" />
                ) : (
                  <SearchIcon className="w-9 h-9" />
                )}
              </div>
              <h3 className="text-xl font-black text-[#3b2314]">
                {searchResult?.error
                  ? '暂时没连上高德搜店接口'
                  : `附近暂未找到「${food.name}」相关门店`}
              </h3>
              <p className="text-[14px] font-semibold text-[#6e4730] leading-relaxed">
                {searchResult?.error ||
                  '可以试试放大搜索范围到 5km、在顶部切换到附近热闹商圈，或直接跳转到高德地图搜索。'}
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSearchTick((prev) => prev + 1)}
                  className="sketch-btn bg-[#fde047] hover:bg-[#facc15] px-5 py-2.5 text-[14.5px] inline-flex items-center gap-1.5"
                >
                  <RefreshIcon className="w-4 h-4 shrink-0" />
                  <span>重新搜索</span>
                </button>
                <a
                  href={amapFallbackSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleAmapFallbackClick}
                  className="sketch-btn sketch-btn-soft px-5 py-2.5 text-[14.5px] no-underline inline-flex items-center gap-1.5"
                >
                  <CompassIcon className="w-4 h-4 shrink-0" />
                  <span>去高德直接搜</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] gap-3 sm:gap-4 lg:flex-1 lg:min-h-0">
              {/* 左侧：餐厅卡片列表（宽屏独立滚动，窄屏随整页自然滚动） */}
              <div className="flex flex-col gap-2.5 sm:gap-3 lg:overflow-y-auto lg:pr-1 pb-2 lg:min-h-0">
                {sortedItems.map((item) => {
                  const isSelected = activeRestaurant?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCard(item)}
                      className={`group w-full text-left rounded-[18px] sm:rounded-[20px] border-[2.5px] border-[#3b2314] p-2.5 sm:p-3 transition-all duration-150 flex items-center gap-2.5 sm:gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#fef3c7] shadow-[0_1.5px_0_#3b2314] translate-y-[2px]'
                          : 'bg-[#fffdf9] shadow-[0_3.5px_0_#3b2314] hover:bg-[#fff8eb] hover:-translate-y-0.5 hover:shadow-[0_5.5px_0_#3b2314] active:translate-y-[2px] active:shadow-[0_1px_0_#3b2314]'
                      }`}
                    >
                      {/* 16:9 完整门店缩略图 */}
                      <div className="w-24 sm:w-32 aspect-video bg-[#fff8eb] rounded-xl border border-[#3b2314]/18 overflow-hidden shrink-0">
                        <RestaurantCardThumbnail
                          photoUrl={item.photos[0]}
                          food={food}
                        />
                      </div>

                      {/* 餐厅摘要信息 */}
                      <div className="min-w-0 flex-1 flex flex-col gap-1 sm:gap-1.5">
                        <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                          <h4 className="text-[14.5px] sm:text-[16.5px] font-black text-[#3b2314] leading-snug line-clamp-1">
                            {item.name}
                          </h4>
                          <span className="static-pill shrink-0 px-2 py-0.5 bg-[#ecfccb]/90 text-[11px] sm:text-[11.5px] font-black text-[#3f6212]">
                            {formatDistance(item.distanceMeters)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 gap-y-0.5 text-[12px] sm:text-[12.5px] font-extrabold">
                          <span className="inline-flex items-center gap-1 text-[#b45309]">
                            <StarIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {item.rating !== null
                                ? `${item.rating.toFixed(1)}`
                                : '暂无评分'}
                            </span>
                          </span>
                          <span className="text-[#9a3412]">
                            {item.cost !== null
                              ? `人均 ¥${item.cost}`
                              : '人均待定'}
                          </span>
                          {item.businessArea && (
                            <span className="text-[#7c563a] truncate max-w-[96px] sm:max-w-[110px]">
                              · {item.businessArea}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11.5px] sm:text-[12px] font-semibold text-[#6e4730] truncate">
                            {item.address || item.district || '点击查看门店详情'}
                          </p>
                          <span className="shrink-0 text-[11.5px] sm:text-[12px] font-black text-[#b45309] lg:hidden">
                            详情 →
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 右侧（PC 端常驻）：当前选中餐厅详情面板 */}
              <div className="hidden lg:block overflow-y-auto pr-1 pb-2 min-h-0">
                {activeRestaurant && (
                  <RestaurantDetailPanel
                    key={activeRestaurant.id}
                    restaurant={activeRestaurant}
                    food={food}
                    originCoords={activeLocation.coords}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 移动端：点击卡片弹出完整餐厅详情抽屉（顶栏常驻关闭按钮 + 内部独立防横向溢出滚动，禁止滑动穿透到后方餐厅列表） */}
      {mobileDetailOpen && activeRestaurant && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeRestaurant.name} 门店详情`}
          onClick={() => setMobileDetailOpen(false)}
          className="fixed inset-0 z-[60] lg:hidden bg-[#3b2314]/50 flex items-end sm:items-center justify-center p-2.5 sm:p-4 overscroll-contain touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[88dvh] flex flex-col rounded-[22px] bg-[#fffdf9] border-[1.5px] border-[#3b2314]/18 shadow-[0_14px_36px_rgba(59,35,20,0.22)] overflow-hidden"
          >
            {/* 固定顶栏：无论下方详细信息展开多长、滚到多底，关闭按钮始终触手可及，且无负偏移绝不横向溢出 */}
            <div className="shrink-0 flex items-center justify-between gap-2.5 px-4 py-2.5 bg-[#fffaf0] border-b border-[#3b2314]/10">
              <span className="text-[13.5px] font-black text-[#3b2314] truncate">
                门店详情
              </span>
              <button
                type="button"
                onClick={() => setMobileDetailOpen(false)}
                title="关闭详情"
                aria-label="关闭门店详情"
                className="shrink-0 w-8 h-8 rounded-full border-[2px] border-[#3b2314] shadow-[0_2px_0_#3b2314] bg-[#fff1d6] hover:bg-[#fde68a] font-black text-xs text-[#3b2314] flex items-center justify-center cursor-pointer transition-all active:translate-y-[1px] active:shadow-none"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y">
              <RestaurantDetailPanel
                key={`mobile-${activeRestaurant.id}`}
                restaurant={activeRestaurant}
                food={food}
                originCoords={activeLocation.coords}
                embedded
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
