import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import footnote from 'markdown-it-footnote'
import { defineConfig, type DefaultTheme } from 'vitepress'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.resolve(__dirname, '..')

interface ScannedEntry {
  title: string
  link: string
  date: number
  order: number
}

function scanSectionEntries(section: string, sortBy: 'date' | 'order'): DefaultTheme.SidebarItem[] {
  const sectionDir = path.join(docsRoot, section)
  if (!fs.existsSync(sectionDir)) return []

  const entries: ScannedEntry[] = []
  for (const dirent of fs.readdirSync(sectionDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue
    const indexMd = path.join(sectionDir, dirent.name, 'index.md')
    if (!fs.existsSync(indexMd)) continue

    const raw = fs.readFileSync(indexMd, 'utf-8')
    const { data, content } = matter(raw)
    if (data.draft === true) continue

    const headingMatch = content.match(/^#\s+(.+)$/m)
    const title = String(data.title || (headingMatch ? headingMatch[1].trim() : dirent.name))
    const dateVal = data.date ? new Date(data.date).getTime() : 0
    const orderVal = typeof data.order === 'number' ? data.order : 999

    entries.push({
      title,
      link: `/${section}/${dirent.name}/`,
      date: Number.isNaN(dateVal) ? 0 : dateVal,
      order: orderVal
    })
  }

  if (sortBy === 'date') {
    entries.sort((a, b) => b.date - a.date || a.title.localeCompare(b.title, 'zh-CN'))
  } else {
    entries.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'))
  }

  return entries.map(({ title, link }) => ({ text: title, link }))
}

function buildSidebar(): DefaultTheme.SidebarItem[] {
  const writingItems = scanSectionEntries('writing', 'date')
  const researchItems = scanSectionEntries('research', 'date')
  const learningItems = scanSectionEntries('learning', 'order')

  return [
    {
      text: '概览',
      items: [
        { text: '凡的笔记', link: '/' },
        { text: '关于', link: '/about/' }
      ]
    },
    {
      text: '写作',
      collapsed: false,
      items: [
        { text: '写作总览', link: '/writing/' },
        ...writingItems
      ]
    },
    {
      text: '研究',
      collapsed: false,
      items: [
        { text: '研究方向', link: '/research/' },
        ...researchItems
      ]
    },
    {
      text: '学习',
      collapsed: false,
      items: [
        { text: '学习总览', link: '/learning/' },
        ...learningItems
      ]
    },
    {
      text: '索引与许可',
      collapsed: false,
      items: [
        { text: '归档', link: '/archive/' },
        { text: '标签', link: '/tags/' },
        { text: '内容许可', link: '/license/' }
      ]
    }
  ]
}

function copyDirSyncSafe(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDirSyncSafe(srcPath, destPath)
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

function copyArticleImageDirs(srcDir: string, outDir: string) {
  for (const section of ['writing', 'research', 'learning']) {
    const sectionPath = path.join(srcDir, section)
    if (!fs.existsSync(sectionPath)) continue

    for (const dirent of fs.readdirSync(sectionPath, { withFileTypes: true })) {
      if (!dirent.isDirectory()) continue
      const imgSrc = path.join(sectionPath, dirent.name, 'images')
      if (!fs.existsSync(imgSrc)) continue

      const imgDest = path.join(outDir, section, dirent.name, 'images')
      copyDirSyncSafe(imgSrc, imgDest)
    }
  }
}

export default defineConfig({
  base: '/fan-log/',
  lang: 'zh-CN',
  title: '凡的笔记',
  description: '人、机器与生活——记录研究中的思考，也收集生活里的片段。',
  appearance: 'dark',
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: 'https://manymf.github.io/fan-log/'
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/fan-log/fan-avatar-rounded.svg' }],
    ['meta', { name: 'theme-color', content: '#2586C8' }]
  ],

  markdown: {
    math: true,
    config(md) {
      md.use(footnote)
    }
  },

  buildEnd(siteConfig) {
    copyArticleImageDirs(siteConfig.srcDir, siteConfig.outDir)
  },

  themeConfig: {
    logo: '/fan-avatar-rounded.svg',
    siteTitle: '凡的笔记',

    nav: [
      { text: '首页', link: '/' },
      { text: '写作', link: '/writing/', activeMatch: '^/writing/' },
      { text: '研究', link: '/research/', activeMatch: '^/research/' },
      { text: '学习', link: '/learning/', activeMatch: '^/learning/' },
      { text: '归档', link: '/archive/' },
      { text: '标签', link: '/tags/' },
      { text: '关于', link: '/about/' }
    ],

    sidebar: buildSidebar(),

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ManYmf/fan-log' }
    ],

    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize(text) {
              const segmenter =
                typeof Intl !== 'undefined' && 'Segmenter' in Intl
                  ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
                  : null
              if (segmenter) {
                const tokens: string[] = []
                for (const seg of segmenter.segment(text)) {
                  if (seg.isWordLike) tokens.push(seg.segment.toLowerCase())
                }
                return tokens
              }
              return text.toLowerCase().split(/[\s\-_/.,;:!?()[\]{}"'“”‘’、，。！？；：]+/).filter(Boolean)
            }
          },
          searchOptions: {
            fuzzy: 0.15,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 }
          }
        },
        translations: {
          button: {
            buttonText: '搜索笔记',
            buttonAriaLabel: '搜索笔记'
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关内容',
            footer: {
              selectText: '打开',
              selectKeyAriaLabel: '回车',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上箭头',
              navigateDownKeyAriaLabel: '向下箭头',
              closeText: '关闭',
              closeKeyAriaLabel: 'ESC'
            }
          }
        }
      }
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'medium'
      }
    },

    darkModeSwitchLabel: '主题外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '目录导航',
    returnToTopLabel: '回到顶部',

    footer: {
      message: '原创文章采用 <a href="/fan-log/license/">CC BY 4.0</a> 许可 · 站点代码采用 MIT 许可',
      copyright: '© 2026 Fan · 凡的笔记'
    }
  }
})
