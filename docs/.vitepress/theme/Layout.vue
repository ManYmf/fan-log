<script setup lang="ts">
import { useData, useRoute, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { data as posts } from './posts.data.mts'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
const route = useRoute()

const currentPost = computed(() => {
  const path = route.path.replace(/^\/fan-log/, '')
  return posts.find((p) => p.url === path || p.url === `${path}/`)
})

const formattedDate = computed(() => {
  if (currentPost.value?.date) return currentPost.value.date
  const raw = frontmatter.value?.date
  if (!raw) return ''
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return String(raw).slice(0, 10)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
})

const tags = computed<string[]>(() => {
  if (currentPost.value?.tags?.length) return currentPost.value.tags
  const raw = frontmatter.value?.tags
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean)
  return []
})

// Reading Progress & Scroll Ring State
const scrollProgress = ref(0)
const showScrollTop = ref(false)
const scrollPercent = computed(() => Math.round(scrollProgress.value * 100))
const ringCircumference = 2 * Math.PI * 15
const ringDashOffset = computed(
  () => ringCircumference * (1 - scrollProgress.value)
)

function updateScrollMetrics() {
  if (typeof window === 'undefined') return
  const scrollTop = window.scrollY || document.documentElement.scrollTop || 0
  const docHeight =
    document.documentElement.scrollHeight - document.documentElement.clientHeight
  scrollProgress.value = docHeight > 40 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0
  showScrollTop.value = scrollTop > 320
  document.documentElement.style.setProperty('--fan-scroll-y', `${scrollTop.toFixed(0)}px`)
}

function scrollToTopSmooth() {
  if (typeof window === 'undefined') return
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Lightbox with Wheel Zoom
const zoomSrc = ref<string>('')
const zoomAlt = ref<string>('')
const zoomScale = ref(1)

function handleDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return

  if (target.tagName === 'IMG' && target.closest('.vp-doc') && !target.classList.contains('no-zoom')) {
    const img = target as HTMLImageElement
    zoomSrc.value = img.currentSrc || img.src
    zoomAlt.value = img.alt || ''
    zoomScale.value = 1
    return
  }

  const anchor = target.closest('.vp-doc a') as HTMLAnchorElement | null
  if (anchor) {
    const href = anchor.getAttribute('href') || ''
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(href) && !anchor.target) {
      e.preventDefault()
      zoomSrc.value = anchor.href
      zoomAlt.value = anchor.textContent?.trim() || ''
      zoomScale.value = 1
    }
  }
}

function handleLightboxWheel(e: WheelEvent) {
  e.preventDefault()
  const delta = e.deltaY < 0 ? 0.18 : -0.18
  zoomScale.value = Math.min(3.4, Math.max(0.7, zoomScale.value + delta))
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && zoomSrc.value) {
    zoomSrc.value = ''
  }
}

// Global Delegated 3D Perspective Tilt & Specular Cursor Spotlight
const TILT_SELECTOR =
  '.fan-post-card, .research-card, .fan-bento-card, .fan-col, .fan-music-card'
let activeTiltEl: HTMLElement | null = null
let supportsHover = false
let prefersReducedMotion = false

function resetTiltCard(el: HTMLElement | null) {
  if (!el) return
  el.style.setProperty('--rx', '0deg')
  el.style.setProperty('--ry', '0deg')
  el.style.setProperty('--spot-opacity', '0')
  el.classList.remove('is-tilting')
}

function handleGlobalPointerMove(e: PointerEvent) {
  if (!supportsHover || prefersReducedMotion) return
  const target = e.target as HTMLElement | null
  const card = target?.closest(TILT_SELECTOR) as HTMLElement | null

  if (activeTiltEl && activeTiltEl !== card) {
    resetTiltCard(activeTiltEl)
    activeTiltEl = null
  }

  if (!card) return
  activeTiltEl = card

  const rect = card.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const nx = x / Math.max(1, rect.width)
  const ny = y / Math.max(1, rect.height)

  //Softer max angle for large cards so reading remains steady
  const maxDeg = rect.height > 260 ? 3.5 : 6.2
  const ry = (nx - 0.5) * maxDeg * 2
  const rx = (0.5 - ny) * maxDeg * 1.8

  card.classList.add('is-tilting')
  card.style.setProperty('--mx', `${x.toFixed(1)}px`)
  card.style.setProperty('--my', `${y.toFixed(1)}px`)
  card.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
  card.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
  card.style.setProperty('--spot-opacity', '1')
}

// Scroll-Reveal Choreography & Page Route Transition
let revealObserver: IntersectionObserver | null = null

