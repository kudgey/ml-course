/* Віджет лекції на екрані презентації: шукаємо розкладку, за якої він найбільший і ввесь на екрані.
   Одна колонка — як у лекції; дві — частини віджета лишаються тими самими елементами, їм лише призначаємо місце в сітці.
   Потім дрібний текст піднімаємо до читного й підбираємо розмір ще раз. */
const GAP = 14, HTML_PX = 15, SVG_PX = 14, WIDE = 1168

const parts = (lab: HTMLElement) => ([...lab.children] as HTMLElement[]).filter(e => getComputedStyle(e).display !== 'none')
const height = (e: HTMLElement) => Math.ceil(e.getBoundingClientRect().height)
const visual = (e: Element) => e.matches('svg, canvas, [class*="__grid"], [class*="__plot"]') || !!e.querySelector('svg, canvas, table')

/* у скільки разів рисунок більший за свій viewBox; растрове зображення хочемо бачити не вужчим за 150 px; без рисунка — 1,4 */
const drawn = (e: Element, sc: number) => Math.min(1.4, ...[...(e.matches('svg, canvas') ? [e] : e.querySelectorAll('svg, canvas'))].map((v: any) => {
  const b = v.viewBox?.baseVal, q = v.getBoundingClientRect()
  if (!q.width) return 1.4
  if (!b) return Math.min(1, q.width / sc / 150)
  return b.width > 60 ? Math.min(q.width / b.width, q.height / b.height) / sc : 1.4
}))
/* таблиця, ширша за своє місце: така розкладка не годиться */
const spills = (e: HTMLElement) => [...e.querySelectorAll('table')].some(t => {
  const q = t.getBoundingClientRect(), a = e.getBoundingClientRect(), b = t.parentElement!.getBoundingClientRect()
  return q.right > a.right + 3 || q.left < a.left - 3 || q.width > b.width + 3
})
/* великий текст важливий, великий рисунок — майже так само */
const score = (z: number, k: number) => z * Math.pow(k, 0.7)

function clear(lab: HTMLElement) { for (const e of parts(lab)) { e.style.gridColumn = ''; e.style.gridRow = '' } }

/* текст, дрібніший за поріг на сцені 1280 × 720 */
export function readable(el: HTMLElement, z: number, sc: number) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), seen = new Set<Element>()
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement as any
    if (!walk.currentNode.nodeValue?.trim() || !e || seen.has(e)) continue
    seen.add(e)
    const svg = e.closest('svg'), box = svg?.viewBox?.baseVal
    const k = svg && box?.width ? Math.min(svg.getBoundingClientRect().width / box.width, svg.getBoundingClientRect().height / box.height) / sc : z
    const fs = parseFloat(getComputedStyle(e).fontSize), base = +(e.dataset.fs ||= String(fs)), min = svg ? SVG_PX : HTML_PX
    if (fs * k < min - 0.1) e.style.fontSize = `${Math.min(min / k, base * 1.7)}px`
  }
}

export function fit(el: HTMLElement, room: number, sc: number) {
  const lab = el.querySelector<HTMLElement>('.lab') || el
  let best = { z: 0, w: 900, s: 0 } as { z: number; w: number; s: number; r?: number; left?: boolean[] }
  const once = () => {
    best = { z: 0, w: 900, s: 0 }
    el.style.zoom = '1'; el.classList.remove('split'); clear(lab)
    const hOf = (e: HTMLElement) => Math.ceil(height(e) / sc)
    for (const w of [560, 640, 720, 800, 900, 1000, 1100, WIDE]) {
      el.style.width = `${w}px`
      const z = Math.min(WIDE / w, room / (el.getBoundingClientRect().height / sc), 1.6)
      const s = spills(lab) ? z * 0.2 : score(z, drawn(lab, sc))
      if (s > best.s + 0.01) best = { z, w, s }
    }
    const kids = parts(lab), n = kids.length
    if (n < 2) return
    el.classList.add('split')
    const cs = getComputedStyle(lab), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
    const sets = [kids.map(visual), ...kids.slice(1).map((_, c) => kids.map((_, i) => i <= c))].filter(a => a.some(Boolean) && !a.every(Boolean))
    for (const w of [720, 800, 900, 1000, 1100, WIDE]) for (const r of [1.4, 1.1, 0.8]) {
      el.style.width = `${w}px`; lab.style.setProperty('--r', `${r}fr`)
      const H = [1, 2].map(c => { kids.forEach(e => { e.style.gridColumn = String(c); e.style.gridRow = '' }); return kids.map(e => ({ h: hOf(e), k: drawn(e, sc), bad: spills(e) })) })
      for (const left of sets) {
        const tall = [true, false].map(s => kids.reduce((a, _, i) => left[i] === s ? a + H[s ? 0 : 1][i].h + GAP : a, -GAP))
        const z = Math.min(WIDE / w, room / (Math.max(...tall) + pad + 4), 1.6)
        const on = kids.map((_, i) => H[left[i] ? 0 : 1][i])
        const s = on.some(o => o.bad) ? z * 0.2 : score(z, Math.min(...on.map(o => o.k)))
        if (s > best.s * 1.04) best = { z, w, s, r, left }
      }
    }
    const { left, r } = best
    el.style.width = `${best.w}px`; el.classList.toggle('split', !!left); clear(lab)
    el.style.zoom = String(best.z)
    if (!left) return
    lab.style.setProperty('--r', `${r}fr`)
    kids.forEach((e, i) => { e.style.gridColumn = left[i] ? '1' : '2' })
    /* за остаточного масштабу рядки можуть перенестися інакше, тому висоти міряємо ще раз */
    for (let t = 0; t < 2; t++) {
      kids.forEach(e => { e.style.gridRow = '' })
      const h = kids.map(e => Math.ceil(e.getBoundingClientRect().height / sc / best.z))
      const sum = [true, false].map(s => kids.reduce((a, _, i) => left[i] === s ? a + h[i] + GAP : a, -GAP)), top = Math.max(...sum)
      const at = sum.map(v => Math.floor((top - v) / 2))
      kids.forEach((e, i) => { const s = left[i] ? 0 : 1; e.style.gridRow = `${at[s] + 1} / span ${h[i]}`; at[s] += h[i] + GAP })
      const z = Math.min(best.z, room / (top + pad + 4))
      if (z > best.z - 0.005) break
      best.z = z; el.style.zoom = String(z)
    }
  }
  once()
  for (let i = 0; i < 3; i++) { readable(el, best.z, sc); once() }
  el.dataset.fit = best.z.toFixed(2)
}
