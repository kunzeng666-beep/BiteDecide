export type FoodStickerVariant =
  | 'ramen'
  | 'onigiri'
  | 'dumpling'
  | 'hotpot'
  | 'drumstick'
  | 'burger'
  | 'skewer'
  | 'cake';

interface FoodStickerProps {
  variant: FoodStickerVariant;
  className?: string;
}

/**
 * 首页专属 2D 日式手绘异形模切美食贴纸（无矩形按钮框）：
 * 通过 SVG feMorphology 轮廓扩张滤镜，为每道美食自动生成贴合不规则剪影的奶油白贴纸边与柔和纸面浮影，
 * 与站内 ChefIllustration / GachaIllustration 保持同一套 #3B2314 暖系赛璐璐手绘风格。
 */
export default function FoodSticker({
  variant,
  className = 'w-16 h-16 xl:w-[74px] xl:h-[74px]',
}: FoodStickerProps) {
  const filterId = `diecut-${variant}`;

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${className} overflow-visible select-none pointer-events-none`}
    >
      <defs>
        {/* 轻量异形白边贴纸滤镜：配合外层 GPU 合成缓存，仅首次光栅化生成奶油白边与柔和浮影 */}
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
            radius="4"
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
            floodOpacity="0.15"
            result="paperShadow"
          />
          <feMerge>
            <feMergeNode in="paperShadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {variant === 'ramen' && (
          <linearGradient id="st-ramen-bowl" x1="16" y1="48" x2="76" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB7161" />
            <stop offset="48%" stopColor="#EF5B44" />
            <stop offset="100%" stopColor="#C93524" />
          </linearGradient>
        )}

        {variant === 'dumpling' && (
          <>
            <linearGradient id="st-dump-skin" x1="20" y1="24" x2="68" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="68%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <linearGradient id="st-dump-crust" x1="20" y1="58" x2="76" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </>
        )}

        {variant === 'hotpot' && (
          <linearGradient id="st-pot-body" x1="20" y1="48" x2="76" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5C4D46" />
            <stop offset="50%" stopColor="#3B2F2A" />
            <stop offset="100%" stopColor="#241B17" />
          </linearGradient>
        )}

        {variant === 'drumstick' && (
          <linearGradient id="st-drum-meat" x1="-26" y1="-22" x2="18" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="42%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#C2590A" />
          </linearGradient>
        )}

        {variant === 'burger' && (
          <>
            <linearGradient id="st-burg-bun" x1="20" y1="20" x2="76" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="st-burg-patty" x1="18" y1="52" x2="78" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9A4E24" />
              <stop offset="55%" stopColor="#6F3315" />
              <stop offset="100%" stopColor="#4A1F0B" />
            </linearGradient>
          </>
        )}

        {variant === 'cake' && (
          <linearGradient id="st-cake-sponge" x1="22" y1="44" x2="74" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="55%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        )}
      </defs>

      <g filter={`url(#${filterId})`}>
        {/* ==================== 1. 暖心拉面碗 ==================== */}
        {variant === 'ramen' && (
          <g>
            {/* 右上斜搭木筷 */}
            <line x1="46" y1="34" x2="79" y2="21" stroke="#3B2314" strokeWidth="6" strokeLinecap="round" />
            <line x1="46" y1="34" x2="79" y2="21" stroke="#E8A963" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="50" y1="40" x2="81" y2="30" stroke="#3B2314" strokeWidth="6" strokeLinecap="round" />
            <line x1="50" y1="40" x2="81" y2="30" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />

            {/* 碗口满溢的拉面与配菜 */}
            <ellipse cx="46" cy="48" rx="29" ry="12" fill="#FFF8EB" stroke="#3B2314" strokeWidth="3" />
            <ellipse cx="46" cy="47.5" rx="25" ry="9.5" fill="#FBBF24" stroke="#3B2314" strokeWidth="2.2" />
            {/* 卷曲拉面纹路 */}
            <path
              d="M27 47 C32 42 40 42 45 46 C50 42 58 43 64 47 M31 51 C38 47 52 47 60 51"
              stroke="#B45309"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* 粉白鸣门卷 */}
            <circle cx="58" cy="41" r="7.5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2.4" />
            <path
              d="M58 41 m-3.5 0 a3.5 3.5 0 1 1 6.5 1.8 a2 2 0 1 1 -3.8 -0.8"
              stroke="#FB7185"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* 溏心蛋半颗 */}
            <ellipse
              cx="33"
              cy="42"
              rx="9.5"
              ry="6.8"
              transform="rotate(-14 33 42)"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.4"
            />
            <ellipse
              cx="34"
              cy="42.5"
              rx="4.8"
              ry="3.7"
              transform="rotate(-14 34 42.5)"
              fill="#F97316"
              stroke="#3B2314"
              strokeWidth="1.8"
            />
            <circle cx="32.5" cy="41.2" r="1.2" fill="#FFFDF9" />
            {/* 翠绿葱花 */}
            <circle cx="46.5" cy="41" r="2.6" fill="#84CC16" stroke="#3B2314" strokeWidth="1.6" />
            <circle cx="48.5" cy="46.5" r="2.3" fill="#4ADE80" stroke="#3B2314" strokeWidth="1.5" />

            {/* 碗足与珊瑚红陶瓷碗身 */}
            <path
              d="M35 74 H57 L55 80 H37 Z"
              fill="#FBBF24"
              stroke="#3B2314"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M16 48 H76 C75 66 63 76 46 76 C29 76 17 66 16 48 Z"
              fill="url(#st-ramen-bowl)"
              stroke="#3B2314"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M21 54.5 H71" stroke="#FDE047" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M26 61 C28 67 33 70.5 39 71.5"
              stroke="#FCA5A5"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.88"
            />
          </g>
        )}

        {/* ==================== 2. 海苔梅子饭团 ==================== */}
        {variant === 'onigiri' && (
          <g transform="rotate(6 48 50)">
            {/* 圆润饱满白米饭团 */}
            <path
              d="M48 18 C59 18 76 47 76 62 C76 74 65 78 48 78 C31 78 20 74 20 62 C20 47 37 18 48 18 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="3.4"
              strokeLinejoin="round"
            />
            {/* 右侧温润手绘暗影 */}
            <path
              d="M57 28 C66 40 72 53 72 62 C72 70 64 74.5 52 75 C60 71 64 63 63 52 C62 42 59 34 57 28 Z"
              fill="#FDE68A"
              opacity="0.55"
            />
            {/* 底部脆海苔片 */}
            <path
              d="M32 54 H64 L66 76.2 C60.5 77.5 54.5 78 48 78 C41.5 78 35.5 77.5 30 76.2 Z"
              fill="#292524"
              stroke="#3B2314"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M37 61 V72 M44 63 V73"
              stroke="#57534E"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* 鲜亮红梅/三文鱼点缀与米粒细节 */}
            <circle cx="48" cy="37" r="6.2" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.4" />
            <circle cx="46" cy="35" r="1.8" fill="#FFFDF9" />
            <ellipse cx="36" cy="45" rx="2.5" ry="1.4" transform="rotate(-25 36 45)" fill="#F59E0B" opacity="0.65" />
            <ellipse cx="60" cy="45" rx="2.5" ry="1.4" transform="rotate(25 60 45)" fill="#F59E0B" opacity="0.65" />
            <ellipse cx="42" cy="28" rx="2.2" ry="1.3" transform="rotate(-15 42 28)" fill="#F59E0B" opacity="0.5" />
          </g>
        )}

        {/* ==================== 3. 金边褶皱煎饺 ==================== */}
        {variant === 'dumpling' && (
          <g transform="rotate(-10 48 50)">
            {/* 饱满月牙饺身 */}
            <path
              d="M17 55 C16 33 32 23 48 23 C64 23 80 33 79 55 C79 67 66 73 48 73 C30 73 17 67 17 55 Z"
              fill="url(#st-dump-skin)"
              stroke="#3B2314"
              strokeWidth="3.3"
              strokeLinejoin="round"
            />
            {/* 底部金黄微焦脆底 */}
            <path
              d="M21 59 C29 64.5 67 64.5 75 59 C75 67 64 72.5 48 72.5 C32 72.5 21 67 21 59 Z"
              fill="url(#st-dump-crust)"
              stroke="#3B2314"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* 手工精致五道饺子捏褶 */}
            <path
              d="M24 38 C28 31 35 33 35 42 M35 31 C40 25 46 28 45 38 M47 26 C52 25 57 29 55 39 M58 31 C64 28 69 33 65 42 M67 39 C72 37 76 42 73 48"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* 饺皮光滑饱满高光 */}
            <path
              d="M28 50 C32 46 39 45 45 46"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.9"
            />
            {/* 角落一点鲜绿香葱叶点缀 */}
            <ellipse
              cx="65"
              cy="53"
              rx="4.2"
              ry="2.2"
              transform="rotate(-24 65 53)"
              fill="#84CC16"
              stroke="#3B2314"
              strokeWidth="1.8"
            />
          </g>
        )}

        {/* ==================== 4. 沸腾香菇小砂锅 ==================== */}
        {variant === 'hotpot' && (
          <g>
            {/* 砂锅双耳 */}
            <rect x="13" y="48" width="11" height="7.5" rx="3.75" fill="#3B2F2A" stroke="#3B2314" strokeWidth="2.8" />
            <rect x="72" y="48" width="11" height="7.5" rx="3.75" fill="#3B2F2A" stroke="#3B2314" strokeWidth="2.8" />
            {/* 黑陶圆润锅身 */}
            <path
              d="M20 49 H76 C75 68 64 77 48 77 C32 77 21 68 20 49 Z"
              fill="url(#st-pot-body)"
              stroke="#3B2314"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M28 59 C30 66 34 70 40 71.5"
              stroke="#FFFFFF"
              strokeOpacity="0.34"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 暖白锅口与浓郁红汤 */}
            <ellipse cx="48" cy="49" rx="28" ry="10.5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="3" />
            <ellipse cx="48" cy="49.5" rx="23.5" ry="7.8" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.2" />

            {/* 翠绿青菜叶 */}
            <path
              d="M26 47 C24 38 32 33 39 38 C42 40 41 47 36 49 Z"
              fill="#84CC16"
              stroke="#3B2314"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M31 44 L36 39" stroke="#ECFCCB" strokeWidth="1.8" strokeLinecap="round" />

            {/* 十字花刀香菇 */}
            <ellipse
              cx="56"
              cy="41"
              rx="10.5"
              ry="8"
              transform="rotate(10 56 41)"
              fill="#7C3F1D"
              stroke="#3B2314"
              strokeWidth="2.5"
            />
            <path
              d="M52.5 38.5 L59.5 43.5 M59 38 L53 44"
              stroke="#FEF3C7"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* 金黄弹牙小鱼丸与热汤泡泡 */}
            <circle cx="44" cy="49.5" r="5" fill="#FDE68A" stroke="#3B2314" strokeWidth="2.2" />
            <circle cx="42.5" cy="48" r="1.4" fill="#FFFFFF" />
            <circle cx="62" cy="51.5" r="3.8" fill="#FBBF24" stroke="#3B2314" strokeWidth="2" />
            <circle cx="33" cy="52" r="2" fill="#FDE047" />
          </g>
        )}

        {/* ==================== 5. 焦香酥脆大鸡腿 ==================== */}
        {variant === 'drumstick' && (
          <g transform="translate(48 48) rotate(-32)">
            {/* 右下雪白鸡骨与球节 */}
            <rect x="8" y="-4.5" width="22" height="9" rx="4.5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="3" />
            <circle cx="29" cy="-3.5" r="5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2.8" />
            <circle cx="29" cy="3.5" r="5" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2.8" />
            <rect x="20" y="-3" width="9" height="6" fill="#FFFDF9" />
            {/* 复古红白纸托褶领 */}
            <path
              d="M11 -7.5 L20 -6.5 L20 6.5 L11 7.5 Z"
              fill="#EF5B44"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <line x1="15.5" y1="-6.5" x2="15.5" y2="6.5" stroke="#FFFDF9" strokeWidth="2.2" />

            {/* 饱满黄金脆皮炸鸡腿主体 */}
            <path
              d="M-29 -2 C-31 -17 -17 -26 -2 -23 C10 -20 17 -10 15 0 C17 10 10 20 -2 22 C-17 25 -30 14 -29 -2 Z"
              fill="url(#st-drum-meat)"
              stroke="#3B2314"
              strokeWidth="3.3"
              strokeLinejoin="round"
            />
            {/* 酥脆油亮高光弧与脆壳质感点 */}
            <path
              d="M-20 -10 C-15 -16 -7 -18 0 -16"
              stroke="#FEF9C3"
              strokeWidth="3.6"
              strokeLinecap="round"
              opacity="0.9"
            />
            <circle cx="-13" cy="6" r="2.3" fill="#B45309" opacity="0.55" />
            <circle cx="-4" cy="11" r="2" fill="#B45309" opacity="0.55" />
            <circle cx="3" cy="-5" r="2.2" fill="#FDE68A" opacity="0.7" />
            <circle cx="-20" cy="1" r="1.8" fill="#FEF3C7" opacity="0.75" />
          </g>
        )}

        {/* ==================== 6. 流心芝士厚汉堡 ==================== */}
        {variant === 'burger' && (
          <g transform="rotate(6 48 49)">
            {/* 烤金底包 */}
            <path
              d="M21 63 H75 V67 C75 72 69 75 61 75 H35 C27 75 21 72 21 67 Z"
              fill="#F59E0B"
              stroke="#3B2314"
              strokeWidth="3.1"
              strokeLinejoin="round"
            />
            {/* 厚实炙烤牛肉饼 */}
            <rect
              x="18"
              y="52.5"
              width="60"
              height="12"
              rx="6"
              fill="url(#st-burg-patty)"
              stroke="#3B2314"
              strokeWidth="3"
            />
            <path d="M29 58.5 H38 M52 58.5 H64" stroke="#B86B3B" strokeWidth="2.2" strokeLinecap="round" />

            {/* 融化滴落的亮黄切达芝士片 */}
            <path
              d="M20 50 H76 L74 55 L64 62 L52 54 L41 64 L31 54 L22 57 Z"
              fill="#FDE047"
              stroke="#3B2314"
              strokeWidth="2.7"
              strokeLinejoin="round"
            />
            {/* 鲜红番茄片与翠绿脆生菜 */}
            <rect x="22" y="44.5" width="52" height="6.5" rx="3.25" fill="#EF5B44" stroke="#3B2314" strokeWidth="2.6" />
            <path
              d="M18 44 C21 39 27 39 30 43 C33 39 39 39 42 43 C45 39 51 39 54 43 C57 39 63 39 66 43 C69 39 75 39 78 44 C76 48 70 48 66 46.5 C61 48.5 56 48.5 52 46.5 C47 48.5 42 48.5 38 46.5 C33 48.5 28 48.5 24 46.5 C21 48 19 47 18 44 Z"
              fill="#84CC16"
              stroke="#3B2314"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 蓬松烤金芝麻顶包 */}
            <path
              d="M20 42 C20 25 33 19 48 19 C63 19 76 25 76 42 Z"
              fill="url(#st-burg-bun)"
              stroke="#3B2314"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M29 33 C32 26.5 39 23.5 47 23"
              stroke="#FFFBEB"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.88"
            />
            <ellipse cx="38" cy="31" rx="2.4" ry="1.4" transform="rotate(-18 38 31)" fill="#FFFDF9" stroke="#3B2314" strokeWidth="1.2" />
            <ellipse cx="50" cy="28" rx="2.4" ry="1.4" transform="rotate(10 50 28)" fill="#FFFDF9" stroke="#3B2314" strokeWidth="1.2" />
            <ellipse cx="60" cy="33" rx="2.4" ry="1.4" transform="rotate(22 60 33)" fill="#FFFDF9" stroke="#3B2314" strokeWidth="1.2" />
          </g>
        )}

        {/* ==================== 7. 夜市三色烤串 ==================== */}
        {variant === 'skewer' && (
          <g transform="translate(48 48) rotate(-42)">
            {/* 斜置暖竹签 */}
            <rect x="-3" y="-34" width="6" height="69" rx="3" fill="#E8A963" stroke="#3B2314" strokeWidth="2.8" />

            {/* 顶部一颗红润烤丸子/番茄 */}
            <circle cx="0" cy="-22" r="9.5" fill="#EF5B44" stroke="#3B2314" strokeWidth="3" />
            <circle cx="-3" cy="-25" r="2.4" fill="#FCA5A5" />

            {/* 中上：翠绿微焦烤青椒 */}
            <rect x="-12" y="-11" width="24" height="12" rx="5.5" fill="#84CC16" stroke="#3B2314" strokeWidth="3" />
            <path d="M-6 -6.5 H5" stroke="#ECFCCB" strokeWidth="2.4" strokeLinecap="round" />

            {/* 中下：焦香孜然烤肉块 */}
            <rect x="-13" y="2.5" width="26" height="14" rx="6" fill="#D97706" stroke="#3B2314" strokeWidth="3" />
            <path d="M-7 7.5 H4" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="6" cy="11.5" r="1.6" fill="#FFFDF9" />
            <circle cx="-4" cy="12" r="1.5" fill="#EF4444" />

            {/* 下方：金黄烤年糕片 */}
            <rect x="-10.5" y="18" width="21" height="10" rx="4.5" fill="#FDE68A" stroke="#3B2314" strokeWidth="2.8" />
            <path d="M-5 21.5 L-2 24.5 M3 21.5 L6 24.5" stroke="#B45309" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {/* ==================== 8. 日式草莓奶油蛋糕 ==================== */}
        {variant === 'cake' && (
          <g transform="rotate(-6 48 50)">
            {/* 蛋糕底盘微托 */}
            <path
              d="M21 44 L73 44 L73 75 H21 Z"
              fill="url(#st-cake-sponge)"
              stroke="#3B2314"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* 中间鲜奶油草莓夹心层 */}
            <rect x="21" y="56" width="52" height="9" fill="#FFFDF9" stroke="#3B2314" strokeWidth="2.6" />
            <ellipse cx="34" cy="60.5" rx="5" ry="2.8" fill="#EF5B44" stroke="#3B2314" strokeWidth="1.6" />
            <ellipse cx="52" cy="60.5" rx="5.5" ry="2.8" fill="#EF5B44" stroke="#3B2314" strokeWidth="1.6" />
            <ellipse cx="66" cy="60.5" rx="3.5" ry="2.4" fill="#EF5B44" stroke="#3B2314" strokeWidth="1.5" />

            {/* 顶部倾斜白奶油面与可爱波浪奶油边 */}
            <path
              d="M19 44 C24 31 54 27 74 39 C76 41 76 47 72 48 C68 49 66 45 62 47 C58 49 56 52 51 50 C47 48 44 45 40 48 C36 51 32 49 28 47 C24 45 19 48 19 44 Z"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* 顶上奶油小挤花 */}
            <path
              d="M36 33 C36 27 44 27 44 33"
              fill="#FFFDF9"
              stroke="#3B2314"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* 顶部晶莹大红草莓 + 翠绿小叶子 */}
            <path
              d="M49 21 C56 21 60 28 57 34 C54.5 38.5 51 39.5 49 39.5 C47 39.5 43.5 38.5 41 34 C38 28 42 21 49 21 Z"
              fill="#EF4444"
              stroke="#3B2314"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M42 23 C45 18.5 53 18.5 56 23 C53 24.5 50.5 23.5 49 25 C47.5 23.5 45 24.5 42 23 Z"
              fill="#84CC16"
              stroke="#3B2314"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="45.5" cy="28" r="1.6" fill="#FFFDF9" />
            <circle cx="52" cy="30" r="1.1" fill="#FDE68A" />
            <circle cx="48.5" cy="34.5" r="1.1" fill="#FDE68A" />
          </g>
        )}
      </g>
    </svg>
  );
}
