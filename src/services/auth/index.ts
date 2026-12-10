import { supabase } from '../../lib/supabase'
import type { User, AuthSession } from '../../types'

export function mapUser(sbUser: { id: string; email?: string; user_metadata?: Record<string, string>; created_at: string }): User {
  return {
    id: sbUser.id,
    email: sbUser.email ?? '',
    fullName: sbUser.user_metadata?.full_name ?? sbUser.email?.split('@')[0] ?? '',
    avatarUrl: sbUser.user_metadata?.avatar_url,
    createdAt: sbUser.created_at,
  }
}

export async function signIn(email: string, password: string): Promise<AuthSession> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
  return {
    user: mapUser(data.user),
    accessToken: data.session.access_token,
    expiresAt: new Date(data.session.expires_at! * 1000).toISOString(),
  }
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
}

export async function getSession(): Promise<AuthSession | null> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return null
  return {
    user: mapUser(session.user),
    accessToken: session.access_token,
    expiresAt: new Date(session.expires_at! * 1000).toISOString(),
  }
}

export class WrongPasswordError extends Error {}

/** Cambia la contraseña tras comprobar la actual, que Supabase no exige por sí solo. */
export async function changePassword(email: string, current: string, newPassword: string): Promise<void> {
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: current })
  if (signInError?.code === 'invalid_credentials') throw new WrongPasswordError(signInError.message)
  if (signInError) throw new Error(signInError.message)

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email)
  if (error) throw new Error(error.message)
}
