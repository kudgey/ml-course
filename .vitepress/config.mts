import { defineConfig } from 'vitepress'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { icon, lookKey } from './look'

// Лекції, для яких є презентація (slides/NN.md): на їхніх сторінках стоїть кнопка «Презентація».
const slidesDir = fileURLToPath(new URL('../slides', import.meta.url))
const slides = existsSync(slidesDir) ? readdirSync(slidesDir).filter(f => /^\d\d\.md$/.test(f)).map(f => f.slice(0, 2)).sort() : []

// Екран презентації — завжди 1280 × 720 і лише масштабується. Мобільні правила віджетів дивляться на ширину
// телефона й перебудовували б його, тож усередині презентації (html.dk-on) вони не діють.
// :where() не додає ваги селектору, тому на звичайних сторінках нічого не змінюється.
const deckKeepsLayout = {
  postcssPlugin: 'deck-keeps-layout',
  Once(css: any) {
    const file = css.source?.input.file || ''
    if (!file.includes('/theme/') || file.includes('node_modules') || file.includes('/deck/')) return
    css.walkAtRules('media', (at: any) => {
      if (!/max-width:\s*[1-7]?\d\dpx/.test(at.params)) return
      at.walkRules((r: any) => {
        r.selectors = r.selectors.map((s: string) => /^(html|:root|\.dark)\b/.test(s) ? s : `:where(html:not(.dk-on)) ${s}`)
      })
    })
  },
}

// Пункт меню зі значком лекції (look.ts)
const withIcon = (k: string, t: string) => `${icon(k)}<span class="tx">${t}</span>`

export default defineConfig({
  vite: { css: { postcss: { plugins: [deckKeepsLayout] } } },
  title: 'Машинне навчання',
  description: 'Магістерський курс «Машинне навчання»: від лінійної регресії до трансформерів і генеративних моделей. КПІ.',
  lang: 'uk-UA',
  // GitHub Pages у підкаталозі вимагає base='/<репозиторій>/'.
  // Задається змінною оточення, тому той самий код працює і на власному домені.
  base: process.env.BASE ?? '/',
  cleanUrls: true,
  // Клас сторінки: nd — вигляд сайту (theme/design.css), t-NN — кольори лекції (theme/look.css)
  transformPageData(page) {
    if (page.frontmatter.layout !== 'deck') page.frontmatter.pageClass = `nd t-${lookKey(page.relativePath)}`
  },
  // README — інструкція для того, хто збирає, а не сторінка курсу
  srcExclude: ['README.md'],
  markdown: {
    math: true,
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    image: { lazyLoading: true }
  },
  head: [
    // base потрібен вручну: VitePress не переписує шляхи всередині head
    ['link', { rel: 'icon', type: 'image/svg+xml',
               href: (process.env.BASE ?? '/') + 'favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#f5f5f7' }],
    ['meta', { property: 'og:title', content: 'Машинне навчання — курс КПІ' }],
  ],
  themeConfig: {
    slides,
    outline: { level: [2, 2], label: 'На цій сторінці' },
    nav: [
      { text: 'Лекції', link: '/lectures/01' },
      { text: 'Лабораторні', link: '/labs' }
    ],
    sidebar: [
      { text: 'Курс', items: [
        { text: withIcon('home', 'Огляд і структура'), link: '/' },
        { text: withIcon('labs', 'Лабораторні роботи'), link: '/labs' }
      ]},
    {
      text: "Блок A · Основи та лінійні моделі",
      collapsed: false,
      items: [
        { text: withIcon('01', '01 · Вступ до машинного навчання'), link: "/lectures/01" },
        { text: withIcon('02', '02 · Лінійна регресія та оптимізація'), link: "/lectures/02" },
        { text: withIcon('03', '03 · Узагальнення, перенавчання та регуляризація'), link: "/lectures/03" },
        { text: withIcon('04', '04 · Імовірнісний погляд: максимальна правдоподібність'), link: "/lectures/04" }
      ]
    },
    {
      text: "Блок B · Класифікація та ядрові методи",
      collapsed: false,
      items: [
        { text: withIcon('05', '05 · Класифікація та логістична регресія'), link: "/lectures/05" },
        { text: withIcon('06', '06 · Найближчі сусіди, дерева рішень та ансамблі'), link: "/lectures/06" },
        { text: withIcon('07', '07 · Опорно-векторні машини та ядрові методи'), link: "/lectures/07" }
      ]
    },
    {
      text: "Блок C · Навчання без учителя",
      collapsed: false,
      items: [
        { text: withIcon('08', '08 · Навчання без учителя: кластеризація'), link: "/lectures/08" },
        { text: withIcon('09', '09 · Зниження розмірності та матричні розклади'), link: "/lectures/09" }
      ]
    },
    {
      text: "Блок D · Нейронні мережі",
      collapsed: false,
      items: [
        { text: withIcon('10', '10 · Нейронні мережі та зворотне поширення'), link: "/lectures/10" },
        { text: withIcon('11', '11 · Згорткові мережі та навчання глибоких моделей'), link: "/lectures/11" },
        { text: withIcon('12', '12 · Механізм уваги та трансформери'), link: "/lectures/12" }
      ]
    },
    {
      text: "Блок E · Подання та генеративні моделі",
      collapsed: false,
      items: [
        { text: withIcon('13', '13 · Сучасне навчання подань'), link: "/lectures/13" },
        { text: withIcon('14', '14 · Генеративні та відповідальні моделі'), link: "/lectures/14" }
      ]
    },
    ],
    docFooter: { prev: 'Попередня лекція', next: 'Наступна лекція' },
    darkModeSwitchLabel: 'Тема',
    lightModeSwitchTitle: 'Світла тема',
    darkModeSwitchTitle: 'Темна тема',
    sidebarMenuLabel: 'Розділи',
    returnToTopLabel: 'Догори',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Пошук', buttonAriaLabel: 'Пошук' },
          modal: {
            noResultsText: 'Нічого не знайдено',
            resetButtonTitle: 'Очистити',
            footer: { selectText: 'вибрати', navigateText: 'навігація', closeText: 'закрити' }
          }
        }
      }
    },
    footer: {
      message: 'Матеріали курсу. Схеми із зовнішніх джерел належать їхнім авторам — посилання під кожною ілюстрацією.',
      copyright: 'КПІ ім. Ігоря Сікорського · 2026/2027'
    }
  }
})
