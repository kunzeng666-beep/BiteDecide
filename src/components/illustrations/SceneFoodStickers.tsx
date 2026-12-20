export type SceneFoodStickerVariant =
  // 扭蛋机展台专属（6 枚）
  | 'boba'
  | 'sushi'
  | 'taiyaki'
  | 'donut'
  | 'dango'
  | 'pizza'
  // 美食主理人展台专属（6 枚）
  | 'steamer'
  | 'curry'
  | 'claypot'
  | 'steak'
  | 'croissant'
  | 'soup';

interface SceneFoodStickerProps {
  variant: SceneFoodStickerVariant;
  className?: string;
}

/**
 * 子舞台专属 2D 日式手绘异形模切美食贴纸（完全独立于首页 8 枚贴纸）：
 * 延续 #3B2314 暖系赛璐璐描边 + 奶油白模切纸边与轻柔浮影，按需拆包进扭蛋机与主理人分包，不增大首屏体积。
 */
export default function SceneFoodSticker({
  variant,
  className = 'w-16 h-16 xl:w-[74px] xl:h-[74px]',
}: SceneFoodStickerProps) {
  const filterId = `scene-diecut-${variant}`;

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${className} overflow-visible select-none pointer-events-none`}
    >
      <defs>
        <filter
          id={filterId}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feMorphology
            in="SourceAlpha"
            operator="dilate"
            radius="3.8"
            result="dilated"
          />
          <feFlood floodColor="#FFFDF9" result="stickerPaper" />
          <feComposite
            in="stickerPaper"
            in2="dilated"
            operator="in"
            result="whiteOutline"
          />
          <feDropShadow
            in="whiteOutline"
            dx="0"
            dy="2.5"
            stdDeviation="1.8"
            floodColor="#3B2314"
            floodOpacity="0.14"
            result="paperShadow"
          />
          <feMerge>
            <feMergeNode in="paperShadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {variant === 'boba' && (
          <linearGradient id="sc-boba-tea" x1="30" y1="36" x2="66" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE6B8" />
            <stop offset="55%" stopColor="#E6B27A" />
            <stop offset="100%" stopColor="#C6864C" />
          </linearGradient>
        )}

        {variant === 'sushi' && (
          <linearGradient id="sc-sushi-fish" x1="20" y1="34" x2="76" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF8A65" />
            <stop offset="55%" stopColor="#F45D43" />
            <stop offset="100%" stopColor="#D6412B" />
          </linearGradient>
        )}

        {variant === 'taiyaki' && (
          <linearGradient id="sc-tai-body" x1="18" y1="30" x2="74" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="55%" stopColor="#E69A32" />
            <stop offset="100%" stopColor="#B86B1A" />
          </linearGradient>
        )}

        {variant === 'pizza' && (
          <linearGradient id="sc-pizza-cheese" x1="24" y1="24" x2="70" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        )}

        {variant === 'curry' && (
          <linearGradient id="sc-curry-sauce" x1="24" y1="42" x2="74" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        )}

        {variant === 'steak' && (
          <linearGradient id="sc-steak-meat" x1="20" y1="34" x2="76" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A85232" />
            <stop offset="55%" stopColor="#7C341D" />
            <stop offset="100%" stopColor="#521F10" />
          </linearGradient>
        )}

        {variant === 'croissant' && (
          <linearGradient id="sc-crois-gold" x1="18" y1="32" x2="78" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#C26410" />
          </linearGradient>
        )}
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* ==================== 扭蛋机展台专属（6 枚） ==================== */}

        {/* 1. 波霸珍珠奶茶 */}
        {variant === 'boba' && (
          <g>
            {/* 珊瑚粗吸管 */}
            <path
              d="M52 14 L58 15 L52 44 L46 43 Z"
              fill="#EF5B44"
              stroke="#3B2314"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* 奶茶杯身 */}
            <path
              d="M27 36 H69 L63 78 C62.5 81 60 82 57 82 H39 C36 82 33.5 81 33 78 L27 36 Z"
              fill="url(#sc-boba-tea)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 顶部雪白奶盖 */}
            <path
              d="M27.5 36 H68.5 L67 48 C62 52 57 46 52 50 C46 54 41 47 36 51 C32 53 29.5 50 28.8 47 L27.5 36 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* 透明圆拱杯盖 */}
            <path
              d="M25 36 C25 22 71 22 71 36 Z"
              fill="#FFFDF9"
              fillOpacity="0.65"
              stroke="#3B2314"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect
              x="23"
              y="34"
              width="50"
              height="5"
              rx="2.5"
              fill="#FDE68A"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
            {/* 底部黑糖珍珠 */}
            <circle cx="40" cy="74" r="3.6" fill="#3B2314" />
            <circle cx="48.5" cy="75.5" r="3.8" fill="#3B2314" />
            <circle cx="57" cy="73.5" r="3.5" fill="#3B2314" />
            <circle cx="44" cy="67" r="3.4" fill="#3B2314" />
            <circle cx="53" cy="67.5" r="3.4" fill="#3B2314" />
            <circle cx="39.2" cy="73" r="1" fill="#FFFDF9" opacity="0.7" />
            <circle cx="47.5" cy="74.5" r="1" fill="#FFFDF9" opacity="0.7" />
            <circle cx="56" cy="72.5" r="1" fill="#FFFDF9" opacity="0.7" />
            {/* 杯身高光 */}
            <path
              d="M34 56 L36 70"
              stroke="#FFFDF9"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
        )}

        {/* 2. 三文鱼握寿司 */}
        {variant === 'sushi' && (
          <g transform="rotate(-8 48 50)">
            {/* 下层奶油醋饭团 */}
            <rect
              x="22"
              y="48"
              width="52"
              height="24"
              rx="12"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.6"
            />
            <path
              d="M28 65 H68"
              stroke="#F3E4CE"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* 上层饱满三文鱼生 */}
            <path
              d="M16 50 C18 33 34 28 48 28 C62 28 78 33 80 50 C80.5 55 76 58 70 57 C60 55 36 55 26 57 C20 58 15.5 55 16 50 Z"
              fill="url(#sc-sushi-fish)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 白色脂纹 */}
            <path
              d="M28 34 C31 40 31 46 28 52 M40 30 C43 38 43 46 40 53 M54 30 C57 38 57 46 54 53 M66 34 C69 40 69 46 66 52"
              stroke="#FFE4D6"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.88"
            />
            {/* 中央海苔腰带 */}
            <rect
              x="41"
              y="27.5"
              width="14"
              height="45"
              rx="3"
              fill="#2B2623"
              stroke="#3B2314"
              strokeWidth="2.4"
            />
            <path
              d="M44.5 34 V64"
              stroke="#4B433E"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* 3. 焦糖鲷鱼烧 */}
        {variant === 'taiyaki' && (
          <g transform="rotate(-10 48 48)">
            {/* 鱼尾与圆润鱼身 */}
            <path
              d="M16 49 C22 28 52 24 67 41 L82 32 C84 40 84 56 82 64 L67 55 C52 72 22 68 16 49 Z"
              fill="url(#sc-tai-body)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 鱼鳍与焦边高光 */}
            <path
              d="M36 31 C42 24 52 24 56 32"
              fill="#F59E0B"
              stroke="#3B2314"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M24 44 C29 36 42 33 52 35"
              stroke="#FEF3C7"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* 鱼眼与鳃弧 */}
            <circle cx="30" cy="45" r="2.6" fill="#3B2314" />
            <path
              d="M39 38 C43 44 43 52 39 58"
              stroke="#78350F"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* 鱼鳞格纹 */}
            <path
              d="M46 40 Q51 48 46 56 M53 41 Q58 48 53 55 M60 43 Q64 48 60 53"
              stroke="#92400E"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* 尾巴处微微露出的红豆沙 */}
            <circle
              cx="20"
              cy="52"
              r="3.2"
              fill="#7F1D1D"
              stroke="#3B2314"
              strokeWidth="1.6"
            />
          </g>
        )}

        {/* 4. 草莓糖霜甜甜圈 */}
        {variant === 'donut' && (
          <g>
            {/* 烘焙面团底座 */}
            <circle
              cx="48"
              cy="49"
              r="30"
              fill="#E8A963"
              stroke="#3B2314"
              strokeWidth="2.6"
            />
            {/* 草莓粉糖霜波浪淋面 */}
            <path
              d="M20 46 C20 29 33 19 48 19 C63 19 76 29 76 46 C76 52 72 55 68 52 C64 49 61 55 57 56 C53 57 51 53 48 55 C45 57 40 57 37 53 C34 49 29 55 25 53 C21 51 20 49 20 46 Z"
              fill="#F9A8D4"
              stroke="#3B2314"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* 中央圆孔 */}
            <circle
              cx="48"
              cy="49"
              r="10.5"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.5"
            />
            {/* 彩色糖针 */}
            <line x1="33" y1="31" x2="38" y2="28" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
            <line x1="56" y1="27" x2="61" y2="30" stroke="#FFFDF9" strokeWidth="3" strokeLinecap="round" />
            <line x1="65" y1="39" x2="69" y2="43" stroke="#86EFAC" strokeWidth="3" strokeLinecap="round" />
            <line x1="28" y1="42" x2="32" y2="45" stroke="#EF5B44" strokeWidth="3" strokeLinecap="round" />
            <line x1="46" y1="25" x2="50" y2="25" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* 5. 三色日式花见团子 */}
        {variant === 'dango' && (
          <g>
            {/* 斜穿竹签 */}
            <line
              x1="20"
              y1="77"
              x2="75"
              y2="22"
              stroke="#D99B58"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="20"
              y1="77"
              x2="75"
              y2="22"
              stroke="#3B2314"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* 底部抹茶团子 */}
            <circle cx="35" cy="62" r="12.5" fill="#A3D977" stroke="#3B2314" strokeWidth="2.5" />
            <ellipse cx="31" cy="57.5" rx="3.2" ry="1.8" transform="rotate(-35 31 57.5)" fill="#FFFDF9" opacity="0.8" />
            {/* 中间奶油白团子 */}
            <circle cx="49" cy="48" r="12.5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2.5" />
            <ellipse cx="45" cy="43.5" rx="3.2" ry="1.8" transform="rotate(-35 45 43.5)" fill="#FEF3C7" />
            {/* 顶部樱花粉团子 */}
            <circle cx="63" cy="34" r="12.5" fill="#F9A8B8" stroke="#3B2314" strokeWidth="2.5" />
            <ellipse cx="59" cy="29.5" rx="3.2" ry="1.8" transform="rotate(-35 59 29.5)" fill="#FFFDF9" opacity="0.85" />
          </g>
        )}

        {/* 6. 意式芝士披萨角 */}
        {variant === 'pizza' && (
          <g transform="rotate(-12 48 48)">
            {/* 融化芝士三角面 */}
            <path
              d="M22 29 C38 22 58 22 74 29 L48 80 Z"
              fill="url(#sc-pizza-cheese)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 蓬松金黄烤饼边 */}
            <path
              d="M19 28 C37 19 59 19 77 28 C79 32 76 36 72 35 C56 28 40 28 24 35 C20 36 17 32 19 28 Z"
              fill="#D9822B"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 意式腊肠片与罗勒叶 */}
            <circle cx="38" cy="43" r="6" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.1" />
            <circle cx="56" cy="46" r="5.5" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.1" />
            <circle cx="48" cy="62" r="5" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.1" />
            <ellipse
              cx="49"
              cy="37"
              rx="4.2"
              ry="2.2"
              transform="rotate(-24 49 37)"
              fill="#65A30D"
              stroke="#3B2314"
              strokeWidth="1.6"
            />
            <ellipse
              cx="42"
              cy="54"
              rx="3.5"
              ry="1.8"
              transform="rotate(28 42 54)"
              fill="#65A30D"
              stroke="#3B2314"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* ==================== 美食主理人展台专属（6 枚） ==================== */}

        {/* 7. 热气小笼包竹蒸笼 */}
        {variant === 'steamer' && (
          <g>
            {/* 柔和蒸汽 */}
            <path
              d="M36 24 C34 19 39 17 37 12 M48 21 C46 16 51 14 49 9 M60 24 C58 19 63 17 61 12"
              stroke="#D97706"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* 蒸笼底盘与外圈 */}
            <path
              d="M18 47 H78 V64 C78 74 64 79 48 79 C32 79 18 74 18 64 V47 Z"
              fill="#E5B16E"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M18 58 C18 66 32 70 48 70 C64 70 78 66 78 58"
              stroke="#B47635"
              strokeWidth="2.2"
            />
            <ellipse
              cx="48"
              cy="47"
              rx="30"
              ry="12"
              fill="#FEF3C7"
              stroke="#3B2314"
              strokeWidth="2.6"
            />
            {/* 三只白胖褶皱小笼包 */}
            <path
              d="M27 49 C27 37 45 37 45 49 C45 53 27 53 27 49 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
            <path
              d="M51 49 C51 37 69 37 69 49 C69 53 51 53 51 49 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
            <path
              d="M38 53 C38 40 58 40 58 53 C58 57 38 57 38 53 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.3"
            />
            <path
              d="M45 43 L48 46 L51 43 M33 41 L36 44 M59 41 L60 44"
              stroke="#C49A6C"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* 8. 日式滑蛋咖喱饭 */}
        {variant === 'curry' && (
          <g>
            {/* 奶油大瓷盘 */}
            <ellipse
              cx="48"
              cy="55"
              rx="34"
              ry="21"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.6"
            />
            {/* 浓稠焦糖咖喱汁 */}
            <ellipse
              cx="53"
              cy="56"
              rx="25"
              ry="14.5"
              fill="url(#sc-curry-sauce)"
              stroke="#3B2314"
              strokeWidth="2.2"
            />
            {/* 左侧蓬松滑蛋包饭 */}
            <path
              d="M22 52 C22 36 48 33 56 46 C59 52 54 61 42 62 C30 63 22 59 22 52 Z"
              fill="#FDE047"
              stroke="#3B2314"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M30 43 C36 40 44 40 49 44"
              stroke="#FFFDF9"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* 咖喱里的胡萝卜块与土豆块 */}
            <circle cx="64" cy="54" r="3.6" fill="#FB923C" stroke="#3B2314" strokeWidth="1.6" />
            <circle cx="57" cy="62" r="3.4" fill="#FEF3C7" stroke="#3B2314" strokeWidth="1.6" />
            <circle cx="68" cy="60" r="2.6" fill="#65A30D" />
          </g>
        )}

        {/* 9. 广式腊味煲仔饭 */}
        {variant === 'claypot' && (
          <g>
            {/* 复古双耳陶砂锅 */}
            <rect x="13" y="47" width="10" height="7" rx="3.5" fill="#3B2F2A" stroke="#3B2314" strokeWidth="2.2" />
            <rect x="73" y="47" width="10" height="7" rx="3.5" fill="#3B2F2A" stroke="#3B2314" strokeWidth="2.2" />
            <path
              d="M20 48 H76 C75 68 65 78 48 78 C31 78 21 68 20 48 Z"
              fill="#4A3830"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 白米饭底 */}
            <ellipse
              cx="48"
              cy="47"
              rx="28"
              ry="13"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.6"
            />
            {/* 腊肠片 */}
            <ellipse cx="34" cy="44" rx="7" ry="4" transform="rotate(-18 34 44)" fill="#C2410C" stroke="#3B2314" strokeWidth="1.8" />
            <ellipse cx="42" cy="40" rx="6.5" ry="3.8" transform="rotate(-8 42 40)" fill="#EA580C" stroke="#3B2314" strokeWidth="1.8" />
            {/* 翠绿青菜 */}
            <ellipse cx="62" cy="42" rx="7" ry="4" transform="rotate(20 62 42)" fill="#84CC16" stroke="#3B2314" strokeWidth="1.8" />
            {/* 中央溏心荷包蛋 */}
            <ellipse cx="52" cy="50" rx="11" ry="7" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2" />
            <circle cx="52" cy="49.5" r="4.5" fill="#F59E0B" stroke="#3B2314" strokeWidth="1.6" />
          </g>
        )}

        {/* 10. 焦香铁板牛排 */}
        {variant === 'steak' && (
          <g>
            {/* 铁板牛排主体 */}
            <path
              d="M20 52 C18 37 32 28 50 30 C67 31 79 40 77 54 C75 68 62 72 46 70 C30 69 21 63 20 52 Z"
              fill="url(#sc-steak-meat)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 焦香炙烤格纹 */}
            <path
              d="M32 38 L52 62 M44 35 L64 59 M56 37 L70 53 M30 53 L54 37 M40 62 L66 44"
              stroke="#3B180C"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* 融化黄油块 */}
            <rect
              x="41"
              y="43"
              width="14"
              height="12"
              rx="3"
              transform="rotate(-12 48 49)"
              fill="#FDE047"
              stroke="#3B2314"
              strokeWidth="2.1"
            />
            {/* 西兰花与圣女果点缀 */}
            <circle cx="26" cy="64" r="6" fill="#65A30D" stroke="#3B2314" strokeWidth="2" />
            <circle cx="71" cy="62" r="5" fill="#EF5B44" stroke="#3B2314" strokeWidth="2" />
          </g>
        )}

        {/* 11. 金黄法式牛角可颂 */}
        {variant === 'croissant' && (
          <g transform="rotate(-8 48 50)">
            {/* 两端弯角 */}
            <path
              d="M17 59 C17 44 29 33 48 33 C67 33 79 44 79 59 C79 65 71 67 66 61 C61 54 55 52 48 52 C41 52 35 54 30 61 C25 67 17 65 17 59 Z"
              fill="url(#sc-crois-gold)"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 饱满中间酥皮层叠弧线 */}
            <path
              d="M36 35 C34 45 35 53 38 56 M60 35 C62 45 61 53 58 56 M26 42 C25 49 27 55 30 59 M70 42 C71 49 69 55 66 59"
              stroke="#3B2314"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* 烘焙油亮高光 */}
            <path
              d="M42 39 C46 37 50 37 54 39"
              stroke="#FFFDF9"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        )}

        {/* 12. 暖胃番茄浓汤盅 */}
        {variant === 'soup' && (
          <g>
            {/* 暖蒸汽 */}
            <path
              d="M41 26 C39 21 44 19 42 14 M55 24 C53 19 58 17 56 12"
              stroke="#EF5B44"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* 双耳奶白瓷汤盅 */}
            <circle cx="19" cy="52" r="5.5" fill="none" stroke="#3B2314" strokeWidth="2.6" />
            <circle cx="77" cy="52" r="5.5" fill="none" stroke="#3B2314" strokeWidth="2.6" />
            <path
              d="M21 46 H75 C73 68 62 77 48 77 C34 77 23 68 21 46 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 橘红浓汤面 */}
            <ellipse
              cx="48"
              cy="46"
              rx="27"
              ry="11"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.5"
            />
            <ellipse
              cx="48"
              cy="46.5"
              rx="22"
              ry="7.8"
              fill="#EF5B44"
              stroke="#3B2314"
              strokeWidth="1.8"
            />
            {/* 旋涡奶油拉花与嫩叶 */}
            <path
              d="M39 46 C42 42.5 52 42.5 55 46 C53 49 45 49 44 46.5"
              stroke="#FFFDF9"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <ellipse
              cx="48"
              cy="46"
              rx="3.8"
              ry="2"
              transform="rotate(-22 48 46)"
              fill="#84CC16"
              stroke="#3B2314"
              strokeWidth="1.4"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
