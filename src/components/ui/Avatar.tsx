import { useAuth } from '../../contexts/AuthContext'

/** Foto del usuario o, si no tiene, sus iniciales. */
export default function Avatar({ className = '' }: { className?: string }) {
  const { user, avatarUrl } = useAuth()
  const initials = (user?.fullName ?? '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()

  return avatarUrl ? (
    <img src={avatarUrl} alt="" className={`rounded-full object-cover shrink-0 ${className}`} />
  ) : (
    <div className={`rounded-full bg-glacier/20 text-glacier flex items-center justify-center font-bold shrink-0 ${className}`}>
      {initials || '?'}
    </div>
  )
}
