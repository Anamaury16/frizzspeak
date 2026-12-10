import { Outlet } from 'react-router-dom'

/**
 * Layout de modo enfoque — sin barra lateral ni bottom bar.
 * Cada página dentro de este layout gestiona su propio encabezado y lógica de salida.
 */
export default function FocusLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-snow">
      <Outlet />
    </div>
  )
}

/**
 * Modal de confirmación reutilizable para salir del modo enfoque.
 * Lo usan ClasePage y ExamenPage directamente.
 */
export function ExitConfirmModal({
  message = 'Los bloques que completaste quedan guardados.',
  onCancel,
  onConfirm,
}: {
  message?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 flex flex-col gap-4">
          <h2 className="font-heading font-bold text-lg text-night leading-snug">
            ¿Seguro que quieres salir?
          </h2>
          <p className="text-sm text-night/60 leading-relaxed">
            {message}
          </p>
          <div className="flex gap-3 pt-1">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 rounded-xl border border-ice text-night font-semibold text-sm hover:bg-snow transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2.5 rounded-xl bg-glacier text-white font-semibold text-sm hover:bg-glacier/90 transition-colors"
            >
              Sí, salir
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
