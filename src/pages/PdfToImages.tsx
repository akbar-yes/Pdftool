import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import { pdfToImages } from '@/lib/pdf/pdfToImages'
import { downloadBlobObject } from '@/lib/utils/fileUtils'
import { useToolStore } from '@/store/useToolStore'
import type { ImageFormat } from '@/types/pdf'

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [scale, setScale] = useState(2)
  const [previews, setPreviews] = useState<{ blob: Blob; name: string }[]>([])
  const { startProgress, updateProgress, endProgress } = useToolStore()

  async function handleConvert() {
    if (!file) return
    setPreviews([])
    startProgress('Converting to images', 100)
    try {
      const ext = format === 'image/jpeg' ? 'jpg' : 'png'
      const baseName = file.name.replace(/\.pdf$/i, '')
      const images = await pdfToImages(file, format, scale, (cur, tot) => {
        updateProgress(Math.round((cur / tot) * 100), `Rendering page ${cur} of ${tot}…`)
      })
      const results = images.map((img) => ({
        blob: img.blob,
        name: `${baseName}_page${String(img.pageNumber).padStart(3, '0')}.${ext}`
      }))
      setPreviews(results)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Conversion failed'}`)
    } finally {
      endProgress()
    }
  }

  function downloadAll() {
    previews.forEach((p, i) => {
      setTimeout(() => downloadBlobObject(p.blob, p.name), i * 150)
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">PDF to Images</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Convert each PDF page to a JPG or PNG image file.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setPreviews([]) }} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setPreviews([]) }} />
      )}

      {file && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Format</label>
              <div className="flex gap-2">
                {(['image/jpeg', 'image/png'] as ImageFormat[]).map((f) => (
                  <button key={f} onClick={() => setFormat(f)}
                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${format === f ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}>
                    {f === 'image/jpeg' ? 'JPG' : 'PNG'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Resolution: {scale}× ({Math.round(scale * 72)} DPI)
              </label>
              <input type="range" min={1} max={4} step={0.5} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full" />
            </div>
          </div>

          <button onClick={handleConvert} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
            Convert to Images
          </button>

          {previews.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {previews.length} image{previews.length !== 1 ? 's' : ''} ready
                </p>
                <button onClick={downloadAll} className="px-4 py-1.5 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                  Download All
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {previews.map((p, i) => (
                  <div key={i} className="relative group cursor-pointer" onClick={() => downloadBlobObject(p.blob, p.name)}>
                    <img src={URL.createObjectURL(p.blob)} alt={p.name} className="w-full rounded border border-gray-200 dark:border-gray-700" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                      <span className="text-white text-xs font-medium">Download</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{p.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
