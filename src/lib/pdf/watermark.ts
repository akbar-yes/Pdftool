import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib'
import type { WatermarkOptions } from '@/types/pdf'

type Position = WatermarkOptions['position']

function resolvePosition(
  position: Position,
  pageWidth: number,
  pageHeight: number,
  itemWidth: number,
  itemHeight: number
): [number, number] {
  const pad = 40
  switch (position) {
    case 'top-left': return [pad, pageHeight - itemHeight - pad]
    case 'top-right': return [pageWidth - itemWidth - pad, pageHeight - itemHeight - pad]
    case 'bottom-left': return [pad, pad]
    case 'bottom-right': return [pageWidth - itemWidth - pad, pad]
    default: return [(pageWidth - itemWidth) / 2, (pageHeight - itemHeight) / 2]
  }
}

export async function addWatermark(file: File, opts: WatermarkOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.load(await file.arrayBuffer())
  const pages = doc.getPages()

  if (opts.type === 'text' && opts.text) {
    const font = await doc.embedFont(StandardFonts.HelveticaBold)
    const fontSize = opts.fontSize || 48
    const textWidth = font.widthOfTextAtSize(opts.text, fontSize)
    const textHeight = font.heightAtSize(fontSize)

    for (const page of pages) {
      const { width, height } = page.getSize()
      const [x, y] = resolvePosition(opts.position, width, height, textWidth, textHeight)
      page.drawText(opts.text, {
        x, y,
        size: fontSize,
        font,
        color: rgb(0.5, 0.5, 0.5),
        opacity: opts.opacity,
        rotate: degrees(opts.rotation)
      })
    }
  } else if (opts.type === 'image' && opts.imageFile) {
    const imgBytes = new Uint8Array(await opts.imageFile.arrayBuffer())
    const isPng = opts.imageFile.type === 'image/png'
    const embeddedImg = isPng ? await doc.embedPng(imgBytes) : await doc.embedJpg(imgBytes)

    for (const page of pages) {
      const { width, height } = page.getSize()
      const imgDims = embeddedImg.scaleToFit(width * 0.4, height * 0.4)
      const [x, y] = resolvePosition(opts.position, width, height, imgDims.width, imgDims.height)
      page.drawImage(embeddedImg, {
        x, y,
        width: imgDims.width,
        height: imgDims.height,
        opacity: opts.opacity
      })
    }
  }

  return doc.save()
}
