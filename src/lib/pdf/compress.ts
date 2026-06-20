import { PDFDocument } from 'pdf-lib'
import { pdfjsLib } from '@/lib/utils/pdfWorker'
import type { CompressionLevel } from '@/types/pdf'

export async function compressPdf(
  file: File,
  level: CompressionLevel,
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const bytes = await file.arrayBuffer()

  if (level === 'high') {
    const doc = await PDFDocument.load(bytes)
    doc.setTitle('')
    doc.setAuthor('')
    doc.setSubject('')
    doc.setKeywords([])
    doc.setCreator('PDF Tool')
    doc.setProducer('')
    return doc.save({ useObjectStreams: false })
  }

  const scale = level === 'low' ? 0.75 : 1.0
  const jpegQuality = level === 'low' ? 0.6 : 0.8
  return rasterizeAndRepack(bytes, scale, jpegQuality, onProgress)
}

async function rasterizeAndRepack(
  originalBytes: ArrayBuffer,
  scale: number,
  jpegQuality: number,
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(originalBytes) })
  const pdfDoc = await loadingTask.promise
  const outDoc = await PDFDocument.create()
  const total = pdfDoc.numPages

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')!
    await page.render({ canvasContext: ctx, viewport }).promise

    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), 'image/jpeg', jpegQuality)
    )
    const jpegBytes = new Uint8Array(await blob.arrayBuffer())
    const img = await outDoc.embedJpg(jpegBytes)
    const p = outDoc.addPage([viewport.width, viewport.height])
    p.drawImage(img, { x: 0, y: 0, width: viewport.width, height: viewport.height })

    onProgress?.(i, total)
  }

  return outDoc.save()
}
