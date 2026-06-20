import { pdfjsLib } from '@/lib/utils/pdfWorker'
import type { ImageFormat } from '@/types/pdf'

export interface PageImage {
  pageNumber: number
  blob: Blob
  width: number
  height: number
}

export async function pdfToImages(
  file: File,
  format: ImageFormat,
  scale: number,
  onProgress?: (current: number, total: number) => void
): Promise<PageImage[]> {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const pdfDoc = await pdfjsLib.getDocument({ data: bytes }).promise
  const total = pdfDoc.numPages
  const results: PageImage[] = []

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')!
    await page.render({ canvasContext: ctx, viewport }).promise

    const quality = format === 'image/jpeg' ? 0.92 : undefined
    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), format, quality)
    )
    results.push({ pageNumber: i, blob, width: viewport.width, height: viewport.height })
    onProgress?.(i, total)
  }

  return results
}
