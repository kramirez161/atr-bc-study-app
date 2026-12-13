export interface Prefs {
  textSize: 'normal' | 'large' | 'xlarge'
  contrast: boolean
  readableFont: boolean
}
const KEY = 'atrbc.prefs.v1'

export function getPrefs(): Prefs {
  try {
    return { textSize: 'normal', contrast: false, readableFont: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { textSize: 'normal', contrast: false, readableFont: false }
  }
}

export function setPrefs(p: Prefs) {
  localStorage.setItem(KEY, JSON.stringify(p))
  applyPrefs()
}

export function applyPrefs() {
  const p = getPrefs()
  const el = document.documentElement
  el.dataset.text = p.textSize
  el.dataset.contrast = String(p.contrast)
  el.dataset.font = p.readableFont ? 'readable' : 'default'
}
