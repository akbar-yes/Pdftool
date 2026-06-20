import { PDFDocument } from 'pdf-lib'

export async function reorderPages(file: File, newOrder: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(await file.arrayBuffer())
  const doc = await PDFDocument.create()
  const pages = await doc.copyPages(src, newOrder)
  pages.forEach((p) => doc.addPage(p))
  return doc.save()
}
