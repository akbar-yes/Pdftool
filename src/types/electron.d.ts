interface ElectronAPI {
  isElectron: boolean
  savePdf: (defaultName: string) => Promise<string | undefined>
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
