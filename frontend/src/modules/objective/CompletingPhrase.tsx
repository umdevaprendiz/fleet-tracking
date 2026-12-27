import { useEffect, useState } from 'react'

const ENDINGS = [
  'Onde está cada caminhão.',
  'A que velocidade ele anda.',
  'Por onde ele passou.',
  'Quando algo sai do combinado.',
]

export function CompletingPhrase() {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setStep((value) => value + 1), 2400)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="completing">
      <p>Agora você sabe</p>
      <p className="completing-end" key={step}>
        {ENDINGS[step % ENDINGS.length]}
      </p>
    </div>
  )
}
