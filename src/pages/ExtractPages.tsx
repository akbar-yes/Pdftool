import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { extractPages } from '@/lib/pdf/extractPages'
import { loadPdfDocument } from '@/lib/pdf/preview'
import { parsePageNumbers } from '@/lib/utils/parseRange'
import { useToolStore } from '@/store/useToolStore'

export default function ExtractPages() {
  const [file, setFile] = useState<File | null>(null)
  const [totalPages, setTotalPages] = useState(0)
  const [rangeInput, setRangeInput] = useState('')
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setResult(null)
    const doc = await loadPdfDocument(f)
    setTotalPages(doc.numPages)
  }

  async function handleExtract() {
    if (!file || !rangeInput) return
    const indices = parsePageNumbers(rangeInput, totalPages)
    if (!indices.length) { alert('No valid pages entered.'); return }
    startProgress('Extracting pages', 1)
    try {
      const bytes = await extractPages(file, indices)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to extract pages'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Extract Pages</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Extract specific pages from a PDF into a new document.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={handleFile} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null) }} />
      )}

      {file && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">{totalPages} pages total</p>
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Pages to extract</label>
            <input
              type="text"
              placeholder="e.g. 1, 3-5, 8"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400">Separate with commas. Use ranges like 3-7.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleExtract}
              disabled={!rangeInput}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Extract Pages
            </button>
            {result && (
              <DownloadButton bytes={result} filename={`extracted_${file.name}`} label="Download" />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
