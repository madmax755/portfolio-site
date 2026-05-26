import {
  applyThemeId,
  DEFAULT_THEME_ID,
  getNextThemeId,
  getPreviousThemeId,
  readStoredThemeId,
  type ThemeId,
} from './presets'

let themeIdSnapshot: ThemeId = DEFAULT_THEME_ID
const themeListeners = new Set<() => void>()

export function getThemeSnapshot(): ThemeId {
  return themeIdSnapshot
}

export function subscribeToTheme(onStoreChange: () => void): () => void {
  themeListeners.add(onStoreChange)
  return () => themeListeners.delete(onStoreChange)
}

export function publishTheme(id: ThemeId): void {
  themeIdSnapshot = id
  applyThemeId(id)
  themeListeners.forEach((listener) => listener())
}

export function cycleTheme(direction: 'next' | 'previous'): void {
  const nextId =
    direction === 'next'
      ? getNextThemeId(themeIdSnapshot)
      : getPreviousThemeId(themeIdSnapshot)
  publishTheme(nextId)
}

function initialiseTheme(): void {
  const id = readStoredThemeId()
  themeIdSnapshot = id
  applyThemeId(id)
}

initialiseTheme()
