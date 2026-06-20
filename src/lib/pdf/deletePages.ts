import { PDFDocument } from 'pdf-lib'

export async function deletePages(file: File, indicesToDelete: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(await file.arrayBuffer())
  const total = src.getPageCount()
  const toKeep = Array.from({ length: total }, (_, i) => i).filter(
    (i) => !indicesToDelete.includes(i)
  )

  const doc = await PDFDocument.create()
  const pages = await doc.copyPages(src, toKeep)
  pages.forEach((p) => doc.addPage(p))
  return doc.save()
}
