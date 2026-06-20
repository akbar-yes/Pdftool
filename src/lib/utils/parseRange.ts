import type { PageRange } from '@/types/pdf'

export function parsePageRange(input: string, totalPages: number): PageRange[] {
  const ranges: PageRange[] = []
  const parts = input.split(',').map((s) => s.trim()).filter(Boolean)

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-')
      const start = parseInt(startStr, 10) - 1
      const end = parseInt(endStr, 10) - 1
      if (!isNaN(start) && !isNaN(end) && start >= 0 && end < totalPages && start <= end) {
        ranges.push({ start, end })
      }
    } else {
      const page = parseInt(part, 10) - 1
      if (!isNaN(page) && page >= 0 && page < totalPages) {
        ranges.push({ start: page, end: page })
      }
    }
  }

  return ranges
}

export function parsePageNumbers(input: string, totalPages: number): number[] {
  const ranges = parsePageRange(input, totalPages)
  const pages = new Set<number>()
  for (const r of ranges) {
    for (let i = r.start; i <= r.end; i++) {
      pages.add(i)
    }
  }
  return Array.from(pages).sort((a, b) => a - b)
}
