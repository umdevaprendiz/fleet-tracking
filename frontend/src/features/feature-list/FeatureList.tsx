import { EPICS } from './features'
import './feature-list.css'

export function FeatureList() {
  return (
    <div className="feature-page">
      <h1>Funcionalidades</h1>
      <p>O que está planejado e o que já começou a ser construído.</p>
      <table>
        <thead>
          <tr>
            <th>Funcionalidade</th>
            <th>O que faz</th>
            <th>Situação</th>
          </tr>
        </thead>
        {EPICS.map((epic) => (
          <tbody key={epic.name}>
            <tr className="group">
              <th colSpan={3} scope="colgroup">
                {epic.name}
              </th>
            </tr>
            {epic.items.map((item) => (
              <tr key={item.title}>
                <td>{item.title}</td>
                <td>{item.text}</td>
                <td data-status={item.status}>{item.status}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}
