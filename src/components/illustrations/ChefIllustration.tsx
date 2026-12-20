interface ChefIllustrationProps {
  size?: 'normal' | 'large';
  showHalo?: boolean;
  cooking?: boolean;
  className?: string;
}

/**
 * 精品暖系手绘美食主理人立绘：
 * 与新版 GachaIllustration 严格共享品牌色系（奶油瓷白 #FFFDF9、陶土珊瑚 #EF5B44、香槟暖金 #FDE68A、深咖基座 #3B2314）
 * 与统一 3px 级精致描边，首页左侧与主理人展台同步生效。
 */
export default function ChefIllustration({
  size = 'normal',
  showHalo = true,
  cooking = false,
  className,
}: ChefIllustrationProps) {
  const sizeClass =
    className ??
    (size === 'large'
      ? 'w-[104px] sm:w-[136px] lg:w-[min(360px,42dvh)] aspect-[280/270] h-auto'
      : 'w-[126px] sm:w-[168px] md:w-[min(320px,34vw,38dvh)] aspect-[280/270] h-auto');

  return (
    <svg
      viewBox="0 0 280 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${sizeClass} shrink-0 ${cooking ? 'chef-cooking' : ''}`}
    >
      <defs>
        <linearGradient
          id="chefCounterWood"
          x1="36"
          y1="196"
          x2="244"
          y2="236"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F8DCAA" />
          <stop offset="55%" stopColor="#E9B872" />
          <stop offset="100%" stopColor="#D6994B" />
        </linearGradient>
        <linearGradient
          id="chefPotBody"
          x1="62"
          y1="174"
          x2="110"
          y2="196"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#56453D" />
          <stop offset="100%" stopColor="#2B1E18" />
        </linearGradient>
      </defs>

      {/* 首页分屏模式专属暖光虚线圆 */}
      {showHalo && (
        <circle
          cx="140"
          cy="145"
          r="105"
          fill="#FDE68A"
          stroke="#3B2314"
          strokeWidth="3.2"
          strokeDasharray="8 6"
        />
      )}

      {/* 展台接触柔和投影 */}
      <ellipse
        cx="140"
        cy="251"
        rx="104"
        ry="8.5"
        fill="#3B2314"
        opacity="0.12"
      />

      {/* ==================== 1. 蓬松奶油瓷白厨师帽 ==================== */}
      <path
        d="M95 81 C82 81 75 69 81 58 C86 47 98 46 106 51 C114 35 138 31 152 45 C165 37 183 45 184 60 C193 66 191 81 177 81 H95 Z"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* 帽顶柔影细节 */}
      <path
        d="M92 75 C118 71 154 71 180 75"
        stroke="#F3E5CF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect
        x="96"
        y="76"
        width="80"
        height="17"
        rx="6"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="3.2"
      />
      {/* 帽檐香槟金细条 */}
      <line
        x1="103"
        y1="88"
        x2="169"
        y2="88"
        stroke="#FDE68A"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M116 76 V64 M136 76 V60 M156 76 V64"
        stroke="#3B2314"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* ==================== 2. 挥动木勺的右手臂（保留摇勺动效） ==================== */}
      <g className="chef-wave-arm">
        {/* 温润胡桃木汤勺 */}
        <line
          x1="215"
          y1="142"
          x2="242"
          y2="92"
          stroke="#9A5B25"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <line
          x1="215"
          y1="142"
          x2="242"
          y2="92"
          stroke="#3B2314"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="246"
          cy="84"
          rx="13.5"
          ry="9.5"
          transform="rotate(-25 246 84)"
          fill="#E59E45"
          stroke="#3B2314"
          strokeWidth="3"
        />
        <ellipse
          cx="244"
          cy="82"
          rx="6"
          ry="3.5"
          transform="rotate(-25 244 82)"
          fill="#FEF3C7"
          opacity="0.7"
        />
        {/* 厨师右袖与圆润小手 */}
        <path
          d="M182 168 C198 162 212 150 220 138"
          stroke="#FFFDF9"
          strokeWidth="19"
          strokeLinecap="round"
        />
        <path
          d="M182 168 C198 162 212 150 220 138"
          stroke="#3B2314"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="222"
          cy="136"
          r="9.5"
          fill="#FDE1C3"
          stroke="#3B2314"
          strokeWidth="3"
        />
      </g>

      {/* ==================== 3. 奶油双排扣厨师袍 + 陶土珊瑚领巾 ==================== */}
      <path
        d="M88 196 C88 158 106 144 136 144 C166 144 184 158 184 196 H88 Z"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* 衣襟微弧层次 */}
      <path
        d="M136 164 V194"
        stroke="#E9DAC3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* 品牌陶土珊瑚红领巾 */}
      <path
        d="M114 146 L136 168 L158 146 Z"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="126" cy="177" r="3" fill="#3B2314" />
      <circle cx="146" cy="177" r="3" fill="#3B2314" />

      {/* ==================== 4. 温暖亲和笑脸 ==================== */}
      <rect
        x="98"
        y="88"
        width="76"
        height="61"
        rx="30"
        fill="#FDE1C3"
        stroke="#3B2314"
        strokeWidth="3.2"
      />
      {/* 弯弯笑眼 */}
      <path
        d="M114 114 C116 109 122 109 124 114"
        stroke="#3B2314"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M148 114 C150 109 156 109 158 114"
        stroke="#3B2314"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* 柔暖珊瑚腮红 */}
      <ellipse cx="110" cy="123" rx="6" ry="3.3" fill="#F48B7B" opacity="0.6" />
      <ellipse cx="162" cy="123" rx="6" ry="3.3" fill="#F48B7B" opacity="0.6" />
      {/* 治愈微笑 */}
      <path
        d="M126 125 C131 132 141 132 146 125"
        stroke="#3B2314"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* ==================== 5. 暖木料理台 + 深咖品牌基座（与扭蛋机基座呼应） ==================== */}
      <rect
        x="34"
        y="196"
        width="212"
        height="38"
        rx="12"
        fill="url(#chefCounterWood)"
        stroke="#3B2314"
        strokeWidth="3.2"
      />
      {/* 台面柔和奶油高光条 */}
      <line
        x1="46"
        y1="202"
        x2="234"
        y2="202"
        stroke="#FFFDF9"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* 深咖品牌基座（与扭蛋机底坐严格同款语言） */}
      <rect x="30" y="232" width="220" height="12" rx="6" fill="#3B2314" />
      <line
        x1="42"
        y1="236"
        x2="238"
        y2="236"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* ==================== 6. 料理台左侧：冒热气的黑陶暖锅 ==================== */}
      <g className="steam-1">
        <path
          d="M74 162 C71 155 77 150 74 143"
          stroke="#FFFDF9"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g className="steam-2">
        <path
          d="M86 158 C83 151 89 146 86 139"
          stroke="#FFFDF9"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g className="steam-3">
        <path
          d="M98 162 C95 155 101 150 98 143"
          stroke="#FFFDF9"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M62 174 H110 L104 196 H68 L62 174 Z"
        fill="url(#chefPotBody)"
        stroke="#3B2314"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse
        cx="86"
        cy="174"
        rx="24.5"
        ry="5.8"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <ellipse cx="80" cy="173" rx="6" ry="1.8" fill="#FDE68A" opacity="0.8" />

      {/* ==================== 7. 料理台右侧：香槟暖金双层竹蒸笼 ==================== */}
      <rect
        x="168"
        y="182"
        width="46"
        height="14"
        rx="4"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <rect
        x="168"
        y="168"
        width="46"
        height="14"
        rx="4"
        fill="#FCD34D"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <path
        d="M168 168 C168 159 214 159 214 168 H168 Z"
        fill="#F59E0B"
        stroke="#3B2314"
        strokeWidth="3"
      />
      <circle
        cx="191"
        cy="160.5"
        r="3.2"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="2.2"
      />
    </svg>
  );
}
