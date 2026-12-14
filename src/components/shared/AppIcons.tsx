export interface IconProps {
  className?: string;
}

export type WeatherIconKind =
  | 'sun'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rain'
  | 'thunder'
  | 'snow'
  | 'fog'
  | 'wind';

const baseSvg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
};

/** 美食主理人 · 极简厨师帽 */
export function ChefHatIcon({ className = 'w-5 h-5 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M6.5 14.5H17.5V18.5C17.5 19.3 16.8 20 16 20H8C7.2 20 6.5 19.3 6.5 18.5V14.5Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 14.5C4.5 14.3 3.5 12.6 3.8 10.8C4.1 9.1 5.6 8 7.3 8.2C8.1 5.8 10 4.5 12 4.5C14 4.5 15.9 5.8 16.7 8.2C18.4 8 19.9 9.1 20.2 10.8C20.5 12.6 19.5 14.3 17.5 14.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 14.5V12.2M12 14.5V11.8M14.5 14.5V12.2"
        stroke="#3B2314"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 美食扭蛋机 · 极简双色扭蛋 */
export function CapsuleIcon({ className = 'w-5 h-5 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M3.5 12A8.5 8.5 0 0 1 20.5 12H3.5Z"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="12"
        r="2.6"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.8"
      />
    </svg>
  );
}

/** 极简暖碗（关于一锤定食） */
export function BowlIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M9 6.5C9 5.5 9.8 5 9.8 4M12.5 6C12.5 5 13.3 4.5 13.3 3.5M16 6.5C16 5.5 16.8 5 16.8 4"
        stroke="#B45309"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M4 11H20C19.6 15.6 16.4 18.5 12 18.5C7.6 18.5 4.4 15.6 4 11Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 19.5H15"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 极简平底锅 / 掂勺配菜 */
export function SkilletIcon({ className = 'w-8 h-8 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="10.5"
        cy="13"
        r="6.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <circle
        cx="10.5"
        cy="13"
        r="3.2"
        fill="#F59E0B"
        stroke="#3B2314"
        strokeWidth="1.6"
      />
      <circle cx="9.6" cy="12" r="0.9" fill="#FFFDF9" />
      <path
        d="M16 9.5L21 5.5"
        stroke="#3B2314"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M7 5.2C7 4.2 7.8 3.6 7.8 2.8M11 4.8C11 3.8 11.8 3.2 11.8 2.4"
        stroke="#EF5B44"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 极简手绘调色画笔（315 道手绘美食亮点） */
export function PaletteIcon({ className = 'w-6 h-6 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M12 3.5C7.3 3.5 3.5 7.2 3.5 11.8C3.5 16.4 7.3 20.5 12 20.5C13.3 20.5 14.3 19.6 14.3 18.4C14.3 17.8 14.1 17.3 13.8 16.9C13.5 16.5 13.7 15.8 14.3 15.8H16.2C18.7 15.8 20.5 13.9 20.5 11.5C20.5 7 16.7 3.5 12 3.5Z"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="10.5" r="1.4" fill="#EF5B44" />
      <circle cx="11.2" cy="7.8" r="1.4" fill="#F59E0B" />
      <circle cx="15.2" cy="8.5" r="1.4" fill="#84CC16" />
      <circle cx="16.5" cy="12" r="1.3" fill="#3B2314" />
    </svg>
  );
}

/** 极简代码标识（开发者信息） */
export function CodeMarkIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <rect
        x="3"
        y="4.5"
        width="18"
        height="15"
        rx="3.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M9.5 9.5L7 12L9.5 14.5M14.5 9.5L17 12L14.5 14.5M12.7 8.8L11.3 15.2"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简定位坐标针 */
export function PinIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M12 20.5C12 20.5 18 14.8 18 9.8C18 6.4 15.3 3.5 12 3.5C8.7 3.5 6 6.4 6 9.8C6 14.8 12 20.5 12 20.5Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.8" r="2.3" fill="#EF5B44" stroke="#3B2314" strokeWidth="1.5" />
    </svg>
  );
}

/** 极简主页小屋 */
export function HomeIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M4 11.2L12 4.5L20 11.2V19C20 19.6 19.6 20 19 20H5C4.4 20 4 19.6 4 19V11.2Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20V14.2C9.5 13.7 9.9 13.3 10.4 13.3H13.6C14.1 13.3 14.5 13.7 14.5 14.2V20"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简指南针（导航/直达高德） */
export function CompassIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M15.4 8.6L13.3 13.3L8.6 15.4L10.7 10.7L15.4 8.6Z"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简折叠地图（门店地址 / 定位空状态） */
export function MapFoldIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M3.5 6.2L9 4.2L15 6.2L20.5 4.2V17.8L15 19.8L9 17.8L3.5 19.8V6.2Z"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M9 4.2L15 6.2V19.8L9 17.8V4.2Z" fill="#FDE68A" />
      <path
        d="M9 4.2V17.8M15 6.2V19.8"
        stroke="#3B2314"
        strokeWidth="1.8"
      />
    </svg>
  );
}

