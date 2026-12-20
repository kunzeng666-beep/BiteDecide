import type { CSSProperties } from 'react';
import { GACHA_COLORS } from '../../data/foods';
import type { FoodCategory } from '../../types/food';

interface GachaIllustrationProps {
  knobAngle: number;
  onKnobClick?: () => void;
  interactiveKnob?: boolean;
  size?: 'normal' | 'large';
  showHalo?: boolean;
  activeCategories?: FoodCategory[];
  emptyPool?: boolean;
  className?: string;
}

interface BallConfig {
  id: number;
  cx: number;
  cy: number;
  r: number;
  color: string;
  layer: 'back' | 'front';
  idleX: string;
  idleY: string;
  idleRot: string;
  idleDur: string;
  hopX: string;
  hopY: string;
  hopRot: string;
  hopDur: string;
  delay: string;
}

// 14 颗错落堆叠的独立纯色扭蛋球（分前后两层景深，球色与 8 大类严格对应）
const GACHA_BALLS: BallConfig[] = [
  // ---- 后景深层 ----
  {
    id: 101,
    cx: 112,
    cy: 132,
    r: 13.5,
    color: GACHA_COLORS.light,
    layer: 'back',
    idleX: '1.5px',
    idleY: '-2.5px',
    idleRot: '5deg',
    idleDur: '2.8s',
    hopX: '6px',
    hopY: '-14px',
    hopRot: '18deg',
    hopDur: '0.54s',
    delay: '-0.4s',
  },
  {
    id: 102,
    cx: 142,
    cy: 134,
    r: 14,
    color: GACHA_COLORS.hotpot,
    layer: 'back',
    idleX: '-1.5px',
    idleY: '-3px',
    idleRot: '-6deg',
    idleDur: '2.6s',
    hopX: '-5px',
    hopY: '-15px',
    hopRot: '-20deg',
    hopDur: '0.5s',
    delay: '-1.1s',
  },
  {
    id: 103,
    cx: 168,
    cy: 130,
    r: 13.5,
    color: GACHA_COLORS.noodle,
    layer: 'back',
    idleX: '2px',
    idleY: '-2.5px',
    idleRot: '6deg',
    idleDur: '2.9s',
    hopX: '7px',
    hopY: '-13px',
    hopRot: '22deg',
    hopDur: '0.58s',
    delay: '-0.7s',
  },

  // ---- 前景主层 ----
  {
    id: 1,
    cx: 96,
    cy: 142,
    r: 14.5,
    color: GACHA_COLORS.hotpot,
    layer: 'front',
    idleX: '2.5px',
    idleY: '-3.5px',
    idleRot: '8deg',
    idleDur: '2.3s',
    hopX: '8px',
    hopY: '-16px',
    hopRot: '25deg',
    hopDur: '0.52s',
    delay: '0s',
  },
  {
    id: 2,
    cx: 125,
    cy: 148,
    r: 15,
    color: GACHA_COLORS.noodle,
    layer: 'front',
    idleX: '-2px',
    idleY: '-4px',
    idleRot: '-7deg',
    idleDur: '2.7s',
    hopX: '-7px',
    hopY: '-19px',
    hopRot: '-28deg',
    hopDur: '0.46s',
    delay: '-0.35s',
  },
  {
    id: 3,
    cx: 155,
    cy: 147,
    r: 15,
    color: GACHA_COLORS.rice,
    layer: 'front',
    idleX: '3px',
    idleY: '-3px',
    idleRot: '9deg',
    idleDur: '2.1s',
    hopX: '6px',
    hopY: '-17px',
    hopRot: '22deg',
    hopDur: '0.58s',
    delay: '-0.8s',
  },
  {
    id: 4,
    cx: 183,
    cy: 138,
    r: 14.5,
    color: GACHA_COLORS.fastfood,
    layer: 'front',
    idleX: '-2.5px',
    idleY: '-4.5px',
    idleRot: '-10deg',
    idleDur: '2.5s',
    hopX: '-9px',
    hopY: '-15px',
    hopRot: '-24deg',
    hopDur: '0.5s',
    delay: '-1.2s',
  },
  {
    id: 5,
    cx: 89,
    cy: 114,
    r: 14,
    color: GACHA_COLORS.snack,
    layer: 'front',
    idleX: '3px',
    idleY: '-5px',
    idleRot: '11deg',
    idleDur: '2.6s',
    hopX: '10px',
    hopY: '-18px',
    hopRot: '30deg',
    hopDur: '0.48s',
    delay: '-0.5s',
  },
  {
    id: 6,
    cx: 117,
    cy: 118,
    r: 15,
    color: GACHA_COLORS.bbq,
    layer: 'front',
    idleX: '-3px',
    idleY: '-4px',
    idleRot: '-8deg',
    idleDur: '2.2s',
    hopX: '-8px',
    hopY: '-22px',
    hopRot: '-32deg',
    hopDur: '0.54s',
    delay: '-1.5s',
  },
  {
    id: 7,
    cx: 145,
    cy: 119,
    r: 14.5,
    color: GACHA_COLORS.porridge,
    layer: 'front',
    idleX: '2px',
    idleY: '-5.5px',
    idleRot: '7deg',
    idleDur: '2.8s',
    hopX: '7px',
    hopY: '-20px',
    hopRot: '26deg',
    hopDur: '0.44s',
    delay: '-0.2s',
  },
  {
    id: 8,
    cx: 173,
    cy: 114,
    r: 14.5,
    color: GACHA_COLORS.light,
    layer: 'front',
    idleX: '-2px',
    idleY: '-4px',
    idleRot: '-9deg',
    idleDur: '2.4s',
    hopX: '-10px',
    hopY: '-19px',
    hopRot: '-25deg',
    hopDur: '0.6s',
    delay: '-0.95s',
  },
  {
    id: 9,
    cx: 105,
    cy: 90,
    r: 13.5,
    color: GACHA_COLORS.rice,
    layer: 'front',
    idleX: '2.5px',
    idleY: '-4.5px',
    idleRot: '10deg',
    idleDur: '2.35s',
    hopX: '9px',
    hopY: '-15px',
    hopRot: '28deg',
    hopDur: '0.49s',
    delay: '-0.65s',
  },
  {
    id: 10,
    cx: 134,
    cy: 92,
    r: 14,
    color: GACHA_COLORS.fastfood,
    layer: 'front',
    idleX: '-2.5px',
    idleY: '-5px',
    idleRot: '-8deg',
    idleDur: '2.15s',
    hopX: '-6px',
    hopY: '-18px',
    hopRot: '-24deg',
    hopDur: '0.56s',
    delay: '-1.1s',
  },
  {
    id: 11,
    cx: 162,
    cy: 89,
    r: 13.5,
    color: GACHA_COLORS.snack,
    layer: 'front',
    idleX: '2px',
    idleY: '-4.5px',
    idleRot: '9deg',
    idleDur: '2.65s',
    hopX: '-8px',
    hopY: '-16px',
    hopRot: '27deg',
    hopDur: '0.47s',
    delay: '-1.4s',
  },
];

