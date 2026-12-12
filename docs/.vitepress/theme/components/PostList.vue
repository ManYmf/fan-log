<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref } from 'vue'
import { data as posts } from '../posts.data.mts'

const props = withDefaults(
  defineProps<{
    section?: string
    category?: string
    limit?: number
    showFilter?: boolean
    emptyText?: string
  }>(),
  {
    section: '',
    category: '',
    limit: 0,
    showFilter: true,
    emptyText: '暂无文章。'
  }
)

const activeCategory = ref<string>(props.category || '全部')

const scopedPosts = computed(() => {
  return props.section ? posts.filter((p) => p.section === props.section) : posts
})

const categories = computed(() => {
  if (props.category) return []
  const set = new Set<string>()
  for (const p of scopedPosts.value) {
    if (p.category) set.add(p.category)
  }
  return ['全部', ...Array.from(set)]
})

const filteredPosts = computed(() => {
  const targetCat = props.category || activeCategory.value
  let list = targetCat && targetCat !== '全部'
    ? scopedPosts.value.filter((p) => p.category === targetCat)
    : scopedPosts.value
  if (props.limit > 0) {
    list = list.slice(0, props.limit)
  }
  return list
})
</script>

<template>
  <div class="fan-post-list-wrap">
    <div
      v-if="showFilter && !category && categories.length > 2"
      class="fan-category-tabs"
      role="tablist"
    >
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="fan-cat-chip"
        :class="{ active: activeCategory === cat }"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div v-if="filteredPosts.length === 0" class="fan-empty-hint">
      {{ emptyText }}
    </div>

    <div v-else class="fan-post-cards">
      <a
        v-for="post in filteredPosts"
        :key="post.url"
        :href="withBase(post.url)"
        class="fan-post-card"
      >
        <div class="fan-post-card-meta">
          <span v-if="post.date" class="fan-post-date">{{ post.date }}</span>
          <span class="fan-post-badge">{{ post.category }}</span>
          <span class="fan-post-reading">约 {{ post.readingMinutes }} 分钟</span>
          <span v-if="post.featured" class="fan-post-featured">精选</span>
        </div>
        <h3 class="fan-post-card-title">{{ post.title }}</h3>
        <p v-if="post.summary" class="fan-post-card-summary">{{ post.summary }}</p>
        <div v-if="post.tags.length" class="fan-post-card-tags">
          <span v-for="tag in post.tags" :key="tag" class="fan-tag-mini"># {{ tag }}</span>
        </div>
      </a>
    </div>
  </div>
</template>
