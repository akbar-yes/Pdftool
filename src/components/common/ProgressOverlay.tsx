import { useToolStore } from '@/store/useToolStore'

export default function ProgressOverlay() {
  const { progress } = useToolStore()

  if (!progress.active) return null

  const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-center mb-1">
          {progress.toolName}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-5">
          {progress.message}
        </p>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-3">
          <div
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
          {progress.total > 0
            ? `${progress.current} / ${progress.total}`
            : 'Processing…'}
        </p>
      </div>
    </div>
  )
}
