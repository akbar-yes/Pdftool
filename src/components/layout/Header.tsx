import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import ThemeToggle from '@/components/common/ThemeToggle'
import { useToolStore } from '@/store/useToolStore'
import { TOOLS } from '@/lib/constants/tools'

function getTitle(pathname: string): string {
  if (pathname === '/') return 'All PDF Tools'
  const tool = TOOLS.find((t) => t.path === pathname)
  return tool?.name ?? 'PDF Tool'
}

export default function Header() {
  const { setSidebarOpen } = useToolStore()
  const location = useLocation()

  return (
    <header className="flex items-center gap-3 px-6 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shrink-0">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden p-1.5 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
      >
        <Menu size={20} />
      </button>
      <h1 className="text-base font-semibold text-gray-800 dark:text-gray-100 flex-1">
        {getTitle(location.pathname)}
      </h1>
      <ThemeToggle />
    </header>
  )
}
