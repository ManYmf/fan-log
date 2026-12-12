import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import ArchiveList from './components/ArchiveList.vue'
import Col from './components/Col.vue'
import NeteaseMusic from './components/NeteaseMusic.vue'
import PostList from './components/PostList.vue'
import RecentPosts from './components/RecentPosts.vue'
import TagExplorer from './components/TagExplorer.vue'
import TwoCols from './components/TwoCols.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('PostList', PostList)
    app.component('RecentPosts', RecentPosts)
    app.component('ArchiveList', ArchiveList)
    app.component('TagExplorer', TagExplorer)
    app.component('NeteaseMusic', NeteaseMusic)
    app.component('TwoCols', TwoCols)
    app.component('Col', Col)
  }
} satisfies Theme
