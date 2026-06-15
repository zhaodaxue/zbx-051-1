import { FRAMES } from './frames.js'
import {
  getIndex,
  getTotal,
  getVisibleCount,
  getVisiblePositionOfCurrent,
  next,
  prev,
  reset,
  onIndexChange,
  onBookmarksChange,
  onFilterModeChange,
  initProgress,
  toggleBookmark,
  isBookmarked,
  getFilterMode,
  setFilterMode,
  canEnableFilter
} from './progress.js'
import { initNarration } from './narration.js'

function initApp() {
  const letterEl = document.getElementById('frame-letter')
  const titleEl = document.getElementById('frame-title')
  const currentNumEl = document.getElementById('current-num')
  const totalNumEl = document.getElementById('total-num')
  const filterSwitchEl = document.getElementById('filter-switch')
  const switchHintEl = document.getElementById('switch-hint')
  const ticksContainer = document.getElementById('progress-ticks')

  function updateDisplay(index) {
    letterEl.classList.add('fading')
    titleEl.classList.add('fading')

    setTimeout(() => {
      letterEl.textContent = FRAMES[index].id
      titleEl.textContent = FRAMES[index].title
      letterEl.classList.remove('fading')
      titleEl.classList.remove('fading')
    }, 300)

    updateCounter()
  }

  function updateCounter() {
    const filterMode = getFilterMode()
    const visibleCount = getVisibleCount()
    if (filterMode && visibleCount > 0) {
      const pos = getVisiblePositionOfCurrent()
      currentNumEl.textContent = pos + 1
      totalNumEl.textContent = visibleCount
    } else {
      currentNumEl.textContent = getIndex() + 1
      totalNumEl.textContent = getTotal()
    }
  }

  function updateListBookmarks() {
    document.querySelectorAll('.frame-list-item').forEach((item, i) => {
      if (isBookmarked(i)) {
        item.classList.add('bookmarked')
        item.querySelector('.bookmark-icon').textContent = '★'
      } else {
        item.classList.remove('bookmarked')
        item.querySelector('.bookmark-icon').textContent = '☆'
      }
    })
    updateFilterSwitchState()
    updateTicks()
  }

  function updateFilterSwitchState() {
    const filterMode = getFilterMode()
    const canFilter = canEnableFilter()

    if (filterMode) {
      filterSwitchEl.classList.add('active')
    } else {
      filterSwitchEl.classList.remove('active')
    }

    if (!canFilter && !filterMode) {
      filterSwitchEl.classList.add('disabled')
    } else {
      filterSwitchEl.classList.remove('disabled')
    }
  }

  function updateTicks() {
    const filterMode = getFilterMode()
    const visibleCount = getVisibleCount()
    const currentVisiblePos = getVisiblePositionOfCurrent()

    ticksContainer.innerHTML = ''

    if (filterMode) {
      const bookmarks = []
      for (let i = 0; i < getTotal(); i++) {
        if (isBookmarked(i)) {
          bookmarks.push(i)
        }
      }
      bookmarks.sort((a, b) => a - b)
      bookmarks.forEach((realIdx, pos) => {
        const tick = document.createElement('span')
        tick.className = 'progress-tick' + (pos === currentVisiblePos ? ' active' : '')
        tick.textContent = FRAMES[realIdx].id
        ticksContainer.appendChild(tick)
      })
    } else {
      for (let i = 0; i < getTotal(); i++) {
        const tick = document.createElement('span')
        tick.className = 'progress-tick' + (i === getIndex() ? ' active' : '')
        tick.textContent = FRAMES[i].id
        ticksContainer.appendChild(tick)
      }
    }
  }

  function showHintBriefly() {
    filterSwitchEl.classList.add('show-hint')
    setTimeout(() => {
      filterSwitchEl.classList.remove('show-hint')
    }, 2000)
  }

  document.querySelectorAll('.bookmark-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      const index = parseInt(btn.dataset.index, 10)
      toggleBookmark(index)
    })
  })

  filterSwitchEl.addEventListener('click', () => {
    const currentMode = getFilterMode()
    if (!currentMode && !canEnableFilter()) {
      showHintBriefly()
      return
    }
    setFilterMode(!currentMode)
  })

  document.getElementById('btn-prev').addEventListener('click', prev)
  document.getElementById('btn-reset').addEventListener('click', reset)
  document.getElementById('btn-next').addEventListener('click', next)

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      next()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      prev()
    } else if (e.key === 'Home') {
      e.preventDefault()
      reset()
    }
  })

  onIndexChange((index) => {
    updateDisplay(index)
    updateTicks()
  })

  onBookmarksChange(() => {
    updateListBookmarks()
  })

  onFilterModeChange(() => {
    updateFilterSwitchState()
    updateCounter()
    updateTicks()
  })

  if (getFilterMode() && !canEnableFilter()) {
    setFilterMode(false)
  }

  initProgress()
  initNarration()
  updateDisplay(getIndex())
  updateListBookmarks()
  updateFilterSwitchState()
  updateCounter()
  updateTicks()
}

document.addEventListener('DOMContentLoaded', initApp)
