import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { protectPdf } from '@/lib/pdf/protect'
import { useToolStore } from '@/store/useToolStore'

export default function ProtectPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [result, setResult] = useState<Uint8Array | null>(null)
  const { startProgress, endProgress } = useToolStore()

  const mismatch = confirm && password !== confirm

  async function handleProtect() {
    if (!file || !password || mismatch) return
    startProgress('Encrypting PDF', 1)
    try {
      const bytes = await protectPdf(file, password)
      setResult(bytes)
    } catch (err) {
      alert(`Error: ${err instanceof Error ? err.message : 'Failed to protect PDF'}`)
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Protect PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Strip metadata from a PDF. Note: browser-based password encryption is not supported — use a desktop PDF app for true password protection.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setResult(null) }} label="Drop a PDF file here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null) }} />
      )}

      {file && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2 pr-10 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button onClick={() => setShowPw((p) => !p)} className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm Password</label>
            <input
              type={showPw ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm password"
              className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${mismatch ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
            />
            {mismatch && <p className="text-xs text-red-500">Passwords do not match</p>}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleProtect}
              disabled={!password || !!mismatch}
              className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Protect PDF
            </button>
            {result && <DownloadButton bytes={result} filename={`protected_${file.name}`} label="Download" />}
          </div>
        </div>
      )}
    </div>
  )
}
