import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FOOD_ITEMS, GACHA_COLORS } from '../../data/foods';
import type { FoodCategory, FoodItem } from '../../types/food';
import { preloadImageUrls } from '../../utils/imageCache';
import GachaIllustration from '../illustrations/GachaIllustration';
import {
  CapsuleIcon,
  RefreshIcon,
  SparkleIcon,
  StarIcon,
} from '../shared/AppIcons';
import BrandIcon from '../shared/BrandIcon';
import WarmImage from '../shared/WarmImage';
import GachaShopBackdrop from './GachaShopBackdrop';
import {
  ALL_GACHA_CATEGORIES,
  drawUniqueFoods,
  filterGachaByCategories,
  GACHA_CATEGORY_OPTIONS,
  GACHA_DRAW_OPTIONS,
  type GachaDrawCount,
} from './gachaFilters';

export type GachaAnimPhase =
  | 'idle'
  | 'rolling'
  | 'dropping'
  | 'popping'
  | 'revealed';

interface GachaStageViewProps {
  isOccluded?: boolean;
  onConfirmFood?: (food: FoodItem) => void;
}

function FoodPhoto({
  food,
  compact = false,
}: {
  food: FoodItem;
  compact?: boolean;
}) {
  return (
    <WarmImage
      src={food.visual.image}
      alt={food.name}
      compact={compact}
    />
  );
}

function WholeCapsuleSvg({
  color,
  className,
}: {
  color: string;
  className: string;
}) {
  return (
    <svg viewBox="0 0 130 130" fill="none" className={className}>
      <circle
        cx="65"
        cy="65"
        r="52"
        fill={color}
        stroke="#3B2314"
        strokeWidth="4.5"
      />
      <path
        d="M15 66 A50 50 0 0 0 115 66 Q65 78 15 66 Z"
        fill="#FFFDF9"
        opacity="0.32"
      />
      <path
        d="M28 100 A52 52 0 0 0 102 28 A58 58 0 0 1 28 100 Z"
        fill="#3B2314"
        opacity="0.15"
      />
      <path
        d="M14 65 Q65 77 116 65"
        stroke="#3B2314"
        strokeWidth="4"
        fill="none"
      />
      <circle
        cx="65"
        cy="69"
        r="9.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="3.6"
      />
      <circle cx="65" cy="69" r="3.2" fill="#F59E0B" />
      <path
        d="M34 42 C40 30 52 25 64 25"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx="30" cy="52" r="3.2" fill="#FFFFFF" opacity="0.82" />
    </svg>
  );
}