/**
 * 精品复古手绘扭蛋机插画：
 * 统一采用「一锤定食」品牌色系（陶土珊瑚红 #EF5B44 + 奶油瓷白 #FFFDF9 + 香槟暖金 #FDE68A + 深咖 #3B2314），
 * 造型克制高级，玻璃球仓内的 14 颗彩球可随限定大类实时联动变色。
 */
export default function GachaIllustration({
  knobAngle,
  onKnobClick,
  interactiveKnob = false,
  size = 'normal',
  showHalo = true,
  activeCategories,
  emptyPool = false,
  className,
}: GachaIllustrationProps) {
  const sizeClass =
    className ??
    (size === 'large'
      ? 'w-[min(64vw,310px)] sm:w-[350px] lg:w-[min(410px,36vw,54dvh)] aspect-[280/276] h-auto'
      : 'w-[126px] sm:w-[168px] md:w-[min(320px,34vw,38dvh)] aspect-[280/276] h-auto');

  return (
    <svg
      viewBox="0 0 280 276"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${sizeClass} shrink-0`}
    >
      <defs>
        {/* 球仓圆形裁剪遮罩 */}
        <clipPath id="gachaGlobeClip">
          <circle cx="140" cy="109" r="59.5" />
        </clipPath>

        {/* 通透水晶球仓内部暖白微光渐变 */}
        <radialGradient id="gachaGlassGrad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#FFFBF4" />
          <stop offset="100%" stopColor="#F1ECE4" />
        </radialGradient>

        {/* 穹顶冠盖陶土珊瑚立体渐变 */}
        <linearGradient id="gachaCrownGrad" x1="94" y1="30" x2="186" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F77B66" />
          <stop offset="52%" stopColor="#EF5B44" />
          <stop offset="100%" stopColor="#D64530" />
        </linearGradient>

        {/* 机身陶土珊瑚釉面渐变 */}
        <linearGradient id="gachaBodyGrad" x1="72" y1="168" x2="208" y2="248" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5745F" />
          <stop offset="22%" stopColor="#EF5B44" />
          <stop offset="78%" stopColor="#E4503A" />
          <stop offset="100%" stopColor="#C93D29" />
        </linearGradient>

        {/* 香槟暖金装饰环渐变 */}
        <linearGradient id="gachaGoldTrim" x1="74" y1="160" x2="206" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* 首页分屏模式专属背景虚线暖光圆 */}
      {showHalo && (
        <circle
          cx="140"
          cy="146"
          r="108"
          fill="#FED7AA"
          stroke="#3B2314"
          strokeWidth="3.2"
          strokeDasharray="8 6"
        />
      )}

      {/* 展台接触柔和投影 */}
      <ellipse
        cx="140"
        cy="262"
        rx="82"
        ry="9"
        fill="#3B2314"
        opacity="0.13"
      />
      <ellipse
        cx="140"
        cy="260"
        rx="60"
        ry="4.5"
        fill="#3B2314"
        opacity="0.12"
      />

      {/* ==================== 1. 通透玻璃球仓 ==================== */}
      <circle
        cx="140"
        cy="109"
        r="62"
        fill="url(#gachaGlassGrad)"
        stroke="#3B2314"
        strokeWidth="3.2"
      />

      {/* 球仓内壁柔和冷暖天光反光弧 */}
      <path
        d="M84 85 A59 59 0 0 1 196 85 A66 40 0 0 0 84 85 Z"
        fill="#FEF3C7"
        opacity="0.52"
      />

      {/* 14 颗各自独立轻盈晃动的扭蛋彩球（随限定大类实时切换球色） */}
      <g clipPath="url(#gachaGlobeClip)">
        {GACHA_BALLS.map((ball, idx) => {
          const isBack = ball.layer === 'back';
          const resolvedColor = emptyPool
            ? '#E7D9C6'
            : activeCategories && activeCategories.length > 0
              ? GACHA_COLORS[activeCategories[idx % activeCategories.length]]
              : ball.color;
          const ballOpacity = emptyPool
            ? isBack
              ? 0.34
              : 0.5
            : isBack
              ? 0.72
              : 1;
          const ballStyle = {
            '--idle-x': ball.idleX,
            '--idle-y': ball.idleY,
            '--idle-rot': ball.idleRot,
            '--idle-dur': ball.idleDur,
            '--hop-x': ball.hopX,
            '--hop-y': ball.hopY,
            '--hop-rot': ball.hopRot,
            '--hop-dur': ball.hopDur,
            '--anim-delay': ball.delay,
          } as CSSProperties;

          return (
            <g
              key={ball.id}
              className="gacha-single-ball"
              style={ballStyle}
              opacity={ballOpacity}
            >
              {/* 彩球主体 */}
              <circle
                cx={ball.cx}
                cy={ball.cy}
                r={ball.r}
                fill={resolvedColor}
                stroke="#3B2314"
                strokeWidth={isBack ? 2.1 : 2.5}
                style={{ transition: 'fill 0.22s ease' }}
              />

              {/* 下半壳奶油透明微光感 */}
              <path
                d={`M${ball.cx - ball.r + 1.5} ${ball.cy + 0.5} A${ball.r - 1.5} ${ball.r - 1.5} 0 0 0 ${ball.cx + ball.r - 1.5} ${ball.cy + 0.5} Q${ball.cx} ${ball.cy + 4.5} ${ball.cx - ball.r + 1.5} ${ball.cy + 0.5} Z`}
                fill="#FFFDF9"
                opacity="0.34"
              />

              {/* 月牙立体暗部 */}
              <path
                d={`M${ball.cx - ball.r * 0.62} ${ball.cy + ball.r * 0.65} A${ball.r} ${ball.r} 0 0 0 ${ball.cx + ball.r * 0.72} ${ball.cy - ball.r * 0.52} A${ball.r * 1.15} ${ball.r * 1.15} 0 0 1 ${ball.cx - ball.r * 0.62} ${ball.cy + ball.r * 0.65} Z`}
                fill="#3B2314"
                opacity="0.14"
              />

              {/* 赤道卡扣缝线 */}
              <path
                d={`M${ball.cx - ball.r + 2} ${ball.cy} Q${ball.cx} ${
                  ball.cy + 3.4
                } ${ball.cx + ball.r - 2} ${ball.cy}`}
                stroke="#3B2314"
                strokeWidth="1.5"
                strokeOpacity="0.38"
                fill="none"
              />

              {/* 晶莹高光点 */}
              <ellipse
                cx={ball.cx - ball.r * 0.34}
                cy={ball.cy - ball.r * 0.34}
                rx={ball.r * 0.24}
                ry={ball.r * 0.15}
                transform={`rotate(-30 ${ball.cx - ball.r * 0.34} ${ball.cy - ball.r * 0.34})`}
                fill="#FFFFFF"
                opacity="0.88"
              />
            </g>
          );
        })}
      </g>

      {/* 球仓外框与通透双弧玻璃高光 */}
      <circle
        cx="140"
        cy="109"
        r="62"
        fill="none"
        stroke="#3B2314"
        strokeWidth="3.2"
      />
      <path
        d="M91 81 C98 63 116 54 134 53"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.92"
      />
      <circle cx="88.5" cy="92" r="2.5" fill="#FFFFFF" opacity="0.9" />
      <path
        d="M188 128 C184 140 175 149 164 154"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.52"
      />

      {/* ==================== 2. 精品穹顶冠盖与香槟金顶钮 ==================== */}
      {/* 顶钮颈座与圆润香槟金顶珠 */}
      <rect
        x="131"
        y="25"
        width="18"
        height="7"
        rx="3.5"
        fill="#3B2314"
      />
      <circle
        cx="140"
        cy="20"
        r="7.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <circle cx="137.5" cy="17.8" r="2" fill="#FFFDF9" />

      {/* 流畅弧形陶土冠盖 */}
      <path
        d="M95 52 C98 29 182 29 185 52 Z"
        fill="url(#gachaCrownGrad)"
        stroke="#3B2314"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M108 46 C113 36 126 33 139 33"
        stroke="#FFD8CC"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* 上颈香槟金修边环 */}
      <rect
        x="91"
        y="49"
        width="98"
        height="9"
        rx="4.5"
        fill="url(#gachaGoldTrim)"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <line
        x1="98"
        y1="52"
        x2="182"
        y2="52"
        stroke="#FFFDF9"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* ==================== 3. 中部精致双阶腰环 ==================== */}
      <rect
        x="83"
        y="153"
        width="114"
        height="8"
        rx="4"
        fill="#3B2314"
      />
      <rect
        x="75"
        y="159"
        width="130"
        height="11"
        rx="5.5"
        fill="url(#gachaGoldTrim)"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <line
        x1="84"
        y1="162.5"
        x2="196"
        y2="162.5"
        stroke="#FFFDF9"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* ==================== 4. 下半部雕塑感陶土机身 + 深咖品牌基座 ==================== */}
      {/* 机身主轮廓（微收腰流线梯形） */}
      <path
        d="M81 170 H199 L209 242 Q210 248 204 248 H76 Q70 248 71 242 L81 170 Z"
        fill="url(#gachaBodyGrad)"
        stroke="#3B2314"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* 机身左侧柔和釉面高光 */}
      <path
        d="M86 177 L78 237"
        stroke="#FFD8CC"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* 深咖品牌基座（呼应一锤定食 D1 图标深咖底色） */}
      <rect
        x="67"
        y="243"
        width="146"
        height="13"
        rx="6.5"
        fill="#3B2314"
      />
      {/* 基座顶部一抹香槟金细线 */}
      <line
        x1="78"
        y1="247"
        x2="202"
        y2="247"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* 底部极简圆润橡胶垫脚 */}
      <rect x="82" y="255" width="20" height="5" rx="2.5" fill="#23130A" />
      <rect x="178" y="255" width="20" height="5" rx="2.5" fill="#23130A" />

      {/* 正面奶油瓷白拱形操作面板 */}
      <rect
        x="86"
        y="176"
        width="108"
        height="62"
        rx="14"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="2.8"
      />

      {/* 左侧：极简黄铜投币口 */}
      <rect
        x="94"
        y="186"
        width="16"
        height="24"
        rx="6"
        fill="#FEF3C7"
        stroke="#3B2314"
        strokeWidth="2.2"
      />
      <rect x="100.5" y="191" width="3" height="14" rx="1.5" fill="#3B2314" />

      {/* 右侧：极简品牌四角星芒铭章（呼应全站极简图标语汇） */}
      <circle
        cx="178"
        cy="198"
        r="9.5"
        fill="#FEF3C7"
        stroke="#3B2314"
        strokeWidth="2"
      />
      <path
        d="M178 192.2 L179.6 196.4 L183.8 198 L179.6 199.6 L178 203.8 L176.4 199.6 L172.2 198 L176.4 196.4 Z"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />

      {/* 中央：雕塑感香槟金旋转把手（支持直接点击旋转） */}
      <g
        onClick={(e) => {
          if (interactiveKnob && onKnobClick) {
            e.stopPropagation();
            onKnobClick();
          }
        }}
        className={
          interactiveKnob
            ? 'cursor-pointer hover:brightness-105 transition-all'
            : ''
        }
      >
        <circle
          cx="140"
          cy="196"
          r="19"
          fill="#FDE68A"
          stroke="#3B2314"
          strokeWidth="2.8"
        />
        <circle
          cx="140"
          cy="196"
          r="13.5"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="2"
          strokeOpacity="0.35"
        />

        <g
          style={{
            transformOrigin: '140px 196px',
            transform: `rotate(${knobAngle}deg)`,
            transition: 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          {/* 立体圆润旋钮横柄 */}
          <rect
            x="120"
            y="190.5"
            width="40"
            height="11"
            rx="5.5"
            fill="#F59E0B"
            stroke="#3B2314"
            strokeWidth="2.6"
          />
          <line
            x1="125"
            y1="193.5"
            x2="155"
            y2="193.5"
            stroke="#FEF3C7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* 中心陶土珊瑚轴帽 */}
          <circle
            cx="140"
            cy="196"
            r="5.5"
            fill="#EF5B44"
            stroke="#3B2314"
            strokeWidth="2.2"
          />
          <circle cx="138.6" cy="194.6" r="1.4" fill="#FFFDF9" />
        </g>
      </g>

      {/* ==================== 5. 底部磨砂质感拱形出球口 ==================== */}
      <rect
        x="114"
        y="219"
        width="52"
        height="24"
        rx="8"
        fill="#3B2314"
      />
      <rect
        x="118"
        y="222.5"
        width="44"
        height="17"
        rx="5"
        fill="#241309"
      />
      <path d="M120 239.5 L126 232 H154 L160 239.5 Z" fill="#5A331C" />
      {/* 亚克力透明挡板与斜向高光 */}
      <rect
        x="119"
        y="223.5"
        width="42"
        height="14.5"
        rx="4"
        fill="#FFFDF9"
        fillOpacity="0.2"
        stroke="#FDE68A"
        strokeWidth="1.2"
        strokeOpacity="0.55"
      />
      <line
        x1="126"
        y1="234"
        x2="135"
        y2="225.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <line
        x1="134"
        y1="234"
        x2="140"
        y2="228.5"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.42"
      />
      <rect
        x="128"
        y="236"
        width="24"
        height="2.5"
        rx="1.25"
        fill="#FDE68A"
        opacity="0.85"
      />
    </svg>
  );
}
