<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref } from 'vue'
import { data as posts } from '../posts.data.mts'

const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

const totalPosts = computed(() => posts.length)
const totalMinutes = computed(() =>
  posts.reduce((acc, p) => acc + (p.readingMinutes || 0), 0)
)

async function copyWechat() {
  const id = 'yu15611688879'
  try {
    await navigator.clipboard.writeText(id)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2400)
  } catch {
    copied.value = true
  }
}
</script>

<template>
  <div class="fan-bento-grid">
    <!-- Card 1: Research (3D Reconstruction & Post-Training) -->
    <a :href="withBase('/research/')" class="fan-bento-card fan-bento-research">
      <div class="fan-bento-head">
        <span class="fan-bento-chip chip-blue">研究 · Research</span>
        <div class="fan-mini-cube-wrap" aria-hidden="true">
          <div class="fan-mini-cube">
            <span class="face f-front" />
            <span class="face f-back" />
            <span class="face f-left" />
            <span class="face f-right" />
            <span class="face f-top" />
            <span class="face f-bottom" />
          </div>
        </div>
      </div>
      <div class="fan-bento-body">
        <h4>3D 重建与后训练</h4>
        <p>南京大学 AI 学院 NLP 组 · 直博生（博 0），探索三维空间表征与基础模型对齐演进。</p>
      </div>
    </a>

    <!-- Card 2: Music (Trombone Principal & Guitar) -->
    <div class="fan-bento-card fan-bento-music">
      <div class="fan-bento-head">
        <span class="fan-bento-chip chip-green">音乐 · Symphony</span>
        <div class="fan-eq-bars" aria-hidden="true">
          <span class="eq-bar b1" />
          <span class="eq-bar b2" />
          <span class="eq-bar b3" />
          <span class="eq-bar b4" />
          <span class="eq-bar b5" />
        </div>
      </div>
      <div class="fan-bento-body">
        <h4>长号与吉他</h4>
        <p>南京大学交响乐团长号首席。在快节奏的屏幕之外，保留呼吸、共鸣与缓慢的踏实感。</p>
      </div>
    </div>

    <!-- Card 3: Writing & Football -->
    <a :href="withBase('/writing/')" class="fan-bento-card fan-bento-writing">
      <div class="fan-bento-head">
        <span class="fan-bento-chip chip-orange">写作与绿茵 · Life</span>
        <span class="fan-bento-metric">{{ totalPosts }} 篇 · 约 {{ totalMinutes }} 分钟</span>
      </div>
      <div class="fan-bento-body">
        <h4>随笔、复盘与足球</h4>
        <p>平时踢球锻炼，写研究札记、求学反思与阶段书信，留下一个鲜活具体的人。</p>
      </div>
    </a>

    <!-- Card 4: WeChat Connection -->
    <button
      type="button"
      class="fan-bento-card fan-bento-connect"
      @click="copyWechat"
    >
      <div class="fan-bento-head">
        <span class="fan-bento-chip chip-purple">同频连接 · WeChat</span>
        <span class="fan-copy-pill" :class="{ copied }">
          {{ copied ? '✓ 已复制微信号' : '点击复制' }}
        </span>
      </div>
      <div class="fan-bento-body">
        <h4 class="fan-wechat-id">yu15611688879</h4>
        <p>如果这里有你感兴趣的研究方向或生活话题，随时欢迎加微信认识交流。</p>
      </div>
    </button>
  </div>
</template>
