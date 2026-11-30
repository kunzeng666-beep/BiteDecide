import { useState } from 'react';
import type { AnswerValue, QuestionOption } from '../../types/question';

interface OptionImageCardProps {
  option: QuestionOption;
  selected?: boolean;
  onSelect: (option: QuestionOption) => void;
}

const VALUE_ACCENT_BG: Record<AnswerValue, string> = {
  // moodTags
  stressed: '#FEE2E2',
  tired: '#E0E7FF',
  reward: '#FEF3C7',
  casual: '#DCFCE7',
  // flavor
  spicy: '#FFE4E6',
  savory: '#FFEDD5',
  sour: '#ECFCCB',
  mild: '#E0F2FE',
  sweet: '#FCE7F3',
  // texture
  soup: '#FEF9C3',
  dry: '#FFEDD5',
  crispy: '#FEF3C7',
  soft: '#FCE7F3',
  // scale
  snack: '#CCFBF1',
  simple: '#FEF9C3',
  hearty: '#FFEDD5',
  feast: '#FEE2E2',
};

/**
 * 选项缺省手绘插画占位图：
 * 为 16 种底层偏好值分别绘制贴合主题的手绘 SVG 图案，
 * 既保证每个选项始终有精致画面，又在用户放入 public/images/questions/*.jpg 后自动无缝替换为实图
 */
