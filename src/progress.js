import { FRAMES } from './frames.js'

const TOTAL = FRAMES.length
let currentIndex = 0

const eventTarget = new EventTarget()

export function getIndex() {
  return currentIndex
}

export function getTotal() {
  return TOTAL
}

export function goTo(index) {
  const clamped = Math.max(0, Math.min(TOTAL - 1, index))
  if (clamped === currentIndex) return
  currentIndex = clamped
  eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))
}

export function next() {
  goTo(currentIndex + 1)
}

export function prev() {
  goTo(currentIndex - 1)
}

export function reset() {
  if (currentIndex === 0) return
  currentIndex = 0
  eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: 0 } }))
}

export function onIndexChange(callback) {
  eventTarget.addEventListener('indexChange', (e) => callback(e.detail.index))
}

export function initProgress() {
  const track = document.getElementById('progress-track')
  const fill = document.getElementById('progress-fill')
  const handle = document.getElementById('progress-handle')
  const listItems = document.querySelectorAll('.frame-list-item')

  function updateProgressUI(index) {
    const pct = (index / (TOTAL - 1)) * 100
    fill.style.width = pct + '%'
    handle.style.left = pct + '%'

    listItems.forEach((item, i) => {
      if (i === index) {
        item.classList.add('active')
      } else {
        item.classList.remove('active')
      }
    })
  }

  onIndexChange(updateProgressUI)
  updateProgressUI(0)

  let dragging = false

  function getIndexFromX(clientX) {
    const rect = track.getBoundingClientRect()
    const x = clientX - rect.left
    const pct = Math.max(0, Math.min(1, x / rect.width))
    return Math.round(pct * (TOTAL - 1))
  }

  handle.addEventListener('mousedown', (e) => {
    dragging = true
    e.preventDefault()
  })

  track.addEventListener('mousedown', (e) => {
    dragging = true
    goTo(getIndexFromX(e.clientX))
  })

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return
    goTo(getIndexFromX(e.clientX))
  })

  window.addEventListener('mouseup', () => {
    dragging = false
  })

  handle.addEventListener('touchstart', (e) => {
    dragging = true
    e.preventDefault()
  }, { passive: false })

  track.addEventListener('touchstart', (e) => {
    dragging = true
    goTo(getIndexFromX(e.touches[0].clientX))
  }, { passive: false })

  window.addEventListener('touchmove', (e) => {
    if (!dragging) return
    goTo(getIndexFromX(e.touches[0].clientX))
  }, { passive: true })

  window.addEventListener('touchend', () => {
    dragging = false
  })

  listItems.forEach((item, i) => {
    item.addEventListener('click', () => goTo(i))
  })
}
