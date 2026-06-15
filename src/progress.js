import { FRAMES } from './frames.js'

const TOTAL = FRAMES.length
const STORAGE_KEY = 'zoumadeng_bookmarks'
const FILTER_KEY = 'zoumadeng_filter_bookmarks'

let currentIndex = 0
let bookmarks = loadBookmarks()
let filterMode = loadFilterMode()

if (filterMode) {
  if (bookmarks.size === 0) {
    filterMode = false
    try { localStorage.setItem(FILTER_KEY, '0') } catch (e) {}
  } else {
    const visible = [...bookmarks].sort((a, b) => a - b)
    if (!visible.includes(currentIndex)) {
      currentIndex = visible[0]
    }
  }
}

const eventTarget = new EventTarget()

function loadBookmarks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const arr = JSON.parse(saved)
      return new Set(arr.filter(i => i >= 0 && i < TOTAL))
    }
  } catch (e) {}
  return new Set()
}

function saveBookmarks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...bookmarks]))
  } catch (e) {}
}

function loadFilterMode() {
  try {
    return localStorage.getItem(FILTER_KEY) === '1'
  } catch (e) {}
  return false
}

function saveFilterMode() {
  try {
    localStorage.setItem(FILTER_KEY, filterMode ? '1' : '0')
  } catch (e) {}
}

function getVisibleIndices() {
  if (!filterMode) {
    return Array.from({ length: TOTAL }, (_, i) => i)
  }
  return [...bookmarks].sort((a, b) => a - b)
}

function findNearestVisibleIndex(targetIndex) {
  const visible = getVisibleIndices()
  if (visible.length === 0) return -1
  let nearest = visible[0]
  let minDist = Math.abs(visible[0] - targetIndex)
  for (const idx of visible) {
    const dist = Math.abs(idx - targetIndex)
    if (dist < minDist) {
      minDist = dist
      nearest = idx
    }
  }
  return nearest
}

function getVisiblePosition(realIndex) {
  const visible = getVisibleIndices()
  return visible.indexOf(realIndex)
}

export function getIndex() {
  return currentIndex
}

export function getTotal() {
  return TOTAL
}

export function getVisibleCount() {
  return getVisibleIndices().length
}

export function getVisiblePositionOfCurrent() {
  return getVisiblePosition(currentIndex)
}

export function isBookmarked(index) {
  return bookmarks.has(index)
}

export function getBookmarks() {
  return [...bookmarks]
}

export function toggleBookmark(index) {
  if (index < 0 || index >= TOTAL) return
  const wasBookmarked = bookmarks.has(index)
  if (wasBookmarked) {
    bookmarks.delete(index)
  } else {
    bookmarks.add(index)
  }
  saveBookmarks()
  eventTarget.dispatchEvent(new CustomEvent('bookmarksChange', { detail: { index, bookmarked: !wasBookmarked } }))

  if (filterMode) {
    if (bookmarks.size === 0) {
      filterMode = false
      saveFilterMode()
      eventTarget.dispatchEvent(new CustomEvent('filterModeChange', { detail: { enabled: false } }))
      eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))
    } else if (!bookmarks.has(currentIndex)) {
      const nearest = findNearestVisibleIndex(currentIndex)
      if (nearest >= 0) {
        goTo(nearest)
      }
    }
  }
}

export function getFilterMode() {
  return filterMode
}

export function canEnableFilter() {
  return bookmarks.size > 0
}

export function setFilterMode(enabled) {
  if (enabled && !canEnableFilter()) {
    return false
  }
  if (filterMode === enabled) return true

  const oldVisible = getVisibleIndices()
  filterMode = enabled
  saveFilterMode()

  if (!getVisibleIndices().includes(currentIndex)) {
    const nearest = findNearestVisibleIndex(currentIndex)
    if (nearest >= 0) {
      currentIndex = nearest
    }
  }

  eventTarget.dispatchEvent(new CustomEvent('filterModeChange', { detail: { enabled: filterMode } }))
  eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))

  return true
}

