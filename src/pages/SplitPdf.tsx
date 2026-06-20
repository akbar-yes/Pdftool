import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import { splitToSinglePages, splitByRanges } from '@/lib/pdf/split'
import { parsePageRange } from '@/lib/utils/parseRange'
import { downloadBlob } from '@/lib/utils/fileUtils'
import { useToolStore } from '@/store/useToolStore'
import { loadPdfDocument } from '@/lib/pdf/preview'

type SplitMode = 'all' | 'ranges'

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [totalPages, setTotalPages] = useState(0)
  const [mode, setMode] = useState<SplitMode>('all')
  const [rangeInput, setRangeInput] = useState('')
  const [done, setDone] = useState(false)
  const { startProgress, updateProgress, endProgress } = useToolStore()

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setDone(false)
    const doc = await loadPdfDocument(f)
    setTotalPages(doc.numPages)
  }

  async function handleSplit() {
    if (!file) return
    startProgress('Splitting PDF', 1)
    try {
      if (mode === 'all') {
        updateProgress(0, 'Splitting all pages…')
        const parts = await splitToSinglePages(file)
        for (const part of parts) {
          downloadBlob(part.bytes, part.name)
          await new Promise((r) => setTimeout(r, 200))
        }
      } else {
        const ranges = parsePageRange(rangeInput, totalPages)
        if (!ranges.length) { alert('No valid page ranges entered.'); return }
        updateProgress(0, 'Splitting by ranges…')
        const parts = await splitByRanges(file, ranges)
        for (const part of parts) {
          downloadBlob(part.bytes, part.name)
          await new Promise((r) => setTimeout(r, 200))
        }
      }
      setDone(true)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to split PDF'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Split PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Split a PDF into individual pages or custom page ranges.
        </p>
      </div>

      {!file ? (
        <DropZone
          accept={{ 'application/pdf': ['.pdf'] }}
          onFilesSelected={handleFile}
          label="Drop a PDF file here"
        />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setDone(false) }} />
      )}

      {file && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalPages} pages total
          </p>
          <div className="flex gap-3">
            {(['all', 'ranges'] as SplitMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  mode === m
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {m === 'all' ? 'Split all pages' : 'Split by ranges'}
              </button>
            ))}
          </div>

          {mode === 'ranges' && (
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Page ranges
              </label>
              <input
                type="text"
                placeholder="e.g. 1-3, 4-6, 7"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400">Separate ranges with commas. Example: 1-3, 5, 7-9</p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={handleSplit}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Split PDF
            </button>
          </div>

          {done && (
            <p className="text-sm text-green-600 dark:text-green-400 font-medium">
              Done! Files downloaded to your downloads folder.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
