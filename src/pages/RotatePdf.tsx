import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import PdfPageGrid from '@/components/pdf/PdfPageGrid'
import { rotatePdfPages } from '@/lib/pdf/rotate'
import { loadPdfDocument } from '@/lib/pdf/preview'
import { useToolStore } from '@/store/useToolStore'
import type { PDFDocumentProxy } from '@/lib/utils/pdfWorker'

export default function RotatePdf() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null)
  const [rotations, setRotations] = useState<Record<number, number>>({})
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  async function handleFile(files: File[]) {
    const f = files[0]
    setFile(f)
    setResult(null)
    setRotations({})
    const doc = await loadPdfDocument(f)
    setPdfDoc(doc)
  }

  async function handleRotate() {
    if (!file) return
    const pageRotations = Object.entries(rotations).map(([idx, rot]) => ({
      index: parseInt(idx, 10),
      rotation: rot
    }))
    startProgress('Rotating PDF', 1)
    try {
      const bytes = await rotatePdfPages(file, pageRotations)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to rotate PDF'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Rotate PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Rotate individual pages using the buttons below each thumbnail.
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
            mode="rotate"
            onRotationsChange={setRotations}
          />
          <div className="flex items-center gap-3">
            <button
              onClick={handleRotate}
              disabled={Object.keys(rotations).length === 0}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Apply Rotations
            </button>
            {result && (
              <DownloadButton bytes={result} filename={`rotated_${file.name}`} label="Download" />
            )}
          </div>
        </>
      )}
    </div>
  )
}
