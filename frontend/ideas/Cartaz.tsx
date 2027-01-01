import { useState } from 'react'
import { CityMap, type Live, type Palette } from './CityMap'
import { ALERTS, countBy, Dot, FLEET, Num, order, Sign, Truck3D } from './shared'
import type { Screen } from './main'

const MAP: Palette = {
  land: '#efefef', building: '#dedede', park: '#e2e6e0', water: '#cdd2d6', street: '#ffffff',
  highway: '#ffffff', edge: '#d2d2d2', route: '#ff4f00', text: '#4a4a4a', halo: '#ffffff',
}

export function Cartaz({ screen, go }: { screen: Screen; go: (s: Screen) => void }) {
  const [live, setLive] = useState<Live>({ speed: 54, km: 38.4 })
  const over = live.speed > 60
  const [picked, setPicked] = useState(0)
  const hero = FLEET[picked]

  return (
    <div className="cartaz">
      <header>
        <b className="brand">frota</b>
        <nav>
          {(['hoje', 'mapa', 'frota'] as Screen[]).map((s) => (
            <button key={s} className={s === screen ? 'on' : ''} onClick={() => go(s)}>
              {{ hoje: 'Hoje', mapa: 'Mapa', frota: 'Caminhões' }[s]}
              {s === screen && <i />}
            </button>
          ))}
        </nav>
        <button className="solid">Novo caminhão</button>
      </header>

      {screen === 'hoje' && (
        <>
          <section className="poster">
            <div className="disc" />
            <h1>
              <span className="line"><span><Num value={countBy('mov')} ms={1200} /> na estrada.</span></span>
              <span className="line"><span>{ALERTS.length} pedem você.</span></span>
            </h1>
            <div className="poster-truck" key={hero.plate}><Truck3D shape={hero.shape} width={590} cab="#111111" spin /></div>
            <div className="poster-tag">
              <strong>{hero.plate}</strong>
              <Dot status={hero.status} />
            </div>
          </section>
          <section className="rows">
            {FLEET.map((v, i) => (
              <button key={v.plate} style={order(i)} className={i === picked ? 'row rise on' : 'row rise'} onMouseEnter={() => setPicked(i)} onClick={() => go('mapa')}>
                <strong>{v.plate}</strong>
                <span className="model">{v.model}</span>
                <Dot status={v.status} />
                <span className={v.speed > v.limit ? 'speed over' : 'speed'}><b><Num value={v.speed} ms={1100} /></b> km/h</span>
              </button>
            ))}
          </section>
        </>
      )}

      {screen === 'mapa' && (
        <section className="split">
          <div className="readout">
            <h2>{FLEET[0].plate}</h2>
            <p>{FLEET[0].model}</p>
            <div className={over ? 'huge over' : 'huge'}><Num value={live.speed} ms={240} /></div>
            <div className="unit"><span>quilômetros<br />por hora</span><Sign value={60} size={92} /></div>
            <p className="say">{over ? 'Acima do limite. O aviso já foi aberto.' : 'Dentro do limite desta via.'}</p>
            <dl>
              <div><dt>Hoje</dt><dd>{live.km.toFixed(1).replace('.', ',')} km</dd></div>
              <div><dt>Na estrada há</dt><dd>42 min</dd></div>
            </dl>
          </div>
          <div className="window"><CityMap palette={MAP} mode="follow" onLive={setLive} /></div>
        </section>
      )}

      {screen === 'frota' && (
        <section className="wall">
          <h1><span className="line"><span>Caminhões</span></span></h1>
          <div className="posters">
            {FLEET.map((v, i) => (
              <article key={v.plate} style={order(i)} className={v.speed > v.limit ? 'rise hot' : 'rise'} onClick={() => go('mapa')}>
                <Dot status={v.status} />
                <Truck3D shape={v.shape} width={380} cab={v.speed > v.limit ? '#111111' : '#ff4f00'} />
                <div className="foot"><strong>{v.plate}</strong><span>{v.model}</span></div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
