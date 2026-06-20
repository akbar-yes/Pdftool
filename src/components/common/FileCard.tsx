import { FileText, X, GripVertical } from 'lucide-react'
import { formatBytes } from '@/lib/utils/fileUtils'

interface FileCardProps {
  file: File
  onRemove?: () => void
  draggable?: boolean
  index?: number
}

export default function FileCard({ file, onRemove, draggable }: FileCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
      {draggable && (
        <GripVertical size={16} className="text-gray-400 cursor-grab shrink-0" />
      )}
      <div className="w-8 h-8 bg-red-50 dark:bg-red-900/20 rounded flex items-center justify-center shrink-0">
        <FileText size={18} className="text-red-600 dark:text-red-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{file.name}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{formatBytes(file.size)}</p>
      </div>
      {onRemove && (
        <button
          onClick={onRemove}
          className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors shrink-0"
        >
          <X size={15} />
        </button>
      )}
    </div>
  )
}
