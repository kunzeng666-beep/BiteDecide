import { useEffect, useRef, useState } from 'react';
import { FOOD_ITEMS } from '../../data/foods';
import { QUESTION_BANK } from '../../data/question';
import type { FoodItem } from '../../types/food';
import type {
  Question,
  QuestionDimension,
  QuestionOption,
} from '../../types/question';
import type { EnvironmentContextData } from '../../utils/amapWeather';
import { preloadImageUrls } from '../../utils/imageCache';
import {
  recommendFoods,
  type ChefAnswers,
  type RecommendedFoodResult,
} from '../../utils/recommendFood';
import ChefIllustration from '../illustrations/ChefIllustration';
import { RefreshIcon, SkilletIcon } from '../shared/AppIcons';
import BrandIcon from '../shared/BrandIcon';
import WarmImage from '../shared/WarmImage';
import ChefKitchenBackdrop from './ChefKitchenBackdrop';
import OptionImageCard from './OptionImageCard';

interface ChefStageViewProps {
  envContext: EnvironmentContextData | null;
  onConfirmFood?: (food: FoodItem) => void;
}

type ChefPhase = 'asking' | 'cooking' | 'result';

const DIMENSION_ORDER: readonly QuestionDimension[] = [
  'moodTags',
  'flavor',
  'texture',
  'scale',
];

/** 每次进入问答时，从 4 个维度各随机抽取 1 道题 */
function drawSessionQuestions(): Question[] {
  return DIMENSION_ORDER.map((dimension) => {
    const pool = QUESTION_BANK.filter((q) => q.dimension === dimension);
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return picked;
  });
}

