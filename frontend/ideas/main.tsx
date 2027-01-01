/* eslint-disable react-refresh/only-export-components */
// Prévia do front novo. Não faz parte do app: é o modelo para levar para o src depois.
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Cobalto } from './Cobalto'
import { Pagina } from './Pagina'
import './ideas.css'

export type Screen = 'hoje' | 'mapa' | 'frota'
type Page = 'inicio' | Screen

const read = (): Page => {
  const hash = location.hash.slice(1)
  return hash === 'hoje' || hash === 'mapa' || hash === 'frota' ? hash : 'inicio'
}

/** O painel foi desenhado em 1440 × 900; aqui ele ocupa a janela toda, sem tarjas. */
const fit = () => {
  const k = Math.min(innerWidth / 1440, innerHeight / 900)
  return { width: innerWidth / k, height: innerHeight / k, transform: `scale(${k})` }
}

function App() {
  const [page, setPage] = useState(read)
  const [canvas, setCanvas] = useState(fit)

  const show = (next: Page) => {
    const entering = page === 'inicio'
    history.pushState(null, '', next === 'inicio' ? location.pathname : `#${next}`)
    const apply = () => setPage(next)
    if (!document.startViewTransition) return apply()
    if (entering) document.documentElement.dataset.enter = ''
    document.startViewTransition(() => flushSync(apply)).finished.finally(() => delete document.documentElement.dataset.enter)
  }

  useEffect(() => {
    const resize = () => setCanvas(fit())
    const back = () => setPage(read())
    addEventListener('resize', resize)
    addEventListener('popstate', back)
    return () => {
      removeEventListener('resize', resize)
      removeEventListener('popstate', back)
    }
  }, [])

  if (page === 'inicio') return <Pagina open={(screen = 'hoje') => show(screen)} />

  return (
    <div className="canvas" style={canvas}>
      <Cobalto screen={page} go={show} home={() => show('inicio')} />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
