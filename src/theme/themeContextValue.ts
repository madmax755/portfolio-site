import { createContext } from 'react'
import type { ThemeId, ThemePreset } from './presets'

export type ThemeContextValue = {
  themeId: ThemeId
  preset: ThemePreset
  setThemeId: (id: ThemeId) => void
  nextTheme: () => void
  previousTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