/** 极简放大镜（搜索空状态） */
export function SearchIcon({ className = 'w-8 h-8 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="10.8"
        cy="10.8"
        r="6.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M15.8 15.8L20 20"
        stroke="#3B2314"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 极简信号波（网络/接口异常状态） */
export function SignalIcon({ className = 'w-8 h-8 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M4.5 9.5C8.6 5.8 15.4 5.8 19.5 9.5"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M7.6 13C10.1 10.7 13.9 10.7 16.4 13"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="17"
        r="2.2"
        fill="#EF5B44"
        stroke="#3B2314"
        strokeWidth="1.7"
      />
    </svg>
  );
}

/** 极简双弧刷新（换一批 / 换一个 / 重新搜索） */
export function RefreshIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M19 8.5A7.5 7.5 0 0 0 6.2 7.2M5 15.5A7.5 7.5 0 0 0 17.8 16.8"
        stroke="#3B2314"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.6 8.6H19.4V4.8M8.4 15.4H4.6V19.2"
        stroke="#3B2314"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简五角星（评分与破壳装饰） */
export function StarIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M12 3.6L14.5 8.7L20.1 9.5L16 13.5L17 19.1L12 16.4L7 19.1L8 13.5L3.9 9.5L9.5 8.7L12 3.6Z"
        fill="#F59E0B"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简四角星芒（高级点缀与破壳星光） */
export function SparkleIcon({
  className = 'w-4 h-4 shrink-0',
  accent = '#F59E0B',
}: IconProps & { accent?: string }) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z"
        fill={accent}
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简金币（人均消费） */
export function CoinIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M9.2 8L12 11.4L14.8 8M12 11.4V16.5M9.2 12.6H14.8M9.2 14.8H14.8"
        stroke="#3B2314"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简信息圆标（详细信息折叠标题） */
export function InfoIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M12 11V16"
        stroke="#3B2314"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="8.1" r="1.1" fill="#3B2314" />
    </svg>
  );
}

/** 极简时钟（营业时间） */
export function ClockIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="8.5"
        fill="#FFFDF9"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M12 7.5V12L15 13.8"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简电话听筒（联系电话） */
