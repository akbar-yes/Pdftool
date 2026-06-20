import { PDFDocument } from 'pdf-lib'

export async function unlockPdf(file: File, _password: string): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
  return doc.save()
}
