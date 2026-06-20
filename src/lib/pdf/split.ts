import { PDFDocument } from 'pdf-lib'
import type { PageRange } from '@/types/pdf'

export async function splitToSinglePages(file: File): Promise<{ bytes: Uint8Array; name: string }[]> {
  const src = await PDFDocument.load(await file.arrayBuffer())
  const baseName = file.name.replace(/\.pdf$/i, '')
  const total = src.getPageCount()

  return Promise.all(
    src.getPageIndices().map(async (i) => {
      const doc = await PDFDocument.create()
      const [page] = await doc.copyPages(src, [i])
      doc.addPage(page)
      return {
        bytes: await doc.save(),
        name: `${baseName}_page${String(i + 1).padStart(String(total).length, '0')}.pdf`
      }
    })
  )
}

export async function splitByRanges(
  file: File,
  ranges: PageRange[]
): Promise<{ bytes: Uint8Array; name: string }[]> {
  const src = await PDFDocument.load(await file.arrayBuffer())
  const baseName = file.name.replace(/\.pdf$/i, '')

  return Promise.all(
    ranges.map(async ({ start, end }, idx) => {
      const doc = await PDFDocument.create()
      const indices = Array.from({ length: end - start + 1 }, (_, i) => start + i)
      const pages = await doc.copyPages(src, indices)
      pages.forEach((p) => doc.addPage(p))
      return {
        bytes: await doc.save(),
        name: `${baseName}_part${idx + 1}.pdf`
      }
    })
  )
}
