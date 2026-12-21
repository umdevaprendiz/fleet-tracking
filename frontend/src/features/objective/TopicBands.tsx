import { TOPICS } from './content'

export function TopicBands({ onRegister }: { onRegister: () => void }) {
  return (
    <div className="objective-next">
      <div className="bands">
        {TOPICS.map((topic) => (
          <section key={topic.id}>
            <h2>{topic.answer}</h2>
            <div>
              <p>{topic.detail}</p>
              <ul>
                {topic.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
      <div className="bands-cta">
        <button type="button" className="btn primary" onClick={onRegister}>
          Cadastrar caminhão
        </button>
      </div>
    </div>
  )
}
