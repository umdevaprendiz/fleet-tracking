import { useState } from 'react'
import { CityMap, type Live, type Palette } from './CityMap'
import { ALERTS, countBy, FLEET, Num, order, Sign, STATUS, Truck3D } from './shared'
import type { Screen } from './main'

const MAP: Palette = {
  land: '#e8edff', building: '#cfd8fb', park: '#d2e6f3', water: '#a6b9ff', street: '#ffffff',
  highway: '#ffffff', edge: '#c3cef6', route: '#1f35e0', text: '#3c4a8c', halo: '#ffffff',
}

export function Cobalto({ screen, go, home }: { screen: Screen; go: (s: Screen) => void; home: () => void }) {
  const [live, setLive] = useState<Live>({ speed: 54, km: 38.4 })
  const over = live.speed > 60
  const truck = FLEET[0]

  return (
    <div className={screen === 'mapa' && over ? 'cobalto over' : 'cobalto'}>
      <aside>
        <button className="brand" onClick={home}>frota</button>
        <nav>
          {(['hoje', 'mapa', 'frota'] as Screen[]).map((s) => (
            <button key={s} className={s === screen ? 'on' : ''} onClick={() => go(s)}>
              {{ hoje: 'Hoje', mapa: 'Ao vivo', frota: 'Frota' }[s]}
              {s === screen && <i />}
            </button>
          ))}
        </nav>

        {screen === 'hoje' && (
          <div className="block">
            <div className="giant"><Num value={countBy('mov')} ms={1400} /></div>
            <p className="lead">caminhões rodando agora, de {FLEET.length} cadastrados</p>
            {ALERTS.map((a, i) => (
              <button className="alert rise" style={order(i + 3)} key={a.who} onClick={() => go('mapa')}>
                <span><strong>{a.title}</strong><small>{a.who}, {a.detail}</small></span>
                <time>{a.at}</time>
              </button>
            ))}
          </div>
        )}

        {screen === 'mapa' && (
          <div className="block">
            <div className="giant"><Num value={live.speed} ms={240} /></div>
            <p className="lead">{over ? 'km/h, acima do limite' : 'km/h'}</p>
            <div className="who">
              <Sign value={60} size={84} />
              <div><strong>{truck.plate}</strong><span>{truck.model}, {live.km.toFixed(1).replace('.', ',')} km hoje</span></div>
            </div>
          </div>
        )}

        {screen === 'frota' && (
          <div className="block">
            <div className="giant"><Num value={FLEET.length} ms={1400} /></div>
            <p className="lead">caminhões na sua frota</p>
            <button className="yellow">Cadastrar caminhão</button>
          </div>
        )}
      </aside>

      <main>
        {screen === 'hoje' && <CityMap key="hoje" palette={MAP} mode="overview" />}
        {screen === 'mapa' && <CityMap key="mapa" palette={MAP} mode="follow" onLive={setLive} />}
        {screen === 'frota' && (
          <div className="list">
            {FLEET.map((v, i) => (
              <article key={v.plate} style={order(i)} className={v.speed > v.limit ? 'rise hot' : 'rise'} onClick={() => go('mapa')}>
                <Truck3D shape={v.shape} width={224} cab={v.cab} />
                <div className="name"><strong>{v.plate}</strong><span>{v.model}</span></div>
                <span className="status">{STATUS[v.status][0]}</span>
                <div className="speed"><b>{v.speed}</b><span>km/h</span></div>
              </article>
            ))}
          </div>
        )}
      </main>

      {screen !== 'frota' && (
        <div className="seam" key={screen}><Truck3D shape={screen === 'hoje' ? 'carreta-bau' : truck.shape} width={450} cab="#ffc400" cargo="#ffffff" angle={16} /></div>
      )}
    </div>
  )
}
