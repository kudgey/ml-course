<script setup lang="ts">
/**
 * Ліворуч — саме ядро exp(−γ‖x−x′‖²): при γ = 0,1 схожість на відстані 1,0
 * дорівнює 0,90, при γ = 10 — 4,5 · 10⁻⁵. Посередині — карта C × gamma, колір
 * якої — частка правильних за 5-кратною перехресною перевіркою на 195 навчальних точках;
 * найкраща пара обирається лише за нею (tools/gen_lec07_svm.py). Праворуч — межа
 * рішень на тих самих двох півмісяцях, що в коді лекції. Частка правильних на тесті
 * показано окремим числом для обраної клітинки, і на вибір пари вона не впливає.
 */
import { ref, computed } from 'vue'
import d from '../../data/lec07_svm.json'

const gi = ref(3)                       // індекс у d.gammas
const ci = ref(1)                       // індекс у d.Cs
const gamma = computed(() => d.gammas[gi.value])
const C = computed(() => d.Cs[ci.value])
const key = computed(() => `${C.value}|${gamma.value}`)
const grid = computed(() => (d.grids as Record<string, string>)[key.value])
const meta = computed(() => (d.meta as Record<string, any>)[key.value])

/** Ліва панель: значення ядра від відстані. */
const KW = 250, KH = 190, KP = 30
const kx = (r: number) => KP + (r / 3) * (KW - 2 * KP)
const ky = (v: number) => KH - KP - v * (KH - 2 * KP)
const kernelPath = computed(() => {
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const r = (3 * i) / 120
    pts.push(`${kx(r).toFixed(1)},${ky(Math.exp(-gamma.value * r * r)).toFixed(1)}`)
  }
  return pts.join(' ')
})
const atOne = computed(() => Math.exp(-gamma.value * 1))

/** Права панель: межа рішень із передобчисленої сітки. */
const SW = 250, SH = 190, SP = 12
const [ex0, ex1, ey0, ey1] = d.ext as number[]
const sx = (v: number) => SP + ((v - ex0) / (ex1 - ex0)) * (SW - 2 * SP)
const sy = (v: number) => SH - SP - ((v - ey0) / (ey1 - ey0)) * (SH - 2 * SP)
const cell = computed(() => ({
  w: (SW - 2 * SP) / d.G,
  h: (SH - 2 * SP) / d.G
}))

const fmt = (v: number) =>
  v < 1e-3 ? v.toExponential(1).replace('.', ',') : v.toFixed(3).replace('.', ',')
const COL = ['#2F6DB5', '#C2571A']

/**
 * Карта якості по всій сітці C × gamma. Значення вже пораховані для кожної
 * пари, тож тут лише розфарбовуємо їх і даємо клікнути. Головне, що має бути
 * видно: світлі клітинки лягають діагоналлю, а не збираються в одну точку.
 */
const MW = 250, MH = 190, ML = 42, MT = 16, MB = 30
const cw = (MW - ML - 8) / d.gammas.length
const chh = (MH - MT - MB) / d.Cs.length
const accOf = (ci_: number, gi_: number) =>
  (d.meta as Record<string, any>)[`${d.Cs[ci_]}|${d.gammas[gi_]}`].cv as number
const accs = computed(() => d.Cs.flatMap((_, r) => d.gammas.map((__, c) => accOf(r, c))))
const accLo = computed(() => Math.min(...accs.value))
const accHi = computed(() => Math.max(...accs.value))
const shade = (v: number) => {
  const t = (v - accLo.value) / (accHi.value - accLo.value || 1)
  return `rgba(30,142,106,${(0.08 + 0.72 * t).toFixed(3)})`
}
const [bc, bg] = (d.best as string).split('|').map(Number)
const bestCell = { r: d.Cs.indexOf(bc), c: d.gammas.indexOf(bg) }
</script>

