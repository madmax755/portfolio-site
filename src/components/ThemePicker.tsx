import { ChevronLeft, ChevronRight, Palette } from 'lucide-react'
import { THEME_PRESETS } from '../theme/presets'
import { useTheme } from '../theme/useTheme'

function ThemePicker() {
  const { themeId, preset, setThemeId, nextTheme, previousTheme } = useTheme()

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2"
      role="region"
      aria-label="Colour theme"
    >
      <div className="flex items-stretch border-2 border-cream/20 bg-panel/95 backdrop-blur-sm shadow-[6px_6px_0_rgba(0,0,0,0.5)]">
        <button
          type="button"
          onClick={previousTheme}
          className="px-2.5 py-2.5 text-cream/70 hover:text-electric hover:bg-panel-bright border-r-2 border-cream/15 transition-colors"
          aria-label="Previous colour theme"
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>

        <div className="flex min-w-[9.5rem] flex-col justify-center px-3 py-2">
          <span className="flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-electric">
            <Palette size={12} strokeWidth={2.5} aria-hidden />
            Theme
          </span>
          <span className="font-display text-xs font-bold uppercase tracking-wide text-cream">
            {preset.label}
          </span>
        </div>

        <button
          type="button"
          onClick={nextTheme}
          className="px-2.5 py-2.5 text-cream/70 hover:text-hot hover:bg-panel-bright border-l-2 border-cream/15 transition-colors"
          aria-label="Next colour theme"
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>
      </div>

      <div
        className="flex flex-wrap justify-end gap-1.5 max-w-[min(100vw-2rem,20rem)]"
        role="listbox"
        aria-label="Theme presets"
      >
        {THEME_PRESETS.map((entry) => {
          const isActive = entry.id === themeId
          return (
            <button
              key={entry.id}
              type="button"
              role="option"
              aria-selected={isActive}
              title={entry.description}
              onClick={() => setThemeId(entry.id)}
              className={`font-display text-[10px] font-bold uppercase tracking-[0.12em] px-2 py-1 border-2 transition-colors ${
                isActive
                  ? 'border-electric bg-electric text-ink'
                  : 'border-cream/20 bg-panel/90 text-cream/65 hover:border-hot/60 hover:text-cream'
              }`}
            >
              {entry.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default ThemePicker
