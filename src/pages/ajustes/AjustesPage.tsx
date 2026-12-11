import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Shield, BookOpen, Palette, Volume2, Languages, ChevronRight, LogOut } from 'lucide-react'
import { useAuth, useEnrollment } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { updateFullName } from '../../services/user'
import { changePassword, WrongPasswordError } from '../../services/auth'
import { MODE_LABELS } from '../../services/progress'
import type { UserSettings, AppearanceMode, AudioAccent, PlaybackSpeed, SpanishHelpLevel } from '../../types'
import Avatar from '../../components/ui/Avatar'
import { toAvatar } from '../../lib/avatar'
import PageHeader from '../../components/layout/PageHeader'

const LANGUAGE_LABELS: Record<string, string> = {
  english: '🇬🇧 Inglés',
  portuguese: '🇵🇹 Português',
  french: '🇫🇷 Français',
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-glacier">{icon}</span>
      <h2 className="font-heading text-base font-bold text-night">{title}</h2>
    </div>
  )
}

function PillOption<T extends string | number>({
  value,
  current,
  label,
  onChange,
}: {
  value: T
  current: T
  label: string
  onChange: (v: T) => void
}) {
  const active = value === current
  return (
    <button
      onClick={() => onChange(value)}
      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-glacier/50 ${
        active
          ? 'bg-glacier text-white shadow-sm'
          : 'bg-ice text-night/60 hover:bg-glacier/10'
      }`}
    >
      {label}
    </button>
  )
}

export default function AjustesPage() {
  const navigate = useNavigate()
  const { logout, user, avatarUrl, settings, saveSettings, saveAvatar } = useAuth()
  const enrollment = useEnrollment()
  const { showToast } = useToast()

  // Profile
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [savingAvatar, setSavingAvatar] = useState(false)

  async function handleAvatar(file: File | null) {
    setSavingAvatar(true)
    try {
      await saveAvatar(file ? await toAvatar(file) : null)
      showToast(file ? 'Foto actualizada' : 'Foto eliminada', 'success')
    } catch (err) {
      console.error(err)
      showToast('No pudimos usar esa imagen. Prueba con un JPG o PNG.', 'error')
    } finally {
      setSavingAvatar(false)
    }
  }

  async function handleSaveProfile() {
    if (!user) return
    if (!fullName.trim()) {
      showToast('El nombre no puede estar vacío', 'error')
      return
    }
    setSavingProfile(true)
    try {
      await updateFullName(user.id, fullName.trim())
      showToast('Perfil actualizado', 'success')
    } catch {
      showToast('Error al guardar el perfil', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleSavePassword() {
    if (!user) return
    if (!currentPassword) {
      showToast('Escribe tu contraseña actual', 'error')
      return
    }
    if (newPassword.length < 8) {
      showToast('La contraseña debe tener al menos 8 caracteres', 'error')
      return
    }
    if (!/[A-Z]/.test(newPassword)) {
      showToast('La contraseña debe tener al menos una mayúscula', 'error')
      return
    }
    if (!/[0-9]/.test(newPassword)) {
      showToast('La contraseña debe tener al menos un número', 'error')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('Las contraseñas no coinciden', 'error')
      return
    }
    setSavingPassword(true)
    try {
      await changePassword(user.email, currentPassword, newPassword)
      showToast('Contraseña actualizada', 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      console.error(err)
      const code = (err as { code?: string }).code
      showToast(
        err instanceof WrongPasswordError ? 'La contraseña actual no es correcta'
          : code === 'same_password' ? 'La nueva contraseña debe ser distinta de la actual'
          : code === 'weak_password' ? 'Esa contraseña es demasiado fácil de adivinar'
          : 'No pudimos cambiar la contraseña. Inténtalo de nuevo.',
        'error',
      )
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  async function handleSettingChange(patch: Partial<UserSettings>) {
    try {
      await saveSettings(patch)
      showToast('Ajustes guardados', 'success')
    } catch (err) {
      console.error(err)
      showToast('No pudimos guardar el ajuste', 'error')
    }
  }

  const isMidModule = enrollment.currentDayNumber > 1

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-ice bg-snow text-night text-sm placeholder:text-night/30 focus:outline-none focus:ring-2 focus:ring-glacier/50 focus:border-glacier/50 transition'
  const readonlyClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-ice bg-ice/50 text-night/40 text-sm cursor-not-allowed'

  return (
    <>
    <PageHeader title="Ajustes" />
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 space-y-5">

      {/* ── Perfil ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
        <SectionHeader icon={<User className="w-5 h-5" />} title="Perfil" />

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-5">
          <Avatar className="w-14 h-14 text-lg" />
          <label className="text-sm font-semibold text-glacier hover:text-glacier/80 transition-colors cursor-pointer rounded-lg px-1 focus-within:ring-2 focus-within:ring-glacier/50">
            {savingAvatar ? 'Guardando…' : 'Cambiar foto'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={savingAvatar}
              onChange={e => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void handleAvatar(file)
              }}
            />
          </label>
          {avatarUrl && (
            <button
              onClick={() => void handleAvatar(null)}
              disabled={savingAvatar}
              className="text-sm text-night/50 hover:text-night transition-colors"
            >
              Quitar
            </button>
          )}
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-xs font-semibold text-night/50 mb-1.5 uppercase tracking-wide">
              Nombre
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Tu nombre completo"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-night/50 mb-1.5 uppercase tracking-wide">
              Correo electrónico
            </label>
            <input
              type="email"
              value={user?.email ?? ''}
              readOnly
              className={readonlyClass}
            />
            <p className="text-xs text-night/35 mt-1">El correo no se puede cambiar.</p>
          </div>
        </div>

        <button
          onClick={handleSaveProfile}
          disabled={savingProfile}
          className="px-5 py-2.5 bg-glacier text-white text-sm font-semibold rounded-xl hover:bg-glacier/90 disabled:opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
        >
          {savingProfile ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>

      {/* ── Seguridad ──────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
        <SectionHeader icon={<Shield className="w-5 h-5" />} title="Seguridad" />

        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-xs font-semibold text-night/50 mb-1.5 uppercase tracking-wide">
              Contraseña actual
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-night/50 mb-1.5 uppercase tracking-wide">
              Nueva contraseña
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-night/50 mb-1.5 uppercase tracking-wide">
              Confirmar contraseña
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          <p className="text-xs text-night/40">
            Mínimo 8 caracteres · Una mayúscula · Un número
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleSavePassword}
            disabled={savingPassword}
            className="px-5 py-2.5 bg-glacier text-white text-sm font-semibold rounded-xl hover:bg-glacier/90 disabled:opacity-60 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50"
          >
            {savingPassword ? 'Actualizando…' : 'Cambiar contraseña'}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-500 text-sm font-semibold rounded-xl hover:bg-red-100 transition-colors focus:outline-none focus:ring-2 focus:ring-red-300/50"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* ── Plan de estudios ───────────────────────────────────── */}
      {enrollment && (
        <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
          <SectionHeader icon={<BookOpen className="w-5 h-5" />} title="Plan de estudios" />

          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-night/40 uppercase tracking-wide font-semibold mb-0.5">
                Plan activo
              </p>
              <p className="text-sm font-semibold text-night">
                {LANGUAGE_LABELS[enrollment.language] ?? enrollment.language}
              </p>
            </div>
            <button
              onClick={() => navigate('/planes')}
              className="flex items-center gap-1 text-sm text-glacier font-semibold hover:text-glacier/80 transition-colors focus:outline-none focus:ring-2 focus:ring-glacier/50 rounded-lg px-1"
            >
              Cambiar plan
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-night/40 uppercase tracking-wide font-semibold mb-0.5">
                Modalidad
              </p>
              <p className="text-sm font-semibold text-night">
                {MODE_LABELS[enrollment.studyMode] ?? enrollment.studyMode}
              </p>
            </div>
          </div>

          <div className="mt-3 p-3 rounded-xl bg-ice/60 border border-ice">
            {isMidModule ? (
              <p className="text-xs text-night/50 leading-relaxed">
                Estás a mitad del Módulo {enrollment.currentLevel}. Podrás cambiar la modalidad
                al terminar el módulo.
              </p>
            ) : (
              <p className="text-xs text-night/50 leading-relaxed">
                Puedes cambiar la modalidad entre módulos.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Apariencia ─────────────────────────────────────────── */}
      {settings && (
        <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
          <SectionHeader icon={<Palette className="w-5 h-5" />} title="Apariencia" />
          <div>
            <p className="text-xs font-semibold text-night/50 mb-3 uppercase tracking-wide">
              Modo
            </p>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: 'light', label: 'Claro' },
                  { value: 'dark', label: 'Oscuro' },
                  { value: 'auto', label: 'Automático' },
                ] as { value: AppearanceMode; label: string }[]
              ).map((opt) => (
                <PillOption<AppearanceMode>
                  key={opt.value}
                  value={opt.value}
                  current={settings.appearanceMode}
                  label={opt.label}
                  onChange={(v) => handleSettingChange({ appearanceMode: v })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Audio ──────────────────────────────────────────────── */}
      {settings && (
        <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
          <SectionHeader icon={<Volume2 className="w-5 h-5" />} title="Audio" />

          <div className="mb-4">
            <p className="text-xs font-semibold text-night/50 mb-3 uppercase tracking-wide">
              Acento
            </p>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: 'us', label: '🇺🇸 Americano' },
                  { value: 'uk', label: '🇬🇧 Británico' },
                ] as { value: AudioAccent; label: string }[]
              ).map((opt) => (
                <PillOption<AudioAccent>
                  key={opt.value}
                  value={opt.value}
                  current={settings.audioAccent}
                  label={opt.label}
                  onChange={(v) => handleSettingChange({ audioAccent: v })}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-night/50 mb-3 uppercase tracking-wide">
              Velocidad por defecto
            </p>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: 0.75, label: '0.75x' },
                  { value: 1, label: '1x' },
                  { value: 1.25, label: '1.25x' },
                ] as { value: PlaybackSpeed; label: string }[]
              ).map((opt) => (
                <PillOption<PlaybackSpeed>
                  key={opt.value}
                  value={opt.value}
                  current={settings.defaultPlaybackSpeed}
                  label={opt.label}
                  onChange={(v) => handleSettingChange({ defaultPlaybackSpeed: v })}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Aprendizaje ────────────────────────────────────────── */}
      {settings && (
        <div className="bg-white rounded-2xl border border-ice shadow-sm p-5">
          <SectionHeader icon={<Languages className="w-5 h-5" />} title="Aprendizaje" />

          <div>
            <p className="text-xs font-semibold text-night/50 mb-1 uppercase tracking-wide">
              Ayuda en español
            </p>
            <p className="text-xs text-night/40 mb-3">
              Mucha: traducciones a la vista. Poca: aparecen al tocarlas. Ninguna: además, las explicaciones van en inglés.
            </p>
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: 'lots', label: 'Mucha' },
                  { value: 'little', label: 'Poca' },
                  { value: 'none', label: 'Ninguna' },
                ] as { value: SpanishHelpLevel; label: string }[]
              ).map((opt) => (
                <PillOption<SpanishHelpLevel>
                  key={opt.value}
                  value={opt.value}
                  current={settings.spanishHelpLevel}
                  label={opt.label}
                  onChange={(v) => handleSettingChange({ spanishHelpLevel: v })}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  )
}
