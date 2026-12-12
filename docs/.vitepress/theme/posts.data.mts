import { createContentLoader } from 'vitepress'

export interface PostItem {
  title: string
  url: string
  section: string
  date: string
  year: string
  timestamp: number
  category: string
  status?: string
  featured: boolean
  tags: string[]
  summary: string
  readingMinutes: number
}

function formatDate(raw: unknown): { date: string; year: string; timestamp: number } {
  if (!raw) return { date: '', year: '未标日期', timestamp: 0 }
  const d = new Date(raw as string | number | Date)
  if (Number.isNaN(d.getTime())) {
    const str = String(raw).slice(0, 10)
    return { date: str, year: str.slice(0, 4) || '未标日期', timestamp: 0 }
  }
  const yyyy = d.getUTCFullYear()
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  return {
    date: `${yyyy}-${mm}-${dd}`,
    year: String(yyyy),
    timestamp: d.getTime()
  }
}

function estimateReadingMinutes(src = ''): number {
  const cleaned = src
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  const cjkChars = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length
  const latinWords = (cleaned.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length
  const minutes = Math.ceil((cjkChars + latinWords * 1.5) / 360)
  return Math.max(1, minutes)
}

declare const data: PostItem[]
export { data }

export default createContentLoader(['writing/*/index.md', 'research/*/index.md', 'learning/*/index.md'], {
  includeSrc: true,
  transform(rawData): PostItem[] {
    return rawData
      .filter((page) => page.frontmatter?.draft !== true && Boolean(page.frontmatter?.date))
      .map((page) => {
        const fm = page.frontmatter || {}
        const { date, year, timestamp } = formatDate(fm.date)
        const section = page.url.split('/').filter(Boolean)[0] || 'writing'
        const tags = Array.isArray(fm.tags)
          ? fm.tags.map((t: unknown) => String(t).trim()).filter(Boolean)
          : typeof fm.tags === 'string'
            ? fm.tags.split(/[·,，\s]+/).map((t: string) => t.trim()).filter(Boolean)
            : []

        return {
          title: String(fm.title || '无题'),
          url: page.url,
          section,
          date,
          year,
          timestamp,
          category: String(fm.category || '随笔'),
          status: fm.status ? String(fm.status) : undefined,
          featured: Boolean(fm.featured),
          tags,
          summary: String(fm.summary || fm.description || ''),
          readingMinutes: estimateReadingMinutes(page.src)
        }
      })
      .sort((a, b) => b.timestamp - a.timestamp || a.title.localeCompare(b.title, 'zh-CN'))
  }
})
