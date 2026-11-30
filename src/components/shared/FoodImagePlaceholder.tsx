interface FoodImagePlaceholderProps {
  compact?: boolean;
}

/**
 * 统一的手绘餐盘与刀叉占位图组件
 * 当 public/images/foods/ 下的真实图片尚未放入时自动呈现此占位图
 */
export default function FoodImagePlaceholder({
  compact = false,
}: FoodImagePlaceholderProps) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative select-none"
      style={{
        backgroundColor: '#FFF8EB',
        backgroundImage:
          'linear-gradient(rgba(245, 158, 11, 0.12) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(245, 158, 11, 0.12) 1.5px, transparent 1.5px)',
        backgroundSize: compact ? '14px 14px' : '20px 20px',
      }}
    >
      <svg
        width={compact ? 64 : 180}
        height={compact ? 48 : 130}
        viewBox="0 0 180 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="max-w-[90%] max-h-[90%]"
      >
        {/* 餐垫椭圆阴影 */}
        <ellipse cx="90" cy="72" rx="64" ry="44" fill="#FDE68A" opacity="0.6" />

        {/* 左侧手绘餐叉 */}
        <g transform="rotate(-12 30 65)">
          <rect
            x="26"
            y="52"
            width="6"
            height="42"
            rx="3"
            fill="#F59E0B"
            stroke="#3B2314"
            strokeWidth="2.8"
          />
          <path
            d="M22 32V48C22 52 36 52 36 48V32M29 32V48"
            stroke="#3B2314"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        {/* 中央手绘双层白瓷餐盘 */}
        <circle
          cx="90"
          cy="66"
          r="44"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="3.5"
        />
        <circle
          cx="90"
          cy="66"
          r="31"
          fill="#FFF8EB"
          stroke="#3B2314"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        {/* 盘中餐盖小装饰 */}
        <path
          d="M74 72C74 60 106 60 106 72H74Z"
          fill="#F59E0B"
          stroke="#3B2314"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle
          cx="90"
          cy="59"
          r="4"
          fill="#EF5B44"
          stroke="#3B2314"
          strokeWidth="2.5"
        />
        <path
          d="M70 72H110"
          stroke="#3B2314"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* 右侧手绘汤勺 */}
        <g transform="rotate(12 150 65)">
          <rect
            x="147"
            y="54"
            width="6"
            height="40"
            rx="3"
            fill="#F59E0B"
            stroke="#3B2314"
            strokeWidth="2.8"
          />
          <ellipse
            cx="150"
            cy="42"
            rx="9"
            ry="13"
            fill="#FFFDF9"
            stroke="#3B2314"
            strokeWidth="2.8"
          />
        </g>

        {/* 闪光小星星点缀 */}
        <path
          d="M52 26L54 31L59 33L54 35L52 40L50 35L45 33L50 31L52 26Z"
          fill="#F59E0B"
        />
        <path
          d="M132 22L133.5 26L137.5 27.5L133.5 29L132 33L130.5 29L126.5 27.5L130.5 26L132 22Z"
          fill="#EF5B44"
        />
      </svg>
    </div>
  );
}
