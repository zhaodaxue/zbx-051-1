import { FRAMES } from './frames.js'
import { onIndexChange } from './progress.js'

const FADE_DURATION = 400

export function initNarration() {
  const narrationEl = document.getElementById('narration')

  function updateNarration(index) {
    narrationEl.classList.remove('visible')
    setTimeout(() => {
      narrationEl.textContent = FRAMES[index].narration
      narrationEl.classList.add('visible')
    }, FADE_DURATION)
  }

  onIndexChange(updateNarration)

  narrationEl.textContent = FRAMES[0].narration
  requestAnimationFrame(() => {
    narrationEl.classList.add('visible')
  })
}
