import { PDFDocument, degrees } from 'pdf-lib'
import type { PageWithRotation } from '@/types/pdf'

export async function rotatePdfPages(
  file: File,
  pageRotations: PageWithRotation[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer())
  const pages = doc.getPages()

  for (const { index, rotation } of pageRotations) {
    if (index >= 0 && index < pages.length) {
      const page = pages[index]
      const current = page.getRotation().angle
      page.setRotation(degrees((current + rotation) % 360))
    }
  }

  return doc.save()
}
