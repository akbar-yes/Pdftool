import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { compressPdf } from '@/lib/pdf/compress'
import { useToolStore } from '@/store/useToolStore'
import { formatBytes } from '@/lib/utils/fileUtils'
import type { CompressionLevel } from '@/types/pdf'

const LEVELS: { value: CompressionLevel; label: string; desc: string }[] = [
  { value: 'high', label: 'High Quality', desc: 'Minimal compression, removes metadata only' },
  { value: 'medium', label: 'Medium', desc: 'Balances size and quality, rasterizes pages' },
  { value: 'low', label: 'Maximum Compression', desc: 'Smallest size, lower visual quality' }
]

export default function CompressPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<CompressionLevel>('high')
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, updateProgress, endProgress } = useToolStore()

  async function handleCompress() {
    if (!file) return
    setResult(null)
    startProgress('Compressing PDF', 100)
    try {
      const bytes = await compressPdf(file, level, (cur, tot) => {
        updateProgress(Math.round((cur / tot) * 100), `Processing page ${cur} of ${tot}…`)
      })
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to compress PDF'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Compress PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Reduce PDF file size. Medium/Low compression rasterizes pages — best for scanned documents.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setResult(null) }} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null) }} />
      )}

      {file && (
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Compression Level</p>
            {LEVELS.map((l) => (
              <label key={l.value} className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${level === l.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}>
                <input type="radio" name="level" value={l.value} checked={level === l.value} onChange={() => setLevel(l.value)} className="mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{l.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{l.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCompress}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Compress PDF
            </button>
            {result && (
              <DownloadButton bytes={result} filename={`compressed_${file.name}`} label="Download" />
            )}
          </div>

          {result && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Original: {formatBytes(file.size)} → Compressed: {formatBytes(result.length)}
              {' '}({Math.round((1 - result.length / file.size) * 100)}% smaller)
            </p>
          )}
        </div>
      )}
    </div>
  )
}
