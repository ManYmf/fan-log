<script setup lang="ts">
import { useData, useRoute, withBase } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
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

const zoomSrc = ref<string>('')
const zoomAlt = ref<string>('')

function handleDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return

  if (target.tagName === 'IMG' && target.closest('.vp-doc') && !target.classList.contains('no-zoom')) {
    const img = target as HTMLImageElement
    zoomSrc.value = img.currentSrc || img.src
    zoomAlt.value = img.alt || ''
    return
  }

  const anchor = target.closest('.vp-doc a') as HTMLAnchorElement | null
  if (anchor) {
    const href = anchor.getAttribute('href') || ''
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(href) && !anchor.target) {
      e.preventDefault()
      zoomSrc.value = anchor.href
      zoomAlt.value = anchor.textContent?.trim() || ''
    }
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && zoomSrc.value) {
    zoomSrc.value = ''
  }
}

watch(
  () => route.path,
  () => {
    zoomSrc.value = ''
  }
)

onMounted(() => {
  document.addEventListener('click', handleDocClick)
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocClick)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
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

  <Teleport to="body">
    <Transition name="fan-fade">
      <div
        v-if="zoomSrc"
        class="fan-lightbox"
        role="dialog"
        aria-modal="true"
        @click="zoomSrc = ''"
      >
        <button
          type="button"
          class="fan-lightbox-close"
          aria-label="关闭大图预览"
          @click.stop="zoomSrc = ''"
        >
          ✕
        </button>
        <img :src="zoomSrc" :alt="zoomAlt" class="fan-lightbox-img" @click.stop />
        <p v-if="zoomAlt" class="fan-lightbox-caption">{{ zoomAlt }}</p>
      </div>
    </Transition>
  </Teleport>
</template>
