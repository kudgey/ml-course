<script setup lang="ts">
/* Один екран презентації. Сторінки будує tools/build_slides.py з v2/slides/NN.md.
   Екран відкривається одразу цілим: одне натискання — один екран. */
import { computed, inject, nextTick, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { icon } from '../../look'
import { deckKey } from './state'

const props = defineProps<{ n: number; total: number; kind: string; t: string; part?: string; lazy?: boolean; side?: boolean; dense?: boolean }>()
const deck = inject(deckKey)!
const { frontmatter } = useData()
const active = computed(() => deck.cur === props.n)
const live = computed(() => !props.lazy || deck.seen[props.n])

/* Віджет — той самий, що в лекції. Підбираємо ширину й масштаб, за яких він найбільший і ввесь на екрані. */
const body = ref<HTMLElement>()
watch(active, async on => {
  if (!on || props.kind !== 'widget') return
  await nextTick()
  const el = body.value?.querySelector<HTMLElement>('.dk-zoom')
  if (!el || el.dataset.fit) return
  // дві розкладки: як у лекції або рисунок ліворуч, а керування праворуч (якщо рисунок у віджеті один)
  const lab = el.querySelector('.lab'), one = lab?.querySelectorAll(':scope > svg, :scope > canvas, :scope > [class*="__plots"]').length === 1
  let best = { z: 0, w: 900, split: false }
  for (const split of one ? [false, true] : [false]) {
    el.classList.toggle('split', split)
    for (const w of [560, 640, 720, 800, 900, 1000, 1100, 1168]) {
      el.style.width = `${w}px`
      const z = Math.min(1168 / w, (body.value!.clientHeight - 10) / el.offsetHeight, 1.6)
      if (z > best.z + 0.01) best = { z, w, split }
    }
  }
  el.classList.toggle('split', best.split)
  el.style.width = `${best.w}px`
  el.style.zoom = String(best.z)
  el.dataset.fit = best.z.toFixed(2)
}, { immediate: true, flush: 'post' })
</script>

<template>
  <section :id="`s${n}`" class="dk-cell" :class="{ cur: active }" :aria-hidden="!active && !deck.all" :aria-label="t">
    <div class="dk-slide" :class="[`k-${kind}`, { side, dense, long: t.length > 54 }]">
      <header v-if="kind !== 'title'"><p><span v-html="icon(frontmatter.lecture)" />{{ part || `Лекція ${+frontmatter.lecture}` }}</p><h2>{{ t }}</h2></header>
      <div ref="body" class="dk-body vp-doc">
        <span v-if="kind === 'title'" v-html="icon(frontmatter.lecture)" />
        <slot v-if="live" />
        <p v-else class="dk-later">Інтерактивна схема</p>
      </div>
      <footer v-if="kind !== 'title'">{{ n }}<span> / {{ total }}</span></footer>
    </div>
  </section>
</template>
