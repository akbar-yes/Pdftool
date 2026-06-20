import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ProgressState {
  active: boolean
  toolName: string
  current: number
  total: number
  message: string
}

interface ToolStore {
  theme: 'light' | 'dark' | 'system'
  setTheme: (t: 'light' | 'dark' | 'system') => void

  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void

  progress: ProgressState
  startProgress: (toolName: string, total: number) => void
  updateProgress: (current: number, message?: string) => void
  endProgress: () => void

  recentFiles: string[]
  addRecentFile: (name: string) => void
}

const defaultProgress: ProgressState = {
  active: false,
  toolName: '',
  current: 0,
  total: 0,
  message: ''
}

export const useToolStore = create<ToolStore>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),

      sidebarOpen: true,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

      progress: defaultProgress,
      startProgress: (toolName, total) =>
        set({ progress: { active: true, toolName, current: 0, total, message: 'Starting…' } }),
      updateProgress: (current, message) =>
        set((s) => ({ progress: { ...s.progress, current, message: message ?? s.progress.message } })),
      endProgress: () =>
        set({ progress: defaultProgress }),

      recentFiles: [],
      addRecentFile: (name) =>
        set((s) => ({
          recentFiles: [name, ...s.recentFiles.filter((f) => f !== name)].slice(0, 10)
        }))
    }),
    {
      name: 'pdftool-store',
      partialize: (s) => ({ theme: s.theme, recentFiles: s.recentFiles })
    }
  )
)
