<script setup lang="ts">
import PostList from './PostList.vue'

withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 5
  }
)
</script>

<template>
  <PostList :limit="limit" :showFilter="false" />
</template>