<template>
  <div class="lab">
    <div class="lab__head">
      <div>
        <div class="lab__title">Що робить gamma — і що з цього виходить</div>
        <div class="lab__sub">
          Ліворуч саме ядро: як швидко спадає схожість двох точок із відстанню.
          Посередині — частка правильних відповідей за 5-кратною перехресною перевіркою на 195 навчальних
          точках для кожної пари C × gamma; клітинки клікабельні. Праворуч — межа
          рішень на тих самих двох півмісяцях, що в коді лекції.
        </div>
      </div>
    </div>

    <div class="kr__grid">
      <figure class="kr__panel">
        <figcaption>схожість κ(r) = exp(−γ r²)</figcaption>
        <svg :viewBox="`0 0 ${KW} ${KH}`" role="img" aria-label="Значення ядра від відстані">
          <line :x1="KP" :y1="KH - KP" :x2="KW - KP" :y2="KH - KP" class="kr__axis" />
          <line :x1="KP" :y1="KP" :x2="KP" :y2="KH - KP" class="kr__axis" />
          <line :x1="kx(1)" :y1="KP" :x2="kx(1)" :y2="KH - KP" class="kr__mark" />
          <polyline :points="kernelPath" class="kr__curve" />
          <circle :cx="kx(1)" :cy="ky(atOne)" r="4" class="kr__dot" />
          <text :x="KP - 5" :y="ky(1) + 4" class="kr__lbl" text-anchor="end">1</text>
          <text :x="KP - 5" :y="ky(0) + 4" class="kr__lbl" text-anchor="end">0</text>
          <text :x="kx(1)" :y="KH - KP + 14" class="kr__lbl" text-anchor="middle">1,0</text>
          <text :x="KW / 2" :y="KH - 4" class="kr__lbl" text-anchor="middle">відстань між точками</text>
        </svg>
      </figure>

      <figure class="kr__panel">
        <figcaption>перехресна перевірка на сітці C × gamma</figcaption>
        <svg :viewBox="`0 0 ${MW} ${MH}`" role="img"
             aria-label="Карта частки правильних відповідей для пар C і gamma">
          <g v-for="(cv, r) in d.Cs" :key="'r' + r">
            <rect v-for="(gv, c) in d.gammas" :key="'c' + c"
                  :x="ML + c * cw" :y="MT + (d.Cs.length - 1 - r) * chh"
                  :width="cw - 1.5" :height="chh - 1.5" :fill="shade(accOf(r, c))"
                  class="kr__cell" @click="ci = r; gi = c" />
            <text :x="ML - 6" :y="MT + (d.Cs.length - 1 - r) * chh + chh / 2 + 3"
                  class="kr__lbl" text-anchor="end">{{ cv }}</text>
          </g>
          <rect :x="ML + gi * cw - 1" :y="MT + (d.Cs.length - 1 - ci) * chh - 1"
                :width="cw + 0.5" :height="chh + 0.5" class="kr__now" />
          <circle :cx="ML + bestCell.c * cw + cw / 2 - 0.7"
                  :cy="MT + (d.Cs.length - 1 - bestCell.r) * chh + chh / 2 - 0.7"
                  r="3" class="kr__bestdot" />
          <text v-for="(gv, c) in d.gammas" :key="'g' + c"
                :x="ML + c * cw + cw / 2 - 0.7" :y="MH - MB + 14"
                class="kr__lbl" text-anchor="middle">{{ gv }}</text>
          <text :x="ML + (MW - ML) / 2" :y="MH - 4" class="kr__lbl" text-anchor="middle">gamma</text>
          <text :x="10" :y="MT + (MH - MT - MB) / 2" class="kr__lbl" text-anchor="middle"
                :transform="`rotate(-90 10 ${MT + (MH - MT - MB) / 2})`">C</text>
        </svg>
      </figure>

      <figure class="kr__panel">
        <figcaption>межа рішень на двох півмісяцях</figcaption>
        <svg :viewBox="`0 0 ${SW} ${SH}`" role="img" aria-label="Межа рішень RBF-SVM">
          <g shape-rendering="crispEdges">
            <rect v-for="(ch, i) in grid" :key="i"
                  :x="SP + (i % d.G) * cell.w" :y="SP + Math.floor(i / d.G) * cell.h"
                  :width="cell.w + 1.2" :height="cell.h + 1.2"
                  :fill="ch === '0' ? 'rgba(47,109,181,.17)' : 'rgba(194,87,26,.17)'" />
          </g>
          <circle v-for="(p, i) in d.tr" :key="'t' + i" :cx="sx(p[0])" :cy="sy(p[1])" r="2.6"
                  :fill="COL[d.ytr[i]]" opacity="0.8" />
        </svg>
      </figure>
    </div>

    <div class="lab__controls">
      <label class="lab__ctl">
        <span>gamma = <b>{{ gamma }}</b></span>
        <input type="range" min="0" :max="d.gammas.length - 1" step="1" v-model.number="gi" />
      </label>
      <label class="lab__ctl">
        <span>C = <b>{{ C }}</b></span>
        <input type="range" min="0" :max="d.Cs.length - 1" step="1" v-model.number="ci" />
      </label>
    </div>

    <div class="lab__stats">
      <div class="lab__stat"><b>{{ fmt(atOne) }}</b><span>схожість на відстані 1,0</span></div>
      <div class="lab__stat"><b data-check="sv">{{ meta.sv }}</b><span>опорних векторів із 195</span></div>
      <div class="lab__stat"><b data-check="tr">{{ fmt(meta.tr) }}</b><span>частка правильних на навчальних</span></div>
      <div class="lab__stat is-green"><b data-check="cv">{{ fmt(meta.cv) }}</b><span>перехресна перевірка, 5 фолдів</span></div>
      <div class="lab__stat"><b data-check="te">{{ fmt(meta.te) }}</b><span>тест, лише для звірки</span></div>
    </div>

    <p class="lab__note">
      Поставте C = 1 і γ = 0,1: схожість на відстані 1,0 дорівнює 0,90, межа майже
      пряма — модель недонавчається: 0,877 на навчальних точках і 0,867 на
      перехресній перевірці. Тепер γ = 50: межа розпадається на острівці навколо
      окремих точок, частка правильних на навчальних — 0,990, а перевірка — ті самі 0,867.
      Розрив між цими двома числами і є перенавчання.
    </p>

    <p class="lab__note">
      Найкраща за перехресною перевіркою пара — C = 1, gamma = 1 (0,928, зелений
      кружок), але сусідні клітинки дають 0,897–0,918, а розкид між п'ятьма фолдами —
      ±0,05: за третій знак тут не воюють. Тест на 105 відкладених точках показано
      лише для звірки, і на вибір пари він не впливає. Клітинка C = 1, gamma = 0,5 —
      це <code>gamma="scale"</code> з коду розділу про порівняння ядер (1/(2·1) = 0,5
      на стандартизованих даних): тест 0,933 при 66 опорних векторах із 195.
    </p>
  </div>
</template>

<style scoped>
.kr__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 1rem;
  margin: 0.4rem 0 0.7rem;
}
.kr__panel { margin: 0; }
.kr__panel figcaption {
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
  margin-bottom: 0.3rem;
  text-align: center;
}
.kr__panel svg {
  width: 100%;
  height: auto;
  display: block;
  border: 1px solid var(--uk-line);
  border-radius: 8px;
  background: var(--vp-c-bg);
}
.kr__axis { stroke: var(--uk-line); stroke-width: 1; }
.kr__mark { stroke: var(--uk-line); stroke-width: 1; stroke-dasharray: 3 3; }
.kr__curve { fill: none; stroke: var(--uk-accent); stroke-width: 2; }
.kr__dot { fill: var(--uk-warm); }
.kr__lbl { fill: var(--vp-c-text-3); font-size: 10px; }
.kr__cell { cursor: pointer; }
.kr__cell:hover { stroke: var(--uk-accent); stroke-width: 1.2; }
.kr__now { fill: none; stroke: var(--uk-warm); stroke-width: 2; }
.kr__bestdot { fill: var(--uk-green); stroke: #fff; stroke-width: 1; }
</style>
