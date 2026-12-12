<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed } from 'vue'
import { data as posts, type PostItem } from '../posts.data.mts'

const groups = computed(() => {
  const map = new Map<string, PostItem[]>()
  for (const post of posts) {
    const yr = post.year || '未标日期'
    if (!map.has(yr)) map.set(yr, [])
    map.get(yr)!.push(post)
  }
  return Array.from(map.entries()).map(([year, items]) => ({ year, items }))
})
</script>

<template>
  <div class="fan-archive">
    <div v-if="groups.length === 0" class="fan-empty-hint">暂无归档文章。</div>
    <section v-for="group in groups" :key="group.year" class="fan-archive-year-block">
      <div class="fan-archive-year-header">
        <h2 class="fan-archive-year">{{ group.year }}</h2>
        <span class="fan-archive-count">{{ group.items.length }} 篇</span>
      </div>
      <ul class="fan-archive-list">
        <li v-for="post in group.items" :key="post.url" class="fan-archive-item">
          <span class="fan-archive-date">{{ post.date ? post.date.slice(5) : '—' }}</span>
          <a :href="withBase(post.url)" class="fan-archive-link">{{ post.title }}</a>
          <span class="fan-archive-cat">{{ post.category }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>
