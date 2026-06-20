import { useState } from 'react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { addWatermark } from '@/lib/pdf/watermark'
import { useToolStore } from '@/store/useToolStore'
import type { WatermarkOptions } from '@/types/pdf'

const POSITIONS = [
  { value: 'center', label: 'Center' },
  { value: 'top-left', label: 'Top Left' },
  { value: 'top-right', label: 'Top Right' },
  { value: 'bottom-left', label: 'Bottom Left' },
  { value: 'bottom-right', label: 'Bottom Right' }
] as const

export default function AddWatermark() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Uint8Array | null>(null)
  const [opts, setOpts] = useState<WatermarkOptions>({
    type: 'text',
    text: 'CONFIDENTIAL',
    imageFile: null,
    opacity: 0.3,
    rotation: -45,
    fontSize: 48,
    position: 'center'
  })
  const { startProgress, endProgress } = useToolStore()

  function update(patch: Partial<WatermarkOptions>) {
    setOpts((prev) => ({ ...prev, ...patch }))
    setResult(null)
  }

  async function handleApply() {
    if (!file) return
    startProgress('Adding watermark', 1)
    try {
      const bytes = await addWatermark(file, opts)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to add watermark'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Watermark</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Add text or image watermark to every page of a PDF.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setResult(null) }} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null) }} />
      )}

      {file && (
        <div className="space-y-5">
          {/* Type */}
          <div className="flex gap-3">
            {(['text', 'image'] as const).map((t) => (
              <button key={t} onClick={() => update({ type: t })}
                className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${opts.type === t ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}>
                {t === 'text' ? 'Text Watermark' : 'Image Watermark'}
              </button>
            ))}
          </div>

          {opts.type === 'text' ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Watermark Text</label>
                <input type="text" value={opts.text} onChange={(e) => update({ text: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Font Size: {opts.fontSize}pt</label>
                <input type="range" min={12} max={100} value={opts.fontSize} onChange={(e) => update({ fontSize: Number(e.target.value) })} className="w-full" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Rotation: {opts.rotation}°</label>
                <input type="range" min={-90} max={90} value={opts.rotation} onChange={(e) => update({ rotation: Number(e.target.value) })} className="w-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Watermark Image</label>
              <DropZone accept={{ 'image/*': ['.jpg', '.jpeg', '.png'] }} onFilesSelected={(f) => update({ imageFile: f[0] })} label="Drop an image" hint="JPG or PNG" className="py-6" />
              {opts.imageFile && <p className="text-xs text-gray-500">Selected: {opts.imageFile.name}</p>}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Opacity: {Math.round(opts.opacity * 100)}%</label>
              <input type="range" min={0.05} max={1} step={0.05} value={opts.opacity} onChange={(e) => update({ opacity: Number(e.target.value) })} className="w-full" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Position</label>
              <select value={opts.position} onChange={(e) => update({ position: e.target.value as WatermarkOptions['position'] })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
                {POSITIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleApply} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors">
              Add Watermark
            </button>
            {result && <DownloadButton bytes={result} filename={`watermarked_${file.name}`} label="Download" />}
          </div>
        </div>
      )}
    </div>
  )
}
