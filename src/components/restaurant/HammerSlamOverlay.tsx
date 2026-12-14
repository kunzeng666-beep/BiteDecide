import { useEffect, useRef, useState } from 'react';
import type { FoodItem } from '../../types/food';
import BrandIcon from '../shared/BrandIcon';

interface HammerSlamOverlayProps {
  food: FoodItem;
  onImpact?: () => void;
  onComplete: () => void;
}

/**
 * 「一锤定食」2D 手绘木槌砸下过渡动效：
 * - 0ms~360ms：木槌高举蓄力后干脆砸向木墩
 * - 360ms（落槌瞬间）：触发 onImpact（提前挂载附近好店页并开始请求高德数据）、迸发冲击波与星芒、弹出「一锤定食！」印章
 * - 760ms~920ms：柔和淡出，无缝衔接附近好店列表
 */
export default function HammerSlamOverlay({
  food,
  onImpact,
  onComplete,
}: HammerSlamOverlayProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const onImpactRef = useRef(onImpact);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onImpactRef.current = onImpact;
    onCompleteRef.current = onComplete;
  }, [onImpact, onComplete]);

  useEffect(() => {
    const impactTimer = window.setTimeout(() => {
      onImpactRef.current?.();
    }, 360);

    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, 760);

    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 940);

    return () => {
      window.clearTimeout(impactTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-[#3b2314]/45 transition-all duration-200 ${
        fadingOut
          ? 'opacity-0 scale-105 invisible pointer-events-none'
          : 'opacity-100 scale-100 visible pointer-events-auto'
      }`}
    >
      <div className="animate-hammer-shake relative flex flex-col items-center select-none scale-[0.85] sm:scale-100 px-4">
        {/* 落槌主舞台（冲击波 + 迸发星芒 + 木墩 + 挥舞木槌） */}
        <div className="relative w-64 h-52 flex items-center justify-center">
          {/* 1. 落槌扩散冲击波光环 */}
          <div className="animate-hammer-shockwave absolute bottom-5 w-44 h-16 rounded-full border-[4px] border-[#fde047] bg-[#fef3c7]/55 shadow-[0_0_24px_rgba(253,224,71,0.8)]" />

          {/* 2. 四散漫画冲击线与金星 */}
          <svg
            viewBox="0 0 260 200"
            fill="none"
            className="animate-hammer-sparks absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* 放射冲击线 */}
            <path
              d="M46 122 L20 108 M54 148 L22 156 M214 122 L240 108 M206 148 L238 156 M130 42 L130 16 M86 58 L68 34 M174 58 L192 34"
              stroke="#FDE047"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M48 122 L28 111 M212 122 L232 111 M130 44 L130 24"
              stroke="#3B2314"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* 四角闪耀星芒 */}
            <path
              d="M52 66 L56 76 L66 80 L56 84 L52 94 L48 84 L38 80 L48 76 Z"
              fill="#FDE047"
              stroke="#3B2314"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M210 62 L213 70 L221 73 L213 76 L210 84 L207 76 L199 73 L207 70 Z"
              fill="#FB923C"
              stroke="#3B2314"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle
              cx="84"
              cy="158"
              r="5"
              fill="#FDE047"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
            <circle
              cx="182"
              cy="156"
              r="6"
              fill="#EF5B44"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
          </svg>

          {/* 3. 底部手绘实木垫墩 */}
          <svg
            viewBox="0 0 180 64"
            fill="none"
            className="absolute bottom-2 w-44 h-16"
          >
            <ellipse
              cx="90"
              cy="50"
              rx="74"
              ry="12"
              fill="#3B2314"
              opacity="0.22"
            />
            <path
              d="M28 28 H152 L162 46 C162 52 130 57 90 57 C50 57 18 52 18 46 L28 28 Z"
              fill="#D97706"
              stroke="#3B2314"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <ellipse
              cx="90"
              cy="28"
              rx="62"
              ry="13"
              fill="#FDE68A"
              stroke="#3B2314"
              strokeWidth="4"
            />
            <ellipse
              cx="90"
              cy="28"
              rx="42"
              ry="7"
              fill="#FEF3C7"
              stroke="#3B2314"
              strokeWidth="2.2"
              strokeDasharray="6 5"
            />
          </svg>

          {/* 4. 挥舞砸下的手绘大木槌 */}
          <svg
            viewBox="0 0 220 180"
            fill="none"
            className="animate-hammer-swing relative z-10 w-56 h-44 -mt-6"
          >
            {/* 木槌长柄 */}
            <g transform="rotate(-12 110 100)">
              <rect
                x="96"
                y="74"
                width="108"
                height="22"
                rx="11"
                fill="#E8A963"
                stroke="#3B2314"
                strokeWidth="4.5"
              />
              {/* 木柄高光与握环 */}
              <path
                d="M114 81 H186"
                stroke="#FEF3C7"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <rect
                x="170"
                y="72"
                width="16"
                height="26"
                rx="5"
                fill="#EF5B44"
                stroke="#3B2314"
                strokeWidth="3.8"
              />

              {/* 粗壮手绘锤头 */}
              <rect
                x="34"
                y="34"
                width="76"
                height="100"
                rx="18"
                fill="#F59E0B"
                stroke="#3B2314"
                strokeWidth="5"
              />
              {/* 锤头上下金箍装饰 */}
              <rect
                x="30"
                y="46"
                width="84"
                height="16"
                rx="6"
                fill="#FDE047"
                stroke="#3B2314"
                strokeWidth="4"
              />
              <rect
                x="30"
                y="108"
                width="84"
                height="16"
                rx="6"
                fill="#FDE047"
                stroke="#3B2314"
                strokeWidth="4"
              />
              {/* 锤头亮面高光 */}
              <path
                d="M48 68 V100"
                stroke="#FFFBEB"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>
          </svg>
        </div>

        {/* 5. 落槌瞬间弹出的「一锤定食！」漫画印章横幅 */}
        <div className="animate-hammer-stamp -mt-1 flex flex-col items-center gap-1.5">
          <div className="rounded-[20px] border-[3px] border-[#3b2314] bg-[#fde047] px-6 py-2 flex items-center gap-2.5 shadow-[0_5px_0_#3b2314]">
            <BrandIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <span className="text-xl sm:text-2xl font-black tracking-wider text-[#3b2314]">
              一锤定食！
            </span>
          </div>
          <div className="px-4 py-1 rounded-full bg-[#fffdf9]/95 border border-[#3b2314]/20 shadow-[0_6px_18px_rgba(59,35,20,0.16)] text-[15px] font-black text-[#3b2314]">
            正在为你寻找附近的「{food.name}」好店…
          </div>
        </div>
      </div>
    </div>
  );
}