function SplitCapsuleShells({
  color,
  sizeClass,
}: {
  color: string;
  sizeClass: string;
}) {
  return (
    <div className={`relative flex items-center justify-center ${sizeClass}`}>
      <div className="animate-shell-top absolute inset-x-0 flex justify-center">
        <svg viewBox="0 0 130 72" fill="none" className="w-full h-auto">
          <path
            d="M13 65 A52 52 0 0 1 117 65 Z"
            fill={color}
            stroke="#3B2314"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M34 40 C40 28 52 23 64 23"
            stroke="#FFFFFF"
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity="0.88"
          />
        </svg>
      </div>

      <div className="animate-shell-bottom absolute inset-x-0 flex justify-center">
        <svg viewBox="0 0 130 72" fill="none" className="w-full h-auto">
          <path
            d="M13 7 A52 52 0 0 0 117 7 Z"
            fill={color}
            stroke="#3B2314"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function GachaStageView({
  isOccluded = false,
  onConfirmFood,
}: GachaStageViewProps) {
  const [phase, setPhase] = useState<GachaAnimPhase>('idle');
  const [knobAngle, setKnobAngle] = useState(0);
  const [drawCount, setDrawCount] = useState<GachaDrawCount>(1);
  const [selectedCategories, setSelectedCategories] = useState<FoodCategory[]>(
    () => [...ALL_GACHA_CATEGORIES]
  );
  const [minSelectTip, setMinSelectTip] = useState(false);
  const [excludedNames, setExcludedNames] = useState<string[]>([]);
  const [pickedFoods, setPickedFoods] = useState<FoodItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const timersRef = useRef<number[]>([]);
  const tipTimerRef = useRef<number | null>(null);

  const filteredPool = useMemo(
    () => filterGachaByCategories(FOOD_ITEMS, selectedCategories),
    [selectedCategories]
  );

  const isAnimating =
    phase === 'rolling' || phase === 'dropping' || phase === 'popping';
  const isAllSelected =
    selectedCategories.length === ALL_GACHA_CATEGORIES.length;

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (tipTimerRef.current !== null) {
        window.clearTimeout(tipTimerRef.current);
      }
    };
  }, []);

  // 支持按 Escape 键关闭开奖弹窗（当附近好店全屏遮盖时不响应）
  useEffect(() => {
    if (phase !== 'revealed' || isOccluded) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPhase('idle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, isOccluded]);

  const triggerMinSelectTip = () => {
    setMinSelectTip(true);
    if (tipTimerRef.current !== null) {
      window.clearTimeout(tipTimerRef.current);
    }
    tipTimerRef.current = window.setTimeout(() => {
      setMinSelectTip(false);
    }, 2000);
  };

  const toggleCategory = (cat: FoodCategory) => {
    const isCurrentlySelected = selectedCategories.includes(cat);
    if (isCurrentlySelected) {
      // 至少保留 1 项，不允许出现一项都不选的状态
      if (selectedCategories.length <= 1) {
        triggerMinSelectTip();
        return;
      }
      setSelectedCategories((prev) => prev.filter((c) => c !== cat));
    } else {
      setSelectedCategories((prev) => [...prev, cat]);
    }
    setMinSelectTip(false);
    setExcludedNames([]);
  };

  const handleSelectAll = () => {
    if (isAllSelected) return;
    setSelectedCategories([...ALL_GACHA_CATEGORIES]);
    setMinSelectTip(false);
    setExcludedNames([]);
  };

  const startGachaSequence = (
    customExcluded: readonly string[] = excludedNames,
    customCount: GachaDrawCount = drawCount
  ) => {
    if (isAnimating || filteredPool.length === 0) {
      return;
    }

    clearAllTimers();

    const { picked, nextExcluded } = drawUniqueFoods(
      filteredPool,
      customCount,
      customExcluded
    );
    if (picked.length === 0) return;

    // 摇奖与落蛋动效期间提前静默预加载抽中菜品图，破壳即现
    preloadImageUrls(picked.map((item) => item.visual.image));
    setPickedFoods(picked);
    setSelectedIndex(0);
    setExcludedNames(nextExcluded);
    setKnobAngle((prev) => prev + 360);
    setPhase('rolling');

    const isMulti = picked.length > 1;
    const dropAt = 480;
    const popAt = isMulti ? 1020 : 860;
    const revealAt = isMulti ? 1340 : 1140;

    const t1 = window.setTimeout(() => {
      setPhase('dropping');
    }, dropAt);

    const t2 = window.setTimeout(() => {
      setPhase('popping');
    }, popAt);

    const t3 = window.setTimeout(() => {
      setPhase('revealed');
    }, revealAt);

    timersRef.current.push(t1, t2, t3);
  };

  const handleReroll = () => {
    startGachaSequence(excludedNames, drawCount);
  };

  const activeDrawOption =
    GACHA_DRAW_OPTIONS.find((opt) => opt.count === drawCount) ??
    GACHA_DRAW_OPTIONS[0];
  const activeFood = pickedFoods[selectedIndex] ?? pickedFoods[0] ?? null;
  const isMultiResult = pickedFoods.length > 1;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative w-full h-full flex items-start justify-center overflow-y-auto overflow-x-hidden"
    >
      {/* 1. 精品展台背景（暖奶油波点 + 宽幅画廊柔光框 + 极简原木展台） */}
      <GachaShopBackdrop />

      {/* ==================== 2. 前景双栏饱满布局（左：扭蛋机与居中启动台 · 右：一体化 8 品类卡片） ==================== */}
      <div
        aria-hidden={phase === 'revealed'}
        inert={phase === 'revealed'}
        className={`relative z-20 my-auto w-full max-w-[1040px] px-4 sm:px-6 lg:px-8 pt-16 sm:pt-18 lg:py-8 pb-7 transition-all duration-300 ${
          phase === 'revealed'
            ? 'scale-[0.97] opacity-25 pointer-events-none'
            : 'scale-100 opacity-100'
        }`}
      >
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-7 lg:gap-12 xl:gap-16">
          {/* ---------- 左侧主角区：精品扭蛋机 + 居中主按钮 + 正下方连抽档位 ---------- */}
          <div className="flex flex-col items-center justify-center shrink-0">
            <div className="relative flex flex-col items-center">
              {/* 扭蛋机背后的柔光圆晕 */}
              <div
                className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[min(80vw,420px)] aspect-square rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,253,249,0.92) 0%, rgba(254,243,199,0.52) 46%, rgba(255,248,235,0) 74%)',
                }}
              />

              {/* 扭蛋机本体（全选显示 8 色彩虹，取消勾选则只装填剩余已选品类彩蛋） */}
              <div
                className={`relative z-20 ${
                  phase === 'rolling'
                    ? 'gacha-spinning gacha-machine-shaking'
                    : ''
                }`}
              >
                <GachaIllustration
                  size="large"
                  showHalo={false}
                  knobAngle={knobAngle}
                  activeCategories={
                    isAllSelected ? undefined : selectedCategories
                  }
                  interactiveKnob={phase === 'idle' || phase === 'revealed'}
                  onKnobClick={() => startGachaSequence()}
                />
              </div>

              {/* 居中主控制区：大号主按钮稳居正中，三档连抽切换条居中置于其正下方 */}
              <div className="mt-3 sm:mt-4 flex flex-col items-center gap-3 relative z-30">
                <button
                  type="button"
                  disabled={isAnimating}
                  onClick={() => startGachaSequence()}
                  className="sketch-btn bg-[#fde047] hover:bg-[#facc15] px-11 sm:px-14 py-3 sm:py-3.5 text-[17px] sm:text-[20px] inline-flex items-center justify-center gap-2.5 disabled:opacity-55"
                >
                  <CapsuleIcon className="w-6 h-6 shrink-0" />
                  <span>
                    {isAnimating ? '咕噜噜...' : activeDrawOption.ctaLabel}
                  </span>
                </button>

                <div
                  role="radiogroup"
                  aria-label="选择每次抽取扭蛋数量"
                  className="sketch-box bg-[#fffdf9]/95 p-1 rounded-full inline-flex items-center gap-1"
                >
                  {GACHA_DRAW_OPTIONS.map((opt) => {
                    const active = drawCount === opt.count;
                    return (
                      <button
                        key={opt.count}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={isAnimating}
                        onClick={() => setDrawCount(opt.count)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-full text-[12.5px] sm:text-[13px] font-black cursor-pointer transition-all disabled:opacity-55 ${
                          active
                            ? 'bg-[#fde68a] text-[#3b2314] border-[2px] border-[#3b2314] shadow-[0_2px_0_#3b2314]'
                            : 'text-[#6e4730] hover:bg-[#fff3dc] border-[2px] border-transparent'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ---------- 右侧一体化面板：全部 8 大品类集中排布 + 全选按钮 ---------- */}
          <aside className="sketch-box bg-[#fffdf9]/94 w-full max-w-[440px] lg:w-[390px] xl:w-[420px] p-5 sm:p-6 flex flex-col gap-4 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#ffedd5] border border-[#3b2314]/12 flex items-center justify-center shrink-0">
                  <CapsuleIcon className="w-[18px] h-[18px]" />
                </span>
                <h3 className="text-[16px] font-black text-[#3b2314] leading-tight">
                  扭蛋品类
                </h3>
              </div>

              <button
                type="button"
                disabled={isAnimating || isAllSelected}
                onClick={handleSelectAll}
                className={`shrink-0 px-4 py-2 min-h-[38px] rounded-full text-[12.5px] font-black transition-all ${
                  isAllSelected
                    ? 'bg-[#f6ebd8]/80 text-[#9a7250] border border-[#3b2314]/12 cursor-default'
                    : 'sketch-chip-btn bg-[#fde047] hover:bg-[#facc15] text-[#3b2314]'
                }`}
              >
                全选
              </button>
            </div>

            {/* 全部 8 个品类集中为整齐的 2×4 实体胶囊网格 */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {GACHA_CATEGORY_OPTIONS.map((opt) => {
                const active = selectedCategories.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    disabled={isAnimating}
                    onClick={() => toggleCategory(opt.value)}
                    className={`group flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-full text-[13.5px] sm:text-[14px] font-black cursor-pointer transition-all whitespace-nowrap disabled:opacity-55 ${
                      active
                        ? 'bg-[#fff3d1] text-[#3b2314] border-[2px] border-[#3b2314] shadow-[0_2.5px_0_#3b2314] hover:bg-[#fde68a] hover:-translate-y-0.5 hover:shadow-[0_4px_0_#3b2314]'
                        : 'bg-[#f6efe4]/75 text-[#9a7b5c] border-[1.5px] border-[#3b2314]/16 hover:border-[#3b2314]/45 hover:text-[#5c3a21] hover:bg-[#fff6e6]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className={`w-3 h-3 rounded-full border shrink-0 transition-opacity ${
                          active
                            ? 'border-[#3b2314]/55 opacity-100'
                            : 'border-[#3b2314]/25 opacity-35'
                        }`}
                        style={{ backgroundColor: opt.color }}
                      />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 transition-all ${
                        active
                          ? 'bg-[#3b2314] text-[#fde047] opacity-100 scale-100'
                          : 'bg-[#3b2314]/10 text-transparent opacity-40 scale-90'
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 仅在用户尝试取消最后一项时短暂提示 */}
            {minSelectTip && (
              <div className="text-center text-[12px] font-extrabold text-[#b45309] animate-pop-in">
                至少保留一个品类哦
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* ==================== 3. 阶段 2 & 3：单颗 / 多颗彩蛋错峰滚落 & 齐破壳动效层 ==================== */}
      {(phase === 'dropping' || phase === 'popping') &&
        pickedFoods.length > 0 && (
          <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center px-4">
            {phase === 'dropping' && (
              <div
                className={`flex items-center justify-center ${
                  pickedFoods.length >= 5
                    ? 'gap-1.5 sm:gap-3'
                    : 'gap-2.5 sm:gap-5'
                }`}
              >
                {pickedFoods.map((item, idx) => {
                  const color = GACHA_COLORS[item.category];
                  const sizeClass =
                    pickedFoods.length === 1
                      ? 'w-[145px] h-[145px]'
                      : pickedFoods.length <= 3
                        ? 'w-[86px] h-[86px] sm:w-[112px] sm:h-[112px]'
                        : 'w-[60px] h-[60px] sm:w-[92px] sm:h-[92px]';
                  return (
                    <div
                      key={item.name}
                      className="animate-capsule-drop"
                      style={{ animationDelay: `${idx * 70}ms` }}
                    >
                      <WholeCapsuleSvg color={color} className={sizeClass} />
                    </div>
                  );
                })}
              </div>
            )}

            {phase === 'popping' && (
              <div className="relative flex items-center justify-center">
                <div className="animate-burst-flash absolute flex items-center justify-center">
                  <div
                    className={`${
                      isMultiResult ? 'w-56 h-56 sm:w-64 sm:h-64' : 'w-40 h-40'
                    } rounded-full border-4 border-[#3b2314]`}
                    style={{ backgroundColor: '#FDE68A' }}
                  />
                  <SparkleIcon
                    className="absolute -top-12 -left-10 w-8 h-8"
                    accent="#F59E0B"
                  />
                  <StarIcon className="absolute -top-10 -right-12 w-8 h-8" />
                  <SparkleIcon
                    className="absolute -bottom-10 -left-12 w-7 h-7"
                    accent="#EF5B44"
                  />
                  <SparkleIcon
                    className="absolute -bottom-12 -right-10 w-7 h-7"
                    accent="#FDE047"
                  />
                </div>

                <div
                  className={`relative flex items-center justify-center ${
                    pickedFoods.length >= 5
                      ? 'gap-1.5 sm:gap-3'
                      : 'gap-2.5 sm:gap-5'
                  }`}
                >
                  {pickedFoods.map((item) => {
                    const color = GACHA_COLORS[item.category];
                    const shellSize =
                      pickedFoods.length === 1
                        ? 'w-[145px] h-[80px]'
                        : pickedFoods.length <= 3
                          ? 'w-[88px] h-[52px] sm:w-[110px] sm:h-[64px]'
                          : 'w-[60px] h-[36px] sm:w-[88px] sm:h-[52px]';
                    return (
                      <SplitCapsuleShells
                        key={item.name}
                        color={color}
                        sizeClass={shellSize}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

      {/* ==================== 4. 阶段 4：破壳揭晓（Portal 挂载至 body 彻底盖住左上角返回键） ==================== */}
      {phase === 'revealed' &&
        activeFood &&
        !isOccluded &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeFood.name}
            onClick={() => setPhase('idle')}
            className="fixed inset-0 z-[45] flex items-center justify-center px-5 py-6 sm:p-6 bg-[#3b2314]/30 overflow-y-auto overflow-x-hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`sketch-box my-auto p-4 sm:p-5 bg-[#fffdf9] flex flex-col gap-3 sm:gap-4 animate-pop-in relative w-full ${
                isMultiResult ? 'max-w-[560px]' : 'max-w-[390px]'
              }`}
            >
              {/* 右上角实体圆形关闭按键（配合外层 px-5 安全留白，375px 小屏下绝不贴边溢屏） */}
              <button
                type="button"
                onClick={() => setPhase('idle')}
                title="关闭"
                aria-label="关闭开奖弹窗"
                className="absolute -top-3 -right-3 sm:-top-3.5 sm:-right-3.5 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-[2.5px] border-[#3b2314] shadow-[0_2.5px_0_#3b2314] bg-[#fff1d6] hover:bg-[#fde68a] hover:-translate-y-0.5 hover:shadow-[0_4px_0_#3b2314] active:translate-y-[1.5px] active:shadow-[0_1px_0_#3b2314] font-black text-sm flex items-center justify-center cursor-pointer transition-all"
              >
                ✕
              </button>

              {/* 当前聚焦美食大图 */}
              <div className="w-full aspect-video bg-[#fff8eb] rounded-2xl border border-[#3b2314]/14 overflow-hidden relative">
                <FoodPhoto key={activeFood.name} food={activeFood} />
              </div>

              {/* 聚焦食物名称与描述 */}
              <div className="text-center px-1 sm:px-2">
                <h2 className="text-2xl sm:text-[26px] font-black text-[#3b2314] mb-1">
                  {activeFood.name}
                </h2>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#6e4730] font-semibold leading-relaxed line-clamp-2">
                  “{activeFood.visual.description}”
                </p>
              </div>

              {/* 多连抽全部抽中菜品缩略选择条 */}
              {isMultiResult && (
                <div
                  className={`grid gap-2 ${
                    pickedFoods.length <= 3
                      ? 'grid-cols-3'
                      : 'grid-cols-3 sm:grid-cols-5'
                  }`}
                >
                  {pickedFoods.map((food, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={food.name}
                        type="button"
                        aria-label={food.name}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedIndex(idx)}
                        className={`group text-left rounded-2xl border-[2.5px] border-[#3b2314] p-1.5 cursor-pointer transition-all flex flex-col gap-1 ${
                          isSelected
                            ? 'bg-[#fde68a] shadow-[0_1.5px_0_#3b2314] translate-y-[2px]'
                            : 'bg-[#fffdf9] shadow-[0_3px_0_#3b2314] hover:bg-[#fff7e6] hover:-translate-y-0.5 hover:shadow-[0_4.5px_0_#3b2314]'
                        }`}
                      >
                        <div className="w-full aspect-video rounded-lg bg-[#fff8eb] border border-[#3b2314]/18 overflow-hidden relative">
                          <FoodPhoto food={food} compact />
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#3b2314] text-[#fde047] text-[10px] font-black flex items-center justify-center"
                            >
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="text-[11.5px] sm:text-[12px] font-black text-[#3b2314] text-center truncate px-0.5">
                          {food.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 底部双按钮（重抽统一为“再抽一次”） */}
              <div className="flex gap-2.5 sm:gap-3 mt-0.5">
                <button
                  type="button"
                  onClick={() => onConfirmFood?.(activeFood)}
                  className="sketch-btn flex-1 bg-[#fde047] hover:bg-[#facc15] py-2.5 sm:py-3 px-4 text-[15px] sm:text-base flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <BrandIcon className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0" />
                  <span>{isMultiResult ? '就吃这道！' : '就吃这个！'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReroll}
                  className="sketch-btn sketch-btn-soft py-2.5 sm:py-3 px-5 text-[15px] sm:text-base flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <RefreshIcon className="w-4 h-4 shrink-0" />
                  <span>再抽一次</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
