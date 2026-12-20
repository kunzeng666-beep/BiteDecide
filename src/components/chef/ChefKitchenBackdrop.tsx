import SceneFoodSticker from '../illustrations/SceneFoodStickers';

/**
 * 美食主理人精品展台背景：
 * 与扭蛋机展台（GachaShopBackdrop）采用同一套画廊视觉语言——
 * 暖奶油琥珀波点壁面 + 宽幅柔光画廊框 + 极简原木展台，
 * 四周外缘点缀 6 枚主理人专属 2D 手绘异形美食贴纸（小笼包、咖喱饭、煲仔饭、牛排、可颂、番茄浓汤）。
 */
export default function ChefKitchenBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
    >
      {/* 1. 柔和奶油蜂蜜渐变壁面（与首页左侧暖黄基调呼应） */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #FFFDF7 0%, #FFF6E2 62%, #FDEAC4 100%)',
        }}
      />

      {/* 2. 细腻暖琥珀波点纸面肌理 */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(245, 158, 11, 0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* 3. 柔和顶部环境暖光晕 */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[min(96vw,960px)] h-[360px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(254, 243, 199, 0.8) 0%, rgba(254, 243, 199, 0) 74%)',
        }}
      />

      {/* 4. 与扭蛋机展台同款宽幅画廊柔和边框 */}
      <div
        className="hidden lg:block absolute left-1/2 bottom-[112px] -translate-x-1/2 w-[min(92vw,1080px)] h-[min(78dvh,620px)] rounded-t-[48px] border border-[#3b2314]/[0.07]"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 253, 249, 0.64) 0%, rgba(255, 248, 235, 0.34) 68%, rgba(255, 248, 235, 0) 100%)',
        }}
      />

      {/* 5. 低存在感海报风大水印 */}
      <div className="absolute inset-x-0 bottom-[118px] sm:bottom-[136px] flex justify-between px-6 md:px-12 overflow-hidden">
        <span className="text-[76px] sm:text-[112px] xl:text-[152px] font-black leading-none tracking-tighter text-[#f59e0b]/[0.065]">
          KITCHEN
        </span>
        <span className="hidden md:inline text-[112px] xl:text-[152px] font-black leading-none tracking-tighter text-[#ef5b44]/[0.05]">
          CHEF
        </span>
      </div>

      {/* 6. 四周外缘错落点缀的主理人专属 6 枚新美食贴纸（与首页、扭蛋机均不重复） */}
      <div className="hidden lg:block absolute top-[21%] left-[2.2%] xl:left-[3.8%] -rotate-10 opacity-85">
        <SceneFoodSticker
          variant="steamer"
          className="w-16 h-16 xl:w-[76px] xl:h-[76px]"
        />
      </div>
      <div className="hidden xl:block absolute top-[53%] left-[1.6%] rotate-8 opacity-80">
        <SceneFoodSticker variant="curry" className="w-[70px] h-[70px]" />
      </div>
      <div className="hidden lg:block absolute bottom-[140px] left-[4%] xl:left-[6.5%] -rotate-6 opacity-85">
        <SceneFoodSticker
          variant="claypot"
          className="w-[64px] h-[64px] xl:w-[72px] xl:h-[72px]"
        />
      </div>

      <div className="hidden lg:block absolute top-[11%] right-[3.2%] xl:right-[4.8%] rotate-10 opacity-85">
        <SceneFoodSticker
          variant="croissant"
          className="w-16 h-16 xl:w-[74px] xl:h-[74px]"
        />
      </div>
      <div className="hidden xl:block absolute top-[45%] right-[1.8%] -rotate-8 opacity-80">
        <SceneFoodSticker variant="steak" className="w-[70px] h-[70px]" />
      </div>
      <div className="hidden lg:block absolute bottom-[138px] right-[4%] xl:right-[6.5%] rotate-6 opacity-85">
        <SceneFoodSticker
          variant="soup"
          className="w-[64px] h-[64px] xl:w-[72px] xl:h-[72px]"
        />
      </div>

      {/* 7. 同款极克制星芒几何点缀 */}
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden lg:block absolute inset-0 w-full h-full opacity-45"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M210 132 L214 144 L226 148 L214 152 L210 164 L206 152 L194 148 L206 144 Z"
          fill="#F59E0B"
        />
        <circle cx="240" cy="118" r="3.5" fill="#EF5B44" opacity="0.65" />
        <path
          d="M1230 148 L1233.5 158 L1243.5 161.5 L1233.5 165 L1230 175 L1226.5 165 L1216.5 161.5 L1226.5 158 Z"
          fill="#EF5B44"
          opacity="0.7"
        />
        <circle cx="1198" cy="132" r="3.5" fill="#F59E0B" opacity="0.75" />
      </svg>

      {/* 8. 与扭蛋机完全统一的底部极简温润原木展台 */}
      <div className="absolute bottom-0 inset-x-0 h-[108px] sm:h-[126px] flex flex-col">
        <div
          className="w-full h-[26px] sm:h-[30px] relative"
          style={{
            background: 'linear-gradient(180deg, #FDF5E4 0%, #F5E1C2 100%)',
            borderTop: '1.5px solid rgba(59, 35, 20, 0.16)',
            borderBottom: '1.5px solid rgba(59, 35, 20, 0.14)',
          }}
        >
          <div className="w-full h-[2px] bg-white/75" />
        </div>

        <div
          className="flex-1 w-full relative"
          style={{
            background: 'linear-gradient(180deg, #EED8B8 0%, #E5C89F 100%)',
          }}
        >
          <div
            className="w-full h-3.5"
            style={{
              background:
                'linear-gradient(180deg, rgba(59, 35, 20, 0.08) 0%, rgba(59, 35, 20, 0) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
