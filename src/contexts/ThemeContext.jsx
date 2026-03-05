import { createContext, useContext, useState, useEffect } from 'react'

const THEMES = {
  brutalist: {
    id: 'brutalist',
    label: 'Neo-Brutalist',
    description: 'Bold, raw, high-contrast',
    preview: '#ff3333',
  },
  warmcraft: {
    id: 'warmcraft',
    label: 'Warm Craft',
    description: 'Earthy amber & brown',
    preview: '#B45309',
  },
  sketch: {
    id: 'sketch',
    label: 'Sketch',
    description: 'Hand-drawn grayscale',
    preview: '#606060',
  },
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('kst-theme') || 'brutalist')
  const [dark, setDark] = useState(() => localStorage.getItem('kst-dark') === 'true')

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    if (dark) root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('kst-theme', theme)
    localStorage.setItem('kst-dark', String(dark))
  }, [theme, dark])

  const toggleDark = () => setDark(d => !d)

  return (
    <ThemeContext.Provider value={{ theme, setTheme, dark, toggleDark, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
