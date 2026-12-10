import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Enrollment, User, UserSettings } from '../types'
import { supabase } from '../lib/supabase'
import { mapUser, signIn, signOut } from '../services/auth'
import { DEFAULT_SETTINGS, ensureEnrollment, getSettings, updateSettings } from '../services/user'

interface AuthContextValue {
  user: User | null
  /** true hasta saber si hay sesión y, si la hay, hasta cargar la inscripción. */
  loading: boolean
  enrollment: Enrollment | null
  enrollmentId: string | null
  settings: Omit<UserSettings, 'userId'>
  refreshEnrollment: () => Promise<void>
  saveSettings: (patch: Partial<UserSettings>) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [sessionChecked, setSessionChecked] = useState(false)
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const [settings, setSettings] = useState<Omit<UserSettings, 'userId'>>(DEFAULT_SETTINGS)

  // El callback solo guarda el usuario: llamar a Supabase dentro de
  // onAuthStateChange puede bloquear el cliente.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session ? mapUser(session.user) : null)
      setSessionChecked(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session ? mapUser(session.user) : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const userId = user?.id ?? null

  const load = useCallback(async (id: string) => {
    try {
      const [enr, prefs] = await Promise.all([ensureEnrollment(id), getSettings(id)])
      setEnrollment(enr)
      setSettings(prefs)
    } catch (err) {
      console.error('No se pudo cargar la inscripción:', err)
      setEnrollment(null)
    } finally {
      setLoadedFor(id)
    }
  }, [])

  useEffect(() => {
    if (userId) void load(userId)
  }, [userId, load])

  const refreshEnrollment = useCallback(async () => {
    if (userId) await load(userId)
  }, [userId, load])

  async function saveSettings(patch: Partial<UserSettings>) {
    if (!userId) return
    setSettings(await updateSettings(userId, patch))
  }

  async function login(email: string, password: string) {
    const session = await signIn(email, password)
    setUser(session.user)
  }

  async function logout() {
    await signOut()
    setUser(null)
    setEnrollment(null)
    setLoadedFor(null)
    setSettings(DEFAULT_SETTINGS)
  }

  const loading = !sessionChecked || (userId !== null && loadedFor !== userId)

  return (
    <AuthContext.Provider
      value={{
        user, loading, enrollment, enrollmentId: enrollment?.id ?? null, settings,
        refreshEnrollment, saveSettings, login, logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}

/** Inscripción activa. Solo dentro de ProtectedRoute, que garantiza que existe. */
export function useEnrollment(): Enrollment {
  const { enrollment } = useAuth()
  if (!enrollment) throw new Error('useEnrollment debe usarse dentro de ProtectedRoute')
  return enrollment
}
