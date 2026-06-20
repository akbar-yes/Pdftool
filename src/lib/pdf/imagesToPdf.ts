import { PDFDocument } from 'pdf-lib'
import type { PageSizeOption } from '@/types/pdf'

const PAGE_SIZES: Record<'A4' | 'Letter', [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792]
}

export async function imagesToPdf(
  imageFiles: File[],
  pageSize: PageSizeOption,
  margin: number
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()

  for (const file of imageFiles) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')
    const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)

    const [pw, ph]: [number, number] =
      pageSize === 'fit'
        ? [img.width + margin * 2, img.height + margin * 2]
        : PAGE_SIZES[pageSize]

    const page = doc.addPage([pw, ph])
    const available = { w: pw - margin * 2, h: ph - margin * 2 }
    const dims = img.scaleToFit(available.w, available.h)

    page.drawImage(img, {
      x: margin + (available.w - dims.width) / 2,
      y: margin + (available.h - dims.height) / 2,
      width: dims.width,
      height: dims.height
    })
  }

  return doc.save()
}
