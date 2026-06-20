import { useState, useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable'
import DraggablePage from './DraggablePage'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

type Mode = 'reorder' | 'select' | 'rotate'

interface PdfPageGridProps {
  pdfDoc: PDFDocumentProxy
  totalPages: number
  mode: Mode
  onOrderChange?: (newOrder: number[]) => void
  onSelectionChange?: (selected: number[]) => void
  onRotationsChange?: (rotations: Record<number, number>) => void
}

export default function PdfPageGrid({
  pdfDoc,
  totalPages,
  mode,
  onOrderChange,
  onSelectionChange,
  onRotationsChange
}: PdfPageGridProps) {
  const [order, setOrder] = useState<number[]>(() =>
    Array.from({ length: totalPages }, (_, i) => i)
  )
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [rotations, setRotations] = useState<Record<number, number>>({})

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = order.findIndex((i) => String(i) === String(active.id))
    const newIdx = order.findIndex((i) => String(i) === String(over.id))
    const newOrder = arrayMove(order, oldIdx, newIdx)
    setOrder(newOrder)
    onOrderChange?.(newOrder)
  }, [order, onOrderChange])

  const handleSelect = useCallback((idx: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      onSelectionChange?.(Array.from(next))
      return next
    })
  }, [onSelectionChange])

  const handleRotate = useCallback((idx: number, deg: number) => {
    setRotations((prev) => {
      const current = prev[idx] ?? 0
      const next = { ...prev, [idx]: (current + deg + 360) % 360 }
      onRotationsChange?.(next)
      return next
    })
  }, [onRotationsChange])

  const items = order.map(String)

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <div className="flex flex-wrap gap-3 justify-start">
          {order.map((pageIdx) => (
            <DraggablePage
              key={pageIdx}
              id={String(pageIdx)}
              pageIndex={pageIdx}
              pageNumber={pageIdx + 1}
              pdfDoc={pdfDoc}
              mode={mode}
              isSelected={selected.has(pageIdx)}
              rotation={rotations[pageIdx] ?? 0}
              onSelect={handleSelect}
              onRotate={handleRotate}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
