import { useState } from 'react'
import { FeatureList } from './features/feature-list/FeatureList'
import { LiveMap } from './features/live-map/LiveMap'
import { ObjectivePage } from './features/objective/ObjectivePage'
import { VehiclesPage } from './features/vehicles/VehiclesPage'

const TABS = [
  { id: 'objetivo', label: 'Objetivo' },
  { id: 'cadastro', label: 'Cadastro' },
  { id: 'mapa', label: 'Mapa ao vivo' },
  { id: 'funcionalidades', label: 'Funcionalidades' },
] as const

type Tab = (typeof TABS)[number]['id']

function App() {
  const [tab, setTab] = useState<Tab>('objetivo')

  return (
    <div className="app">
      <header className="bar">
        <span className="brand">Rastreamento de frota</span>
        <nav className="tabs">
          {TABS.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {tab === 'objetivo' && <ObjectivePage onRegister={() => setTab('cadastro')} />}
        {tab === 'cadastro' && <VehiclesPage />}
        {tab === 'mapa' && <LiveMap />}
        {tab === 'funcionalidades' && <FeatureList />}
      </main>
    </div>
  )
}

export default App
