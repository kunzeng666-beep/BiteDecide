import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { FoodItem } from '../types/food';
import type { ActiveLocation } from '../types/restaurant';
import type { EnvironmentContextData } from '../utils/amapWeather';
import TopHud from './TopHud';
import ChefIllustration from './illustrations/ChefIllustration';
import FoodSticker from './illustrations/FoodStickers';
import GachaIllustration from './illustrations/GachaIllustration';
import { CapsuleIcon, ChefHatIcon } from './shared/AppIcons';
import BrandIcon from './shared/BrandIcon';

const loadChefStage = () => import('./chef/ChefStageView');
const loadGachaStage = () => import('./gacha/GachaStageView');
const loadHomeAboutFooter = () => import('./home/HomeAboutFooter');
const loadHammerSlamOverlay = () => import('./restaurant/HammerSlamOverlay');
const loadRestaurantStage = () => import('./restaurant/RestaurantStageView');

const ChefStageView = lazy(loadChefStage);
const GachaStageView = lazy(loadGachaStage);
const HomeAboutFooter = lazy(loadHomeAboutFooter);
const HammerSlamOverlay = lazy(loadHammerSlamOverlay);
const RestaurantStageView = lazy(loadRestaurantStage);

function StageFallback({ label }: { label: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#3b2314] animate-pop-in">
      <div className="w-12 h-12 rounded-2xl bg-[#fffdf9] border border-[#3b2314]/15 shadow-[0_8px_20px_rgba(59,35,20,0.08)] flex items-center justify-center animate-bounce">
        <BrandIcon className="w-7 h-7" />
      </div>
      <span className="text-xs font-extrabold tracking-wide text-[#7c563a]">
        {label}
      </span>
    </div>
  );
}

export type StageMode = 'overview' | 'chef' | 'gacha';

