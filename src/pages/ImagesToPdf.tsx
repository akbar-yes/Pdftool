import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { imagesToPdf } from '@/lib/pdf/imagesToPdf'
import { useToolStore } from '@/store/useToolStore'
import type { PageSizeOption } from '@/types/pdf'

const IMAGE_ACCEPT = { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'] }

export default function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([])
  const [pageSize, setPageSize] = useState<PageSizeOption>('A4')
  const [margin, setMargin] = useState(20)
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  function addImages(newFiles: File[]) {
    setFiles((prev) => [...prev, ...newFiles])
    setResult(null)
  }

  async function handleConvert() {
    if (!files.length) return
    startProgress('Converting images to PDF', 1)
    try {
      const bytes = await imagesToPdf(files, pageSize, margin)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Conversion failed'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Images to PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Combine one or more images into a single PDF document.
        </p>
      </div>

      <DropZone accept={IMAGE_ACCEPT} multiple onFilesSelected={addImages} label="Drop image files here" hint="JPG, PNG, GIF, WEBP supported" />

      {files.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{files.length} image{files.length !== 1 ? 's' : ''}</p>
          {files.map((f, i) => (
            <FileCard key={`${f.name}-${i}`} file={f} onRemove={() => { setFiles((prev) => prev.filter((_, j) => j !== i)); setResult(null) }} />
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Page Size</label>
              <div className="flex gap-2">
                {(['A4', 'Letter', 'fit'] as PageSizeOption[]).map((s) => (
                  <button key={s} onClick={() => setPageSize(s)}
                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${pageSize === s ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                    {s === 'fit' ? 'Fit Image' : s}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Margin: {margin}pt
              </label>
              <input type="range" min={0} max={72} step={5} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleConvert} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
              Convert to PDF
            </button>
            {result && <DownloadButton bytes={result} filename="images.pdf" label="Download PDF" />}
          </div>
        </div>
      )}
    </div>
  )
}
