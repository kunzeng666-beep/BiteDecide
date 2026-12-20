import SceneFoodSticker from '../illustrations/SceneFoodStickers';

/**
 * 扭蛋机精品展台背景：
 * 延续「一锤定食」暖奶油波点纸面与柔光画廊建筑美学，
 * 四周外缘点缀 6 枚扭蛋机专属 2D 手绘异形美食贴纸（波霸奶茶、三文鱼寿司、鲷鱼烧、甜甜圈、三色团子、披萨角），
 * 与首页、美食主理人互不重复，搭配宽幅暖光展龛与极简胡桃木展台承托前景。
 */
export default function GachaShopBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
    >
      {/* 1. 柔和奶油桃杏渐变壁面 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #FFFBF4 0%, #FFF2E4 62%, #FCE6D2 100%)',
        }}
      />

      {/* 2. 呼应首页与官网延展区的细腻暖系波点肌理 */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(239, 91, 68, 0.11) 1.5px, transparent 1.5px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* 3. 柔和顶部环境暖光晕 */}
      <div
        className="absolute left-1/2 top-0 -translate-x-1/2 w-[min(96vw,960px)] h-[360px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(254, 243, 199, 0.72) 0%, rgba(254, 243, 199, 0) 74%)',
        }}
      />

      {/* 4. 宽幅画廊柔和边框线（托起双栏互动区，避免视觉飘散） */}
      <div
        className="hidden lg:block absolute left-1/2 bottom-[112px] -translate-x-1/2 w-[min(92vw,1080px)] h-[min(78dvh,620px)] rounded-t-[48px] border border-[#3b2314]/[0.07]"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 253, 249, 0.62) 0%, rgba(255, 248, 235, 0.34) 68%, rgba(255, 248, 235, 0) 100%)',
        }}
      />

      {/* 5. 低存在感海报风大水印，呼应首页视觉语言 */}
      <div className="absolute inset-x-0 bottom-[118px] sm:bottom-[136px] flex justify-between px-6 md:px-12 overflow-hidden">
        <span className="text-[76px] sm:text-[112px] xl:text-[152px] font-black leading-none tracking-tighter text-[#ef5b44]/[0.055]">
          GACHA
        </span>
        <span className="hidden md:inline text-[112px] xl:text-[152px] font-black leading-none tracking-tighter text-[#f59e0b]/[0.06]">
          BITE
        </span>
      </div>

      {/* 6. 四周外缘错落点缀的扭蛋机专属 6 枚新美食贴纸（避开左上角返回键与中央主舞台） */}
      <div className="hidden lg:block absolute top-[21%] left-[2.2%] xl:left-[3.8%] -rotate-10 opacity-85">
        <SceneFoodSticker
          variant="boba"
          className="w-16 h-16 xl:w-[76px] xl:h-[76px]"
        />
      </div>
      <div className="hidden xl:block absolute top-[53%] left-[1.6%] rotate-8 opacity-80">
        <SceneFoodSticker variant="sushi" className="w-[70px] h-[70px]" />
      </div>
      <div className="hidden lg:block absolute bottom-[140px] left-[4%] xl:left-[6.5%] -rotate-6 opacity-85">
        <SceneFoodSticker
          variant="taiyaki"
          className="w-[64px] h-[64px] xl:w-[72px] xl:h-[72px]"
        />
      </div>

      <div className="hidden lg:block absolute top-[11%] right-[3.2%] xl:right-[4.8%] rotate-10 opacity-85">
        <SceneFoodSticker
          variant="donut"
          className="w-16 h-16 xl:w-[74px] xl:h-[74px]"
        />
      </div>
      <div className="hidden xl:block absolute top-[45%] right-[1.8%] -rotate-8 opacity-80">
        <SceneFoodSticker variant="dango" className="w-[70px] h-[70px]" />
      </div>
      <div className="hidden lg:block absolute bottom-[138px] right-[4%] xl:right-[6.5%] rotate-6 opacity-85">
        <SceneFoodSticker
          variant="pizza"
          className="w-[64px] h-[64px] xl:w-[72px] xl:h-[72px]"
        />
      </div>

      {/* 7. 极克制的星芒细节点缀 */}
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

      {/* 8. 底部极简温润原木展台 */}
      <div className="absolute bottom-0 inset-x-0 h-[108px] sm:h-[126px] flex flex-col">
        <div
          className="w-full h-[26px] sm:h-[30px] relative"
          style={{
            background:
              'linear-gradient(180deg, #FDF4E3 0%, #F5DFC0 100%)',
            borderTop: '1.5px solid rgba(59, 35, 20, 0.16)',
            borderBottom: '1.5px solid rgba(59, 35, 20, 0.14)',
          }}
        >
          <div className="w-full h-[2px] bg-white/75" />
        </div>

        <div
          className="flex-1 w-full relative"
          style={{
            background:
              'linear-gradient(180deg, #EED6B7 0%, #E5C69E 100%)',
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
