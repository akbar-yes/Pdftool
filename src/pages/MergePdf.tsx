import { useState, useCallback } from 'react'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X, FileText } from 'lucide-react'
import DropZone from '@/components/common/DropZone'
import DownloadButton from '@/components/common/DownloadButton'
import { mergePdfs } from '@/lib/pdf/merge'
import { useToolStore } from '@/store/useToolStore'
import { formatBytes } from '@/lib/utils/fileUtils'

interface SortableFileProps {
  id: string
  file: File
  onRemove: () => void
}

function SortableFile({ id, file, onRemove }: SortableFileProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg ${isDragging ? 'opacity-50' : ''}`}
    >
      <div {...attributes} {...listeners} className="cursor-grab text-gray-400">
        <GripVertical size={16} />
      </div>
      <div className="w-8 h-8 bg-red-50 dark:bg-red-900/20 rounded flex items-center justify-center shrink-0">
        <FileText size={18} className="text-red-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{file.name}</p>
        <p className="text-xs text-gray-400">{formatBytes(file.size)}</p>
      </div>
      <button onClick={onRemove} className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors">
        <X size={15} />
      </button>
    </div>
  )
}

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([])
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  const sensors = useSensors(useSensor(PointerSensor))

  const addFiles = useCallback((newFiles: File[]) => {
    setResult(null)
    setFiles((prev) => [...prev, ...newFiles])
  }, [])

  const removeFile = useCallback((idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
    setResult(null)
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setFiles((prev) => {
      const oldIdx = prev.findIndex((_, i) => String(i) === active.id)
      const newIdx = prev.findIndex((_, i) => String(i) === over.id)
      return arrayMove(prev, oldIdx, newIdx)
    })
  }, [])

  async function handleMerge() {
    if (files.length < 2) return
    startProgress('Merging PDFs', files.length)
    try {
      const bytes = await mergePdfs(files)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to merge PDFs'}`)
    } finally {
      endProgress()
    }
  }

  const items = files.map((_, i) => String(i))

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Merge PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Add multiple PDFs, drag to reorder, then merge into one file.
        </p>
      </div>

      <DropZone
        accept={{ 'application/pdf': ['.pdf'] }}
        multiple
        onFilesSelected={addFiles}
        label="Drop PDF files here"
        hint="or click to select multiple PDFs"
      />

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {files.length} file{files.length !== 1 ? 's' : ''} · drag to reorder
          </p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {files.map((file, idx) => (
                  <SortableFile
                    key={`${file.name}-${idx}`}
                    id={String(idx)}
                    file={file}
                    onRemove={() => removeFile(idx)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={handleMerge}
          disabled={files.length < 2}
          className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
        >
          Merge {files.length > 0 ? `${files.length} PDFs` : 'PDFs'}
        </button>
        {result && (
          <DownloadButton bytes={result} filename="merged.pdf" label="Download Merged" />
        )}
      </div>
    </div>
  )
}
