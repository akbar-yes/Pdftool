import { useNavigate } from 'react-router-dom'
import {
  FilePlus2, Scissors, GripVertical, Trash2, FileOutput,
  ImageDown, FileImage, Minimize2, RotateCw, Hash,
  Lock, Unlock, Stamp, Eye, type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { ToolDefinition } from '@/lib/constants/tools'
import { CATEGORY_META } from '@/lib/constants/tools'

const ICON_MAP: Record<string, LucideIcon> = {
  FilePlus2, Scissors, GripVertical, Trash2, FileOutput,
  ImageDown, FileImage, Minimize2, RotateCw, Hash,
  Lock, Unlock, Stamp, Eye
}

interface ToolCardProps {
  tool: ToolDefinition
}

export default function ToolCard({ tool }: ToolCardProps) {
  const navigate = useNavigate()
  const Icon = ICON_MAP[tool.icon]
  const meta = CATEGORY_META[tool.category]

  return (
    <button
      onClick={() => navigate(tool.path)}
      className="flex flex-col items-start gap-3 p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-left hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all group"
    >
      <div className={cn('w-11 h-11 rounded-lg flex items-center justify-center', meta.bgColor, meta.darkBgColor)}>
        {Icon && <Icon size={22} className={cn(meta.color, meta.darkColor)} />}
      </div>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
          {tool.name}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
          {tool.description}
        </p>
      </div>
    </button>
  )
}
