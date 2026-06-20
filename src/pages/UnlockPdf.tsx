import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import DropZone from '@/components/common/DropZone'
import FileCard from '@/components/common/FileCard'
import DownloadButton from '@/components/common/DownloadButton'
import { unlockPdf } from '@/lib/pdf/unlock'
import { useToolStore } from '@/store/useToolStore'

export default function UnlockPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [result, setResult] = useState<Uint8Array | null>(null)
  const [error, setError] = useState('')
  const { startProgress, endProgress } = useToolStore()

  async function handleUnlock() {
    if (!file || !password) return
    setError('')
    startProgress('Unlocking PDF', 1)
    try {
      const bytes = await unlockPdf(file, password)
      setResult(bytes)
    } catch (err) {
      setError('Incorrect password or the PDF is not password protected.')
    } finally {
      endProgress()
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Unlock PDF</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Remove password protection from a PDF. You must know the current password.
        </p>
      </div>

      {!file ? (
        <DropZone accept={{ 'application/pdf': ['.pdf'] }} onFilesSelected={(f) => { setFile(f[0]); setResult(null); setError('') }} label="Drop a protected PDF here" />
      ) : (
        <FileCard file={file} onRemove={() => { setFile(null); setResult(null); setError('') }} />
      )}

      {file && (
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                placeholder="Enter current password"
                className={`w-full px-3 py-2 pr-10 text-sm border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${error ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`}
              />
              <button onClick={() => setShowPw((p) => !p)} className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleUnlock}
              disabled={!password}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Remove Password
            </button>
            {result && <DownloadButton bytes={result} filename={`unlocked_${file.name}`} label="Download" />}
          </div>
        </div>
      )}
    </div>
  )
}
