/*
 * Easy Banner Customization
 */
const BANNER_CONFIG = {
  eyebrow: '✦ HAPPY BIRTHDAY ✦',
  name: 'Anushka'
}

const setText = (id, text) => {
  const el = document.getElementById(id)
  if (el) el.textContent = text
}
setText('banner-eyebrow', BANNER_CONFIG.eyebrow)
setText('banner-name', BANNER_CONFIG.name)

// Generate subtle twinkling sky stars
const skyStarsEl = document.getElementById('sky-stars')
if (skyStarsEl) {
  for (let i = 0; i < 38; i++) {
    const s = document.createElement('span')
    const isDiamond = i % 7 === 0
    s.className = isDiamond ? 'sky-star sky-star--diamond' : 'sky-star'
    const size = isDiamond ? 10 + Math.random() * 10 : 2 + Math.random() * 3.2
    s.style.left = `${Math.random() * 100}%`
    s.style.top = `${Math.random() * 52}%`
    s.style.setProperty('--size', `${size}px`)
    s.style.setProperty('--twinkle-dur', `${2.4 + Math.random() * 3.2}s`)
    s.style.setProperty('--twinkle-delay', `${-Math.random() * 4}s`)
    skyStarsEl.appendChild(s)
  }
}

// Music toggle (preserves original audio file)
const musicToggle = document.getElementById('music-toggle')
const christmasAudio = document.getElementById('christmas-audio')
const experienceGate = document.getElementById('experience-gate')
const experienceStart = document.getElementById('experience-start')
const experienceStatus = document.getElementById('experience-status')
const experienceNotice = document.getElementById('experience-notice')

if (musicToggle && christmasAudio) {
  const musicLabel = musicToggle.querySelector('.music-toggle__label')
  const updateMusicButton = isPlaying => {
    musicToggle.setAttribute('aria-pressed', String(isPlaying))
    musicToggle.setAttribute('aria-label', isPlaying ? 'Pause tune' : 'Play tune')
    musicToggle.classList.toggle('is-playing', isPlaying)
    musicToggle.querySelector('i').className = isPlaying ? 'ri-pause-line' : 'ri-music-2-line'
    musicLabel.textContent = isPlaying ? 'Pause tune' : 'Play tune'
  }

  christmasAudio.addEventListener('play', () => updateMusicButton(true))
  christmasAudio.addEventListener('pause', () => updateMusicButton(false))
  christmasAudio.addEventListener('error', () => {
    musicToggle.disabled = true
    musicLabel.textContent = 'Audio unavailable'
  })

  if (experienceGate && experienceStart && experienceStatus && experienceNotice) {
    experienceGate.hidden = false
    experienceStart.addEventListener('click', async () => {
      experienceStart.disabled = true
      experienceStatus.textContent = ''

      let fullscreenMessage = ''
      let fullscreenRequest = Promise.resolve()
      if (!document.fullscreenElement) {
        if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
          try {
            fullscreenRequest = document.documentElement.requestFullscreen().catch(() => {
              fullscreenMessage = 'Full screen was blocked; continuing in this browser window.'
            })
          } catch {
            fullscreenMessage = 'Full screen could not start; continuing in this browser window.'
          }
        } else {
          fullscreenMessage = 'Full screen is unavailable in this browser; continuing in this window.'
        }
      }

      christmasAudio.muted = false
      try {
        await christmasAudio.play()
        await fullscreenRequest
        experienceGate.hidden = true
        if (fullscreenMessage) {
          experienceNotice.textContent = fullscreenMessage
          experienceNotice.hidden = false
        }
      } catch {
        experienceStatus.textContent = 'The song could not start. Please try again or use the Play tune button.'
        experienceStart.disabled = false
      }
    })
  }

  musicToggle.addEventListener('click', async e => {
    e.stopPropagation()
    if (!christmasAudio.paused) {
      christmasAudio.pause()
      return
    }
    try {
      await christmasAudio.play()
    } catch {
      musicLabel.textContent = 'Tap again to play'
    }
  })
}

const magic = () => window.WinterMagic
const skyRig = document.getElementById('sky-rig')
const bannerAssembly = document.getElementById('banner-assembly')
const sledWrap = document.getElementById('sled-wrap')
const homeScene = document.getElementById('home-scene')
const stage = document.getElementById('stage')

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Continuous golden stardust trail while the sleigh glides across the sky
function startContinuousTrail() {
  if (prefersReducedMotion) return
  setInterval(() => {
    if (!sledWrap || !magic()) return
    const rect = sledWrap.getBoundingClientRect()
    if (rect.right < -40 || rect.left > window.innerWidth + 40) return
    magic().emitTrail(rect.left + rect.width * 0.25, rect.top + rect.height * 0.72, 3)
  }, 65)
}

