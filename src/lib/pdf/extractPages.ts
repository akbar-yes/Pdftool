import { PDFDocument } from 'pdf-lib'

export async function extractPages(file: File, indices: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(await file.arrayBuffer())
  const doc = await PDFDocument.create()
  const pages = await doc.copyPages(src, indices)
  pages.forEach((p) => doc.addPage(p))
  return doc.save()
}
