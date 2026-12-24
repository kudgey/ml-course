<script setup lang="ts">
/* Кнопка «Презентація» на сторінці лекції: відкриває /slides/NN на весь екран.
   Перехід усередині сайту не скидає повноекранний режим, тож вмикаємо його тут, за кліком. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, useRouter, withBase } from 'vitepress'
import { goFull } from '../deck/state'

const props = defineProps<{ float?: boolean }>()
const { page, theme } = useData()
const router = useRouter()
const n = computed(() => /^lectures\/(\d\d)\.md$/.exec(page.value.relativePath)?.[1])
const has = computed(() => !!n.value && (theme.value.slides || []).includes(n.value))
const url = computed(() => withBase(`/slides/${n.value}`))

function open(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return     // нова вкладка — звичайне посилання
  e.preventDefault()
  goFull()
  router.go(url.value)
}

/* клавіша P на сторінці лекції — те саме, що кнопка */
function key(e: KeyboardEvent) {
  if (!has.value || e.repeat || e.code !== 'KeyP' || e.metaKey || e.ctrlKey || e.altKey) return
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName)) return
  goFull()
  router.go(url.value)
}
/* плаваюча кнопка з'являється, коли верхню вже прогорнуто */
const low = ref(false)
const scroll = () => { low.value = scrollY > 320 }
onMounted(() => { if (props.float) { addEventListener('keydown', key); addEventListener('scroll', scroll, { passive: true }); scroll() } })
onBeforeUnmount(() => { removeEventListener('keydown', key); removeEventListener('scroll', scroll) })
</script>

<template>
  <a v-if="has && (!float || low)" :href="url" class="uk-pres-btn" :class="{ float }" :title="float ? 'Презентація' : undefined" @click="open">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 4h18v12H3zM12 16v4M8 20h8M10 7.5v5l4-2.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" /></svg>
    <span class="t">Презентація<template v-if="!float"> на весь екран</template></span>
  </a>
</template>
