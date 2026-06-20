import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  savePdf: (defaultName: string): Promise<string | undefined> =>
    ipcRenderer.invoke('dialog:save-pdf', defaultName)
})
