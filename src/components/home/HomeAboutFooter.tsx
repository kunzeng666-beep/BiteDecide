import { useState } from 'react';
import { FOOD_ITEMS } from '../../data/foods';
import type { FoodItem } from '../../types/food';
import {
  BowlIcon,
  CapsuleIcon,
  ChefHatIcon,
  CodeMarkIcon,
  PaletteIcon,
  SparkleIcon,
  WeatherIcon,
} from '../shared/AppIcons';
import BrandIcon from '../shared/BrandIcon';
import FoodImagePlaceholder from '../shared/FoodImagePlaceholder';

interface HomeAboutFooterProps {
  onEnterChef: () => void;
  onEnterGacha: () => void;
  onScrollTop: () => void;
}

type FeatureCardIcon = 'palette' | 'weather' | 'brand';

const FEATURE_CARDS: readonly {
  icon: FeatureCardIcon;
  badgeBg: string;
  title: string;
  body: string;
}[] = [
  {
    icon: 'palette',
    badgeBg: 'bg-[#fef3c7]',
    title: '315 道手绘国民美食',
    body: '从滚烫锅物、街头粉面到清爽轻食与深夜烧烤，每一道都配有专属暖系手绘插画，翻着看着就有胃口。',
  },
  {
    icon: 'weather',
    badgeBg: 'bg-[#ffedd5]',
    title: '懂心情，也懂此刻天气',
    body: '四步轻松图文直觉问答，结合当下用餐时段与阴晴冷暖柔和加权，下雨天偏爱暖胃热汤，天热更懂清爽开胃。',
  },
  {
    icon: 'brand',
    badgeBg: 'bg-[#ecfccb]',
    title: '一锤直达附近好店',
    body: '拍板后直接检索周边评分、距离与人均，支持自由切换商圈与学校，一键导航、查点评或复制店名说走就走。',
  },
];

const SHOWCASE_TILTS = [
  '-rotate-2',
  'rotate-0 sm:-translate-y-2',
  'rotate-2',
] as const;

/** 从美食库中随机挑选 3 道菜品（优先来自不同大类，提升明信片丰富度） */
function pickRandomShowcaseDishes(count = 3): FoodItem[] {
  const pool = [...FOOD_ITEMS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const picked: FoodItem[] = [];
  const usedCategories = new Set<string>();

  for (const item of pool) {
    if (picked.length >= count) break;
    if (!usedCategories.has(item.category)) {
      picked.push(item);
      usedCategories.add(item.category);
    }
  }

  if (picked.length < count) {
    for (const item of pool) {
      if (picked.length >= count) break;
      if (!picked.includes(item)) {
        picked.push(item);
      }
    }
  }

  return picked;
}

function ShowcaseDishCard({ dish, tilt }: { dish: FoodItem; tilt: string }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`sketch-box bg-[#fffdf9] p-1.5 sm:p-2.5 ${tilt}`}
    >
      <div className="w-full aspect-video bg-[#fff8eb] rounded-xl border border-[#3b2314]/12 overflow-hidden">
        {!imgError && dish.visual.image ? (
          <img
            src={dish.visual.image}
            alt={dish.name}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <FoodImagePlaceholder compact />
        )}
      </div>
      <div className="pt-1.5 sm:pt-2 pb-0.5 text-center text-[12px] sm:text-[13.5px] font-black text-[#3b2314] truncate">
        {dish.name}
      </div>
    </div>
  );
}

/**
 * 首页首屏下方的官网延展区：
 * 1. 「我们希望你好好吃饭」暖系品牌宣言 + 手绘明信片展示
 * 2. 3 张核心亮点手绘卡片
 * 3. 简洁清爽的开发者信息与温馨收尾页脚
 */
