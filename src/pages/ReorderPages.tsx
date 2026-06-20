import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import PdfPageGrid from '@/components/pdf/PdfPageGrid'
import { reorderPages } from '@/lib/pdf/reorder'
import { loadPdfDocument } from '@/lib/pdf/preview'
import { useToolStore } from '@/store/useToolStore'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

export default function ReorderPages() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [newOrder, setNewOrder] = useState<number[]>([])
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setResult(null)
    const doc = await loadPdfDocument(f)
    setPdfDoc(doc)
    setNewOrder(Array.from({ length: doc.numPages }, (_, i) => i))
  }

  async function handleSave() {
    if (!file || !newOrder.length) return
    startProgress('Reordering pages', 1)
    try {
      const bytes = await reorderPages(file, newOrder)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to reorder pages'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Reorder Pages</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Drag and drop pages to rearrange them, then save the new order.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={handleFile} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setPdfDoc(null); setResult(null) }} />
      )}

      {pdfDoc && file && (
        <>
          <PdfPageGrid
            pdfDoc={pdfDoc}
            totalPages={pdfDoc.numPages}
            mode="reorder"
            onOrderChange={setNewOrder}
          />
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Save New Order
            </button>
            {result && (
              <DownloadButton bytes={result} filename={`reordered_${file.name}`} label="Download" />
            )}
          </div>
        </>
      )}
    </div>
  )
}
