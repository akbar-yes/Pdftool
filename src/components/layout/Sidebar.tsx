import { NavLink } from 'react-router-dom'
import {
  FilePlus2, Scissors, GripVertical, Trash2, FileOutput,
  ImageDown, FileImage, Minimize2, RotateCw, Hash,
  Lock, Unlock, Stamp, Eye, FileText, X, type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useToolStore } from '@/store/useToolStore'

const ICON_MAP: Record<string, LucideIcon> = {
  FilePlus2, Scissors, GripVertical, Trash2, FileOutput,
  ImageDown, FileImage, Minimize2, RotateCw, Hash,
  Lock, Unlock, Stamp, Eye
}

const NAV_SECTIONS = [
  {
    label: 'Organize',
    color: 'text-blue-600 dark:text-blue-400',
    items: [
      { name: 'Merge PDF', path: '/merge', icon: 'FilePlus2' },
      { name: 'Split PDF', path: '/split', icon: 'Scissors' },
      { name: 'Reorder Pages', path: '/reorder-pages', icon: 'GripVertical' },
      { name: 'Delete Pages', path: '/delete-pages', icon: 'Trash2' },
      { name: 'Extract Pages', path: '/extract-pages', icon: 'FileOutput' }
    ]
  },
  {
    label: 'Convert',
    color: 'text-emerald-600 dark:text-emerald-400',
    items: [
      { name: 'PDF to Images', path: '/pdf-to-images', icon: 'ImageDown' },
      { name: 'Images to PDF', path: '/images-to-pdf', icon: 'FileImage' }
    ]
  },
  {
    label: 'Optimize',
    color: 'text-orange-600 dark:text-orange-400',
    items: [
      { name: 'Compress PDF', path: '/compress', icon: 'Minimize2' },
      { name: 'Rotate PDF', path: '/rotate', icon: 'RotateCw' },
      { name: 'Page Numbers', path: '/page-numbers', icon: 'Hash' }
    ]
  },
  {
    label: 'Security',
    color: 'text-purple-600 dark:text-purple-400',
    items: [
      { name: 'Protect PDF', path: '/protect', icon: 'Lock' },
      { name: 'Unlock PDF', path: '/unlock', icon: 'Unlock' },
      { name: 'Add Watermark', path: '/watermark', icon: 'Stamp' }
    ]
  },
  {
    label: 'View',
    color: 'text-gray-600 dark:text-gray-400',
    items: [
      { name: 'PDF Preview', path: '/preview', icon: 'Eye' }
    ]
  }
]

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useToolStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-30 flex flex-col w-60 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-transform duration-200',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
          <NavLink to="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <FileText size={18} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-lg">PDF Tool</span>
          </NavLink>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {NAV_SECTIONS.map((section) => {
            return (
              <div key={section.label}>
                <p className={cn('text-xs font-semibold uppercase tracking-wider px-2 mb-1', section.color)}>
                  {section.label}
                </p>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const ItemIcon = ICON_MAP[item.icon]
                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          onClick={() => setSidebarOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm transition-colors',
                              isActive
                                ? 'bg-blue-50 text-blue-700 font-medium dark:bg-blue-900/30 dark:text-blue-300'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
                            )
                          }
                        >
                          {ItemIcon && <ItemIcon size={15} />}
                          {item.name}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
