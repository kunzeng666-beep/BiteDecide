import { useCallback, useRef, useState } from 'react';
import type { FoodItem } from '../types/food';
import type { ActiveLocation } from '../types/restaurant';
import type { EnvironmentContextData } from '../utils/amapWeather';
import TopHud from './TopHud';
import ChefStageView from './chef/ChefStageView';
import GachaStageView from './gacha/GachaStageView';
import HomeAboutFooter from './home/HomeAboutFooter';
import ChefIllustration from './illustrations/ChefIllustration';
import GachaIllustration from './illustrations/GachaIllustration';
import HammerSlamOverlay from './restaurant/HammerSlamOverlay';
import RestaurantStageView from './restaurant/RestaurantStageView';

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

  const handleEnvLoaded = useCallback((env: EnvironmentContextData) => {
    setEnvContext(env);
  }, []);

  const handleConfirmFood = useCallback((food: FoodItem) => {
    // 先播放「一锤定食」木槌砸下过渡动效，落槌瞬间自动挂载附近好店页并提前发起搜索
    setHammerFood(food);
  }, []);

  const enterStageMode = (target: 'chef' | 'gacha') => {
    setScrolledPastHero(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
    setMode(target);
  };

  const handleBackToOverview = () => {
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

      {/* 2. 左上角“返回首页”按钮（仅在进入小厨师或扭蛋机且未展开附近好店页时显示） */}
      <button
        type="button"
        onClick={handleBackToOverview}
        className={`sketch-btn fixed top-3 left-3 sm:top-5 sm:left-6 z-40 px-3.5 py-2 sm:px-5 sm:py-2.5 text-[13px] sm:text-[15px] inline-flex items-center gap-1.5 sm:gap-2 bg-[#fffbeb] transition-all duration-300 ${
          mode !== 'overview' && !confirmedFood
            ? 'opacity-100 translate-x-0 visible pointer-events-auto'
            : 'opacity-0 -translate-x-4 invisible pointer-events-none'
        }`}
      >
        <span>←</span>
        <span>返回首页</span>
      </button>

      {/* 3. 首屏主舞台：宽屏左右一分为二，窄屏/移动端上下一分为二（首屏保持 100% 纯粹视觉） */}
      <main
        className={`w-full flex relative shrink-0 ${
          mode === 'overview'
            ? 'min-h-[100dvh] md:h-[100dvh] flex-col md:flex-row'
            : 'h-full flex-row overflow-hidden'
        }`}
      >
        {/* ==================== 左半屏 / 移动端上半屏：小厨师（美食主理人） ==================== */}
        <section
          onClick={() => {
            if (mode === 'overview') enterStageMode('chef');
          }}
          className={`group relative overflow-hidden flex flex-col items-center justify-center pane-left-bg transition-[flex,background-color,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mode === 'overview'
              ? 'flex-1 min-h-[260px] md:min-h-0 md:h-full md:hover:flex-[1.45] cursor-pointer border-b-4 md:border-b-0 md:border-r-4 border-[#3b2314] pt-[92px] sm:pt-[110px] md:pt-0'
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
              <div className="relative w-full max-w-[460px] md:max-w-[360px] flex flex-row md:flex-col items-center justify-center gap-3 sm:gap-5 md:gap-0 text-left md:text-center shrink-0 transition-transform duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:group-hover:-translate-y-2 md:group-hover:scale-[1.03]">
                {/* 环绕小厨师的纯美食图案贴纸（仅在宽屏空间充裕时展示） */}
                <div className="sketch-sticker sticker-float-a hidden lg:flex items-center justify-center w-13 h-13 xl:w-14 xl:h-14 rounded-2xl -rotate-6 absolute -top-2 -left-6 xl:-left-12 bg-[#fffbeb] text-2xl xl:text-3xl z-20 group-hover:-translate-x-2 transition-transform">
                  🍜
                </div>
                <div className="sketch-sticker sticker-float-b hidden lg:flex items-center justify-center w-13 h-13 xl:w-14 xl:h-14 rounded-2xl rotate-6 absolute top-1 -right-6 xl:-right-12 bg-[#fde68a] text-2xl xl:text-3xl z-20 group-hover:translate-x-2 transition-transform">
                  🍛
                </div>
                <div className="sketch-sticker sticker-float-b hidden xl:flex items-center justify-center w-13 h-13 rounded-2xl rotate-6 absolute bottom-38 -left-12 bg-white text-2xl z-20 group-hover:-translate-x-2 transition-transform">
                  🍲
                </div>
                <div className="sketch-sticker sticker-float-a hidden xl:flex items-center justify-center w-13 h-13 rounded-2xl -rotate-6 absolute bottom-40 -right-12 bg-white text-2xl z-20 group-hover:translate-x-2 transition-transform">
                  🥟
                </div>

                <ChefIllustration />

                <div className="sketch-box md:mt-2 flex-1 md:flex-initial md:w-full max-w-[340px] px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 text-left md:text-center">
                  <div className="text-[18px] sm:text-[20px] md:text-[22px] font-black mb-1 md:mb-1.5 flex items-center md:justify-center gap-1.5 md:gap-2">
                    <span>👨‍🍳</span>
                    <span>美食主理人</span>
                  </div>
                  <p className="text-[12.5px] sm:text-[13.5px] md:text-[14px] text-[#6e4730] font-semibold leading-relaxed mb-2.5 md:mb-3.5">
                    心里大概有谱，但还差点灵感？跟大厨聊两句，端出最懂你的那道菜。
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-4 md:px-5 py-1 md:py-1.5 rounded-full text-[12.5px] md:text-[13.5px] font-extrabold bg-[#fde68a] border-[2.5px] border-[#3b2314] shadow-[2px_2px_0px_#3b2314] group-hover:scale-105 transition-transform">
                    <span>找大厨聊聊</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </div>
          ) : mode === 'chef' ? (
            /* 进入小厨师全屏态：沉浸式暖心小馆舞台 + 对话气泡 4 步图文问答与智能推荐 */
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <ChefStageView
                envContext={envContext}
                onConfirmFood={handleConfirmFood}
              />
            </div>
          ) : null}
        </section>

        {/* ==================== 右半屏 / 移动端下半屏：美食扭蛋机（随机盲盒） ==================== */}
        <section
          onClick={() => {
            if (mode === 'overview') enterStageMode('gacha');
          }}
          className={`group relative overflow-hidden flex flex-col items-center justify-center pane-right-bg transition-[flex,background-color,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mode === 'overview'
              ? 'flex-1 min-h-[230px] md:min-h-0 md:h-full md:hover:flex-[1.45] cursor-pointer'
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
              <div className="relative w-full max-w-[460px] md:max-w-[360px] flex flex-row md:flex-col items-center justify-center gap-3 sm:gap-5 md:gap-0 text-left md:text-center shrink-0 transition-transform duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:group-hover:-translate-y-2 md:group-hover:scale-[1.03]">
                <div className="sketch-sticker sticker-float-b hidden lg:flex items-center justify-center w-13 h-13 xl:w-14 xl:h-14 rounded-2xl -rotate-6 absolute -top-2 -left-6 xl:-left-12 bg-[#fed7aa] text-2xl xl:text-3xl z-20 group-hover:-translate-x-2 transition-transform">
                  🍗
                </div>
                <div className="sketch-sticker sticker-float-a hidden lg:flex items-center justify-center w-13 h-13 xl:w-14 xl:h-14 rounded-2xl rotate-6 absolute top-1 -right-6 xl:-right-12 bg-[#fffbeb] text-2xl xl:text-3xl z-20 group-hover:translate-x-2 transition-transform">
                  🍔
                </div>
                <div className="sketch-sticker sticker-float-a hidden xl:flex items-center justify-center w-13 h-13 rounded-2xl rotate-6 absolute bottom-40 -left-12 bg-white text-2xl z-20 group-hover:-translate-x-2 transition-transform">
                  🍢
                </div>
                <div className="sketch-sticker sticker-float-b hidden xl:flex items-center justify-center w-13 h-13 rounded-2xl -rotate-6 absolute bottom-38 -right-12 bg-white text-2xl z-20 group-hover:translate-x-2 transition-transform">
                  🍱
                </div>

                <GachaIllustration knobAngle={0} />

                <div className="sketch-box md:mt-2 flex-1 md:flex-initial md:w-full max-w-[340px] px-4 py-3 sm:px-5 sm:py-3.5 md:px-6 md:py-4 text-left md:text-center">
                  <div className="text-[18px] sm:text-[20px] md:text-[22px] font-black mb-1 md:mb-1.5 flex items-center md:justify-center gap-1.5 md:gap-2">
                    <span>🎲</span>
                    <span>美食扭蛋机</span>
                  </div>
                  <p className="text-[12.5px] sm:text-[13.5px] md:text-[14px] text-[#6e4730] font-semibold leading-relaxed mb-2.5 md:mb-3.5">
                    脑子已经罢工？干脆别想了，拧一下交给老天爷安排！
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-4 md:px-5 py-1 md:py-1.5 rounded-full text-[12.5px] md:text-[13.5px] font-extrabold bg-[#fed7aa] border-[2.5px] border-[#3b2314] shadow-[2px_2px_0px_#3b2314] group-hover:scale-105 transition-transform">
                    <span>拧一颗试试</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </div>
          ) : mode === 'gacha' ? (
            /* 进入扭蛋机全屏态：沉浸式居中扭蛋舞台 + 完整三段式破壳动效 */
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <GachaStageView onConfirmFood={handleConfirmFood} />
            </div>
          ) : null}
        </section>
      </main>

      {/* ==================== 首页首屏下方：品牌宣言 + 亮点卡片 + 开发者页脚 ==================== */}
      {mode === 'overview' && (
        <HomeAboutFooter
          onEnterChef={() => enterStageMode('chef')}
          onEnterGacha={() => enterStageMode('gacha')}
          onScrollTop={handleScrollToTop}
        />
      )}

      {/* ==================== 模式 3：一锤定食直达「附近好店」推荐全屏舞台 ==================== */}
      {confirmedFood && (
        <RestaurantStageView
          key={`restaurant-${confirmedFood.name}`}
          food={confirmedFood}
          envContext={envContext}
          savedLocation={savedLocation}
          onLocationChange={setSavedLocation}
          onBackToStage={() => {
            setHammerFood(null);
            setConfirmedFood(null);
          }}
          onBackToHome={handleBackToOverview}
        />
      )}

      {/* ==================== 「一锤定食」木槌砸下过渡动效层 ==================== */}
      {hammerFood && (
        <HammerSlamOverlay
          key={`hammer-${hammerFood.name}`}
          food={hammerFood}
          onImpact={() => setConfirmedFood(hammerFood)}
          onComplete={() => setHammerFood(null)}
        />
      )}
    </div>
  );
}
