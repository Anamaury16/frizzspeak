const SIZE = 192

/** Recorta la foto a un cuadrado pequeño (unos 10 KB) para guardarla en el perfil. */
export async function toAvatar(file: File): Promise<string> {
  const image = await createImageBitmap(file)
  const side = Math.min(image.width, image.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('El navegador no permite procesar la imagen')
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  image.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}
