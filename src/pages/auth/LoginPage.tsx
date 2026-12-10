import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { BookOpen, Mail, Lock, AlertCircle, Sparkles, Globe, Trophy } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: { preventDefault: () => void }) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Panel izquierdo: branding aurora ── */}
      <div
        className="relative flex flex-col justify-between overflow-hidden
                   lg:w-1/2 xl:w-3/5
                   min-h-[260px] lg:min-h-screen
                   p-8 lg:p-14"
        style={{
          background: 'linear-gradient(135deg, #0B1E4D 0%, #1E3A6E 25%, #1E88FF 55%, #8B5CF6 80%, #EC4899 100%)',
        }}
      >
        {/* Orbes de aurora */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-30"
            style={{ background: 'radial-gradient(circle, #22D3EE, transparent 70%)' }}
          />
          <div
            className="absolute top-1/2 -right-40 w-[400px] h-[400px] rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 70%)' }}
          />
          <div
            className="absolute -bottom-20 left-1/4 w-[350px] h-[350px] rounded-full opacity-25"
            style={{ background: 'radial-gradient(circle, #EC4899, transparent 70%)' }}
          />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-white text-2xl" style={{ fontFamily: "'Pacifico', cursive" }}>FrizzSpeak</span>
        </div>

        {/* Título central */}
        <div className="relative z-10 my-8 lg:my-0">
          <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold text-white font-heading leading-tight mb-4">
            Aprende inglés<br />
            <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #22D3EE, #A78BFA)' }}>
              a tu ritmo
            </span>
          </h1>
          <p className="text-white/70 text-base lg:text-lg max-w-md leading-relaxed">
            De A1 a C1, con lecciones diarias, quizzes y certificados alineados al MCER.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-3 mt-6">
            {[
              { icon: Sparkles, label: '5 niveles MCER' },
              { icon: Globe,    label: 'Inglés, pronto más idiomas' },
              { icon: Trophy,   label: 'Certificados descargables' },
            ].map(({ icon: Icon, label }) => (
              <div key={label}
                className="flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20
                           rounded-full px-4 py-1.5 text-sm text-white/90">
                <Icon className="w-3.5 h-3.5 text-frost" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Footer branding */}
        <p className="relative z-10 text-white/40 text-xs">
          Plataforma de aprendizaje · Solo para estudiantes inscritos
        </p>
      </div>

      {/* ── Panel derecho: formulario ── */}
      <div className="flex-1 flex items-center justify-center bg-snow px-6 py-12 lg:px-16">
        <div className="w-full max-w-md">

          {/* Encabezado del form */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-night font-heading">Iniciar sesión</h2>
            <p className="text-night/50 mt-1 text-sm">Bienvenida de vuelta. Ingresa tus datos.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700
                            rounded-2xl px-4 py-3 mb-6 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-night/80 mb-2">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-night/30" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-ice bg-white
                             text-night text-sm placeholder:text-night/30
                             focus:outline-none focus:ring-2 focus:ring-glacier/40 focus:border-glacier
                             transition shadow-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-sm font-semibold text-night/80">
                  Contraseña
                </label>
                <Link to="/forgot-password" className="text-xs text-glacier hover:underline">
                  ¿La olvidaste?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-night/30" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-ice bg-white
                             text-night text-sm placeholder:text-night/30
                             focus:outline-none focus:ring-2 focus:ring-glacier/40 focus:border-glacier
                             transition shadow-sm"
                />
              </div>
            </div>

            {/* Botón principal */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl text-white font-bold text-base
                         shadow-lg hover:shadow-xl hover:opacity-95 active:scale-[0.98]
                         transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: loading
                  ? '#1E88FF'
                  : 'linear-gradient(135deg, #1E88FF 0%, #8B5CF6 100%)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Entrando...
                </span>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          {/* Hint credenciales demo */}
          <div className="mt-6 p-4 bg-ice rounded-2xl border border-glacier/20">
            <p className="text-xs font-semibold text-glacier mb-1">Acceso de prueba</p>
            <p className="text-xs text-night/60">
              <span className="font-medium">Correo:</span> estudiante@frizzspeak.com
            </p>
            <p className="text-xs text-night/60">
              <span className="font-medium">Contraseña:</span> 123456
            </p>
          </div>

          <p className="text-center text-xs text-night/30 mt-8">
            FrizzSpeak © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  )
}
