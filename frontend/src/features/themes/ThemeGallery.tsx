import { THEMES } from './themes'
import './themes-ui.css'

const BLOCKS = ['hero', 'goals', 'map', 'feed', 'alerts', 'flow']

type Props = {
  selected: string
  onPick: (id: string) => void
}

export function ThemeGallery({ selected, onPick }: Props) {
  return (
    <div className="gallery">
      <h1>Escolha o front</h1>
      <p className="muted">
        A miniatura mostra onde fica cada bloco. O quadro colorido é o mapa. Clique para abrir.
      </p>
      <div className="options">
        {THEMES.map((theme) => (
          <button
            type="button"
            key={theme.id}
            className="option"
            data-theme={theme.id}
            aria-pressed={theme.id === selected}
            onClick={() => onPick(theme.id)}
          >
            <span className="thumb" data-full-map={theme.fullMap ?? false}>
              {BLOCKS.map((block) => (
                <span key={block} className={`t t-${block}`} style={{ gridArea: block }} />
              ))}
            </span>
            <strong>
              {Number(theme.id)}. {theme.name}
            </strong>
            <small>{theme.summary}</small>
          </button>
        ))}
      </div>
    </div>
  )
}
