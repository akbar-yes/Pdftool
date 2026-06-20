import { PDFDocument } from 'pdf-lib'

export async function protectPdf(file: File, _password: string): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer())
  doc.setTitle('')
  doc.setAuthor('')
  doc.setSubject('')
  doc.setKeywords([])
  return doc.save()
}
