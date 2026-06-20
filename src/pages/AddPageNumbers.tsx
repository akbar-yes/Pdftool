import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { addPageNumbers } from '@/lib/pdf/pageNumbers'
import { useToolStore } from '@/store/useToolStore'
import type { PageNumberOptions } from '@/types/pdf'

const POSITIONS: { value: PageNumberOptions['position']; label: string }[] = [
  { value: 'bottom-center', label: 'Bottom Center' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-right', label: 'Bottom Right' },
  { value: 'top-center', label: 'Top Center' },
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-right', label: 'Top Right' }
]

export default function AddPageNumbers() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Uint8Array | null>(null)
  const [opts, setOpts] = useState<PageNumberOptions>({
    position: 'bottom-center',
    startNumber: 1,
    fontSize: 11,
    margin: 30
  })
  const { startProgress, endProgress } = useToolStore()

  function update(patch: Partial<PageNumberOptions>) {
    setOpts((prev) => ({ ...prev, ...patch }))
    setResult(null)
  }

  async function handleApply() {
    if (!file) return
    startProgress('Adding page numbers', 1)
    try {
      const bytes = await addPageNumbers(file, opts)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to add page numbers'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Page Numbers</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Stamp page numbers on every page of a PDF.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setResult(null) }} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null) }} />
      )}

      {file && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Position</label>
              <select value={opts.position} onChange={(e) => update({ position: e.target.value as PageNumberOptions['position'] })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                {POSITIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Start Number</label>
              <input type="number" min={1} value={opts.startNumber} onChange={(e) => update({ startNumber: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Font Size: {opts.fontSize}pt</label>
              <input type="range" min={8} max={24} value={opts.fontSize} onChange={(e) => update({ fontSize: Number(e.target.value) })} className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Margin: {opts.margin}pt</label>
              <input type="range" min={10} max={72} value={opts.margin} onChange={(e) => update({ margin: Number(e.target.value) })} className="w-full" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleApply} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
              Add Page Numbers
            </button>
            {result && <DownloadButton bytes={result} filename={`numbered_${file.name}`} label="Download" />}
          </div>
        </div>
      )}
    </div>
  )
}
