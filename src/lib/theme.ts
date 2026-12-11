import type { AppearanceMode } from '../types'

// El tema vive en <html data-theme>. Se recuerda en el navegador para aplicarlo
// antes de cargar los ajustes, sin un destello claro al abrir la app.

const KEY = 'tema'
const systemDark = window.matchMedia('(prefers-color-scheme: dark)')
let current: AppearanceMode = 'light'

function paint() {
  const dark = current === 'dark' || (current === 'auto' && systemDark.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function applyTheme(mode: AppearanceMode): void {
  current = mode
  paint()
  try {
    localStorage.setItem(KEY, mode)
  } catch {
    // Almacenamiento bloqueado: el tema se aplicará al cargar los ajustes.
  }
}

export function initTheme(): void {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'dark' || saved === 'auto') current = saved
  } catch {
    // Igual que arriba.
  }
  paint()
  systemDark.addEventListener('change', paint)
}
