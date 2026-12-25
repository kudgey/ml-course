<script setup lang="ts">
/* Рядок зв'язків під заголовком лекції: що прочитати спершу і де тема продовжується.
   Лише зв'язки, які названо в тексті самих лекцій; сусід за номером без змістового зв'язку сюди не йде. */
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const LINKS: Record<string, [string[], string[]]> = {
  '01': [[], ['02', '05']],
  '02': [[], ['03', '10']],
  '03': [['02'], ['04', '07']],
  '04': [['02', '03'], ['05', '08']],
  '05': [['04'], ['07', '10']],
  '06': [['05'], ['08']],
  '07': [['03', '05'], []],
  '08': [['04', '06'], ['09']],
  '09': [['02', '08'], ['13']],
  '10': [['02', '05'], ['11', '14']],
  '11': [['10'], ['12']],
  '12': [['10', '11'], ['13']],
  '13': [['09', '12'], ['14']],
  '14': [['10', '13'], []],
}
const { page, theme } = useData()
const names = computed(() => Object.fromEntries((Object.values(theme.value.sidebar).flat() as any[]).flatMap(g => g.items)
  .map((i: any) => [i.link.slice(-2), i.text.replace(/^0?(\d+) · /, '$1. ')])))
const rows = computed(() => {
  const l = LINKS[/^lectures\/(\d\d)\.md$/.exec(page.value.relativePath)?.[1] ?? '']
  return l ? [['Спочатку прочитайте', l[0]], ['Продовження теми', l[1]]].filter(r => r[1].length) as [string, string[]][] : []
})
</script>

<template>
  <nav v-if="rows.length" class="uk-rel" aria-label="Пов’язані лекції">
    <p v-for="[label, list] in rows" :key="label"><span>{{ label }}</span>
      <a v-for="n in list" :key="n" :href="withBase(`/lectures/${n}`)">{{ names[n] }}</a></p>
  </nav>
</template>