export function goTo(index) {
  const clamped = Math.max(0, Math.min(TOTAL - 1, index))
  if (filterMode && !bookmarks.has(clamped)) {
    const nearest = findNearestVisibleIndex(clamped)
    if (nearest < 0 || nearest === currentIndex) return
    currentIndex = nearest
    eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))
    return
  }
  if (clamped === currentIndex) return
  currentIndex = clamped
  eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))
}

export function next() {
  const visible = getVisibleIndices()
  if (visible.length === 0) return
  const pos = visible.indexOf(currentIndex)
  if (pos < visible.length - 1) {
    goTo(visible[pos + 1])
  }
}

export function prev() {
  const visible = getVisibleIndices()
  if (visible.length === 0) return
  const pos = visible.indexOf(currentIndex)
  if (pos > 0) {
    goTo(visible[pos - 1])
  }
}

export function reset() {
  const visible = getVisibleIndices()
  if (visible.length === 0) return
  const first = visible[0]
  if (currentIndex === first) return
  currentIndex = first
  eventTarget.dispatchEvent(new CustomEvent('indexChange', { detail: { index: currentIndex } }))
}

export function goToVisiblePosition(visiblePos) {
  const visible = getVisibleIndices()
  if (visible.length === 0) return
  const clamped = Math.max(0, Math.min(visible.length - 1, visiblePos))
  goTo(visible[clamped])
}

export function onIndexChange(callback) {
  eventTarget.addEventListener('indexChange', (e) => callback(e.detail.index))
}

export function onBookmarksChange(callback) {
  eventTarget.addEventListener('bookmarksChange', (e) => callback(e.detail))
}

export function onFilterModeChange(callback) {
  eventTarget.addEventListener('filterModeChange', (e) => callback(e.detail.enabled))
}

export function initProgress() {
  const track = document.getElementById('progress-track')
  const fill = document.getElementById('progress-fill')
  const handle = document.getElementById('progress-handle')
  const listItems = document.querySelectorAll('.frame-list-item')

  function updateProgressUI() {
    const visible = getVisibleIndices()
    const visibleCount = visible.length
    let visiblePos = visible.indexOf(currentIndex)

    if (visiblePos < 0 && visibleCount > 0) {
      currentIndex = visible[0]
      visiblePos = 0
    }

    let pct = 0
    if (visibleCount > 1 && visiblePos >= 0) {
      pct = (visiblePos / (visibleCount - 1)) * 100
    }
    fill.style.width = pct + '%'
    handle.style.left = pct + '%'

    listItems.forEach((item, i) => {
      const isVisible = visible.includes(i)
      const isActive = i === currentIndex

      if (filterMode) {
        item.style.display = isVisible ? '' : 'none'
      } else {
        item.style.display = ''
      }

      if (isActive) {
        item.classList.add('active')
      } else {
        item.classList.remove('active')
      }
    })
  }

  onIndexChange(updateProgressUI)
  onBookmarksChange(updateProgressUI)
  onFilterModeChange(updateProgressUI)
  updateProgressUI()

  let dragging = false

  function getVisiblePosFromX(clientX) {
    const rect = track.getBoundingClientRect()
    const x = clientX - rect.left
    const pct = Math.max(0, Math.min(1, x / rect.width))
    const visible = getVisibleIndices()
    if (visible.length <= 1) return 0
    return Math.round(pct * (visible.length - 1))
  }

  handle.addEventListener('mousedown', (e) => {
    dragging = true
    e.preventDefault()
  })

  track.addEventListener('mousedown', (e) => {
    dragging = true
    goToVisiblePosition(getVisiblePosFromX(e.clientX))
  })

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return
    goToVisiblePosition(getVisiblePosFromX(e.clientX))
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
    goToVisiblePosition(getVisiblePosFromX(e.touches[0].clientX))
  }, { passive: false })

  window.addEventListener('touchmove', (e) => {
    if (!dragging) return
    goToVisiblePosition(getVisiblePosFromX(e.touches[0].clientX))
  }, { passive: true })

  window.addEventListener('touchend', () => {
    dragging = false
  })

  listItems.forEach((item, i) => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('.bookmark-btn')) return
      goTo(i)
    })
  })
}