function FoodPhotoFrame({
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

export default function ChefStageView({
  envContext,
  onConfirmFood,
}: ChefStageViewProps) {
  const [questions, setQuestions] = useState<Question[]>(() =>
    drawSessionQuestions()
  );
  const [phase, setPhase] = useState<ChefPhase>('asking');
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<ChefAnswers>>({});
  const [recommendations, setRecommendations] = useState<
    RecommendedFoodResult[]
  >([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [excludedNames, setExcludedNames] = useState<string[]>([]);
  const [batchRound, setBatchRound] = useState(0);
  const [switchedInBatch, setSwitchedInBatch] = useState(false);

  const timerRef = useRef<number | null>(null);

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimer();
  }, []);

  // 静默预加载下一道题的 4 张选项图，减少切题时的等待感
  useEffect(() => {
    if (phase !== 'asking') return;
    const nextQuestion = questions[stepIndex + 1];
    if (!nextQuestion) return;
    preloadImageUrls(nextQuestion.options.map((opt) => opt.image));
  }, [phase, questions, stepIndex]);

  const currentQuestion = questions[stepIndex];
  const activeResult = recommendations[activeIndex] ?? null;

  const handleSelectOption = (option: QuestionOption) => {
    if (phase !== 'asking' || !currentQuestion) return;

    clearPendingTimer();

    const nextAnswers: Partial<ChefAnswers> = {
      ...answers,
      [currentQuestion.dimension]: option.value,
    };
    setAnswers(nextAnswers);

    const isLastStep = stepIndex >= questions.length - 1;
    if (!isLastStep) {
      timerRef.current = window.setTimeout(() => {
        setStepIndex((prev) => Math.min(prev + 1, questions.length - 1));
        timerRef.current = null;
      }, 170);
      return;
    }

    // 第 4 题选完：先算好本批推荐并在掌勺 600ms 过渡期间提前预加载 3 张菜品图
    const completeAnswers = nextAnswers as ChefAnswers;
    const batch = recommendFoods(completeAnswers, envContext, { limit: 3 });
    preloadImageUrls(batch.map((r) => r.food.visual.image));
    timerRef.current = window.setTimeout(() => {
      setPhase('cooking');
      timerRef.current = window.setTimeout(() => {
        setRecommendations(batch);
        setActiveIndex(0);
        setExcludedNames([]);
        setBatchRound(0);
        setSwitchedInBatch(false);
        setPhase('result');
        timerRef.current = null;
      }, 600);
    }, 150);
  };

  const handlePrevStep = () => {
    if (phase !== 'asking' || stepIndex <= 0) return;
    clearPendingTimer();
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextBatch = () => {
    if (phase !== 'result') return;
    const completeAnswers = answers as ChefAnswers;
    const currentBatchNames = recommendations.map((r) => r.food.name);
    const mergedExcluded = Array.from(
      new Set([...excludedNames, ...currentBatchNames])
    );

    // 若剩余菜品不足 3 道，自动重置排除记录循环推荐
    const remainingCount = FOOD_ITEMS.length - mergedExcluded.length;
    const nextExcluded = remainingCount >= 3 ? mergedExcluded : [];

    const nextBatch = recommendFoods(completeAnswers, envContext, {
      excludeFoodNames: nextExcluded,
      limit: 3,
    });
    setExcludedNames(nextExcluded);
    setRecommendations(nextBatch);
    setActiveIndex(0);
    setBatchRound((prev) => prev + 1);
    setSwitchedInBatch(false);
  };

  const handleRestart = () => {
    clearPendingTimer();
    setQuestions(drawSessionQuestions());
    setAnswers({});
    setStepIndex(0);
    setRecommendations([]);
    setActiveIndex(0);
    setExcludedNames([]);
    setBatchRound(0);
    setSwitchedInBatch(false);
    setPhase('asking');
  };

  const handleSwitchCandidate = (idx: number) => {
    setActiveIndex(idx);
    setSwitchedInBatch(true);
  };

  const batchLeadIns = [
    '换个花样看看！',
    '没关系，再翻翻菜单！',
    '这几道换换口味！',
    '后厨好菜还多着呢！',
  ];

  // 小厨师头顶对话气泡的动态文案与切换 key
  const bubbleKey =
    phase === 'asking'
      ? currentQuestion?.id ?? 'ask'
      : phase === 'cooking'
        ? 'cooking'
        : `result-${batchRound}-${activeResult?.food.name ?? 'none'}`;

  const resultPrefix =
    batchRound > 0 && !switchedInBatch
      ? batchLeadIns[(batchRound - 1) % batchLeadIns.length]
      : '';

  const bubbleMessage =
    phase === 'asking' && currentQuestion
      ? currentQuestion.prompt
      : phase === 'cooking'
        ? '收到！正在按你的口味现挑现搭，好菜马上端上桌……'
        : activeResult
          ? `${resultPrefix}${activeResult.chefPitch}`
          : '';

  const backupCandidates = recommendations
    .map((item, idx) => ({ item, idx }))
    .filter(({ idx }) => idx !== activeIndex);

  return (
    <div className="relative w-full h-full flex items-start justify-center overflow-y-auto overflow-x-hidden">
      {/* 1. 全屏精品暖心小馆展台背景 */}
      <ChefKitchenBackdrop />

      {/* 2. 前景主互动区：桌面端左侧厨师列用 lg:sticky lg:top-0 lg:h-[100dvh] 绝对锁死坐标，绝不随右侧问答/掌勺/结果高度变化发生 1px 位移；移动端顶部固定锚定 */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 w-full max-w-[1140px] px-3.5 sm:px-6 lg:px-8 pt-16 sm:pt-18 pb-6 lg:py-0 flex flex-col lg:flex-row items-center lg:items-start justify-start lg:justify-center gap-3.5 sm:gap-5 lg:gap-10"
      >
        {/* ==================== 小厨师 + 对话气泡（宽屏锁定在 100dvh 固定视口列中，气泡向上生长不压厨师） ==================== */}
        <div className="flex flex-row lg:flex-col items-center lg:justify-center shrink-0 w-full max-w-[520px] lg:w-[min(360px,34vw)] min-h-[112px] sm:min-h-[142px] lg:min-h-0 lg:h-[100dvh] lg:sticky lg:top-0 gap-2.5 sm:gap-3.5 lg:gap-0">
          {/* 桌面端固定高度气泡槽：气泡紧贴底缘向上延展，无论文案长短都不会下推小厨师 */}
          <div className="order-2 lg:order-1 flex-1 lg:flex-none lg:w-full lg:max-w-[360px] lg:h-[156px] lg:mb-3 flex items-center lg:items-end">
            <div
              key={bubbleKey}
              className="animate-pop-in relative w-full bg-[#fffdf9]/95 border-[1.5px] border-[#3b2314]/18 shadow-[0_10px_26px_-8px_rgba(59,35,20,0.1)] rounded-[22px] lg:rounded-[24px] px-3.5 py-2.5 sm:px-5 sm:py-3.5 lg:py-4 min-h-[72px] sm:min-h-[84px] lg:min-h-[86px] flex flex-col justify-center"
            >
              <p className="text-[14px] sm:text-[15.5px] lg:text-[17px] font-black leading-[1.45] text-[#3b2314]">
                {bubbleMessage}
              </p>

              {/* 窄屏/移动端：向左指向小厨师的尖角 */}
              <svg
                width="14"
                height="24"
                viewBox="0 0 14 24"
                fill="none"
                className="lg:hidden absolute -left-[12px] top-1/2 -translate-y-1/2 pointer-events-none"
              >
                <path
                  d="M14 3 L2 12 L14 21"
                  fill="#FFFDF9"
                  stroke="rgba(59, 35, 20, 0.18)"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <line
                  x1="14"
                  y1="4"
                  x2="14"
                  y2="20"
                  stroke="#FFFDF9"
                  strokeWidth="3"
                />
              </svg>

              {/* 宽屏桌面：底部指向小厨师的尖角 */}
              <svg
                width="28"
                height="16"
                viewBox="0 0 28 16"
                fill="none"
                className="hidden lg:block absolute -bottom-[14px] left-1/2 -translate-x-1/2 pointer-events-none"
              >
                <path
                  d="M3 0 L14 13 L25 0"
                  fill="#FFFDF9"
                  stroke="rgba(59, 35, 20, 0.18)"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <line
                  x1="4.5"
                  y1="0"
                  x2="23.5"
                  y2="0"
                  stroke="#FFFDF9"
                  strokeWidth="3"
                />
              </svg>
            </div>
          </div>

          {/* 柔和暖光聚光底晕 + 小厨师立绘 */}
          <div className="order-1 lg:order-2 relative flex items-center justify-center shrink-0">
            <div
              className="pointer-events-none hidden lg:block absolute w-[300px] h-[300px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,253,245,0.85) 0%, rgba(254,232,165,0.4) 48%, rgba(255,248,235,0) 74%)',
              }}
            />
            <div className="relative z-10">
              <ChefIllustration
                size="large"
                showHalo={false}
                cooking={phase === 'cooking'}
              />
            </div>
          </div>
        </div>

        {/* ==================== 右侧：4 步图文问答 / 掌勺过渡 / 推荐结果 ==================== */}
        <div className="w-full max-w-[520px] lg:min-h-[100dvh] lg:py-6 flex flex-col justify-center">
          {/* ---------- 阶段 A：4 步图文选项卡片 ---------- */}
          {phase === 'asking' && currentQuestion && (
            <div
              key={currentQuestion.id}
              className="sketch-box p-3.5 sm:p-5 lg:p-6 bg-[#fffdf9] animate-pop-in"
            >
              {/* 顶部步骤进度条 + 上一题返回（固定最小高度，避免第 1→2 题出现按钮时高度跳动） */}
              <div className="flex items-center justify-between gap-3 sm:gap-4 mb-3 sm:mb-4 min-h-[30px]">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-1">
                  {questions.map((q, idx) => {
                    const isDone = idx < stepIndex;
                    const isCurrent = idx === stepIndex;
                    return (
                      <div
                        key={q.id}
                        className={`h-2 sm:h-2.5 flex-1 rounded-full border border-[#3b2314]/20 transition-colors duration-200 ${
                          isDone
                            ? 'bg-[#f59e0b]'
                            : isCurrent
                              ? 'bg-[#fde047]'
                              : 'bg-[#f7ebd4]'
                        }`}
                      />
                    );
                  })}
                </div>

                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="sketch-chip-btn shrink-0 px-3 py-1 bg-[#fff1d6] hover:bg-[#fde68a] text-xs"
                  >
                    ← 上一题
                  </button>
                )}
              </div>

              {/* 2×2 图文选项宫格（每个选项均有独立图片区） */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:gap-4">
                {currentQuestion.options.map((option) => (
                  <OptionImageCard
                    key={`${currentQuestion.id}-${option.value}`}
                    option={option}
                    selected={answers[currentQuestion.dimension] === option.value}
                    onSelect={handleSelectOption}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ---------- 阶段 B：掌勺配菜短暂过渡 ---------- */}
          {phase === 'cooking' && (
            <div className="sketch-box p-7 sm:p-10 bg-[#fffdf9] flex flex-col items-center justify-center text-center gap-3.5 sm:gap-4 min-h-[260px] sm:min-h-[340px] animate-pop-in">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#fef3c7] border border-[#3b2314]/15 shadow-[0_8px_20px_rgba(245,158,11,0.2)] flex items-center justify-center animate-bounce">
                <SkilletIcon className="w-9 h-9 sm:w-11 sm:h-11" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#3b2314]">
                大厨正在掂勺配菜……
              </h3>
              <p className="text-[13.5px] sm:text-sm font-semibold text-[#6e4730]">
                结合你刚才的口味、份量与心境，正在挑选最对胃口的三道好菜
              </p>
            </div>
          )}

          {/* ---------- 阶段 C：主展示大卡 + 下方 2 道候选小卡 + 最底部全局操作 ---------- */}
          {phase === 'result' && activeResult && (
            <div className="flex flex-col gap-2.5 sm:gap-3 animate-pop-in">
              {/* 1. 主展示大卡片（柔和纸面展示区，内部仅“就吃这个！”为立体主按键） */}
              <div className="sketch-box p-3.5 sm:p-4 bg-[#fffdf9] flex flex-col gap-2.5 sm:gap-3">
                <div className="w-full aspect-video bg-[#fff8eb] rounded-2xl border border-[#3b2314]/14 overflow-hidden shrink-0">
                  <FoodPhotoFrame
                    key={activeResult.food.name}
                    food={activeResult.food}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="text-[22px] sm:text-[26px] font-black leading-tight text-[#3b2314] truncate">
                    {activeResult.food.name}
                  </h2>
                  {/* 固定两行容器高度，防止不同菜品简介行数差异导致下方按钮上下跳动 */}
                  <p className="h-[44px] sm:h-[46px] text-[13.5px] sm:text-[14.5px] leading-[22px] sm:leading-[23px] text-[#6e4730] font-semibold line-clamp-2 overflow-hidden">
                    “{activeResult.food.visual.description}”
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onConfirmFood?.(activeResult.food)}
                  className="sketch-btn w-full bg-[#fde047] hover:bg-[#facc15] py-2.5 px-5 text-[15px] sm:text-base flex items-center justify-center gap-2"
                >
                  <BrandIcon className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0" />
                  <span>就吃这个！</span>
                </button>
              </div>

              {/* 2. 同批另外 2 道候选小卡片（可点击切换，保留实体描边与按压厚度） */}
              {backupCandidates.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {backupCandidates.map(({ item, idx }) => (
                    <button
                      key={item.food.name}
                      type="button"
                      onClick={() => handleSwitchCandidate(idx)}
                      className="group sketch-interactive-card h-[72px] sm:h-[78px] px-2.5 py-2 text-left flex items-center gap-2.5"
                    >
                      <div className="w-20 sm:w-24 aspect-video bg-[#fff8eb] rounded-xl border border-[#3b2314]/20 overflow-hidden shrink-0">
                        <FoodPhotoFrame
                          key={item.food.name}
                          food={item.food}
                          compact
                        />
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col gap-0.5 sm:gap-1">
                        <div className="text-[14.5px] sm:text-[15px] font-black text-[#3b2314] truncate">
                          {item.food.name}
                        </div>
                        <div className="text-[12px] font-semibold text-[#6e4730] truncate">
                          {item.food.visual.description}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* 3. 全局操作栏（暖杏圆润立体胶囊按钮，告别白色矩形） */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleNextBatch}
                  className="sketch-btn sketch-btn-soft py-2.5 px-4 text-[14px] sm:text-[15px] flex items-center justify-center gap-1.5"
                >
                  <RefreshIcon className="w-4 h-4 shrink-0" />
                  <span>换一批</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="sketch-btn sketch-btn-soft py-2.5 px-4 text-[14px] sm:text-[15px] flex items-center justify-center gap-1.5"
                  title="重新回答 4 个问题"
                >
                  <span>↺</span>
                  <span>重新聊聊</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
