import type { Theme } from './themes'
import './themes-ui.css'

type Props = {
  theme: Theme
  total: number
  onStep: (delta: number) => void
  onOpenGallery: () => void
}

export function ThemeSwitcher({ theme, total, onStep, onOpenGallery }: Props) {
  return (
    <nav className="switcher" aria-label="Trocar de opção">
      <button type="button" onClick={() => onStep(-1)} aria-label="Opção anterior">
        ◀
      </button>
      <span>
        <b>
          {Number(theme.id)}/{total}
        </b>{' '}
        {theme.name}
      </span>
      <button type="button" onClick={() => onStep(1)} aria-label="Próxima opção">
        ▶
      </button>
      <button type="button" className="all" onClick={onOpenGallery}>
        Ver as {total}
      </button>
    </nav>
  )
}
