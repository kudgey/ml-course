<script setup lang="ts">
/* Один екран презентації. Сторінки будує tools/build_slides.py з v2/slides/NN.md.
   Екран відкривається одразу цілим: одне натискання — один екран. */
import { computed, inject, nextTick, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { fit, readable } from './fit'
import { deckKey } from './state'

const props = defineProps<{ n: number; total: number; kind: string; t: string; part?: string; lazy?: boolean; side?: boolean; dense?: boolean }>()
const deck = inject(deckKey)!
const { frontmatter } = useData()
const active = computed(() => deck.cur === props.n)
const live = computed(() => !props.lazy || deck.seen[props.n])

/* Віджет — той самий, що в лекції; розкладку добирає fit.ts */
const body = ref<HTMLElement>()
const scale = () => body.value!.getBoundingClientRect().width / body.value!.offsetWidth || 1
const zoomed = () => body.value?.querySelector<HTMLElement>('.dk-zoom')
watch(active, async on => {
  if (!on || props.kind !== 'widget') return
  await nextTick()
  const el = zoomed()
  if (!el || el.dataset.fit) return
  const said = ([...body.value!.children] as HTMLElement[]).filter(e => e !== el).reduce((h, e) => h + e.offsetHeight + 16, 0)
  fit(el, body.value!.clientHeight - 10 - said, scale())
}, { immediate: true, flush: 'post' })
/* підписи, що з’явилися після натискання, теж мають бути читними */
async function touched() {
  if (props.kind !== 'widget') return
  await nextTick()
  const el = zoomed()
  if (el?.dataset.fit) readable(el, +el.dataset.fit, scale())
}
</script>

<template>
  <section :id="`s${n}`" class="dk-cell" :class="{ cur: active }" :aria-hidden="!active && !deck.all" :aria-label="t">
    <div class="dk-slide" :class="[`k-${kind}`, { side, dense, long: t.length > 54 }]">
      <header v-if="kind !== 'title'"><p>{{ part || `Лекція ${+frontmatter.lecture}` }}</p><h2>{{ t }}</h2></header>
      <div ref="body" class="dk-body vp-doc" @click="touched" @input="touched">
        <p v-if="kind === 'title'" class="dk-num">Лекція {{ +frontmatter.lecture }}</p>
        <slot v-if="live" />
        <p v-else class="dk-later">Інтерактивна схема</p>
      </div>
      <footer v-if="kind !== 'title'">{{ n }}<span> / {{ total }}</span></footer>
    </div>
  </section>
</template>
