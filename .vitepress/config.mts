import { defineConfig } from 'vitepress'
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { lookKey } from './look'
import { labsMenu } from './labs'
import { selfcheck } from './selfcheck'
import { ogHead, ogText } from './og'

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
  transformHead: ({ pageData }) => ogHead(pageData),
  transformPageData(page) {
    page.description = ogText(page)
    if (page.frontmatter.layout !== 'deck') page.frontmatter.pageClass = `nd t-${lookKey(page.relativePath)}`
    // «Попередня лекція» — лише там, де перед сторінкою справді лекція
    if (['lectures/01.md', 'labs.md'].includes(page.relativePath)) page.frontmatter.prev = false
    if (page.relativePath === 'labs.md') page.frontmatter.next = false
  },
  // README — інструкція для того, хто збирає, а не сторінка курсу
  srcExclude: ['README.md'],
  markdown: {
    // Рядок «Спочатку прочитайте / Продовження теми» — одразу після вступного абзацу лекції
    config(md) {
      selfcheck(md)
      md.core.ruler.push('lecture-links', state => {
        if (!/^lectures\/\d\d\.md$/.test(state.env.relativePath ?? '')) return
        const h = state.tokens.findIndex(t => t.type === 'heading_close' && t.tag === 'h1')
        const at = h < 0 ? -1 : state.tokens.findIndex((t, i) => i > h && t.type === 'paragraph_close')
        if (at < 0) return
        const tag = new state.Token('html_block', '', 0)
        tag.content = '<LectureLinks />\n'
        state.tokens.splice(at + 1, 0, tag)
      })
    },
    math: true,
    lineNumbers: true,
    theme: { light: 'github-light', dark: 'github-dark' },
    image: { lazyLoading: true }
  },
  head: [
    // Згорнуті бічні меню (PanelToggle.vue): клас ставимо до першого малювання сторінки.
    ['script', {}, `try{for(const c of ['uk-noleft','uk-noright'])localStorage.getItem(c)&&document.documentElement.classList.add(c)}catch{}`],
    // base потрібен вручну: VitePress не переписує шляхи всередині head
    ['link', { rel: 'icon', href: (process.env.BASE ?? '/') + 'favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: (process.env.BASE ?? '/') + 'favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: (process.env.BASE ?? '/') + 'apple-touch-icon.png' }],
    ['meta', { name: 'theme-color', content: '#f5f5f7' }],
  ],
  themeConfig: {
    slides,
    outline: { level: [2, 2], label: 'На цій сторінці' },
    nav: [
      { text: 'Лекції', link: '/lectures/01', activeMatch: '^/lectures/' },
      { text: 'Лабораторні', link: '/labs', activeMatch: '^/labs' }
    ],
    sidebar: labsMenu([
      { text: 'Курс', items: [
        { text: 'Огляд і структура', link: '/' },
        { text: 'Лабораторні роботи', link: '/labs' }
      ]},
    {
      text: "Блок A · Основи та лінійні моделі",
      collapsed: false,
      items: [
        { text: '01 · Вступ до машинного навчання', link: "/lectures/01" },
        { text: '02 · Лінійна регресія та оптимізація', link: "/lectures/02" },
        { text: '03 · Узагальнення, перенавчання та регуляризація', link: "/lectures/03" },
        { text: '04 · Імовірнісний погляд: максимальна правдоподібність', link: "/lectures/04" }
      ]
    },
    {
      text: "Блок B · Класифікація та ядрові методи",
      collapsed: false,
      items: [
        { text: '05 · Класифікація та логістична регресія', link: "/lectures/05" },
        { text: '06 · Найближчі сусіди, дерева рішень та ансамблі', link: "/lectures/06" },
        { text: '07 · Опорно-векторні машини та ядрові методи', link: "/lectures/07" }
      ]
    },
    {
      text: "Блок C · Навчання без учителя",
      collapsed: false,
      items: [
        { text: '08 · Навчання без учителя: кластеризація', link: "/lectures/08" },
        { text: '09 · Зниження розмірності та матричні розклади', link: "/lectures/09" }
      ]
    },
    {
      text: "Блок D · Нейронні мережі",
      collapsed: false,
      items: [
        { text: '10 · Нейронні мережі та зворотне поширення', link: "/lectures/10" },
        { text: '11 · Згорткові мережі та навчання глибоких моделей', link: "/lectures/11" },
        { text: '12 · Механізм уваги та трансформери', link: "/lectures/12" }
      ]
    },
    {
      text: "Блок E · Подання та генеративні моделі",
      collapsed: false,
      items: [
        { text: '13 · Сучасне навчання подань', link: "/lectures/13" },
        { text: '14 · Генеративні та відповідальні моделі', link: "/lectures/14" }
      ]
    },
    ]),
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
