import { useWeather } from '@/contexts/WeatherContext';
import { GlassCard } from './GlassCard';
import { convertTemp, tempUnit, getWindDirection } from '@/lib/weatherUtils';
import { Droplets, Wind, Gauge, Eye } from 'lucide-react';

export function MetricTiles() {
  const { currentWeather: w, unit } = useWeather();
  if (!w) return null;

  const tiles = [
    {
      label: 'Humidity',
      value: `${w.main.humidity}%`,
      icon: Droplets,
      color: 'text-blue-400',
    },
    {
      label: 'Wind',
      value: `${unit === 'imperial' ? Math.round(w.wind.speed * 2.237) : Math.round(w.wind.speed * 3.6)} ${unit === 'imperial' ? 'mph' : 'km/h'}`,
      sub: getWindDirection(w.wind.deg),
      icon: Wind,
      color: 'text-teal-400',
    },
    {
      label: 'Pressure',
      value: `${w.main.pressure}`,
      sub: 'hPa',
      icon: Gauge,
      color: 'text-violet-400',
    },
    {
      label: 'Visibility',
      value: `${(w.visibility / 1000).toFixed(1)}`,
      sub: 'km',
      icon: Eye,
      color: 'text-emerald-400',
    },
  ];

  return (
    <>
      {tiles.map((t, i) => (
        <div key={t.label} className={`opacity-0 animate-fade-up stagger-${i + 5}`}>
          <GlassCard className="h-full" data-testid={`metric-${t.label.toLowerCase()}`}>
            <div className="flex items-start justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-white/50">
                {t.label}
              </span>
              <t.icon className={`w-5 h-5 ${t.color}`} strokeWidth={2.5} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-heading font-semibold text-slate-900 dark:text-white">
                {t.value}
              </span>
              {t.sub && (
                <span className="text-sm text-slate-400 dark:text-white/40">{t.sub}</span>
              )}
            </div>
          </GlassCard>
        </div>
      ))}
    </>
  );
}
