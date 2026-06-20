import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import PdfViewer from '@/components/pdf/PdfViewer'
import { loadPdfDocument } from '@/lib/pdf/preview'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

export default function PdfPreview() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setPdfDoc(null)
    setLoading(true)
    try {
      const doc = await loadPdfDocument(f)
      setPdfDoc(doc)
    } catch {
      alert('Failed to load PDF. The file may be corrupted or password-protected.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">PDF Preview</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View and navigate PDF documents in the browser.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={handleFile} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setPdfDoc(null) }} />
      )}

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {pdfDoc && <PdfViewer pdfDoc={pdfDoc} />}
    </div>
  )
}
