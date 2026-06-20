import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import type { PageNumberOptions } from '@/types/pdf'

type Position = PageNumberOptions['position']

function resolveTextPosition(
  position: Position,
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  margin: number
): [number, number] {
  const isBottom = position.startsWith('bottom')
  const y = isBottom ? margin : pageHeight - margin

  if (position.endsWith('left')) return [margin, y]
  if (position.endsWith('right')) return [pageWidth - textWidth - margin, y]
  return [(pageWidth - textWidth) / 2, y]
}

export async function addPageNumbers(file: File, opts: PageNumberOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer())
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const pages = doc.getPages()

  pages.forEach((page, idx) => {
    const label = String(idx + opts.startNumber)
    const { width, height } = page.getSize()
    const textWidth = font.widthOfTextAtSize(label, opts.fontSize)
    const [x, y] = resolveTextPosition(opts.position, width, height, textWidth, opts.margin)

    page.drawText(label, {
      x, y,
      size: opts.fontSize,
      font,
      color: rgb(0.2, 0.2, 0.2)
    })
  })

  return doc.save()
}
