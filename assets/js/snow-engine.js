/*
 * WinterMagic — Three.js WebGL interactive snow, stardust trail & celebratory burst engine
 * Includes an automatic lightweight Canvas2D fallback if WebGL / CDN is unavailable.
 */
(function () {
  const canvas = document.getElementById('snow-canvas')
  if (!canvas) return

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
  window.addEventListener('pointermove', e => {
    pointer.targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
    pointer.targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
  }, { passive: true })

  // Soft circular glow texture for snow & golden dust
  function makeSpriteTexture(innerColor, midColor, outerColor, star = false) {
    const size = 64
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    const half = size / 2

    const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
    grad.addColorStop(0, innerColor)
    grad.addColorStop(0.35, midColor)
    grad.addColorStop(1, outerColor)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)

    if (star) {
      ctx.save()
      ctx.translate(half, half)
      ctx.fillStyle = 'rgba(255, 252, 232, 0.92)'
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2)
        ctx.beginPath()
        ctx.moveTo(0, -half * 0.85)
        ctx.quadraticCurveTo(3, -3, 0, 0)
        ctx.quadraticCurveTo(-3, -3, 0, -half * 0.85)
        ctx.fill()
      }
      ctx.restore()
    }
    return c
  }

  // Fallback Canvas2D snow engine (only runs if Three.js didn't load)
  function startFallback2D() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    const flakes = []
    const sparks = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * Math.min(window.devicePixelRatio || 1, 2)
      canvas.height = height * Math.min(window.devicePixelRatio || 1, 2)
      ctx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < 95; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.4 + Math.random() * 3.4,
        vy: 0.45 + Math.random() * 1.15,
        vx: -0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        a: 0.4 + Math.random() * 0.55
      })
    }

    const emitSparks = (x, y, count, goldOnly = false) => {
      const palette = goldOnly
        ? ['#fff6c4', '#ffd86b', '#f4b938']
        : ['#ffffff', '#ffe9a6', '#ffd257', '#ff6454']
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 1.2 + Math.random() * (goldOnly ? 3.2 : 6.2)
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (goldOnly ? 0.2 : 2.1),
          life: 1,
          decay: 0.014 + Math.random() * 0.018,
          r: 1.8 + Math.random() * 3.6,
          color: palette[i % palette.length]
        })
      }
    }

    window.WinterMagic = {
      engine: 'canvas2d',
      emitTrail: (x, y, count = 4) => emitSparks(x, y, count, true),
      emitDustDrop: (x, y) => emitSparks(x, y, 22, true),
      burst: (x, y, intensity = 1) => emitSparks(x, y, Math.round(45 * intensity), false)
    }

    function tick() {
      ctx.clearRect(0, 0, width, height)
      pointer.x += (pointer.targetX - pointer.x) * 0.04

      for (const f of flakes) {
        if (!prefersReducedMotion) {
          f.phase += 0.018
          f.y += f.vy
          f.x += f.vx + Math.sin(f.phase) * 0.45 + pointer.x * 0.55
          if (f.y > height + 10) { f.y = -10; f.x = Math.random() * width }
          if (f.x > width + 10) f.x = -10
          if (f.x < -10) f.x = width + 10
        }
        ctx.fillStyle = `rgba(255,255,255,${f.a})`
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx
        s.y += s.vy
        s.vy += 0.06
        s.life -= s.decay
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = s.life
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      requestAnimationFrame(tick)
    }
    tick()
  }

  function startThree() {
    const THREE = window.THREE
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      startFallback2D()
      return
    }

    const scene = new THREE.Scene()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight

    const camera = new THREE.OrthographicCamera(0, width, height, 0, -500, 500)
    camera.position.z = 200

    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)

    const snowTex = new THREE.CanvasTexture(makeSpriteTexture('rgba(255,255,255,1)', 'rgba(240,248,255,0.6)', 'rgba(255,255,255,0)', false))
    const starTex = new THREE.CanvasTexture(makeSpriteTexture('rgba(255,252,224,1)', 'rgba(255,216,105,0.55)', 'rgba(255,200,80,0)', true))

    // 1. Multi-layer 3D drifting snowfall
    const makeSnowLayer = (count, size, speedMin, speedMax, driftAmp, opacity, texture) => {
      const positions = new Float32Array(count * 3)
      const data = []
      for (let i = 0; i < count; i++) {
        positions[i * 3] = Math.random() * width
        positions[i * 3 + 1] = Math.random() * height
        positions[i * 3 + 2] = (Math.random() - 0.5) * 300
        data.push({
          vy: speedMin + Math.random() * (speedMax - speedMin),
          vx: -10 + Math.random() * 20,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.6 + Math.random() * 1.1,
          drift: driftAmp * (0.5 + Math.random())
        })
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      const mat = new THREE.PointsMaterial({
        size,
        map: texture,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
      const pts = new THREE.Points(geo, mat)
      scene.add(pts)
      return { pts, geo, data, count }
    }

    const farSnow = makeSnowLayer(96, 6.5, 24, 44, 14, 0.58, snowTex)
    const nearSnow = makeSnowLayer(44, 10.5, 44, 78, 22, 0.72, snowTex)
    const skyGlitter = makeSnowLayer(24, 13, 10, 22, 10, 0.52, starTex)

    // 2. Pooled dynamic particles (sleigh stardust trail + magic snow drop + celebration bursts)
    const MAX_PARTICLES = 480
    const pPositions = new Float32Array(MAX_PARTICLES * 3)
    const pColors = new Float32Array(MAX_PARTICLES * 3)
    const particles = []

    for (let i = 0; i < MAX_PARTICLES; i++) {
      pPositions[i * 3] = -9999
      pPositions[i * 3 + 1] = -9999
      pPositions[i * 3 + 2] = 0
      particles.push({ active: false, vx: 0, vy: 0, life: 0, maxLife: 1, gravity: 0, drag: 0.98, r: 1, g: 1, b: 1 })
    }

    const pGeo = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3))
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3))
    const pMat = new THREE.PointsMaterial({
      size: 14,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
    const pPoints = new THREE.Points(pGeo, pMat)
    scene.add(pPoints)

    let cursor = 0
    function spawn(x, y, vx, vy, maxLife, gravity, colorHex, drag = 0.985) {
      const i = cursor
      cursor = (cursor + 1) % MAX_PARTICLES
      const c = new THREE.Color(colorHex)
      const p = particles[i]
      p.active = true
      p.vx = vx
      p.vy = vy
      p.life = maxLife
      p.maxLife = maxLife
      p.gravity = gravity
      p.drag = drag
      p.r = c.r
      p.g = c.g
      p.b = c.b

      pPositions[i * 3] = x
      pPositions[i * 3 + 1] = height - y
      pPositions[i * 3 + 2] = 100
      pColors[i * 3] = c.r
      pColors[i * 3 + 1] = c.g
      pColors[i * 3 + 2] = c.b
    }

    const goldPalette = ['#fff8d2', '#ffe280', '#ffcb47', '#ffffff']
    const partyPalette = ['#fff8d2', '#ffe066', '#ffffff', '#ff9d57', '#ff594d']

    function emitTrail(x, y, count = 4) {
      if (prefersReducedMotion) return
      for (let i = 0; i < count; i++) {
        spawn(
          x + (Math.random() - 0.5) * 26,
          y + (Math.random() - 0.5) * 20,
          -35 - Math.random() * 55,
          -20 + Math.random() * 48,
          0.75 + Math.random() * 0.75,
          -18,
          goldPalette[i % goldPalette.length],
          0.97
        )
      }
    }

    function emitDustDrop(x, y) {
      if (prefersReducedMotion) return
      for (let i = 0; i < 42; i++) {
        const spreadX = (Math.random() - 0.5) * 180
        spawn(
          x + spreadX * 0.25,
          y + (Math.random() - 0.5) * 18,
          spreadX * 0.9,
          -110 - Math.random() * 210,
          1.15 + Math.random() * 0.9,
          -65,
          i % 3 === 0 ? '#ffffff' : goldPalette[i % goldPalette.length],
          0.985
        )
      }
    }

    function burst(x, y, intensity = 1) {
      const count = Math.round(68 * intensity)
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = (65 + Math.random() * 240) * (0.7 + intensity * 0.35)
        spawn(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed + 70,
          1.15 + Math.random() * 0.95,
          -240,
          partyPalette[i % partyPalette.length],
          0.975
        )
      }
    }

    window.WinterMagic = {
      engine: 'threejs',
      emitTrail,
      emitDustDrop,
      burst
    }

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      camera.right = width
      camera.top = height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    window.addEventListener('resize', resize)

    const clock = new THREE.Clock()

    function updateSnowLayer(layer, dt, t, parallaxFactor) {
      const arr = layer.geo.attributes.position.array
      for (let i = 0; i < layer.count; i++) {
        const d = layer.data[i]
        if (!prefersReducedMotion) {
          d.phase += d.phaseSpeed * dt
          arr[i * 3] += (d.vx + Math.sin(d.phase) * d.drift + pointer.x * parallaxFactor) * dt
          arr[i * 3 + 1] -= d.vy * dt
          if (arr[i * 3 + 1] < -24) {
            arr[i * 3 + 1] = height + 24
            arr[i * 3] = Math.random() * width
          }
          if (arr[i * 3] > width + 24) arr[i * 3] = -24
          if (arr[i * 3] < -24) arr[i * 3] = width + 24
        }
      }
      layer.geo.attributes.position.needsUpdate = true
    }

    function animate() {
      requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime

      pointer.x += (pointer.targetX - pointer.x) * 0.045
      pointer.y += (pointer.targetY - pointer.y) * 0.045

      updateSnowLayer(farSnow, dt, t, 22)
      updateSnowLayer(nearSnow, dt, t, 54)
      updateSnowLayer(skyGlitter, dt, t, 14)

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i]
        if (!p.active) continue
        p.life -= dt
        if (p.life <= 0) {
          p.active = false
          pPositions[i * 3] = -9999
          pPositions[i * 3 + 1] = -9999
          continue
        }
        p.vx *= p.drag
        p.vy = p.vy * p.drag + p.gravity * dt
        pPositions[i * 3] += p.vx * dt
        pPositions[i * 3 + 1] += p.vy * dt

        const fade = Math.max(0, p.life / p.maxLife)
        const ease = fade * fade
        pColors[i * 3] = p.r * ease
        pColors[i * 3 + 1] = p.g * ease
        pColors[i * 3 + 2] = p.b * ease
      }
      pGeo.attributes.position.needsUpdate = true
      pGeo.attributes.color.needsUpdate = true

      renderer.render(scene, camera)
    }

    animate()
  }

  // Wait briefly for deferred Three.js script; fall back smoothly if unavailable
  function boot() {
    if (window.THREE) {
      startThree()
    } else {
      startFallback2D()
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
