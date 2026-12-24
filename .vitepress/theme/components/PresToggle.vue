<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useData } from 'vitepress'

const on = ref(false)
/* у лекції з презентацією це місце займає кнопка «Презентація» (PresButton) */
const { page, theme } = useData()
const deck = computed(() => (theme.value.slides || []).includes(/^lectures\/(\d\d)\.md$/.exec(page.value.relativePath)?.[1]))
watch(deck, d => { if (d && on.value) toggle() })

function toggle() {
  on.value = !on.value
  document.documentElement.classList.toggle('uk-pres', on.value)
}

function onKey(e: KeyboardEvent) {
  if (deck.value) return
  const t = e.target as HTMLElement
  if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
  if (e.key === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey) toggle()
}

onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.documentElement.classList.remove('uk-pres')
})
</script>

<template>
  <button v-if="!deck" class="uk-pres-toggle" @click="toggle" :title="'Режим презентації — клавіша P'">
    <span>{{ on ? 'Звичайний вигляд' : 'Режим презентації' }}</span>
    <kbd>P</kbd>
  </button>
</template>
