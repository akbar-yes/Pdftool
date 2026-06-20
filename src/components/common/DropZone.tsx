import { useDropzone, type Accept } from 'react-dropzone'
import { Upload, FileText } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface DropZoneProps {
  accept: Accept
  multiple?: boolean
  onFilesSelected: (files: File[]) => void
  label?: string
  hint?: string
  className?: string
}

export default function DropZone({
  accept,
  multiple = false,
  onFilesSelected,
  label,
  hint,
  className
}: DropZoneProps) {
  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    accept,
    multiple,
    onDrop: onFilesSelected
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
        isDragActive && !isDragReject
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
          : isDragReject
            ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800/50',
        className
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-3">
        <div className={cn(
          'w-14 h-14 rounded-full flex items-center justify-center',
          isDragActive ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-gray-100 dark:bg-gray-700'
        )}>
          {isDragActive ? (
            <FileText size={28} className="text-blue-600 dark:text-blue-400" />
          ) : (
            <Upload size={28} className="text-gray-400 dark:text-gray-500" />
          )}
        </div>
        <div>
          <p className="font-medium text-gray-700 dark:text-gray-300">
            {isDragActive
              ? isDragReject ? 'File type not supported' : 'Drop files here'
              : label ?? 'Drag & drop files here'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {hint ?? 'or click to browse'}
          </p>
        </div>
      </div>
    </div>
  )
}
