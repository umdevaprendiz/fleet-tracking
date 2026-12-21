import { useCallback, useEffect, useState } from 'react'
import { THEMES } from './themes'

const KEY = 'fleet-theme'

function initialTheme() {
  const fromUrl = new URLSearchParams(window.location.search).get('v')
  const wanted = (fromUrl ?? localStorage.getItem(KEY) ?? '01').padStart(2, '0')
  return THEMES.some((theme) => theme.id === wanted) ? wanted : '01'
}

/** Guarda a opção escolhida na URL (?v=07) e no navegador. Setas ← → trocam. */
export function useThemeSelection() {
  const [themeId, setThemeId] = useState(initialTheme)

  const step = useCallback((delta: number) => {
    setThemeId((current) => {
      const index = THEMES.findIndex((theme) => theme.id === current)
      return THEMES[(index + delta + THEMES.length) % THEMES.length].id
    })
  }, [])

  useEffect(() => {
    localStorage.setItem(KEY, themeId)
    const url = new URL(window.location.href)
    url.searchParams.set('v', themeId)
    window.history.replaceState(null, '', url)
  }, [themeId])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step])

  const theme = THEMES.find((item) => item.id === themeId) ?? THEMES[0]
  return { theme, select: setThemeId, step }
}