export default function HomeAboutFooter({
  onEnterChef,
  onEnterGacha,
  onScrollTop,
}: HomeAboutFooterProps) {
  const [showcaseDishes] = useState<FoodItem[]>(() =>
    pickRandomShowcaseDishes(3)
  );

  return (
    <div
      className="relative w-full border-t-4 border-[#3b2314] text-[#3b2314] select-text"
      style={{
        backgroundColor: '#fffdf7',
        backgroundImage:
          'radial-gradient(rgba(59, 35, 20, 0.065) 1.5px, transparent 1.5px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* ==================== 1. 品牌宣言：我们希望你好好吃饭 ==================== */}
      <section className="max-w-[1060px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-12 sm:pb-16">
        <div className="flex flex-col items-center text-center">
          <span className="static-pill inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#fef3c7]/85 text-[12.5px] font-black text-[#92400e] mb-5">
            <BowlIcon className="w-4 h-4 shrink-0" />
            <span>关于一锤定食</span>
          </span>

          <h2 className="text-[28px] sm:text-[38px] md:text-[42px] font-black tracking-wide text-[#3b2314] leading-tight mb-5">
            <span className="underline decoration-[#fde047] decoration-[10px] underline-offset-[-2px] [text-decoration-skip-ink:none]">
              我们希望你好好吃饭
            </span>
          </h2>

          <div className="max-w-[660px] flex flex-col gap-3.5 text-[15px] sm:text-[16.5px] font-semibold text-[#6e4730] leading-[1.85]">
            <p>
              刚下课、加完班、或是忙到错过饭点的时候，面对满屏外卖和数不清的餐厅，最消耗人的往往不是“没得吃”，而是“不知道吃什么”。
            </p>
            <p>
              <strong className="text-[#3b2314] font-black">
                一锤定食（BiteDecide）
              </strong>
              不想用冗长攻略和复杂筛选打扰你。只想借几句轻松的闲聊、或是一颗凭运气的扭蛋，把纠结缩短到十秒钟——然后高高兴兴去吃一顿热乎饭。
            </p>
          </div>

          {/* 3 张手绘美食明信片陈列（每次随机从美食库中抽取 3 道不同大类菜品） */}
          <div className="mt-10 sm:mt-12 grid grid-cols-3 gap-3 sm:gap-6 w-full max-w-[780px]">
            {showcaseDishes.map((dish, idx) => (
              <ShowcaseDishCard
                key={dish.name}
                dish={dish}
                tilt={SHOWCASE_TILTS[idx] ?? 'rotate-0'}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 手绘虚线分隔 */}
      <div className="max-w-[1060px] mx-auto px-5 sm:px-8">
        <div className="border-t-[3px] border-dashed border-[#3b2314]/20" />
      </div>

      {/* ==================== 2. 3 张核心亮点手绘卡片 ==================== */}
      <section className="max-w-[1060px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="text-center mb-8 sm:mb-10">
          <h3 className="text-[22px] sm:text-[26px] font-black text-[#3b2314] mb-2">
            把选饭变成一件轻快的小事
          </h3>
          <p className="text-[14px] sm:text-[15px] font-semibold text-[#7c563a]">
            没有选择焦虑，只有三步到位的好胃口
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {FEATURE_CARDS.map((card) => (
            <article
              key={card.title}
              className="sketch-box bg-[#fffdf9] p-5 sm:p-6 flex flex-col gap-3"
            >
              <div
                className={`w-12 h-12 rounded-2xl border border-[#3b2314]/12 flex items-center justify-center ${card.badgeBg}`}
              >
                {card.icon === 'brand' ? (
                  <BrandIcon className="w-8 h-8 shrink-0" />
                ) : card.icon === 'palette' ? (
                  <PaletteIcon className="w-7 h-7 shrink-0" />
                ) : (
                  <WeatherIcon
                    kind="partly-cloudy"
                    className="w-7 h-7 shrink-0"
                  />
                )}
              </div>
              <h4 className="text-[18px] font-black text-[#3b2314]">
                {card.title}
              </h4>
              <p className="text-[14px] font-semibold text-[#6e4730] leading-relaxed">
                {card.body}
              </p>
            </article>
          ))}
        </div>

        {/* 底部快捷开启体验按钮（圆润实体胶囊按键，与上方静态展示卡明确区分） */}
        <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onEnterChef}
            className="sketch-btn bg-[#fde047] hover:bg-[#facc15] px-6 py-2.5 text-[14.5px] inline-flex items-center gap-2"
          >
            <ChefHatIcon className="w-5 h-5 shrink-0" />
            <span>找大厨聊聊</span>
          </button>
          <button
            type="button"
            onClick={onEnterGacha}
            className="sketch-btn bg-[#fdba74] hover:bg-[#fb923c] px-6 py-2.5 text-[14.5px] inline-flex items-center gap-2"
          >
            <CapsuleIcon className="w-5 h-5 shrink-0" />
            <span>拧一颗扭蛋</span>
          </button>
          <button
            type="button"
            onClick={onScrollTop}
            className="sketch-btn sketch-btn-soft px-5 py-2.5 text-[14px] inline-flex items-center gap-1.5"
          >
            <span>↑</span>
            <span>回到顶部</span>
          </button>
        </div>
      </section>

      {/* ==================== 3. 开发者信息与温馨收尾页脚 ==================== */}
      <footer className="border-t-[3px] border-[#3b2314] bg-[#fff3d6]">
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            {/* 左侧：站点品牌标识 */}
            <div className="flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-2">
                <BrandIcon className="w-7 h-7 shrink-0" />
                <span className="text-[20px] font-black tracking-wider text-[#3b2314]">
                  一锤定食
                </span>
                <span className="static-pill text-[11.5px] font-extrabold text-[#92400e] bg-[#fde68a]/80 px-2.5 py-0.5">
                  BiteDecide
                </span>
              </div>
              <p className="text-[13px] font-semibold text-[#7c563a]">
                终结「今天吃什么」的暖系手绘饮食决策小站
              </p>
            </div>

            {/* 右侧：开发者信息 */}
            <div className="sketch-box bg-[#fffdf9] px-4 py-3 flex flex-col gap-1 text-[13px] font-semibold text-[#6e4730]">
              <div className="font-black text-[#3b2314] flex items-center gap-1.5">
                <CodeMarkIcon className="w-[18px] h-[18px] shrink-0" />
                <span>开发者信息</span>
              </div>
              <div>设计&amp;开发：@Zk666s</div>
              <div>
                联系邮箱：
                <a
                  href="mailto:kunzeng666@outlook.com"
                  className="underline decoration-[#f59e0b]/70 underline-offset-2 hover:text-[#3b2314] transition-colors"
                >
                  kunzeng666@outlook.com
                </a>
              </div>
              <div className="text-[12px] text-[#8c6545]">
                © {new Date().getFullYear()} BiteDecide · 用心做每一顿饭的小决定
              </div>
            </div>
          </div>

          {/* 最底部温馨收尾文案 */}
          <div className="pt-4 border-t-2 border-dashed border-[#3b2314]/20 text-center text-[13.5px] font-bold text-[#7c563a] leading-relaxed">
            <SparkleIcon className="w-4 h-4 inline-block align-[-3px] mr-1.5" />
            无论今天忙不忙、晴天还是下雨，都祝你胃口大开、吃得开心！如果有想加入菜单的宝藏美食或体验建议，随时欢迎反馈交流。
          </div>
        </div>
      </footer>
    </div>
  );
}
