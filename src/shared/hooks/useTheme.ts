'use client'

import { useState, useEffect, useCallback } from 'react'

// The stored preference: 'system' follows the OS setting and stays in
// sync if it changes while the app is open; 'light'/'dark' pin it.
export type ThemePreference = 'light' | 'dark' | 'system'
type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'runmind-theme'

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark() ? 'dark' : 'light'
  return preference
}

function applyResolvedTheme(resolved: ResolvedTheme) {
  document.documentElement.classList.toggle('dark', resolved === 'dark')
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>('system')
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('dark')
  const [mounted, setMounted] = useState(false)

  // Mirrors the inline anti-flash script in layout.tsx, which already
  // applied the right class before hydration -- this just brings React's
  // own state in sync with what's already on the page.
  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem(STORAGE_KEY) as ThemePreference | null
    const initial = stored === 'light' || stored === 'dark' ? stored : 'system'
    setPreference(initial)
    setResolvedTheme(resolveTheme(initial))
  }, [])

  // While following the OS setting, keep reacting to it live (e.g. the
  // system switches to dark at sunset while the tab is open).
  useEffect(() => {
    if (!mounted || preference !== 'system') return

    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      const next = systemPrefersDark() ? 'dark' : 'light'
      setResolvedTheme(next)
      applyResolvedTheme(next)
    }
    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [mounted, preference])

  const setTheme = useCallback((next: ThemePreference) => {
    setPreference(next)
    localStorage.setItem(STORAGE_KEY, next)
    const resolved = resolveTheme(next)
    setResolvedTheme(resolved)
    applyResolvedTheme(resolved)
  }, [])

  return { preference, resolvedTheme, setTheme, mounted }
}
