import { TOOLS, CATEGORY_META, type ToolCategory } from '@/lib/constants/tools'
import ToolCard from '@/components/common/ToolCard'

const CATEGORY_ORDER: ToolCategory[] = ['organize', 'convert', 'optimize', 'security', 'viewer']

export default function Home() {
  const grouped = CATEGORY_ORDER.reduce<Record<ToolCategory, typeof TOOLS>>((acc, cat) => {
    acc[cat] = TOOLS.filter((t) => t.category === cat)
    return acc
  }, {} as Record<ToolCategory, typeof TOOLS>)

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All PDF Tools</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Professional PDF tools that work entirely in your browser — no uploads to any server.
        </p>
      </div>

      {CATEGORY_ORDER.map((cat) => {
        const tools = grouped[cat]
        if (!tools.length) return null
        const meta = CATEGORY_META[cat]
        return (
          <section key={cat}>
            <h3 className={`text-xs font-bold uppercase tracking-widest mb-3 ${meta.color} ${meta.darkColor}`}>
              {meta.label}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
