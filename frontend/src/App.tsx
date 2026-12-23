import { useState } from 'react'
import { FeatureList } from './modules/feature-list/FeatureList'
import { LiveMap } from './modules/live-map/LiveMap'
import { SideRail } from './modules/navigation/SideRail'
import type { Tab } from './modules/navigation/tabs'
import { ObjectivePage } from './modules/objective/ObjectivePage'
import { VehiclesPage } from './modules/vehicles/VehiclesPage'

function App() {
  const [tab, setTab] = useState<Tab>('objetivo')

  return (
    <div className="app">
      <SideRail active={tab} onSelect={setTab} />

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
