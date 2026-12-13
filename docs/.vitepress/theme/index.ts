import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import ArchiveList from './components/ArchiveList.vue'
import BentoProfile from './components/BentoProfile.vue'
import Col from './components/Col.vue'
import HeroCover3D from './components/HeroCover3D.vue'
import NeteaseMusic from './components/NeteaseMusic.vue'
import PostList from './components/PostList.vue'
import RecentPosts from './components/RecentPosts.vue'
import SpatialStage3D from './components/SpatialStage3D.vue'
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
    app.component('SpatialStage3D', SpatialStage3D)
    app.component('BentoProfile', BentoProfile)
    app.component('HeroCover3D', HeroCover3D)
  }
} satisfies Theme
