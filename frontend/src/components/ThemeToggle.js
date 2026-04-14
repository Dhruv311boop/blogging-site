import { useTheme } from '@/contexts/ThemeContext';
import { Sun, Moon, Monitor } from 'lucide-react';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  const label = theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System';

  return (
    <button
      onClick={toggleTheme}
      className="neu-button flex items-center gap-2 px-4 py-2.5 bg-white/40 dark:bg-black/30 text-sm font-medium text-slate-700 dark:text-white/80"
      data-testid="theme-toggle"
      aria-label={`Theme: ${label}`}
      title={`Theme: ${label}`}
    >
      <Icon className="w-4 h-4" strokeWidth={2.5} />
      <span className="hidden sm:inline text-xs">{label}</span>
    </button>
  );
}
