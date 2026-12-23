import { TABS, type Tab } from './tabs'
import './side-rail.css'

type Props = {
  active: Tab
  onSelect: (tab: Tab) => void
}

export function SideRail({ active, onSelect }: Props) {
  return (
    <header className="rail">
      <span className="rail-brand">Rastreamento de frota</span>
      <nav className="rail-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button type="button" key={id} aria-current={id === active ? 'page' : undefined} onClick={() => onSelect(id)}>
            <Icon size={18} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
    </header>
  )
}
