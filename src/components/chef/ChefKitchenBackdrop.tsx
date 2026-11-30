/**
 * 全屏手绘“暖心小馆 / 日式厨房吧台”柔焦背景（100vw × 100vh）
 * 与 GachaShopBackdrop 保持一致的柔和焦糖单色线稿（#C48F65）+ 低饱和暖调柔焦层次，
 * 让前景中的小厨师、对话气泡与图文问答面板脱颖而出
 */
export default function ChefKitchenBackdrop() {
  const line = '#C48F65';

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* ==================== 1. 奶油墙面 + 中段温润小瓷砖纹 + 边缘柔焦暗角 ==================== */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#FFF7E8',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(217, 155, 95, 0.06) 0px, rgba(217, 155, 95, 0.06) 44px, transparent 44px, transparent 88px)',
        }}
      />

      {/* 墙面中下段暖米色厨房小方砖 */}
      <div
        className="absolute inset-x-0 top-[42%] bottom-[16%] opacity-55"
        style={{
          backgroundColor: '#FFFDF7',
          backgroundImage:
            'linear-gradient(rgba(196, 143, 101, 0.16) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(196, 143, 101, 0.16) 1.5px, transparent 1.5px)',
          backgroundSize: '42px 26px',
          borderTop: '2.5px solid rgba(196, 143, 101, 0.35)',
        }}
      />

      {/* 柔焦聚光暖晕，把视觉重心稳稳聚拢到中央互动区 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 46% 48%, rgba(255, 253, 249, 0.42) 0%, rgba(245, 208, 169, 0.12) 58%, rgba(168, 108, 62, 0.22) 100%)',
        }}
      />

      {/* ==================== 2. 顶部：原木房梁 + 柔光暖吊灯 + 暖帘 ==================== */}
      <svg
        viewBox="0 0 1600 175"
        preserveAspectRatio="none"
        className="absolute top-0 inset-x-0 w-full h-[115px] md:h-[145px] z-10 opacity-80 blur-[0.4px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 原木顶梁 */}
        <rect
          x="-10"
          y="0"
          width="1620"
          height="24"
          fill="#DFAA74"
          stroke={line}
          strokeWidth="2.5"
        />

        {/* 三盏暖黄吊灯与柔和光锥 */}
        {[290, 800, 1310].map((cx) => (
          <g key={cx}>
            <polygon
              points={`${cx - 34},104 ${cx + 34},104 ${cx + 95},175 ${cx - 95},175`}
              fill="#FDE68A"
              opacity="0.18"
            />
            <line
              x1={cx}
              y1="24"
              x2={cx}
              y2="68"
              stroke={line}
              strokeWidth="2.6"
            />
            <path
              d={`M${cx - 42} 104 C${cx - 40} 70 ${cx + 40} 70 ${cx + 42} 104 Z`}
              fill="#F8D286"
              stroke={line}
              strokeWidth="2.5"
            />
            <ellipse
              cx={cx}
              cy="104"
              rx="42"
              ry="7"
              fill="#FFF9E6"
              stroke={line}
              strokeWidth="2"
            />
            <circle
              cx={cx}
              cy="106"
              r="9"
              fill="#FEF3C7"
              stroke={line}
              strokeWidth="2"
            />
          </g>
        ))}

        {/* 左右两侧日式暖帘点缀 */}
        {[60, 128, 1404, 1472].map((x, idx) => (
          <path
            key={x}
            d={`M${x} 24 H${x + 60} V94 C${x + 60} 100 ${x + 56} 102 ${x + 50} 102 H${x + 10} C${x + 4} 102 ${x} 100 ${x} 94 V24 Z`}
            fill={idx % 2 === 0 ? '#F4C98E' : '#F6D7A7'}
            stroke={line}
            strokeWidth="2.2"
          />
        ))}
      </svg>

      {/* ==================== 3. 左侧背景墙：木牌菜单 + 挂墙厨具架 ==================== */}
      <div className="hidden lg:block absolute left-[2%] xl:left-[4%] top-[18%] w-[210px] xl:w-[250px] z-10 opacity-75 blur-[0.45px]">
        <svg
          viewBox="0 0 260 390"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          {/* 挂墙木牌菜单横杆 */}
          <rect
            x="16"
            y="20"
            width="216"
            height="10"
            rx="5"
            fill="#DFAA74"
            stroke={line}
            strokeWidth="2.2"
          />
          {/* 四块竖长手绘木牌（以纯图案线条代替文字，保持柔焦感） */}
          {[28, 78, 128, 178].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y="34"
                width="38"
                height="112"
                rx="6"
                fill={i % 2 === 0 ? '#FCE7C2' : '#FFF8EA'}
                stroke={line}
                strokeWidth="2.2"
              />
              <circle cx={x + 19} cy="46" r="3" fill={line} />
              <line
                x1={x + 19}
                y1="62"
                x2={x + 19}
                y2="128"
                stroke={line}
                strokeWidth="3"
                strokeDasharray="10 8"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* 厨具挂杆（平底锅 + 汤勺 + 锅铲） */}
          <line
            x1="20"
            y1="196"
            x2="230"
            y2="196"
            stroke={line}
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* 挂着的平底锅 */}
          <line x1="68" y1="196" x2="68" y2="250" stroke={line} strokeWidth="5" strokeLinecap="round" />
          <circle cx="68" cy="288" r="36" fill="#E8C29B" stroke={line} strokeWidth="2.8" />
          <circle cx="68" cy="288" r="24" fill="#F6DFC4" stroke={line} strokeWidth="1.8" />

          {/* 挂着的汤勺 */}
          <line x1="142" y1="196" x2="142" y2="278" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M126 278 C126 296 158 296 158 278 Z"
            fill="#F4D39C"
            stroke={line}
            strokeWidth="2.4"
          />

          {/* 挂着的木锅铲 */}
          <line x1="196" y1="196" x2="196" y2="262" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
          <rect
            x="182"
            y="262"
            width="28"
            height="36"
            rx="6"
            fill="#E8BA88"
            stroke={line}
            strokeWidth="2.4"
          />
          <line x1="191" y1="270" x2="191" y2="290" stroke={line} strokeWidth="2" strokeLinecap="round" />
          <line x1="201" y1="270" x2="201" y2="290" stroke={line} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* ==================== 4. 右侧背景墙：实木调味罐与碗碟置物架 ==================== */}
      <div className="hidden lg:block absolute right-[2%] xl:right-[4%] top-[19%] w-[210px] xl:w-[250px] z-10 opacity-75 blur-[0.45px]">
        <svg
          viewBox="0 0 260 390"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          {/* 上层木架：调味玻璃罐与酱油瓶 */}
          <rect x="20" y="138" width="220" height="14" rx="5" fill="#DFAA74" stroke={line} strokeWidth="2.4" />
          {/* 三只圆润调味罐 */}
          {[42, 92, 142].map((x, idx) => (
            <g key={x}>
              <rect
                x={x}
                y="92"
                width="36"
                height="46"
                rx="9"
                fill={idx === 1 ? '#FDE6B8' : '#FFFBF5'}
                stroke={line}
                strokeWidth="2.2"
              />
              <rect x={x + 4} y="82" width="28" height="10" rx="4" fill="#E8BA88" stroke={line} strokeWidth="2" />
              <rect x={x + 8} y="108" width="20" height="14" rx="3" fill="#F4C98E" opacity="0.7" />
            </g>
          ))}
          {/* 细颈酱油瓶 */}
          <path
            d="M202 72 H214 V92 L224 114 V138 H192 V114 L202 92 Z"
            fill="#E5B387"
            stroke={line}
            strokeWidth="2.2"
          />

          {/* 下层木架：叠放白瓷碗与陶瓷茶壶 */}
          <rect x="20" y="294" width="220" height="14" rx="5" fill="#DFAA74" stroke={line} strokeWidth="2.4" />
          {/* 叠放的两只拉面碗 */}
          <path d="M40 270 H102 C100 288 86 294 71 294 C56 294 42 288 40 270 Z" fill="#FFFBF5" stroke={line} strokeWidth="2.4" />
          <path d="M44 252 H98 C96 266 84 270 71 270 C58 270 46 266 44 252 Z" fill="#FFF4E0" stroke={line} strokeWidth="2.4" />

          {/* 暖茶壶 */}
          <ellipse cx="172" cy="268" rx="32" ry="26" fill="#F7DCAC" stroke={line} strokeWidth="2.4" />
          <path d="M140 264 C126 260 124 246 134 242" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M204 256 C220 256 220 282 204 282" stroke={line} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="172" cy="242" rx="14" ry="5" fill="#E8BA88" stroke={line} strokeWidth="2" />
          <circle cx="172" cy="235" r="4.5" fill="#DFAA74" stroke={line} strokeWidth="2" />
        </svg>
      </div>

      {/* ==================== 5. 底部全宽暖木料理吧台 ==================== */}
      <div className="absolute inset-x-0 bottom-0 h-[18vh] min-h-[115px] max-h-[175px] z-10">
        {/* 吧台顶面 */}
        <div
          className="w-full h-7 border-t-[3.5px] border-[#C48F65]"
          style={{
            background:
              'linear-gradient(180deg, #F6CFA0 0%, #E7B378 100%)',
          }}
        />
        {/* 吧台前立面木板 */}
        <div
          className="w-full h-full border-t-[3px] border-[#B87E4E]"
          style={{
            backgroundColor: '#DF9F62',
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(168, 108, 62, 0.14) 0px, rgba(168, 108, 62, 0.14) 2px, transparent 2px, transparent 64px)',
          }}
        />
      </div>
    </div>
  );
}