export function PhoneIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M6.8 4.2H9.6L11 8.2L9.1 9.6C10.1 11.9 12.1 13.9 14.4 14.9L15.8 13L19.8 14.4V17.2C19.8 18.6 18.7 19.7 17.3 19.6C10.4 19 5 13.6 4.4 6.7C4.3 5.3 5.4 4.2 6.8 4.2Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 极简提示灯泡（商圈提示） */
export function BulbIcon({ className = 'w-4 h-4 shrink-0' }: IconProps) {
  return (
    <svg {...baseSvg} className={className}>
      <path
        d="M9.2 15.6C7.6 14.5 6.8 12.8 6.8 10.8C6.8 7.8 9.1 5.4 12 5.4C14.9 5.4 17.2 7.8 17.2 10.8C17.2 12.8 16.4 14.5 14.8 15.6V17.2H9.2V15.6Z"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.8 19.8H14.2"
        stroke="#3B2314"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 根据高德天气描述解析极简天气图标类型 */
function resolveWeatherKind(weather: string): WeatherIconKind {
  if (weather.includes('雷')) return 'thunder';
  if (weather.includes('雨')) return 'rain';
  if (weather.includes('雪')) return 'snow';
  if (weather.includes('阴')) return 'cloudy';
  if (weather.includes('云')) return 'partly-cloudy';
  if (weather.includes('雾') || weather.includes('霾')) return 'fog';
  if (weather.includes('风') || weather.includes('沙')) return 'wind';
  return 'sun';
}

/** 极简双色天气图标组（支持直接传高德天气文案或显式指定 kind） */
export function WeatherIcon({
  weather,
  kind,
  className = 'w-4 h-4 shrink-0',
}: IconProps & { weather?: string; kind?: WeatherIconKind }) {
  const activeKind = kind ?? resolveWeatherKind(weather ?? '');

  if (activeKind === 'partly-cloudy') {
    return (
      <svg {...baseSvg} className={className}>
        <circle
          cx="15.2"
          cy="9"
          r="3.8"
          fill="#F59E0B"
          stroke="#3B2314"
          strokeWidth="1.7"
        />
        <path
          d="M6.8 18.2H15.2C17.2 18.2 18.7 16.8 18.7 15C18.7 13.3 17.4 12 15.8 11.8C15.2 9.8 13.4 8.5 11.3 8.5C8.8 8.5 6.8 10.4 6.6 12.8C5 13.2 4 14.5 4 16C4 17.3 5.2 18.2 6.8 18.2Z"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (activeKind === 'cloudy') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M7 18H17.2C19.3 18 20.8 16.5 20.8 14.5C20.8 12.6 19.4 11.2 17.6 11C17 8.4 14.8 6.8 12.2 6.8C9.3 6.8 7 9 6.7 11.8C4.8 12.2 3.5 13.6 3.5 15.3C3.5 16.9 5 18 7 18Z"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (activeKind === 'rain') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M6.8 15H17C18.8 15 20.2 13.7 20.2 12C20.2 10.4 19 9.1 17.4 8.9C16.8 6.8 14.9 5.3 12.5 5.3C9.9 5.3 7.8 7.2 7.5 9.7C5.8 10.1 4.5 11.3 4.5 12.8C4.5 14.1 5.5 15 6.8 15Z"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 17.5L7.5 20M12.5 17.5L11.5 20M16.5 17.5L15.5 20"
          stroke="#3B2314"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (activeKind === 'thunder') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M6.8 14.6H17C18.8 14.6 20.2 13.3 20.2 11.6C20.2 10 19 8.7 17.4 8.5C16.8 6.4 14.9 4.9 12.5 4.9C9.9 4.9 7.8 6.8 7.5 9.3C5.8 9.7 4.5 10.9 4.5 12.4C4.5 13.7 5.5 14.6 6.8 14.6Z"
          fill="#FFFDF9"
          stroke="#3B2314"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M12.8 12.5L10.2 16.5H12.5L11.2 20.5L14.8 15.5H12.4L12.8 12.5Z"
          fill="#F59E0B"
          stroke="#3B2314"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (activeKind === 'snow') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M12 4V20M5 8L19 16M19 8L5 16"
          stroke="#3B2314"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.2" fill="#FFFDF9" stroke="#3B2314" strokeWidth="1.6" />
      </svg>
    );
  }

  if (activeKind === 'fog') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M5 9H19M4 13H17M7 17H20"
          stroke="#3B2314"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (activeKind === 'wind') {
    return (
      <svg {...baseSvg} className={className}>
        <path
          d="M4 10H15.5C17.2 10 18.4 8.9 18.4 7.4C18.4 6 17.2 5 15.8 5C14.7 5 13.8 5.6 13.5 6.5M4 14.5H18C19.5 14.5 20.5 15.5 20.5 16.8C20.5 18.1 19.4 19 18.1 19C17.1 19 16.3 18.4 16 17.6"
          stroke="#3B2314"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 默认：晴天太阳
  return (
    <svg {...baseSvg} className={className}>
      <circle
        cx="12"
        cy="12"
        r="4.5"
        fill="#FDE68A"
        stroke="#3B2314"
        strokeWidth="1.9"
      />
      <path
        d="M12 3.2V5.2M12 18.8V20.8M3.2 12H5.2M18.8 12H20.8M5.8 5.8L7.2 7.2M16.8 16.8L18.2 18.2M18.2 5.8L16.8 7.2M7.2 16.8L5.8 18.2"
        stroke="#3B2314"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
