import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

interface PdfViewerProps {
  pdfDoc: PDFDocumentProxy
}

export default function PdfViewer({ pdfDoc }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pageNum, setPageNum] = useState(1)
  const [scale, setScale] = useState(1.2)
  const totalPages = pdfDoc.numPages

  useEffect(() => {
    if (!canvasRef.current) return
    let cancelled = false

    async function render() {
      const page = await pdfDoc.getPage(pageNum)
      const viewport = page.getViewport({ scale })
      const canvas = canvasRef.current!
      if (cancelled || !canvas) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      await page.render({ canvasContext: ctx, viewport }).promise
    }

    render().catch(() => {})
    return () => { cancelled = true }
  }, [pdfDoc, pageNum, scale])

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Controls */}
      <div className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 shadow-sm">
        <button
          onClick={() => setPageNum((p) => Math.max(1, p - 1))}
          disabled={pageNum <= 1}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[80px] text-center">
          {pageNum} / {totalPages}
        </span>
        <button
          onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
          disabled={pageNum >= totalPages}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
        <div className="w-px h-5 bg-gray-200 dark:bg-gray-600 mx-1" />
        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.2))}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ZoomOut size={18} />
        </button>
        <span className="text-sm text-gray-500 dark:text-gray-400 w-12 text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.min(3, s + 0.2))}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ZoomIn size={18} />
        </button>
      </div>

      {/* Canvas */}
      <div className="overflow-auto max-w-full">
        <canvas
          ref={canvasRef}
          className="shadow-lg rounded bg-white"
        />
      </div>
    </div>
  )
}
