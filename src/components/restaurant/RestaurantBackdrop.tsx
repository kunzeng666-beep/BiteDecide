/**
 * 附近好店全屏手绘柔焦街区背景
 * 延续全站暖奶油纸面 + 浅焦糖手绘街道线条，确保前景餐厅卡片清晰突出
 */
export default function RestaurantBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0"
      style={{
        background:
          'radial-gradient(circle at 18% 12%, #fffbeb 0%, #fef3c7 42%, #fde68a 100%)',
      }}
    >
      {/* 柔和暖色手绘街区地图肌理 */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full opacity-55"
      >
        {/* 主干道暖白双线街道 */}
        <path
          d="M-60 220 C 260 190, 480 310, 820 260 C 1100 220, 1280 150, 1500 180"
          stroke="#FFFDF9"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M-60 220 C 260 190, 480 310, 820 260 C 1100 220, 1280 150, 1500 180"
          stroke="#D9A878"
          strokeWidth="3"
          strokeDasharray="14 14"
          strokeLinecap="round"
          opacity="0.55"
        />

        <path
          d="M180 -40 C 240 240, 170 520, 320 940"
          stroke="#FFFDF9"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <path
          d="M1160 -40 C 1100 280, 1220 560, 1080 940"
          stroke="#FFFDF9"
          strokeWidth="28"
          strokeLinecap="round"
        />

        <path
          d="M-40 690 C 360 630, 680 760, 1040 680 C 1240 635, 1360 660, 1500 620"
          stroke="#FFFDF9"
          strokeWidth="30"
          strokeLinecap="round"
        />

        {/* 柔和街区绿地与手绘街角小铺剪影 */}
        <rect
          x="390"
          y="85"
          width="160"
          height="92"
          rx="26"
          fill="#DCFCE7"
          stroke="#C48F65"
          strokeWidth="2.5"
          opacity="0.55"
        />
        <rect
          x="930"
          y="740"
          width="175"
          height="100"
          rx="28"
          fill="#DCFCE7"
          stroke="#C48F65"
          strokeWidth="2.5"
          opacity="0.5"
        />

        {/* 角落淡淡手绘地图标点装饰 */}
        <g transform="translate(86, 118)" opacity="0.45">
          <path
            d="M22 0C9.8 0 0 9.8 0 22C0 38 22 58 22 58C22 58 44 38 44 22C44 9.8 34.2 0 22 0Z"
            fill="#F59E0B"
            stroke="#92400E"
            strokeWidth="3"
          />
          <circle cx="22" cy="21" r="8" fill="#FFFDF9" />
        </g>

        <g transform="translate(1310, 730)" opacity="0.45">
          <path
            d="M20 0C9 0 0 9 0 20C0 34 20 52 20 52C20 52 40 34 40 20C40 9 31 0 20 0Z"
            fill="#EF5B44"
            stroke="#92400E"
            strokeWidth="3"
          />
          <circle cx="20" cy="19" r="7" fill="#FFFDF9" />
        </g>
      </svg>

      {/* 极淡的纸面噪点格纹，呼应首页手绘质感 */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(rgba(59, 35, 20, 0.08) 1.2px, transparent 1.2px)',
          backgroundSize: '20px 20px',
        }}
      />
    </div>
  );
}
