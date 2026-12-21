import { useEffect, useState } from 'react'

const ENDINGS = [
  'onde está cada caminhão.',
  'a que velocidade ele anda.',
  'por onde ele passou.',
  'quando algo sai do combinado.',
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
