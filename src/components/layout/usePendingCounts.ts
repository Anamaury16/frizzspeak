import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useEnrollment } from '../../contexts/AuthContext'
import { countDueCards } from '../../services/flashcards'
import { getTasks } from '../../services/tasks'

export interface PendingCounts {
  flashcards: number
  tasks: number
}

/** Pendientes que se muestran en el menú. Se actualizan al cambiar de página. */
export function usePendingCounts(): PendingCounts {
  const { id } = useEnrollment()
  const { pathname } = useLocation()
  const [counts, setCounts] = useState<PendingCounts>({ flashcards: 0, tasks: 0 })

  useEffect(() => {
    let cancelled = false
    Promise.all([countDueCards(id), getTasks(id, 'pending')])
      .then(([flashcards, tasks]) => {
        if (!cancelled) setCounts({ flashcards, tasks: tasks.length })
      })
      .catch(console.error)
    return () => { cancelled = true }
  }, [id, pathname])

  return counts
}
