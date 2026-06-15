import { FRAMES } from './frames.js'
import { getIndex, getTotal, next, prev, reset, onIndexChange, initProgress } from './progress.js'
import { initNarration } from './narration.js'

function initApp() {
  const letterEl = document.getElementById('frame-letter')
  const titleEl = document.getElementById('frame-title')
  const currentNumEl = document.getElementById('current-num')
  const totalNumEl = document.getElementById('total-num')

  totalNumEl.textContent = getTotal()

  function updateDisplay(index) {
    letterEl.classList.add('fading')
    titleEl.classList.add('fading')

    setTimeout(() => {
      letterEl.textContent = FRAMES[index].id
      titleEl.textContent = FRAMES[index].title
      letterEl.classList.remove('fading')
      titleEl.classList.remove('fading')
    }, 300)

    currentNumEl.textContent = index + 1
  }

  onIndexChange(updateDisplay)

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

  const ticksContainer = document.getElementById('progress-ticks')
  for (let i = 0; i < getTotal(); i++) {
    const tick = document.createElement('span')
    tick.className = 'progress-tick' + (i === 0 ? ' active' : '')
    tick.textContent = FRAMES[i].id
    ticksContainer.appendChild(tick)
  }

  onIndexChange((index) => {
    ticksContainer.querySelectorAll('.progress-tick').forEach((t, i) => {
      t.classList.toggle('active', i === index)
    })
  })

  initProgress()
  initNarration()
  updateDisplay(0)
}

document.addEventListener('DOMContentLoaded', initApp)