function OptionIllustrationFallback({ value }: { value: AnswerValue }) {
  const bg = VALUE_ACCENT_BG[value];
  const stroke = '#3B2314';

  const renderGlyph = () => {
    switch (value) {
      case 'stressed':
        return (
          <>
            <circle cx="90" cy="54" r="30" fill="#FCA5A5" stroke={stroke} strokeWidth="3" />
            <path d="M84 30 L74 52 H88 L82 76 L104 48 H90 L98 30 Z" fill="#FDE047" stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M46 38 L54 44 M134 38 L126 44 M44 62 L52 60 M136 62 L128 60" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </>
        );
      case 'tired':
        return (
          <>
            <rect x="44" y="48" width="92" height="34" rx="17" fill="#C7D2FE" stroke={stroke} strokeWidth="3" />
            <path d="M58 58 C68 54 112 54 122 58" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
            <path d="M114 26 H128 L116 40 H130" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M134 18 H144 L136 28 H146" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'reward':
        return (
          <>
            <path d="M90 22 L98 44 L122 46 L103 61 L109 84 L90 71 L71 84 L77 61 L58 46 L82 44 Z" fill="#FDE047" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="50" cy="34" r="5" fill="#FB7185" stroke={stroke} strokeWidth="2.2" />
            <circle cx="132" cy="36" r="6" fill="#38BDF8" stroke={stroke} strokeWidth="2.2" />
            <circle cx="130" cy="76" r="4.5" fill="#4ADE80" stroke={stroke} strokeWidth="2.2" />
          </>
        );
      case 'casual':
        return (
          <>
            <path d="M58 72 H124 C134 72 138 58 128 52 C126 36 106 30 94 40 C84 32 66 38 66 52 C52 54 48 72 58 72 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <path d="M78 58 C82 62 88 62 92 58 M102 58 C106 62 112 62 116 58" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="52" cy="36" r="10" fill="#FDE047" stroke={stroke} strokeWidth="2.5" />
          </>
        );
      case 'spicy':
        return (
          <>
            <path d="M62 72 C76 80 112 72 122 42 C124 36 114 34 108 42 C98 56 78 60 64 56 C56 54 54 68 62 72 Z" fill="#EF4444" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <path d="M114 38 C118 28 126 26 132 30" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M56 32 C62 24 66 36 74 28" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
            <circle cx="94" cy="30" r="4" fill="#F97316" />
          </>
        );
      case 'savory':
        return (
          <>
            <path d="M52 56 H128 C124 78 108 86 90 86 C72 86 56 78 52 56 Z" fill="#D97706" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="90" cy="56" rx="38" ry="11" fill="#F59E0B" stroke={stroke} strokeWidth="3" />
            <path d="M74 34 C72 26 78 24 76 18 M90 32 C88 24 94 22 92 16 M106 34 C104 26 110 24 108 18" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </>
        );
      case 'sour':
        return (
          <>
            <circle cx="90" cy="56" r="30" fill="#BEF264" stroke={stroke} strokeWidth="3" />
            <circle cx="90" cy="56" r="22" fill="#ECFCCB" stroke={stroke} strokeWidth="2.2" />
            <line x1="90" y1="34" x2="90" y2="78" stroke={stroke} strokeWidth="2.2" />
            <line x1="68" y1="56" x2="112" y2="56" stroke={stroke} strokeWidth="2.2" />
            <line x1="74" y1="40" x2="106" y2="72" stroke={stroke} strokeWidth="2.2" />
            <line x1="106" y1="40" x2="74" y2="72" stroke={stroke} strokeWidth="2.2" />
            <circle cx="128" cy="36" r="5" fill="#FDE047" stroke={stroke} strokeWidth="2" />
          </>
        );
      case 'mild':
        return (
          <>
            <path d="M56 54 H124 C122 76 108 84 90 84 C72 84 58 76 56 54 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <ellipse cx="90" cy="54" rx="34" ry="9" fill="#BAE6FD" stroke={stroke} strokeWidth="2.6" />
            <path d="M84 44 C88 30 104 26 110 34 C102 44 92 46 84 44 Z" fill="#86EFAC" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M72 34 C70 26 76 24 74 18" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          </>
        );
      case 'sweet':
        return (
          <>
            <path d="M62 76 L68 48 H112 L118 76 Z" fill="#FDE68A" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <path d="M64 50 C70 36 82 34 90 36 C98 34 110 36 116 50 C110 56 100 50 90 54 C80 50 70 56 64 50 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="90" cy="30" r="7" fill="#FB7185" stroke={stroke} strokeWidth="2.6" />
            <path d="M90 23 C93 17 98 16 101 18" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" />
          </>
        );
      case 'soup':
        return (
          <>
            <path d="M50 56 H130 C126 78 110 86 90 86 C70 86 54 78 50 56 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <path d="M56 64 H124" stroke="#EF5B44" strokeWidth="3.5" />
            <line x1="66" y1="42" x2="128" y2="30" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="48" x2="130" y2="39" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M74 56 Q80 42 86 56 Q92 42 98 56" stroke="#F59E0B" strokeWidth="3" fill="none" />
          </>
        );
      case 'dry':
        return (
          <>
            <path d="M54 62 C54 44 126 44 126 62 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <path d="M50 62 H130 C126 80 112 86 90 86 C68 86 54 80 50 62 Z" fill="#F97316" stroke={stroke} strokeWidth="3" />
            <circle cx="80" cy="54" r="5" fill="#B45309" />
            <circle cx="96" cy="52" r="5.5" fill="#B45309" />
            <circle cx="106" cy="56" r="4" fill="#16A34A" />
          </>
        );
      case 'crispy':
        return (
          <>
            <path d="M62 66 C56 46 82 28 102 38 C118 46 112 72 90 76 C76 78 66 74 62 66 Z" fill="#F59E0B" stroke={stroke} strokeWidth="3" />
            <path d="M108 64 L126 76" stroke="#FFFDF9" strokeWidth="9" strokeLinecap="round" />
            <path d="M108 64 L126 76" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <circle cx="129" cy="78" r="5" fill="#FFFDF9" stroke={stroke} strokeWidth="2.5" />
            <path d="M50 34 L56 40 M122 28 L116 34 M48 54 L55 54" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );
      case 'soft':
        return (
          <>
            <path d="M60 76 L68 42 H112 L120 76 Z" fill="#FDE68A" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <path d="M66 44 C74 36 106 36 114 44 C112 52 102 48 96 52 C88 56 80 48 66 44 Z" fill="#D97706" stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
            <ellipse cx="90" cy="78" rx="44" ry="8" fill="#FFFDF9" stroke={stroke} strokeWidth="2.8" />
          </>
        );
      case 'snack':
        return (
          <>
            <line x1="60" y1="80" x2="122" y2="28" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="78" cy="65" r="11" fill="#F4A999" stroke={stroke} strokeWidth="2.8" />
            <circle cx="94" cy="51" r="11" fill="#FDE68A" stroke={stroke} strokeWidth="2.8" />
            <circle cx="110" cy="38" r="11" fill="#A7F3D0" stroke={stroke} strokeWidth="2.8" />
          </>
        );
      case 'simple':
        return (
          <>
            <rect x="44" y="34" width="92" height="50" rx="12" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <circle cx="76" cy="59" r="16" fill="#FDE68A" stroke={stroke} strokeWidth="2.6" />
            <rect x="102" y="45" width="24" height="28" rx="6" fill="#FED7AA" stroke={stroke} strokeWidth="2.4" />
          </>
        );
      case 'hearty':
        return (
          <>
            <rect x="38" y="30" width="104" height="58" rx="12" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <circle cx="68" cy="58" r="17" fill="#FCA5A5" stroke={stroke} strokeWidth="2.6" />
            <circle cx="108" cy="48" r="11" fill="#FDE68A" stroke={stroke} strokeWidth="2.4" />
            <circle cx="122" cy="70" r="9" fill="#86EFAC" stroke={stroke} strokeWidth="2.4" />
            <circle cx="98" cy="72" r="8" fill="#FED7AA" stroke={stroke} strokeWidth="2.4" />
          </>
        );
      case 'feast':
        return (
          <>
            <ellipse cx="90" cy="60" rx="52" ry="26" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <circle cx="90" cy="58" r="16" fill="#EF4444" stroke={stroke} strokeWidth="2.8" />
            <circle cx="90" cy="58" r="8" fill="#FDE047" stroke={stroke} strokeWidth="2" />
            <circle cx="56" cy="58" r="9" fill="#FED7AA" stroke={stroke} strokeWidth="2.4" />
            <circle cx="124" cy="58" r="9" fill="#86EFAC" stroke={stroke} strokeWidth="2.4" />
            <path d="M84 34 L90 22 L96 34" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
    }
  };

  return (
    <div
      className="w-full h-full flex items-center justify-center relative select-none"
      style={{
        backgroundColor: bg,
        backgroundImage:
          'radial-gradient(rgba(59, 35, 20, 0.08) 1.5px, transparent 1.5px)',
        backgroundSize: '14px 14px',
      }}
    >
      <svg
        viewBox="0 0 180 108"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-[170px]"
      >
        {renderGlyph()}
      </svg>
    </div>
  );
}

export default function OptionImageCard({
  option,
  selected = false,
  onSelect,
}: OptionImageCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(option)}
      className={`group text-left rounded-2xl border-[3px] border-[#3b2314] overflow-hidden cursor-pointer transition-all duration-150 flex flex-col ${
        selected
          ? 'bg-[#fde68a] shadow-[2px_2px_0px_#3b2314] translate-x-[2px] translate-y-[2px]'
          : 'bg-[#fffdf9] shadow-[4px_4px_0px_#3b2314] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_#3b2314] hover:bg-[#fff9eb] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#3b2314]'
      }`}
    >
      {/* 选项图片区（与 16:9 插画严格同比例适配，防止在任意屏幕宽度下出现裁切缺损） */}
      <div className="w-full aspect-video bg-[#fff8eb] border-b-[2.5px] border-[#3b2314] overflow-hidden relative">
        {!imgError && option.image ? (
          <img
            src={option.image}
            alt={option.label}
            decoding="async"
            draggable={false}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
            <OptionIllustrationFallback value={option.value} />
          </div>
        )}

        {selected && (
          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#3b2314] text-[#fde047] text-xs font-black flex items-center justify-center shadow-sm">
            ✓
          </span>
        )}
      </div>

      {/* 选项文字标签 */}
      <div className="px-2 py-2 sm:px-3 sm:py-2.5 flex items-center justify-center">
        <span className="text-[13.5px] sm:text-[15.5px] font-black text-[#3b2314] tracking-wide whitespace-nowrap">
          {option.label}
        </span>
      </div>
    </button>
  );
}
