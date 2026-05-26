export type ThemeId = 'violet-rose' | 'neon' | 'ember' | 'arctic' | 'forest'

export type ThemePreset = {
  id: ThemeId
  label: string
  description: string
}

export const DEFAULT_THEME_ID: ThemeId = 'violet-rose'

export const THEME_STORAGE_KEY = 'portfolio-theme-id'

export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'violet-rose',
    label: 'Violet Rose',
    description: 'Plum base, periwinkle and coral pink',
  },
  {
    id: 'neon',
    label: 'Neon',
    description: 'Cyberpunk cyan and magenta',
  },
  {
    id: 'ember',
    label: 'Ember',
    description: 'Warm charcoal with gold and tangerine',
  },
  {
    id: 'arctic',
    label: 'Arctic',
    description: 'Cool slate with ice blue and salmon',
  },
  {
    id: 'forest',
    label: 'Forest',
    description: 'Deep green with sage and amber',
  },
] as const

export function isThemeId(value: string | null): value is ThemeId {
  return THEME_PRESETS.some((preset) => preset.id === value)
}

export function getThemePreset(id: ThemeId): ThemePreset {
  const preset = THEME_PRESETS.find((entry) => entry.id === id)
  if (!preset) {
    throw new Error(`Unknown theme id: ${id}`)
  }
  return preset
}

export function getNextThemeId(current: ThemeId): ThemeId {
  const index = THEME_PRESETS.findIndex((preset) => preset.id === current)
  const nextIndex = (index + 1) % THEME_PRESETS.length
  return THEME_PRESETS[nextIndex].id
}

export function getPreviousThemeId(current: ThemeId): ThemeId {
  const index = THEME_PRESETS.findIndex((preset) => preset.id === current)
  const previousIndex = (index - 1 + THEME_PRESETS.length) % THEME_PRESETS.length
  return THEME_PRESETS[previousIndex].id
}

export function readStoredThemeId(): ThemeId {
  if (typeof window === 'undefined') {
    return DEFAULT_THEME_ID
  }
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return isThemeId(stored) ? stored : DEFAULT_THEME_ID
}

export function applyThemeId(id: ThemeId): void {
  document.documentElement.dataset.theme = id
  localStorage.setItem(THEME_STORAGE_KEY, id)
}
