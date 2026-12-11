import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

/** Traducción al español: a la vista o al tocar, según "Ayuda en español" en Ajustes. */
export default function Translation({ text }: { text: string }) {
  const { settings } = useAuth()
  const [shown, setShown] = useState(false)

  if (shown || settings.spanishHelpLevel === 'lots') return <>{text}</>
  return (
    <button
      type="button"
      onClick={e => { e.stopPropagation(); setShown(true) }}
      className="text-glacier font-medium underline decoration-dotted"
    >
      Ver traducción
    </button>
  )
}
