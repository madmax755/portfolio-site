import {
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { DEFAULT_THEME_ID, getThemePreset, type ThemeId } from './presets'
import { ThemeContext, type ThemeContextValue } from './themeContextValue'
import {
  cycleTheme,
  getThemeSnapshot,
  publishTheme,
  subscribeToTheme,
} from './themeStore'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themeId = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, () => DEFAULT_THEME_ID)

  const setThemeId = useCallback((id: ThemeId) => {
    publishTheme(id)
  }, [])

  const nextTheme = useCallback(() => {
    cycleTheme('next')
  }, [])

  const previousTheme = useCallback(() => {
    cycleTheme('previous')
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      preset: getThemePreset(themeId),
      setThemeId,
      nextTheme,
      previousTheme,
    }),
    [themeId, setThemeId, nextTheme, previousTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
