import { useEffect, useRef, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { RotateCw, Check, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

type Mode = 'reorder' | 'select' | 'rotate'

interface DraggablePageProps {
  id: string
  pageIndex: number
  pageNumber: number
  pdfDoc: PDFDocumentProxy
  mode: Mode
  isSelected?: boolean
  rotation?: number
  onSelect?: (idx: number) => void
  onRotate?: (idx: number, deg: number) => void
}

export default function DraggablePage({
  id,
  pageIndex,
  pageNumber,
  pdfDoc,
  mode,
  isSelected,
  rotation = 0,
  onSelect,
  onRotate
}: DraggablePageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [rendered, setRendered] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled: mode !== 'reorder' })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setRendered(true) },
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!rendered || !canvasRef.current) return
    let cancelled = false

    async function render() {
      const page = await pdfDoc.getPage(pageNumber)
      const viewport = page.getViewport({ scale: 0.3 })
      const canvas = canvasRef.current!
      if (cancelled || !canvas) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')!
      await page.render({ canvasContext: ctx, viewport }).promise
    }

    render().catch(() => {})
    return () => { cancelled = true }
  }, [rendered, pdfDoc, pageNumber])

  return (
    <div
      ref={(el) => { setNodeRef(el); (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el }}
      style={style}
      className={cn(
        'relative flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-all cursor-default select-none',
        isDragging ? 'opacity-50 shadow-lg' : '',
        isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600',
        mode === 'select' || mode === 'rotate' ? 'cursor-pointer' : ''
      )}
      onClick={() => {
        if (mode === 'select') onSelect?.(pageIndex)
      }}
    >
      {/* Drag handle */}
      {mode === 'reorder' && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-1 left-1 p-0.5 rounded text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing z-10"
        >
          <GripVertical size={14} />
        </div>
      )}

      {/* Checkbox */}
      {mode === 'select' && (
        <div className={cn(
          'absolute top-1 right-1 w-5 h-5 rounded border-2 flex items-center justify-center z-10',
          isSelected ? 'bg-blue-500 border-blue-500' : 'bg-white border-gray-300 dark:bg-gray-700 dark:border-gray-500'
        )}>
          {isSelected && <Check size={11} className="text-white" />}
        </div>
      )}

      {/* Canvas */}
      <div
        className="bg-white dark:bg-gray-700 rounded shadow-sm overflow-hidden"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <canvas
          ref={canvasRef}
          className="block"
          style={{ width: '100px', height: 'auto' }}
        />
        {!rendered && (
          <div className="w-[100px] h-[130px] bg-gray-100 dark:bg-gray-600 animate-pulse" />
        )}
      </div>

      {/* Page number */}
      <span className="text-xs text-gray-500 dark:text-gray-400">Page {pageNumber}</span>

      {/* Rotate buttons */}
      {mode === 'rotate' && (
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onRotate?.(pageIndex, -90) }}
            className="p-1 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-colors"
            title="Rotate left"
          >
            <RotateCw size={12} className="scale-x-[-1]" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onRotate?.(pageIndex, 90) }}
            className="p-1 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-colors"
            title="Rotate right"
          >
            <RotateCw size={12} />
          </button>
        </div>
      )}
    </div>
  )
}
