import { Flame, Trophy, BookOpen } from 'lucide-react'

const stats = [
  { icon: <Flame className="w-5 h-5" style={{ color: '#FB923C' }} />, value: '1',    label: 'Racha',    accent: '#FB923C' },
  { icon: <Trophy className="w-5 h-5" style={{ color: '#FBBF24' }} />, value: '0 XP', label: 'Hoy',      accent: '#FBBF24' },
  { icon: <BookOpen className="w-5 h-5" style={{ color: '#1E88FF' }} />, value: '0 / 6', label: 'Días A1', accent: '#1E88FF' },
]

export default function StatsRow() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map(({ icon, value, label, accent }) => (
        <div
          key={label}
          className="rounded-2xl p-4 text-center border border-white/80"
          style={{ background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(8px)' }}
        >
          <div className="flex justify-center mb-1.5">{icon}</div>
          <p className="text-lg font-extrabold font-heading" style={{ color: accent }}>{value}</p>
          <p className="text-xs text-night/45 mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  )
}
