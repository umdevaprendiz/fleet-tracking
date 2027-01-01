import { Bell, Search } from 'lucide-react'
import { useState } from 'react'
import { CityMap, type Live, type Palette } from './CityMap'
import { ALERTS, countBy, Dot, FLEET, Num, order, Sign, Truck3D } from './shared'
import type { Screen } from './main'

const MAP: Palette = {
  land: '#f2f3f1', building: '#dcdfdd', park: '#cbe8c0', water: '#a5d3f7', street: '#ffffff',
  highway: '#ffd978', edge: '#d3d7d5', route: '#ff4f00', text: '#5d6468', halo: '#ffffff',
}

export function Palco({ screen, go }: { screen: Screen; go: (s: Screen) => void }) {
  const [live, setLive] = useState<Live>({ speed: 54, km: 38.4 })
  const over = live.speed > 60
  const truck = FLEET[0]

  return (
    <div className="palco">
      {screen === 'hoje' && <CityMap key="hoje" palette={MAP} mode="overview" padding={{ left: 440 }} />}
      {screen !== 'hoje' && <CityMap key={screen} palette={MAP} mode="follow" padding={{ bottom: 120 }} onLive={setLive} />}

      <header>
        <b className="brand">frota</b>
        <nav>
          {(['hoje', 'mapa', 'frota'] as Screen[]).map((s) => (
            <button key={s} className={s === screen ? 'on' : ''} onClick={() => go(s)}>
              {{ hoje: 'Hoje', mapa: 'Ao vivo', frota: 'Caminhões' }[s]}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button className="search"><Search size={17} />Buscar placa<kbd>Ctrl K</kbd></button>
          <button className="bell" aria-label="3 avisos abertos"><Bell size={19} /><i>3</i></button>
        </div>
      </header>

      {screen === 'hoje' && (
        <aside>
          <h1><b><Num value={countBy('mov')} ms={1300} /></b> caminhões<br />na estrada agora</h1>
          <div className="tally">
            <span><b>{countBy('espera')}</b>esperando</span>
            <span><b>{countBy('parado')}</b>parado</span>
            <span><b>{countBy('sinal')}</b>sem sinal</span>
          </div>
          <h2>Precisam de você</h2>
          {ALERTS.map((a, i) => (
            <button className="alert rise" style={order(i + 5)} key={a.who} onClick={() => go('mapa')}>
              <i style={{ background: a.color }} />
              <span><strong>{a.title}</strong><small>{a.who}, {a.detail}</small></span>
              <time>{a.at}</time>
            </button>
          ))}
        </aside>
      )}

      {screen === 'mapa' && (
        <div className={over ? 'dock over' : 'dock'}>
          <div className="dock-truck"><Truck3D shape={truck.shape} width={190} cab={truck.cab} angle={20} /></div>
          <div className="dock-id">
            <strong>{truck.plate}</strong>
            <span>{truck.model}</span>
            <span className="state">{over ? 'Acima do limite' : 'Em movimento'}</span>
          </div>
          <div className="dock-speed"><b><Num value={live.speed} ms={240} /></b><span>km/h</span></div>
          <Sign value={60} />
          <div className="dock-km"><b>{live.km.toFixed(1).replace('.', ',')}</b><span>km hoje</span></div>
          <button>Ver trajeto</button>
        </div>
      )}

      {screen === 'frota' && (
        <section className="sheet">
          <div className="sheet-head"><h1>Seus caminhões</h1><button className="solid">Novo caminhão</button></div>
          <div className="tiles">
            {FLEET.map((v, i) => (
              <article className="rise" style={order(i)} key={v.plate} onClick={() => go('mapa')}>
                <Truck3D shape={v.shape} width={346} cab={v.cab} />
                <div className="tile-foot">
                  <div><strong>{v.plate}</strong><Dot status={v.status} /></div>
                  <div className={v.speed > v.limit ? 'speed over' : 'speed'}><b><Num value={v.speed} ms={1100} /></b><span>km/h</span></div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
