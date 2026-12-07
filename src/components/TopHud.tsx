import { useEffect, useState } from 'react';
import {
  fetchEnvironmentContext,
  getCurrentMealTime,
  getWeatherEmoji,
  type EnvironmentContextData,
} from '../utils/amapWeather';
import BrandIcon from './shared/BrandIcon';

interface TopHudProps {
  visible: boolean;
  onEnvLoaded?: (env: EnvironmentContextData) => void;
}

export default function TopHud({ visible, onEnvLoaded }: TopHudProps) {
  const [timeStr, setTimeStr] = useState<string>(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
  });

  const [envData, setEnvData] = useState<EnvironmentContextData>(() => {
    const { mealTime, label } = getCurrentMealTime();
    return {
      city: '定位中...',
      adcode: '110000',
      coords: null,
      weather: '晴',
      temperature: 20,
      tempTag: 'hot',
      mealTime,
      mealTimeLabel: label,
      isLiveApi: false,
    };
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(
        `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes()
        ).padStart(2, '0')}`
      );
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetchEnvironmentContext().then((data) => {
      if (!active) return;
      setEnvData(data);
      onEnvLoaded?.(data);
    });
    return () => {
      active = false;
    };
  }, [onEnvLoaded]);

  return (
    <header
      aria-hidden={!visible}
      className={`fixed top-0 inset-x-0 z-30 px-3 sm:px-5 lg:px-7 pt-3 sm:pt-4 lg:py-5 flex flex-col items-center gap-2 lg:flex-row lg:items-start lg:justify-between pointer-events-none transition-all duration-300 ${
        visible
          ? 'opacity-100 translate-y-0 visible'
          : 'opacity-0 -translate-y-5 invisible'
      }`}
    >
      {/* 正上方：一锤定食 Logo（窄屏置顶居中排布防重叠，lg 宽屏保持绝对居中） */}
      <div
        className={`order-1 lg:order-2 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:top-4 flex flex-col items-center ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="bg-[#fffbeb] border-[3px] lg:border-[3.5px] border-[#3b2314] shadow-[4px_4px_0px_#3b2314] lg:shadow-[5px_5px_0px_#3b2314] px-4 sm:px-5 lg:px-6 py-1.5 lg:py-2 rounded-2xl lg:rounded-3xl flex items-center gap-2 lg:gap-2.5">
          <BrandIcon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 shrink-0" />
          <span className="text-lg sm:text-xl lg:text-[28px] font-black tracking-wider text-[#3b2314] whitespace-nowrap">
            一锤定食
          </span>
        </div>
        <span className="hidden sm:inline-block mt-1 lg:mt-1.5 bg-[#3b2314] text-[#fff8eb] text-[10px] lg:text-[11px] font-extrabold px-2.5 lg:px-3 py-0.5 rounded-full tracking-widest whitespace-nowrap">
          BITE DECIDE
        </span>
      </div>

      {/* 地点、时间、天气手绘胶囊（窄屏紧贴 Logo 下方居中，lg 宽屏靠左上角） */}
      <div
        className={`order-2 lg:order-1 sketch-box inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:gap-2.5 lg:gap-3 px-3 sm:px-3.5 lg:px-4 py-1.5 lg:py-2.5 text-[12px] sm:text-[13px] lg:text-sm font-bold text-[#3b2314] max-w-[94vw] ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <span className="truncate max-w-[130px] sm:max-w-[170px]">
          📍 {envData.city}
        </span>
        <div className="w-0.5 h-3 bg-[#3b2314]/20 rounded" />
        <span className="font-mono">{timeStr}</span>
        <span className="bg-[#fde68a] border-2 border-[#3b2314] px-1.5 lg:px-2 py-0.5 rounded-lg text-[11px] lg:text-xs leading-none">
          {envData.mealTimeLabel}
        </span>
        <div className="w-0.5 h-3 bg-[#3b2314]/20 rounded" />
        <span className="whitespace-nowrap">
          {getWeatherEmoji(envData.weather)} {envData.weather}{' '}
          {envData.temperature}°C
        </span>
      </div>

      <div className="hidden lg:block lg:order-3 w-28" />
    </header>
  );
}
