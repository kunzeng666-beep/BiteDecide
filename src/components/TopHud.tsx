import { useEffect, useState } from 'react';
import {
  fetchEnvironmentContext,
  getCurrentMealTime,
  type EnvironmentContextData,
} from '../utils/amapWeather';
import { PinIcon, WeatherIcon } from './shared/AppIcons';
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
      className={`fixed top-0 inset-x-0 z-30 px-3 sm:px-5 lg:px-7 pt-3 sm:pt-4 lg:py-5 flex flex-col items-center gap-2 lg:flex-row lg:items-start lg:justify-between pointer-events-none transition-all ${
        visible
          ? 'duration-250 opacity-100 translate-y-0 visible'
          : 'duration-120 opacity-0 -translate-y-4 invisible'
      }`}
    >
      {/* 正上方：一锤定食无框杂志感字标（去粗框去硬影，柔和半透明护底自然跨过分屏中线） */}
      <div
        className={`order-1 lg:order-2 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:top-3.5 flex flex-col items-center ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="px-4 sm:px-5 lg:px-6 py-1 lg:py-1.5 rounded-full bg-[#fffdf8]/95 shadow-[0_6px_22px_rgba(59,35,20,0.06)] flex items-center gap-2 lg:gap-2.5">
          <BrandIcon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 shrink-0" />
          <span className="text-lg sm:text-xl lg:text-[26px] font-black tracking-wider text-[#3b2314] whitespace-nowrap">
            一锤定食
          </span>
        </div>
        <span className="hidden sm:inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#fffdf8]/92 text-[10px] lg:text-[10.5px] font-black text-[#8c6239] tracking-[0.24em] whitespace-nowrap">
          BITE DECIDE
        </span>
      </div>

      {/* 地点、时间、天气扁平轻状态条（只读信息态：极淡细边、无硬投影，绝不伪装按钮） */}
      <div
        className={`order-2 lg:order-1 static-pill bg-[#fffdf9]/94 shadow-[0_4px_14px_rgba(59,35,20,0.05)] inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:gap-2.5 lg:gap-3 px-3.5 sm:px-4 py-1.5 lg:py-2 text-[12px] sm:text-[13px] font-bold text-[#5c3a21] max-w-[94vw] ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <span className="inline-flex items-center gap-1 max-w-[140px] sm:max-w-[180px]">
          <PinIcon className="w-3.5 h-3.5 lg:w-4 lg:h-4 shrink-0" />
          <span className="truncate">{envData.city}</span>
        </span>
        <div className="w-px h-3 bg-[#3b2314]/15" />
        <span className="font-mono text-[#3b2314]">{timeStr}</span>
        <span className="bg-[#fde68a]/80 text-[#78350f] px-2 py-0.5 rounded-full text-[11px] font-extrabold leading-none">
          {envData.mealTimeLabel}
        </span>
        <div className="w-px h-3 bg-[#3b2314]/15" />
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <WeatherIcon
            weather={envData.weather}
            className="w-4 h-4 lg:w-[18px] lg:h-[18px] shrink-0"
          />
          <span>
            {envData.weather} {envData.temperature}°C
          </span>
        </span>
      </div>

      <div className="hidden lg:block lg:order-3 w-28" />
    </header>
  );
}
