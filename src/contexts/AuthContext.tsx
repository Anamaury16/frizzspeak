import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '../types'
import { supabase } from '../lib/supabase'
import { signIn, signOut } from '../services/auth'
import { getCurrentEnrollment } from '../services/user'

interface AuthContextValue {
  user: User | null
  loading: boolean
  enrollmentId: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function mapUser(supabaseUser: { id: string; email?: string; user_metadata?: Record<string, string>; created_at: string }): User {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email ?? '',
    fullName: supabaseUser.user_metadata?.full_name ?? supabaseUser.email?.split('@')[0] ?? '',
    avatarUrl: supabaseUser.user_metadata?.avatar_url,
    createdAt: supabaseUser.created_at,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null)

  async function loadEnrollment(userId: string) {
    const enrollment = await getCurrentEnrollment(userId)
    setEnrollmentId(enrollment?.id ?? null)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const u = mapUser(session.user)
        setUser(u)
        loadEnrollment(u.id)
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = mapUser(session.user)
        setUser(u)
        loadEnrollment(u.id)
      } else {
        setUser(null)
        setEnrollmentId(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function login(email: string, password: string) {
    const session = await signIn(email, password)
    setUser(session.user)
    loadEnrollment(session.user.id)
  }

  async function logout() {
    await signOut()
    setUser(null)
    setEnrollmentId(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, enrollmentId, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
