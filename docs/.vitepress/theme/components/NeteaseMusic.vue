<script setup lang="ts">
defineProps<{
  id: string
  title?: string
  artist?: string
}>()
</script>

<template>
  <div class="fan-music-card">
    <div class="fan-music-header">
      <span class="fan-music-icon">♪</span>
      <div class="fan-music-info">
        <span class="fan-music-title">{{ title || '音乐分享' }}</span>
        <span v-if="artist" class="fan-music-artist">· {{ artist }}</span>
      </div>
      <a
        :href="`https://music.163.com/#/song?id=${id}`"
        target="_blank"
        rel="noopener noreferrer"
        class="fan-music-ext"
      >
        在网易云音乐打开 ↗
      </a>
    </div>
    <iframe
      class="fan-music-iframe"
      frameborder="0"
      marginwidth="0"
      marginheight="0"
      height="86"
      :src="`https://music.163.com/outchain/player?type=2&id=${id}&auto=0&height=66`"
      loading="lazy"
      title="网易云音乐播放器"
    />
  </div>
</template>
