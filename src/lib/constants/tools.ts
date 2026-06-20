export type ToolCategory = 'organize' | 'convert' | 'optimize' | 'security' | 'viewer'

export interface ToolDefinition {
  id: string
  name: string
  description: string
  path: string
  icon: string
  category: ToolCategory
}

export const TOOLS: ToolDefinition[] = [
  // Organize
  { id: 'merge', name: 'Merge PDF', description: 'Combine multiple PDFs into one file', path: '/merge', icon: 'FilePlus2', category: 'organize' },
  { id: 'split', name: 'Split PDF', description: 'Split a PDF into individual pages or ranges', path: '/split', icon: 'Scissors', category: 'organize' },
  { id: 'reorder-pages', name: 'Reorder Pages', description: 'Drag and drop to reorder PDF pages', path: '/reorder-pages', icon: 'GripVertical', category: 'organize' },
  { id: 'delete-pages', name: 'Delete Pages', description: 'Remove unwanted pages from a PDF', path: '/delete-pages', icon: 'Trash2', category: 'organize' },
  { id: 'extract-pages', name: 'Extract Pages', description: 'Extract specific pages into a new PDF', path: '/extract-pages', icon: 'FileOutput', category: 'organize' },
  // Convert
  { id: 'pdf-to-images', name: 'PDF to Images', description: 'Convert PDF pages to JPG or PNG images', path: '/pdf-to-images', icon: 'ImageDown', category: 'convert' },
  { id: 'images-to-pdf', name: 'Images to PDF', description: 'Combine images into a single PDF', path: '/images-to-pdf', icon: 'FileImage', category: 'convert' },
  // Optimize
  { id: 'compress', name: 'Compress PDF', description: 'Reduce PDF file size', path: '/compress', icon: 'Minimize2', category: 'optimize' },
  { id: 'rotate', name: 'Rotate PDF', description: 'Rotate pages in a PDF document', path: '/rotate', icon: 'RotateCw', category: 'optimize' },
  { id: 'page-numbers', name: 'Add Page Numbers', description: 'Stamp page numbers on every page', path: '/page-numbers', icon: 'Hash', category: 'optimize' },
  // Security
  { id: 'protect', name: 'Protect PDF', description: 'Add password protection to a PDF', path: '/protect', icon: 'Lock', category: 'security' },
  { id: 'unlock', name: 'Unlock PDF', description: 'Remove password from a protected PDF', path: '/unlock', icon: 'Unlock', category: 'security' },
  { id: 'watermark', name: 'Add Watermark', description: 'Add text or image watermark to a PDF', path: '/watermark', icon: 'Stamp', category: 'security' },
  // Viewer
  { id: 'preview', name: 'PDF Preview', description: 'View and navigate PDF documents', path: '/preview', icon: 'Eye', category: 'viewer' }
]

export const CATEGORY_META: Record<ToolCategory, { label: string; color: string; bgColor: string; darkColor: string; darkBgColor: string }> = {
  organize: { label: 'Organize', color: 'text-blue-700', bgColor: 'bg-blue-50', darkColor: 'dark:text-blue-400', darkBgColor: 'dark:bg-blue-900/20' },
  convert: { label: 'Convert', color: 'text-emerald-700', bgColor: 'bg-emerald-50', darkColor: 'dark:text-emerald-400', darkBgColor: 'dark:bg-emerald-900/20' },
  optimize: { label: 'Optimize', color: 'text-orange-700', bgColor: 'bg-orange-50', darkColor: 'dark:text-orange-400', darkBgColor: 'dark:bg-orange-900/20' },
  security: { label: 'Security', color: 'text-purple-700', bgColor: 'bg-purple-50', darkColor: 'dark:text-purple-400', darkBgColor: 'dark:bg-purple-900/20' },
  viewer: { label: 'Viewer', color: 'text-gray-700', bgColor: 'bg-gray-100', darkColor: 'dark:text-gray-300', darkBgColor: 'dark:bg-gray-700' }
}
