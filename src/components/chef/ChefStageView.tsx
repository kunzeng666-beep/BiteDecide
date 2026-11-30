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
import {
  recommendFoods,
  type ChefAnswers,
  type RecommendedFoodResult,
} from '../../utils/recommendFood';
import ChefIllustration from '../illustrations/ChefIllustration';
import FoodImagePlaceholder from '../shared/FoodImagePlaceholder';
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
  const [imgError, setImgError] = useState(false);

  if (!imgError && food.visual.image) {
    return (
      <img
        src={food.visual.image}
        alt={food.name}
        decoding="async"
        draggable={false}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-center"
      />
    );
  }
  return <FoodImagePlaceholder compact={compact} />;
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

    // 第 4 题选完：短暂掌勺过渡后自动算分出菜
    const completeAnswers = nextAnswers as ChefAnswers;
    timerRef.current = window.setTimeout(() => {
      setPhase('cooking');
      timerRef.current = window.setTimeout(() => {
        const batch = recommendFoods(completeAnswers, envContext, { limit: 3 });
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
    <div className="relative w-full h-full flex items-center justify-center overflow-y-auto overflow-x-hidden">
      {/* 1. 全屏柔焦暖心小馆背景 */}
      <ChefKitchenBackdrop />

      {/* 2. 前景主互动区：左厨师+对话气泡 / 右图文问答或推荐结果 */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-20 w-full max-w-[1140px] px-5 sm:px-8 pt-20 pb-8 lg:pt-10 lg:pb-6 flex flex-col lg:flex-row items-center lg:items-end justify-center gap-6 lg:gap-10"
      >
        {/* ==================== 左侧：小厨师 + 头顶对话气泡 ==================== */}
        <div className="flex flex-col items-center shrink-0 w-full max-w-[390px] lg:w-[390px]">
          {/* 小厨师头顶手绘对话气泡（结果态固定最小高度，避免切换推荐语时引起整页高度抖动） */}
          <div
            key={bubbleKey}
            className={`animate-pop-in relative w-full max-w-[360px] mb-3 bg-[#fffdf9] border-[3px] border-[#3b2314] shadow-[4px_4px_0px_#3b2314] rounded-[24px] px-5 py-4 flex flex-col justify-center ${
              phase === 'result' ? 'min-h-[126px]' : 'min-h-[84px]'
            }`}
          >
            <p className="text-[16.5px] sm:text-[17px] font-black leading-[1.45] text-[#3b2314]">
              {bubbleMessage}
            </p>

            {/* 对话气泡底部指向小厨师的尖角 */}
            <svg
              width="30"
              height="18"
              viewBox="0 0 30 18"
              fill="none"
              className="absolute -bottom-[16px] left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <path
                d="M3 0 L15 15 L27 0"
                fill="#FFFDF9"
                stroke="#3B2314"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <line
                x1="5"
                y1="0"
                x2="25"
                y2="0"
                stroke="#FFFDF9"
                strokeWidth="4"
              />
            </svg>
          </div>

          {/* 柔和暖光聚光底晕 + 小厨师立绘 */}
          <div className="relative flex items-center justify-center">
            <div
              className="pointer-events-none absolute w-[320px] h-[320px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,253,245,0.85) 0%, rgba(254,232,165,0.4) 48%, rgba(255,248,235,0) 74%)',
              }}
            />
            <div className="relative z-10 -mb-2 lg:-mb-3">
              <ChefIllustration
                size="large"
                showHalo={false}
                cooking={phase === 'cooking'}
              />
            </div>
          </div>
        </div>

        {/* ==================== 右侧：4 步图文问答 / 掌勺过渡 / 推荐结果 ==================== */}
        <div className="w-full max-w-[520px] flex flex-col justify-center">
          {/* ---------- 阶段 A：4 步图文选项卡片 ---------- */}
          {phase === 'asking' && currentQuestion && (
            <div
              key={currentQuestion.id}
              className="sketch-box p-5 sm:p-6 bg-[#fffdf9] animate-pop-in"
            >
              {/* 顶部步骤进度条 + 上一题返回 */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 flex-1">
                  {questions.map((q, idx) => {
                    const isDone = idx < stepIndex;
                    const isCurrent = idx === stepIndex;
                    return (
                      <div
                        key={q.id}
                        className={`h-2.5 flex-1 rounded-full border-2 border-[#3b2314] transition-colors duration-200 ${
                          isDone
                            ? 'bg-[#f59e0b]'
                            : isCurrent
                              ? 'bg-[#fde047]'
                              : 'bg-[#fff3d6]'
                        }`}
                      />
                    );
                  })}
                </div>

                {stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="shrink-0 px-3 py-1 rounded-full border-2 border-[#3b2314] bg-[#fff8eb] hover:bg-[#fde68a] text-xs font-black text-[#3b2314] cursor-pointer transition-colors"
                  >
                    ← 上一题
                  </button>
                )}
              </div>

              {/* 2×2 图文选项宫格（每个选项均有独立图片区） */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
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
            <div className="sketch-box p-10 bg-[#fffdf9] flex flex-col items-center justify-center text-center gap-4 min-h-[360px] animate-pop-in">
              <div className="w-20 h-20 rounded-full bg-[#fde68a] border-[3px] border-[#3b2314] shadow-[3px_3px_0px_#3b2314] flex items-center justify-center text-4xl animate-bounce">
                🍳
              </div>
              <h3 className="text-2xl font-black text-[#3b2314]">
                大厨正在掂勺配菜……
              </h3>
              <p className="text-sm font-semibold text-[#6e4730]">
                结合你刚才的口味、份量与心境，正在挑选最对胃口的三道好菜
              </p>
            </div>
          )}

          {/* ---------- 阶段 C：主展示大卡 + 下方 2 道候选小卡 + 最底部全局操作 ---------- */}
          {phase === 'result' && activeResult && (
            <div className="flex flex-col gap-3 animate-pop-in">
              {/* 1. 主展示大卡片（局部操作：仅针对当前这道菜的“就吃这个！”） */}
              <div className="sketch-box p-4 bg-[#fffdf9] flex flex-col gap-3">
                <div className="w-full aspect-video bg-[#fff8eb] rounded-2xl border-[3px] border-[#3b2314] overflow-hidden shrink-0">
                  <FoodPhotoFrame
                    key={activeResult.food.name}
                    food={activeResult.food}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl sm:text-[26px] font-black leading-tight text-[#3b2314] truncate">
                    {activeResult.food.name}
                  </h2>
                  {/* 固定两行容器高度，防止不同菜品简介行数差异导致下方按钮上下跳动 */}
                  <p className="h-[46px] text-[14.5px] leading-[23px] text-[#6e4730] font-semibold line-clamp-2 overflow-hidden">
                    “{activeResult.food.visual.description}”
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onConfirmFood?.(activeResult.food)}
                  className="sketch-btn w-full bg-[#fde047] hover:bg-[#facc15] py-2.5 px-4 text-base flex items-center justify-center gap-1.5"
                >
                  <span>🔨</span>
                  <span>就吃这个！</span>
                </button>
              </div>

              {/* 2. 同批另外 2 道候选小卡片（16:9 完整缩略图 + 固定高度，点击切换至主卡片查看） */}
              {backupCandidates.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {backupCandidates.map(({ item, idx }) => (
                    <button
                      key={item.food.name}
                      type="button"
                      onClick={() => handleSwitchCandidate(idx)}
                      className="group sketch-box h-[78px] px-2.5 py-2 bg-[#fffdf9] hover:bg-[#fff8eb] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_#3b2314] text-left flex items-center gap-2.5 cursor-pointer"
                    >
                      <div className="w-24 aspect-video bg-[#fff8eb] rounded-xl border-2 border-[#3b2314] overflow-hidden shrink-0">
                        <FoodPhotoFrame
                          key={item.food.name}
                          food={item.food}
                          compact
                        />
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="text-[15px] font-black text-[#3b2314] truncate">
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

              {/* 3. 全局操作栏（位于全部 3 道美食下方，位置恒定不跳动） */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleNextBatch}
                  className="sketch-btn bg-white hover:bg-[#fff8eb] py-2.5 px-4 text-[15px] flex items-center justify-center gap-1.5"
                >
                  <span>🔄</span>
                  <span>换一批</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="sketch-btn bg-[#fff8eb] hover:bg-[#fde68a] py-2.5 px-4 text-[15px] flex items-center justify-center gap-1.5"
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
