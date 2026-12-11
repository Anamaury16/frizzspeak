// PDF con el diálogo de impresión del navegador ("Guardar como PDF"), sin librerías.

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
}

/** Imprime un documento independiente. `title` es el nombre sugerido del archivo. */
export function printDocument(title: string, css: string, body: string): void {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'
  frame.srcdoc = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
    *{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{font-family:Nunito,Segoe UI,system-ui,sans-serif;color:#0B1E4D}${css}</style></head><body>${body}</body></html>`
  frame.onload = () => {
    const win = frame.contentWindow
    if (!win) return
    const pageTitle = document.title
    document.title = title // Chrome toma el nombre del archivo de la página principal
    win.onafterprint = () => {
      document.title = pageTitle
      frame.remove()
    }
    win.focus()
    win.print()
  }
  document.body.append(frame)
}
