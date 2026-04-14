import { useWeather } from '@/contexts/WeatherContext';
import { GlassCard } from './GlassCard';
import { formatTime } from '@/lib/weatherUtils';
import { Sunrise, Sunset } from 'lucide-react';

export function SunriseSunset() {
  const { currentWeather: w } = useWeather();
  if (!w) return null;

  const now = w.dt;
  const rise = w.sys.sunrise;
  const set = w.sys.sunset;
  const dayLength = set - rise;
  const elapsed = Math.max(0, Math.min(now - rise, dayLength));
  const progress = dayLength > 0 ? elapsed / dayLength : 0;

  // SVG arc path
  const cx = 120, cy = 90, r = 70;
  const startAngle = Math.PI;
  const endAngle = 0;
  const currentAngle = startAngle - progress * Math.PI;
  const sunX = cx + r * Math.cos(currentAngle);
  const sunY = cy - r * Math.sin(currentAngle);

  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <GlassCard className="h-full" data-testid="sunrise-sunset">
      <h3 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-white/50 mb-2">
        Sunrise & Sunset
      </h3>
      <svg viewBox="0 0 240 110" className="w-full">
        {/* Background arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="currentColor"
          className="text-slate-300/30 dark:text-white/10"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Progress arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="url(#sunGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${progress * Math.PI * r} ${Math.PI * r}`}
        />
        {/* Sun glow */}
        {progress > 0 && progress < 1 && (
          <>
            <circle cx={sunX} cy={sunY} r="12" fill="rgba(251,191,36,0.2)" />
            <circle cx={sunX} cy={sunY} r="6" fill="#fbbf24" />
          </>
        )}
        {/* Horizon line */}
        <line x1={cx - r - 10} y1={cy} x2={cx + r + 10} y2={cy}
          stroke="currentColor" className="text-slate-300/20 dark:text-white/10" strokeWidth="1" />
        <defs>
          <linearGradient id="sunGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex justify-between mt-1">
        <div className="flex items-center gap-1.5">
          <Sunrise className="w-4 h-4 text-amber-500" strokeWidth={2.5} />
          <span className="text-xs font-medium text-slate-700 dark:text-white/70">{formatTime(rise, w.timezone)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Sunset className="w-4 h-4 text-orange-500" strokeWidth={2.5} />
          <span className="text-xs font-medium text-slate-700 dark:text-white/70">{formatTime(set, w.timezone)}</span>
        </div>
      </div>
    </GlassCard>
  );
}
