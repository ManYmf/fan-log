<script setup lang="ts">
import { withBase } from 'vitepress'
import { ref } from 'vue'

const frameRef = ref<HTMLElement | null>(null)
const rx = ref(0)
const ry = ref(0)
const px = ref(0)
const py = ref(0)
const spotX = ref(50)
const spotY = ref(50)
const hovering = ref(false)

function onMove(e: PointerEvent) {
  const el = frameRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width
  const ny = (e.clientY - rect.top) / rect.height

  hovering.value = true
  spotX.value = nx * 100
  spotY.value = ny * 100
  ry.value = (nx - 0.5) * 9
  rx.value = (0.5 - ny) * 8
  px.value = (0.5 - nx) * 14
  py.value = (0.5 - ny) * 10
}

function onLeave() {
  hovering.value = false
  rx.value = 0
  ry.value = 0
  px.value = 0
  py.value = 0
}
</script>

<template>
  <div
    ref="frameRef"
    class="fan-hero-diorama"
    :class="{ 'is-hovering': hovering }"
    @pointermove="onMove"
    @pointerleave="onLeave"
  >
    <div
      class="fan-diorama-card"
      :style="{
        transform: `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
      }"
    >
      <div class="fan-diorama-img-clip">
        <img
          :src="withBase('/images/fan-notes-cover.jpg')"
          alt="凡的笔记 · 暮色书桌封面"
          class="fan-diorama-img no-zoom"
          :style="{
            transform: `scale(1.06) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`
          }"
        />
        <div
          class="fan-diorama-glare"
          :style="{
            background: `radial-gradient(460px circle at ${spotX.toFixed(1)}% ${spotY.toFixed(1)}%, rgba(255, 224, 178, 0.22), rgba(83, 172, 232, 0.12) 42%, transparent 75%)`
          }"
        />
        <div class="fan-diorama-vignette" />
      </div>

      <div class="fan-diorama-badge">
        <span class="fan-diorama-motto">人、机器与生活。</span>
        <span class="fan-diorama-sub">NJU AI · 3D Reconstruction &amp; Post-Training · Symphony</span>
      </div>
    </div>
  </div>
</template>
