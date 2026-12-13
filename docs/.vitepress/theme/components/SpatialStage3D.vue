<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'hero' | 'research'
  }>(),
  {
    variant: 'hero'
  }
)

type ModeKey = '3dgs' | 'acoustic' | 'latent'

interface ModeMeta {
  key: ModeKey
  label: string
  badge: string
  subtitle: string
}

const modes: ModeMeta[] = [
  {
    key: '3dgs',
    label: '三维重建 · 3DGS',
    badge: 'Multi-View & Gaussian Splats',
    subtitle: '多视角相机视锥与三维高斯点云流形重建'
  },
  {
    key: 'acoustic',
    label: '交响谐波 · 长号',
    badge: 'Brass Bell & Standing Wave',
    subtitle: '铜管驻波声场与二维贝塞尔谐波共振曲面'
  },
  {
    key: 'latent',
    label: '潜空间流形 · 后训练',
    badge: 'Latent Alignment Trajectory',
    subtitle: '高维特征聚类与偏好对齐梯度演化轨迹'
  }
]

const activeMode = ref<ModeKey>('3dgs')
const showFrustums = ref(true)
const autoRotate = ref(true)
const canvasWrap = ref<HTMLElement | null>(null)
const isDark = ref(true)

const PARTICLE_COUNT = 2600

let cleanupFn: (() => void) | null = null
let triggerMorphFn: ((mode: ModeKey) => void) | null = null
let toggleFrustumsFn: ((visible: boolean) => void) | null = null

function selectMode(mode: ModeKey) {
  activeMode.value = mode
  if (mode !== '3dgs') {
    toggleFrustumsFn?.(false)
  } else {
    toggleFrustumsFn?.(showFrustums.value)
  }
  triggerMorphFn?.(mode)
}

function toggleCameraFrustums() {
  showFrustums.value = !showFrustums.value
  if (activeMode.value === '3dgs') {
    toggleFrustumsFn?.(showFrustums.value)
  }
}

watch(isDark, () => {
  triggerMorphFn?.(activeMode.value)
})

