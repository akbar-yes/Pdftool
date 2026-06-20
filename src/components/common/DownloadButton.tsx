import { Download } from 'lucide-react'
import { downloadBlob } from '@/lib/utils/fileUtils'

interface DownloadButtonProps {
  bytes: Uint8Array
  filename: string
  label?: string
}

export default function DownloadButton({ bytes, filename, label }: DownloadButtonProps) {
  return (
    <button
      onClick={() => downloadBlob(bytes, filename)}
      className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors shadow-sm"
    >
      <Download size={18} />
      {label ?? 'Download'}
    </button>
  )
}
