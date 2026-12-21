import { useState } from 'react'
import { FeatureList } from './features/feature-list/FeatureList'
import { HowItWorks } from './features/how-it-works/HowItWorks'
import { LiveMap } from './features/live-map/LiveMap'

const TABS = [
  { id: 'como', label: 'Como funciona' },
  { id: 'funcionalidades', label: 'Funcionalidades' },
  { id: 'ao-vivo', label: 'Mapa ao vivo' },
] as const

type Tab = (typeof TABS)[number]['id']

function App() {
  const [tab, setTab] = useState<Tab>('como')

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
        {tab === 'como' && <HowItWorks />}
        {tab === 'funcionalidades' && <FeatureList />}
        {tab === 'ao-vivo' && <LiveMap />}
      </main>
    </div>
  )
}

export default App