export default function HomeSplitStage() {
  const [mode, setMode] = useState<StageMode>('overview');
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [envContext, setEnvContext] = useState<EnvironmentContextData | null>(
    null
  );
  const [hammerFood, setHammerFood] = useState<FoodItem | null>(null);
  const [confirmedFood, setConfirmedFood] = useState<FoodItem | null>(null);
  const [savedLocation, setSavedLocation] = useState<ActiveLocation | null>(
    null
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // 同步浏览器历史栈，使手机侧滑返回 / 浏览器后退按「附近好店 → 舞台 → 首页」逐级回退而非直接退出站点
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const state = e.state as { biteStage?: string; depth?: number } | null;
      if (state?.biteStage === 'restaurant') {
        return;
      }
      if (state?.biteStage === 'chef' || state?.biteStage === 'gacha') {
        setHammerFood(null);
        setConfirmedFood(null);
        setScrolledPastHero(false);
        setMode(state.biteStage);
        return;
      }
      setHammerFood(null);
      setConfirmedFood(null);
      setScrolledPastHero(false);
      scrollContainerRef.current?.scrollTo({ top: 0 });
      setMode('overview');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleEnvLoaded = useCallback((env: EnvironmentContextData) => {
    setEnvContext(env);
  }, []);

  const handleConfirmFood = useCallback((food: FoodItem) => {
    // 先播放「一锤定食」木槌砸下过渡动效，落槌瞬间自动挂载附近好店页并提前发起搜索
    setHammerFood(food);
  }, []);

  const handleHammerImpact = useCallback((food: FoodItem) => {
    setConfirmedFood(food);
    const curState = window.history.state as {
      biteStage?: string;
      depth?: number;
    } | null;
    if (curState?.biteStage !== 'restaurant') {
      const nextDepth =
        typeof curState?.depth === 'number' ? curState.depth + 1 : 1;
      window.history.pushState(
        { biteStage: 'restaurant', depth: nextDepth },
        ''
      );
    }
  }, []);

  const enterStageMode = (target: 'chef' | 'gacha') => {
    setScrolledPastHero(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
    const curState = window.history.state as { biteStage?: string } | null;
    if (curState?.biteStage !== target) {
      window.history.pushState({ biteStage: target, depth: 1 }, '');
    }
    setMode(target);
  };

  const handleBackFromRestaurantToStage = () => {
    const curState = window.history.state as { biteStage?: string } | null;
    if (curState?.biteStage === 'restaurant') {
      window.history.back();
      return;
    }
    setHammerFood(null);
    setConfirmedFood(null);
  };

  const handleBackToOverview = () => {
    const curState = window.history.state as {
      biteStage?: string;
      depth?: number;
    } | null;
    if (typeof curState?.depth === 'number' && curState.depth > 0) {
      window.history.go(-curState.depth);
      return;
    }
    setHammerFood(null);
    setConfirmedFood(null);
    setScrolledPastHero(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
    setMode('overview');
  };

  const handleScrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContainerScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (mode !== 'overview') return;
    const isScrolled = e.currentTarget.scrollTop > 100;
    if (isScrolled !== scrolledPastHero) {
      setScrolledPastHero(isScrolled);
    }
  };

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleContainerScroll}
      className={`relative w-full h-[100dvh] select-none text-[#3b2314] ${
        mode === 'overview'
          ? 'overflow-y-auto overflow-x-hidden'
          : 'overflow-hidden'
      }`}
    >
      {/* 1. 顶部 HUD（仅在首页首屏顶部显示，下滑阅读下方内容或进入子模式时自动上移隐藏） */}
      <TopHud
        visible={mode === 'overview' && !scrolledPastHero}
        onEnvLoaded={handleEnvLoaded}
      />

      {/* 2. 左上角“返回首页”按钮（入场略延迟 120ms 与 TopHud 退场错峰，避免切换瞬间重叠） */}
      <button
        type="button"
        onClick={handleBackToOverview}
        className={`sketch-btn sketch-btn-soft fixed top-3 left-3 sm:top-5 sm:left-6 z-40 px-4 py-2 sm:px-5 sm:py-2.5 text-[13px] sm:text-[14.5px] inline-flex items-center gap-1.5 sm:gap-2 transition-all ${
          mode !== 'overview' && !confirmedFood
            ? 'duration-200 delay-120 opacity-100 translate-x-0 visible pointer-events-auto'
            : 'duration-120 delay-0 opacity-0 -translate-x-3 invisible pointer-events-none'
        }`}
      >
        <span>←</span>
        <span>返回首页</span>
      </button>

      {/* 3. 首屏主舞台（附近好店全屏展开时通过 inert + aria-hidden 隔离底层键盘焦点与无障碍树） */}
      <main
        aria-hidden={Boolean(confirmedFood)}
        inert={Boolean(confirmedFood)}
        className={`w-full flex relative shrink-0 ${
          mode === 'overview'
            ? 'min-h-[100dvh] md:h-[100dvh] flex-col md:flex-row'
            : 'h-full flex-row overflow-hidden'
        }`}
      >
        {/* ==================== 左半屏 / 移动端上半屏：小厨师（美食主理人） ==================== */}
        <section
          onMouseEnter={() => {
            void loadChefStage();
          }}
          onTouchStart={() => {
            void loadChefStage();
          }}
          onClick={() => {
            if (mode === 'overview') enterStageMode('chef');
          }}
          className={`group relative overflow-hidden flex flex-col items-center justify-center pane-left-bg transition-[background-color,opacity] duration-300 ease-out ${
            mode === 'overview'
              ? 'flex-1 min-h-[260px] md:min-h-0 md:h-full cursor-pointer border-b-4 md:border-b-0 md:border-r-4 border-[#3b2314] pt-[92px] sm:pt-[110px] md:pt-0'
              : mode === 'chef'
                ? 'flex-1 h-full cursor-default border-0'
                : 'flex-0 w-0 h-0 md:h-full opacity-0 pointer-events-none border-0'
          }`}
        >
          {/* 背景底层海报超大水印 */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex flex-col justify-end p-4 md:p-8">
            <div className="text-[64px] sm:text-[88px] md:text-[105px] xl:text-[145px] font-black leading-none tracking-tighter text-[#f59e0b]/12 select-none -mb-3 md:-mb-6 -ml-2 md:-ml-4">
              KITCHEN
            </div>
          </div>

          {mode === 'overview' ? (
            /* 首页分屏态下的小厨师与引导卡片：移动端横排紧凑不滚屏，中宽屏竖排大插画 */
            <div className="relative z-10 w-full flex items-center justify-center px-4 py-3 md:p-6 md:mt-14 lg:mt-10">
              <div className="relative w-full max-w-[460px] md:max-w-[360px] flex flex-row md:flex-col items-center justify-center gap-3 sm:gap-5 md:gap-0 text-left md:text-center shrink-0 will-change-transform transition-transform duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:group-hover:-translate-y-2 md:group-hover:scale-[1.03]">
                {/* 环绕小厨师的 2D 手绘异形美食贴纸（无矩形按钮框，仅在宽屏空间充裕时展示） */}
                <div className="hidden lg:block pointer-events-none absolute -top-4 -left-8 xl:-left-14 z-20 transition-transform duration-300 ease-out group-hover:-translate-x-2.5 group-hover:-translate-y-1 group-hover:scale-105">
                  <div className="sticker-float-a">
                    <FoodSticker
                      variant="ramen"
                      className="w-16 h-16 xl:w-[74px] xl:h-[74px]"
                    />
                  </div>
                </div>
                <div className="hidden lg:block pointer-events-none absolute -top-1 -right-8 xl:-right-14 z-20 transition-transform duration-300 ease-out group-hover:translate-x-2.5 group-hover:-translate-y-1 group-hover:scale-105">
                  <div className="sticker-float-b">
                    <FoodSticker
                      variant="onigiri"
                      className="w-[60px] h-[60px] xl:w-[70px] xl:h-[70px]"
                    />
                  </div>
                </div>
                <div className="hidden xl:block pointer-events-none absolute bottom-38 -left-14 z-20 transition-transform duration-300 ease-out group-hover:-translate-x-2.5 group-hover:scale-105">
                  <div className="sticker-float-b [animation-delay:-1.2s]">
                    <FoodSticker
                      variant="hotpot"
                      className="w-[68px] h-[68px]"
                    />
                  </div>
                </div>
                <div className="hidden xl:block pointer-events-none absolute bottom-40 -right-14 z-20 transition-transform duration-300 ease-out group-hover:translate-x-2.5 group-hover:scale-105">
                  <div className="sticker-float-a [animation-delay:-0.9s]">
                    <FoodSticker
                      variant="dumpling"
                      className="w-[68px] h-[68px]"
                    />
                  </div>
                </div>

                <ChefIllustration />

                <div className="sketch-box md:mt-2 flex-1 md:flex-initial md:w-full max-w-[340px] px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 text-left md:text-center">
                  <div className="text-[18px] sm:text-[20px] md:text-[22px] font-black mb-1 md:mb-1.5 flex items-center md:justify-center gap-1.5 md:gap-2">
                    <ChefHatIcon className="w-6 h-6 sm:w-[26px] sm:h-[26px] shrink-0" />
                    <span>美食主理人</span>
                  </div>
                  <p className="text-[12.5px] sm:text-[13.5px] md:text-[14px] text-[#6e4730] font-semibold leading-relaxed mb-2.5 md:mb-3.5">
                    心里大概有谱，但还差点灵感？跟大厨聊两句，端出最懂你的那道菜。
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-5 md:px-6 py-1.5 md:py-2 rounded-full text-[13px] md:text-[14px] font-black text-[#3b2314] bg-[#fde047] border-[2.5px] border-[#3b2314] shadow-[0_3.5px_0_#3b2314] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_5.5px_0_#3b2314] group-hover:bg-[#facc15]">
                    <span>←</span>
                    <span>找大厨聊聊</span>
                  </div>
                </div>
              </div>
            </div>
          ) : mode === 'chef' ? (
            /* 进入小厨师全屏态：沉浸式暖心小馆舞台 + 对话气泡 4 步图文问答与智能推荐 */
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Suspense fallback={<StageFallback label="正在拉开小馆门帘…" />}>
                <ChefStageView
                  envContext={envContext}
                  onConfirmFood={handleConfirmFood}
                />
              </Suspense>
            </div>
          ) : null}
        </section>

        {/* ==================== 右半屏 / 移动端下半屏：美食扭蛋机（随机盲盒） ==================== */}
        <section
          onMouseEnter={() => {
            void loadGachaStage();
          }}
          onTouchStart={() => {
            void loadGachaStage();
          }}
          onClick={() => {
            if (mode === 'overview') enterStageMode('gacha');
          }}
          className={`group relative overflow-hidden flex flex-col items-center justify-center pane-right-bg transition-[background-color,opacity] duration-300 ease-out ${
            mode === 'overview'
              ? 'flex-1 min-h-[230px] md:min-h-0 md:h-full cursor-pointer'
              : mode === 'gacha'
                ? 'flex-1 h-full cursor-default'
                : 'flex-0 w-0 h-0 md:h-full opacity-0 pointer-events-none'
          }`}
        >
          {/* 背景底层海报超大水印 */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden flex flex-col justify-end items-end p-4 md:p-8">
            <div className="text-[64px] sm:text-[88px] md:text-[105px] xl:text-[145px] font-black leading-none tracking-tighter text-[#ef5b44]/12 select-none -mb-3 md:-mb-6 -mr-2 md:-mr-4">
              CAPSULE
            </div>
          </div>

          {mode === 'overview' ? (
            /* 首页分屏态下的扭蛋机与引导卡片 */
            <div className="relative z-10 w-full flex items-center justify-center px-4 py-3 md:p-6 md:mt-14 lg:mt-10">
              <div className="relative w-full max-w-[460px] md:max-w-[360px] flex flex-row md:flex-col items-center justify-center gap-3 sm:gap-5 md:gap-0 text-left md:text-center shrink-0 will-change-transform transition-transform duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:group-hover:-translate-y-2 md:group-hover:scale-[1.03]">
                {/* 环绕扭蛋机的 2D 手绘异形美食贴纸 */}
                <div className="hidden lg:block pointer-events-none absolute -top-4 -left-8 xl:-left-14 z-20 transition-transform duration-300 ease-out group-hover:-translate-x-2.5 group-hover:-translate-y-1 group-hover:scale-105">
                  <div className="sticker-float-b">
                    <FoodSticker
                      variant="drumstick"
                      className="w-16 h-16 xl:w-[74px] xl:h-[74px]"
                    />
                  </div>
                </div>
                <div className="hidden lg:block pointer-events-none absolute -top-1 -right-8 xl:-right-14 z-20 transition-transform duration-300 ease-out group-hover:translate-x-2.5 group-hover:-translate-y-1 group-hover:scale-105">
                  <div className="sticker-float-a">
                    <FoodSticker
                      variant="burger"
                      className="w-[62px] h-[62px] xl:w-[72px] xl:h-[72px]"
                    />
                  </div>
                </div>
                <div className="hidden xl:block pointer-events-none absolute bottom-40 -left-14 z-20 transition-transform duration-300 ease-out group-hover:-translate-x-2.5 group-hover:scale-105">
                  <div className="sticker-float-a [animation-delay:-1.4s]">
                    <FoodSticker
                      variant="skewer"
                      className="w-[68px] h-[68px]"
                    />
                  </div>
                </div>
                <div className="hidden xl:block pointer-events-none absolute bottom-38 -right-14 z-20 transition-transform duration-300 ease-out group-hover:translate-x-2.5 group-hover:scale-105">
                  <div className="sticker-float-b [animation-delay:-0.7s]">
                    <FoodSticker
                      variant="cake"
                      className="w-[68px] h-[68px]"
                    />
                  </div>
                </div>

                <GachaIllustration knobAngle={0} />

                <div className="sketch-box md:mt-2 flex-1 md:flex-initial md:w-full max-w-[340px] px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 text-left md:text-center">
                  <div className="text-[18px] sm:text-[20px] md:text-[22px] font-black mb-1 md:mb-1.5 flex items-center md:justify-center gap-1.5 md:gap-2">
                    <CapsuleIcon className="w-[22px] h-[22px] sm:w-6 sm:h-6 shrink-0" />
                    <span>美食扭蛋机</span>
                  </div>
                  <p className="text-[12.5px] sm:text-[13.5px] md:text-[14px] text-[#6e4730] font-semibold leading-relaxed mb-2.5 md:mb-3.5">
                    脑子已经罢工？干脆别想了，拧一下交给老天爷安排！
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-5 md:px-6 py-1.5 md:py-2 rounded-full text-[13px] md:text-[14px] font-black text-[#3b2314] bg-[#fdba74] border-[2.5px] border-[#3b2314] shadow-[0_3.5px_0_#3b2314] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_5.5px_0_#3b2314] group-hover:bg-[#fb923c]">
                    <span>拧一颗试试</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </div>
          ) : mode === 'gacha' ? (
            /* 进入扭蛋机全屏态：沉浸式居中扭蛋舞台 + 完整三段式破壳动效 */
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <Suspense fallback={<StageFallback label="正在装填美食扭蛋…" />}>
                <GachaStageView
                  isOccluded={Boolean(confirmedFood)}
                  onConfirmFood={handleConfirmFood}
                />
              </Suspense>
            </div>
          ) : null}
        </section>
      </main>

      {/* ==================== 首页首屏下方：品牌宣言 + 亮点卡片 + 开发者页脚 ==================== */}
      {mode === 'overview' && (
        <Suspense fallback={null}>
          <HomeAboutFooter
            onEnterChef={() => enterStageMode('chef')}
            onEnterGacha={() => enterStageMode('gacha')}
            onScrollTop={handleScrollToTop}
          />
        </Suspense>
      )}

      {/* ==================== 模式 3：一锤定食直达「附近好店」推荐全屏舞台 ==================== */}
      {confirmedFood && (
        <Suspense fallback={null}>
          <RestaurantStageView
            key={`restaurant-${confirmedFood.name}`}
            food={confirmedFood}
            envContext={envContext}
            savedLocation={savedLocation}
            onLocationChange={setSavedLocation}
            onBackToStage={handleBackFromRestaurantToStage}
            onBackToHome={handleBackToOverview}
          />
        </Suspense>
      )}

      {/* ==================== 「一锤定食」木槌砸下过渡动效层 ==================== */}
      {hammerFood && (
        <Suspense fallback={null}>
          <HammerSlamOverlay
            key={`hammer-${hammerFood.name}`}
            food={hammerFood}
            onImpact={() => handleHammerImpact(hammerFood)}
            onComplete={() => setHammerFood(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