onMounted(async () => {
  if (typeof window === 'undefined' || !canvasWrap.value) return

  const checkDark = () => {
    isDark.value = document.documentElement.classList.contains('dark')
  }
  checkDark()

  const themeObserver = new MutationObserver(checkDark)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) {
    autoRotate.value = false
  }

  const THREE = await import('../three-lite')
  const container = canvasWrap.value
  if (!container) {
    themeObserver.disconnect()
    return
  }

  const width = container.clientWidth || 720
  const height = container.clientHeight || (props.variant === 'hero' ? 340 : 290)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
  camera.position.set(0, 1.35, 6.4)
  camera.lookAt(0, 0, 0)

  let renderer: import('three').WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    })
  } catch {
    themeObserver.disconnect()
    return
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  // Subtle spatial coordinate grid ring
  const ringGeo = new THREE.RingGeometry(2.35, 2.37, 96)
  ringGeo.rotateX(-Math.PI / 2)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide
  })
  const floorRing = new THREE.Mesh(ringGeo, ringMat)
  floorRing.position.y = -1.35
  rootGroup.add(floorRing)

  const innerRingGeo = new THREE.RingGeometry(1.35, 1.365, 72)
  innerRingGeo.rotateX(-Math.PI / 2)
  const innerRing = new THREE.Mesh(innerRingGeo, ringMat)
  innerRing.position.y = -1.35
  rootGroup.add(innerRing)

  // Generate 3 mathematical point-cloud targets
  const targets: Record<ModeKey, Float32Array> = {
    '3dgs': new Float32Array(PARTICLE_COUNT * 3),
    acoustic: new Float32Array(PARTICLE_COUNT * 3),
    latent: new Float32Array(PARTICLE_COUNT * 3)
  }

  const colorsDark: Record<ModeKey, Float32Array> = {
    '3dgs': new Float32Array(PARTICLE_COUNT * 3),
    acoustic: new Float32Array(PARTICLE_COUNT * 3),
    latent: new Float32Array(PARTICLE_COUNT * 3)
  }

  const colorsLight: Record<ModeKey, Float32Array> = {
    '3dgs': new Float32Array(PARTICLE_COUNT * 3),
    acoustic: new Float32Array(PARTICLE_COUNT * 3),
    latent: new Float32Array(PARTICLE_COUNT * 3)
  }

  const sizes = new Float32Array(PARTICLE_COUNT)
  const phases = new Float32Array(PARTICLE_COUNT)

  const c1 = new THREE.Color()
  const c2 = new THREE.Color()

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3
    const t = i / PARTICLE_COUNT
    phases[i] = Math.random() * Math.PI * 2
    sizes[i] = 0.55 + Math.random() * 0.95

    // 1) 3DGS: Torus Knot (p=2, q=3) surface + volumetric Gaussian scatter
    const u = t * Math.PI * 2 * 3
    const tubeAngle = (i * 2.399963) % (Math.PI * 2)
    const p = 2
    const q = 3
    const rKnot = 0.92 + 0.36 * Math.cos(q * u)
    const cx = rKnot * Math.cos(p * u)
    const cy = 0.38 * Math.sin(q * u)
    const cz = rKnot * Math.sin(p * u)

    // Local normal frame approximation around knot spine
    const tubeR = 0.24 + (Math.random() - 0.5) * 0.13
    const radialAngle = Math.atan2(cz, cx)
    targets['3dgs'][i3] = cx + tubeR * Math.cos(tubeAngle) * Math.cos(radialAngle)
    targets['3dgs'][i3 + 1] = cy + tubeR * Math.sin(tubeAngle)
    targets['3dgs'][i3 + 2] = cz + tubeR * Math.cos(tubeAngle) * Math.sin(radialAngle)

    c1.setHSL(0.55 + 0.14 * Math.sin(u), 0.85, 0.64)
    colorsDark['3dgs'][i3] = c1.r
    colorsDark['3dgs'][i3 + 1] = c1.g
    colorsDark['3dgs'][i3 + 2] = c1.b

    c2.setHSL(0.56 + 0.12 * Math.sin(u), 0.82, 0.38)
    colorsLight['3dgs'][i3] = c2.r
    colorsLight['3dgs'][i3 + 1] = c2.g
    colorsLight['3dgs'][i3 + 2] = c2.b

    // 2) Acoustic Brass Wave: Standing harmonic ripples + trombone flare envelope
    const ringIdx = Math.sqrt(t)
    const theta = i * 2.3999632
    const radius = ringIdx * 2.15
    const standingWave =
      0.58 * Math.cos(radius * 4.2) * Math.exp(-radius * 0.42) +
      0.22 * Math.sin(3.0 * theta) * Math.sin(radius * 2.6)
    targets.acoustic[i3] = radius * Math.cos(theta)
    targets.acoustic[i3 + 1] = standingWave + (Math.random() - 0.5) * 0.05
    targets.acoustic[i3 + 2] = radius * Math.sin(theta)

    const waveNorm = (standingWave + 0.7) / 1.4
    c1.setHSL(0.46 - waveNorm * 0.34, 0.85, 0.62)
    colorsDark.acoustic[i3] = c1.r
    colorsDark.acoustic[i3 + 1] = c1.g
    colorsDark.acoustic[i3 + 2] = c1.b

    c2.setHSL(0.48 - waveNorm * 0.36, 0.82, 0.37)
    colorsLight.acoustic[i3] = c2.r
    colorsLight.acoustic[i3 + 1] = c2.g
    colorsLight.acoustic[i3 + 2] = c2.b

    // 3) Latent Manifold: 3-arm spiral alignment trajectories converging toward reward basin
    const arm = i % 3
    const s = Math.pow(t, 0.78)
    const spiralAngle = s * 5.2 + (arm * Math.PI * 2) / 3
    const spiralR = 0.18 + (1.0 - s) * 2.05
    const spread = 0.16 * (1.0 - s * 0.6)
    targets.latent[i3] = spiralR * Math.cos(spiralAngle) + (Math.random() - 0.5) * spread
    targets.latent[i3 + 1] = (s - 0.5) * 1.65 + 0.22 * Math.sin(spiralAngle * 2.0)
    targets.latent[i3 + 2] = spiralR * Math.sin(spiralAngle) + (Math.random() - 0.5) * spread

    const armHue = arm === 0 ? 0.56 : arm === 1 ? 0.74 : 0.44
    c1.setHSL(armHue, 0.84, 0.65)
    colorsDark.latent[i3] = c1.r
    colorsDark.latent[i3 + 1] = c1.g
    colorsDark.latent[i3 + 2] = c1.b

    c2.setHSL(armHue, 0.8, 0.38)
    colorsLight.latent[i3] = c2.r
    colorsLight.latent[i3 + 1] = c2.g
    colorsLight.latent[i3 + 2] = c2.b
  }

  const currentPositions = new Float32Array(targets['3dgs'])
  const currentColors = new Float32Array(
    isDark.value ? colorsDark['3dgs'] : colorsLight['3dgs']
  )

  const particleGeo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(currentPositions, 3)
  const colAttr = new THREE.BufferAttribute(currentColors, 3)
  particleGeo.setAttribute('position', posAttr)
  particleGeo.setAttribute('aColor', colAttr)
  particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

  const splatMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: isDark.value ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uAlpha: { value: isDark.value ? 0.86 : 0.82 },
      uPointer: { value: new THREE.Vector3(99, 99, 99) }
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uPointer;
      varying vec3 vColor;
      varying float vDepthFade;

      void main() {
        vColor = aColor;
        vec3 pos = position;

        // Subtle organic harmonic breathing
        pos.y += sin(uTime * 1.35 + aPhase) * 0.028;
        pos.x += cos(uTime * 1.05 + aPhase * 0.7) * 0.018;

        // Gentle magnetic repulsion around 3D projected cursor
        vec3 diff = pos - uPointer;
        float dist = length(diff);
        if (dist < 0.95 && dist > 0.001) {
          float push = (1.0 - dist / 0.95);
          pos += normalize(diff) * push * push * 0.26;
        }

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float distToCam = max(1.5, -mvPosition.z);
        gl_PointSize = clamp(aSize * uPixelRatio * (115.0 / distToCam), 2.0, 26.0);
        vDepthFade = smoothstep(10.5, 3.2, distToCam);
      }
    `,
    fragmentShader: `
      uniform float uAlpha;
      varying vec3 vColor;
      varying float vDepthFade;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float r2 = dot(uv, uv) * 4.0;
        if (r2 > 1.0) discard;
        // True 2D Gaussian splat kernel
        float gaussian = exp(-r2 * 2.85);
        gl_FragColor = vec4(vColor, gaussian * uAlpha * vDepthFade);
      }
    `
  })

  const pointCloud = new THREE.Points(particleGeo, splatMaterial)
  rootGroup.add(pointCloud)

  // Multi-View SfM / 3DGS Camera Pose Frustums Group (8 orbiting camera poses)
  const frustumGroup = new THREE.Group()
  rootGroup.add(frustumGroup)

  const frustumMat = new THREE.LineBasicMaterial({
    color: isDark.value ? 0x7dd3fc : 0x1d70a8,
    transparent: true,
    opacity: isDark.value ? 0.62 : 0.55
  })

  const rayMat = new THREE.LineBasicMaterial({
    color: isDark.value ? 0x38bdf8 : 0x2586c8,
    transparent: true,
    opacity: isDark.value ? 0.18 : 0.16
  })

  function createCameraFrustumGeometry(w = 0.22, h = 0.14, d = 0.26) {
    const pts = [
      // Optical center -> 4 image plane corners
      0, 0, 0, -w, -h, d,
      0, 0, 0,  w, -h, d,
      0, 0, 0,  w,  h, d,
      0, 0, 0, -w,  h, d,
      // Image plane rectangle
      -w, -h, d,  w, -h, d,
       w, -h, d,  w,  h, d,
       w,  h, d, -w,  h, d,
      -w,  h, d, -w, -h, d,
      // Top 'up' indicator triangle
      -w * 0.45, h, d, 0, h * 1.48, d,
      0, h * 1.48, d, w * 0.45, h, d
    ]
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return geo
  }

  const sharedFrustumGeo = createCameraFrustumGeometry()
  const CAMERA_COUNT = 8
  for (let k = 0; k < CAMERA_COUNT; k++) {
    const angle = (k / CAMERA_COUNT) * Math.PI * 2
    const radius = 2.28
    const elev = 0.42 * Math.sin(angle * 2 + 0.6)
    const camPos = new THREE.Vector3(
      radius * Math.cos(angle),
      elev,
      radius * Math.sin(angle)
    )

    const frustumMesh = new THREE.LineSegments(sharedFrustumGeo, frustumMat)
    frustumMesh.position.copy(camPos)
    frustumMesh.lookAt(0, 0, 0)
    frustumGroup.add(frustumMesh)

    const rayGeo = new THREE.BufferGeometry().setFromPoints([
      camPos,
      camPos.clone().multiplyScalar(0.38)
    ])
    const rayLine = new THREE.Line(rayGeo, rayMat)
    frustumGroup.add(rayLine)
  }

  let targetPosArray = targets['3dgs']
  let targetColArray = isDark.value ? colorsDark['3dgs'] : colorsLight['3dgs']

  triggerMorphFn = (mode: ModeKey) => {
    targetPosArray = targets[mode]
    targetColArray = isDark.value ? colorsDark[mode] : colorsLight[mode]

    splatMaterial.blending = isDark.value ? THREE.AdditiveBlending : THREE.NormalBlending
    splatMaterial.uniforms.uAlpha.value = isDark.value ? 0.88 : 0.84
    splatMaterial.needsUpdate = true

    frustumMat.color.setHex(isDark.value ? 0x7dd3fc : 0x1d70a8)
    frustumMat.opacity = isDark.value ? 0.62 : 0.52
    rayMat.opacity = isDark.value ? 0.18 : 0.15
    ringMat.color.setHex(isDark.value ? 0x38bdf8 : 0x2586c8)
    ringMat.opacity = isDark.value ? 0.18 : 0.14
  }

  toggleFrustumsFn = (visible: boolean) => {
    frustumGroup.visible = visible
  }

  // Interactive Orbit Drag & Pointer Raycast Projection
  let isDragging = false
  let prevX = 0
  let prevY = 0
  let rotY = 0.35
  let rotX = 0.16
  let velY = 0
  let velX = 0

  const raycaster = new THREE.Raycaster()
  const ndcPointer = new THREE.Vector2(99, 99)
  const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  const worldHit = new THREE.Vector3(99, 99, 99)

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true
    prevX = e.clientX
    prevY = e.clientY
    container.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    ndcPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    ndcPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(ndcPointer, camera)
    if (raycaster.ray.intersectPlane(hitPlane, worldHit)) {
      rootGroup.worldToLocal(worldHit)
      splatMaterial.uniforms.uPointer.value.copy(worldHit)
    }

    if (!isDragging) return
    const dx = e.clientX - prevX
    const dy = e.clientY - prevY
    prevX = e.clientX
    prevY = e.clientY
    velY = dx * 0.0065
    velX = dy * 0.005
    rotY += velY
    rotX = Math.max(-0.75, Math.min(0.85, rotX + velX))
  }

  const onPointerUp = (e: PointerEvent) => {
    isDragging = false
    container.releasePointerCapture?.(e.pointerId)
  }

  const onPointerLeave = () => {
    isDragging = false
    splatMaterial.uniforms.uPointer.value.set(99, 99, 99)
  }

  const domEl = renderer.domElement
  domEl.addEventListener('pointerdown', onPointerDown)
  domEl.addEventListener('pointermove', onPointerMove)
  domEl.addEventListener('pointerup', onPointerUp)
  domEl.addEventListener('pointerleave', onPointerLeave)

  // Pause rendering when scrolled out of viewport or tab hidden
  let isInViewport = true
  let isTabVisible = !document.hidden
  let rafId = 0

  const io = new IntersectionObserver(
    (entries) => {
      isInViewport = entries[0]?.isIntersecting ?? true
    },
    { threshold: 0.02 }
  )
  io.observe(container)

  const onVisChange = () => {
    isTabVisible = !document.hidden
  }
  document.addEventListener('visibilitychange', onVisChange)

  const ro = new ResizeObserver(() => {
    if (!container) return
    const w = container.clientWidth
    const h = container.clientHeight
    if (w > 0 && h > 0) {
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
  })
  ro.observe(container)

  let lastTime = performance.now()

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate)
    if (!isInViewport || !isTabVisible) {
      lastTime = now
      return
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    splatMaterial.uniforms.uTime.value += dt

    if (!isDragging) {
      velY *= 0.93
      velX *= 0.93
      rotY += velY + (autoRotate.value ? dt * 0.24 : 0)
      rotX = Math.max(-0.75, Math.min(0.85, rotX + velX))
    }

    rootGroup.rotation.y = rotY
    rootGroup.rotation.x = rotX

    // Smooth exponential morphing across 2,600 3D Gaussian splats
    const lerpFactor = 1 - Math.exp(-dt * 5.2)
    let needsPosUpdate = false
    let needsColUpdate = false

    for (let j = 0; j < PARTICLE_COUNT * 3; j++) {
      const dp = targetPosArray[j] - currentPositions[j]
      if (Math.abs(dp) > 0.0004) {
        currentPositions[j] += dp * lerpFactor
        needsPosUpdate = true
      }
      const dc = targetColArray[j] - currentColors[j]
      if (Math.abs(dc) > 0.001) {
        currentColors[j] += dc * lerpFactor
        needsColUpdate = true
      }
    }

    if (needsPosUpdate) posAttr.needsUpdate = true
    if (needsColUpdate) colAttr.needsUpdate = true

    renderer.render(scene, camera)
  }

  rafId = requestAnimationFrame(animate)

  cleanupFn = () => {
    cancelAnimationFrame(rafId)
    themeObserver.disconnect()
    io.disconnect()
    ro.disconnect()
    document.removeEventListener('visibilitychange', onVisChange)
    domEl.removeEventListener('pointerdown', onPointerDown)
    domEl.removeEventListener('pointermove', onPointerMove)
    domEl.removeEventListener('pointerup', onPointerUp)
    domEl.removeEventListener('pointerleave', onPointerLeave)

    particleGeo.dispose()
    splatMaterial.dispose()
    sharedFrustumGeo.dispose()
    frustumMat.dispose()
    rayMat.dispose()
    ringGeo.dispose()
    innerRingGeo.dispose()
    ringMat.dispose()
    renderer.dispose()
    domEl.remove()
  }
})

onUnmounted(() => {
  cleanupFn?.()
  cleanupFn = null
})
</script>

<template>
  <div class="fan-spatial-stage" :class="`variant-${variant}`">
    <div class="fan-stage-topbar">
      <div class="fan-stage-telemetry">
        <span class="fan-stage-dot" />
        <span class="fan-stage-tag">
          {{ modes.find((m) => m.key === activeMode)?.badge }}
        </span>
        <span class="fan-stage-stat">2,600 Gaussian Splats · 拖拽可 360° 旋转</span>
      </div>

      <div class="fan-stage-actions">
        <button
          v-if="activeMode === '3dgs'"
          type="button"
          class="fan-stage-ctrl-btn"
          :class="{ active: showFrustums }"
          @click="toggleCameraFrustums"
        >
          {{ showFrustums ? '隐藏视锥' : '相机视锥' }}
        </button>
        <button
          type="button"
          class="fan-stage-ctrl-btn"
          :class="{ active: autoRotate }"
          @click="autoRotate = !autoRotate"
        >
          {{ autoRotate ? '自动巡航' : '已暂停' }}
        </button>
      </div>
    </div>

    <div ref="canvasWrap" class="fan-stage-canvas" />

    <div class="fan-stage-bottombar">
      <div class="fan-stage-caption">
        {{ modes.find((m) => m.key === activeMode)?.subtitle }}
      </div>
      <div class="fan-stage-modes" role="tablist" aria-label="三维流形切换">
        <button
          v-for="m in modes"
          :key="m.key"
          type="button"
          class="fan-stage-mode-pill"
          :class="{ active: activeMode === m.key }"
          @click="selectMode(m.key)"
        >
          {{ m.label }}
        </button>
      </div>
    </div>
  </div>
</template>
