import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import PdfPageGrid from '@/components/pdf/PdfPageGrid'
import { deletePages } from '@/lib/pdf/deletePages'
import { loadPdfDocument } from '@/lib/pdf/preview'
import { useToolStore } from '@/store/useToolStore'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

export default function DeletePages() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setResult(null)
    setSelected([])
    setPdfDoc(await loadPdfDocument(f))
  }

  async function handleDelete() {
    if (!file || !selected.length) return
    startProgress('Deleting pages', 1)
    try {
      const bytes = await deletePages(file, selected)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to delete pages'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Delete Pages</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Click pages to select them, then delete the selection.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={handleFile} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setPdfDoc(null); setResult(null) }} />
      )}

      {pdfDoc && file && (
        <>
          {selected.length > 0 && (
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {selected.length} page{selected.length !== 1 ? 's' : ''} selected for deletion
            </p>
          )}
          <PdfPageGrid
            pdfDoc={pdfDoc}
            totalPages={pdfDoc.numPages}
            mode="select"
            onSelectionChange={setSelected}
          />
          <div className="flex items-center gap-3">
            <button
              onClick={handleDelete}
              disabled={!selected.length}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Delete {selected.length > 0 ? `${selected.length} Page${selected.length !== 1 ? 's' : ''}` : 'Selected Pages'}
            </button>
            {result && (
              <DownloadButton bytes={result} filename={`edited_${file.name}`} label="Download" />
            )}
          </div>
        </>
      )}
    </div>
  )
}
