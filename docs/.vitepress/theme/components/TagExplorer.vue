<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, onMounted, ref } from 'vue'
import { data as posts, type PostItem } from '../posts.data.mts'

const selectedTag = ref<string>('')

const tagMap = computed(() => {
  const map = new Map<string, PostItem[]>()
  for (const post of posts) {
    for (const tag of post.tags) {
      if (!map.has(tag)) map.set(tag, [])
      map.get(tag)!.push(post)
    }
  }
  return Array.from(map.entries()).sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'zh-CN')
  )
})

const displayedGroups = computed(() => {
  if (!selectedTag.value) return tagMap.value
  return tagMap.value.filter(([tag]) => tag === selectedTag.value)
})

function toggleTag(tag: string) {
  selectedTag.value = selectedTag.value === tag ? '' : tag
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href)
    if (selectedTag.value) {
      url.searchParams.set('tag', selectedTag.value)
    } else {
      url.searchParams.delete('tag')
    }
    window.history.replaceState({}, '', url.toString())
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    const t = new URLSearchParams(window.location.search).get('tag')
    if (t) selectedTag.value = t
  }
})
</script>

<template>
  <div class="fan-tags-page">
    <div v-if="tagMap.length === 0" class="fan-empty-hint">暂无标签。</div>
    <template v-else>
      <div class="fan-tag-cloud">
        <button
          type="button"
          class="fan-tag-pill"
          :class="{ active: selectedTag === '' }"
          @click="toggleTag('')"
        >
          全部标签
          <span class="fan-tag-count">{{ posts.length }}</span>
        </button>
        <button
          v-for="[tag, items] in tagMap"
          :key="tag"
          type="button"
          class="fan-tag-pill"
          :class="{ active: selectedTag === tag }"
          @click="toggleTag(tag)"
        >
          # {{ tag }}
          <span class="fan-tag-count">{{ items.length }}</span>
        </button>
      </div>

      <div class="fan-tag-sections">
        <section v-for="[tag, items] in displayedGroups" :key="tag" class="fan-tag-group">
          <h3 class="fan-tag-group-title"># {{ tag }}</h3>
          <ul class="fan-archive-list">
            <li v-for="post in items" :key="post.url" class="fan-archive-item">
              <span class="fan-archive-date">{{ post.date || '—' }}</span>
              <a :href="withBase(post.url)" class="fan-archive-link">{{ post.title }}</a>
              <span class="fan-archive-cat">{{ post.category }}</span>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>
