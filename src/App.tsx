import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom'
import AppShell from '@/components/layout/AppShell'
import Home from '@/pages/Home'
import MergePdf from '@/pages/MergePdf'
import SplitPdf from '@/pages/SplitPdf'
import CompressPdf from '@/pages/CompressPdf'
import RotatePdf from '@/pages/RotatePdf'
import DeletePages from '@/pages/DeletePages'
import ExtractPages from '@/pages/ExtractPages'
import ReorderPages from '@/pages/ReorderPages'
import PdfToImages from '@/pages/PdfToImages'
import ImagesToPdf from '@/pages/ImagesToPdf'
import AddWatermark from '@/pages/AddWatermark'
import ProtectPdf from '@/pages/ProtectPdf'
import UnlockPdf from '@/pages/UnlockPdf'
import AddPageNumbers from '@/pages/AddPageNumbers'
import PdfPreview from '@/pages/PdfPreview'

const isElectron = typeof window !== 'undefined' && !!(window as Window & { electronAPI?: { isElectron: boolean } }).electronAPI?.isElectron
const createRouter = isElectron ? createHashRouter : createBrowserRouter

const router = createRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Home /> },
      { path: 'merge', element: <MergePdf /> },
      { path: 'split', element: <SplitPdf /> },
      { path: 'compress', element: <CompressPdf /> },
      { path: 'rotate', element: <RotatePdf /> },
      { path: 'delete-pages', element: <DeletePages /> },
      { path: 'extract-pages', element: <ExtractPages /> },
      { path: 'reorder-pages', element: <ReorderPages /> },
      { path: 'pdf-to-images', element: <PdfToImages /> },
      { path: 'images-to-pdf', element: <ImagesToPdf /> },
      { path: 'watermark', element: <AddWatermark /> },
      { path: 'protect', element: <ProtectPdf /> },
      { path: 'unlock', element: <UnlockPdf /> },
      { path: 'page-numbers', element: <AddPageNumbers /> },
      { path: 'preview', element: <PdfPreview /> }
    ]
  }
])

export default function App() {
  return <RouterProvider router={router} />
}
