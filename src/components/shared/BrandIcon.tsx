interface BrandIconProps {
  className?: string;
}

/**
 * 「一锤定食 · BiteDecide」极简品牌图标（深咖圆角底 + 暖金餐盖 + 珊瑚红圆钮 + 经典法槌）
 */
export default function BrandIcon({
  className = 'w-6 h-6 shrink-0',
}: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="4" width="120" height="120" rx="28" fill="#3B2314" />
      <circle cx="52" cy="59" r="6" fill="#EF5B44" />
      <path
        d="M21 93 C21 75 34.5 64 52 64 C69.5 64 83 75 83 93 Z"
        fill="#FDE68A"
      />
      <rect x="16" y="98" width="72" height="6.5" rx="3.25" fill="#FDE68A" />
      <g transform="translate(80 44) rotate(22)">
        <path
          d="M7 -3.2 L32 -4.2 C34.5 -4.3 36 -2.4 36 0 C36 2.4 34.5 4.3 32 4.2 L7 3.2 Z"
          fill="#FFF8EB"
        />
        <rect x="-10.5" y="-18" width="21" height="6.5" rx="3" fill="#FFF8EB" />
        <rect x="-8.5" y="-9.5" width="17" height="19" rx="2.5" fill="#FFF8EB" />
        <rect x="-10.5" y="11.5" width="21" height="6.5" rx="3" fill="#FFF8EB" />
      </g>
    </svg>
  );
}