let sleighTween = null

function startSleighLoop() {
  if (!window.gsap || prefersReducedMotion || !skyRig) return
  const gsap = window.gsap

  sleighTween?.kill()
  const rigWidth = skyRig.offsetWidth || 860
  const halfTravel = window.innerWidth / 2 + rigWidth / 2 + 12

  // Tight edge-to-edge loop so the sleigh returns immediately with zero dead wait
  sleighTween = gsap.fromTo(
    skyRig,
    { x: -halfTravel, y: 20, rotation: 2.5 },
    {
      x: halfTravel,
      y: -16,
      rotation: -2.5,
      duration: 11,
      ease: 'none',
      repeat: -1,
      repeatDelay: 0
    }
  )

  // Gentle wind sway on the hanging banner while cruising
  gsap.to(bannerAssembly, {
    rotation: -2.2,
    duration: 2.2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
    overwrite: 'auto'
  })

  startContinuousTrail()
}

let trailStarted = false
const _origStartContinuousTrail = startContinuousTrail
startContinuousTrail = function () {
  if (trailStarted) return
  trailStarted = true
  _origStartContinuousTrail()
}

let resizeTimer = null
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(startSleighLoop, 200)
})

function playEntrance() {
  if (!window.gsap || prefersReducedMotion) return
  const gsap = window.gsap
  const tl = gsap.timeline()

  tl.from('.home__img-11, .home__img-14', { y: 160, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0)
    .from('.home__img-15, .home__img-16', { y: 140, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.1)
    .from('.home__img-1, .home__img-2, .home__img-3', { x: -70, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'back.out(1.15)' }, 0.18)
    .from('.home__img-6, .home__img-9', { x: 70, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'back.out(1.15)' }, 0.22)
    .from('.home__img-10', { y: 180, opacity: 0, duration: 0.8, ease: 'back.out(1.25)' }, 0.3)
    .from('.home__img-5, .home__img-8, .home__img-7, .home__img-4', { y: 110, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'bounce.out' }, 0.45)
    .from('.home__img-12, .home__img-13', { y: 90, opacity: 0, duration: 0.6, stagger: 0.07, ease: 'back.out(1.3)' }, 0.6)
    .from('.tree-star-aura, .tree-lights', { scale: 0.2, opacity: 0, duration: 0.65, ease: 'back.out(1.6)' }, 0.75)
    .from('#home-title', { y: 90, opacity: 0, duration: 0.8, ease: 'back.out(1.35)' }, 0.85)
    .from('#header', { y: -24, opacity: 0, duration: 0.55, ease: 'power2.out', clearProps: 'transform' }, 0.35)

  startSleighLoop()
}

// Click hanging banner -> joyful bell shake + sparkle burst
const celebrateBanner = e => {
  e?.stopPropagation()
  if (skyRig && magic()) {
    const r = skyRig.getBoundingClientRect()
    magic().burst(r.left + r.width * 0.45, r.top + r.height * 0.55, 1.15)
  }
  if (window.gsap && !prefersReducedMotion) {
    window.gsap.fromTo('.hanging-charm', { rotation: -24, transformOrigin: '0px 0px' }, { rotation: 0, duration: 1.2, stagger: 0.08, ease: 'elastic.out(1, 0.35)' })
    window.gsap.fromTo(bannerAssembly, { scale: 1.04 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' })
  }
}

skyRig?.addEventListener('click', celebrateBanner)
skyRig?.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    celebrateBanner()
  }
})

// Click anywhere on open sky/snow for localized sparkle burst
stage?.addEventListener('click', e => {
  if (e.target.closest('button, a, .sky-rig')) return
  magic()?.burst(e.clientX, e.clientY, 0.55)
})

// Subtle mouse parallax depth
if (window.gsap && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', e => {
    const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5
    const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5
    window.gsap.to(homeScene, { xPercent: -50 - nx * 1.4, duration: 1.1, ease: 'power2.out', overwrite: 'auto' })
    window.gsap.to('.sky-atmosphere', { x: -nx * 18, y: -ny * 10, duration: 1.2, ease: 'power2.out', overwrite: 'auto' })
  }, { passive: true })
}

window.addEventListener('load', playEntrance)