function setupScrollReveals() {
  if (typeof window === 'undefined' || prefersReducedMotion) return
  revealObserver?.disconnect()

  const docContainer = document.querySelector('.VPContent .vp-doc') as HTMLElement | null
  if (!docContainer) return

  // Trigger clean spatial entrance on route change
  docContainer.classList.remove('fan-page-enter')
  void docContainer.offsetWidth
  docContainer.classList.add('fan-page-enter')

  const candidates = docContainer.querySelectorAll<HTMLElement>(
    ':scope > div > h2, :scope > div > h3, :scope > div > p, :scope > div > blockquote, :scope > div > pre, :scope > div > table, :scope > div > ul, :scope > div > ol, .fan-post-card, .research-card, .fan-bento-card, .fan-two-cols, .fan-music-card, .fan-spatial-stage'
  )

  const viewportFold = window.innerHeight * 0.94

  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement
          el.classList.add('is-revealed')
          el.classList.remove('fan-reveal-init')
          revealObserver?.unobserve(el)
        }
      }
    },
    { rootMargin: '0px 0px -36px 0px', threshold: 0.06 }
  )

  candidates.forEach((el) => {
    const rect = el.getBoundingClientRect()
    // Elements already visible in initial viewport never flicker
    if (rect.top < viewportFold) {
      el.classList.remove('fan-reveal-init')
      el.classList.add('is-revealed')
    } else {
      el.classList.add('fan-reveal-init')
      revealObserver?.observe(el)
    }
  })
}

watch(
  () => route.path,
  async () => {
    zoomSrc.value = ''
    resetTiltCard(activeTiltEl)
    activeTiltEl = null
    await nextTick()
    updateScrollMetrics()
    setTimeout(setupScrollReveals, 45)
  }
)

onMounted(() => {
  supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  document.addEventListener('click', handleDocClick)
  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('pointermove', handleGlobalPointerMove, { passive: true })
  window.addEventListener('scroll', updateScrollMetrics, { passive: true })
  window.addEventListener('resize', updateScrollMetrics, { passive: true })

  updateScrollMetrics()
  setTimeout(setupScrollReveals, 60)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocClick)
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('pointermove', handleGlobalPointerMove)
  window.removeEventListener('scroll', updateScrollMetrics)
  window.removeEventListener('resize', updateScrollMetrics)
  revealObserver?.disconnect()
})
</script>

<template>
  <!-- Ambient Spatial Aurora & Subtle Perspective Depth Layer -->
  <div class="fan-ambient-backdrop" aria-hidden="true">
    <div class="fan-aurora-orb orb-primary" />
    <div class="fan-aurora-orb orb-secondary" />
    <div class="fan-spatial-grid" />
  </div>

  <!-- Top Laser Reading Progress Beam -->
  <div class="fan-reading-beam-track" aria-hidden="true">
    <div
      class="fan-reading-beam-bar"
      :style="{ transform: `scaleX(${scrollProgress.toFixed(4)})` }"
    />
  </div>

  <Layout>
    <template #doc-before>
      <div v-if="formattedDate" class="fan-article-meta-bar">
        <div class="fan-article-meta-row">
          <span v-if="frontmatter.category" class="fan-post-badge">
            {{ frontmatter.category }}
          </span>
          <span class="fan-article-meta-item">{{ formattedDate }}</span>
          <span v-if="currentPost?.readingMinutes" class="fan-article-meta-item">
            · 阅读约 {{ currentPost.readingMinutes }} 分钟
          </span>
          <span v-if="frontmatter.status" class="fan-article-status">
            {{ frontmatter.status }}
          </span>
        </div>
        <div v-if="tags.length" class="fan-article-tags-row">
          <a
            v-for="tag in tags"
            :key="tag"
            :href="withBase(`/tags/?tag=${encodeURIComponent(tag)}`)"
            class="fan-article-tag-link"
          >
            # {{ tag }}
          </a>
        </div>
      </div>
    </template>
  </Layout>

  <!-- Floating Reading Progress Ring + Back to Top Capsule -->
  <Transition name="fan-float-up">
    <button
      v-if="showScrollTop"
      type="button"
      class="fan-scroll-capsule"
      aria-label="回到页面顶部"
      @click="scrollToTopSmooth"
    >
      <svg class="fan-ring-svg" width="36" height="36" viewBox="0 0 36 36">
        <circle
          class="fan-ring-bg"
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke-width="2.5"
        />
        <circle
          class="fan-ring-fg"
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke-width="2.5"
          :stroke-dasharray="ringCircumference"
          :stroke-dashoffset="ringDashOffset"
        />
      </svg>
      <span class="fan-scroll-pct">{{ scrollPercent }}%</span>
      <span class="fan-scroll-arrow">↑</span>
    </button>
  </Transition>

  <!-- Click-to-Zoom & Wheel-Zoomable Image Lightbox -->
  <Teleport to="body">
    <Transition name="fan-fade">
      <div
        v-if="zoomSrc"
        class="fan-lightbox"
        role="dialog"
        aria-modal="true"
        @click="zoomSrc = ''"
        @wheel="handleLightboxWheel"
      >
        <div class="fan-lightbox-toolbar" @click.stop>
          <span class="fan-lightbox-hint">滚轮缩放 · {{ Math.round(zoomScale * 100) }}%</span>
          <button
            v-if="zoomScale !== 1"
            type="button"
            class="fan-lightbox-btn"
            @click="zoomScale = 1"
          >
            重置
          </button>
          <button
            type="button"
            class="fan-lightbox-btn"
            aria-label="关闭大图预览"
            @click="zoomSrc = ''"
          >
            ✕ 关闭
          </button>
        </div>
        <img
          :src="zoomSrc"
          :alt="zoomAlt"
          class="fan-lightbox-img"
          :style="{ transform: `scale(${zoomScale.toFixed(2)})` }"
          @click.stop
        />
        <p v-if="zoomAlt" class="fan-lightbox-caption">{{ zoomAlt }}</p>
      </div>
    </Transition>
  </Teleport>
</template>
