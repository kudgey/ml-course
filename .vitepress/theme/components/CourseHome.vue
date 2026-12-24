<script setup lang="ts">
/** Головна: карта курсу за блоками. */
import { withBase } from 'vitepress'
import { icon } from '../../look'

const BLOCKS = [
  {
    code: 'A',
    name: 'Основи та лінійні моделі',
    lead: 'Що таке навчання з даних, як влаштована найпростіша модель і чому вона перестає працювати на нових даних.',
    items: [
      { id: '01', t: 'Вступ до машинного навчання' },
      { id: '02', t: 'Лінійна регресія та оптимізація' },
      { id: '03', t: 'Узагальнення, перенавчання та регуляризація' },
      { id: '04', t: 'Імовірнісний погляд: максимальна правдоподібність' }
    ]
  },
  {
    code: 'B',
    name: 'Класифікація та ядрові методи',
    lead: 'Від імовірності класу до межі рішень: логістична регресія, дерева, ансамблі та опорні вектори.',
    items: [
      { id: '05', t: 'Класифікація та логістична регресія' },
      { id: '06', t: 'Найближчі сусіди, дерева рішень та ансамблі' },
      { id: '07', t: 'Опорно-векторні машини та ядрові методи' }
    ]
  },
  {
    code: 'C',
    name: 'Навчання без учителя',
    lead: 'Структура в даних без міток: групування об’єктів і стиснення ознакового простору.',
    items: [
      { id: '08', t: 'Навчання без учителя: кластеризація' },
      { id: '09', t: 'Зниження розмірності та матричні розклади' }
    ]
  },
  {
    code: 'D',
    name: 'Нейронні мережі',
    lead: 'Зворотне поширення, згортки для зображень і механізм уваги, на якому стоять сучасні моделі.',
    items: [
      { id: '10', t: 'Нейронні мережі та зворотне поширення' },
      { id: '11', t: 'Згорткові мережі та навчання глибоких моделей' },
      { id: '12', t: 'Механізм уваги та трансформери' }
    ]
  },
  {
    code: 'E',
    name: 'Подання та генеративні моделі',
    lead: 'Як модель вчиться корисним поданням без міток і як вона починає породжувати нові дані.',
    items: [
      { id: '13', t: 'Сучасне навчання подань' },
      { id: '14', t: 'Генеративні та відповідальні моделі' }
    ]
  }
]
</script>

<template>
  <div class="uk-hero">
    <div class="uk-hero__eyebrow">КПІ ім. Ігоря Сікорського · магістратура · 2026/2027</div>
    <h1>Машинне навчання</h1>
    <p class="uk-hero__lead">
      Чотирнадцять лекцій — від прямої, проведеної через хмару точок, до трансформера
      й дифузійної моделі. Кожен метод проходить один і той самий шлях: задача →
      інтуїція → схема → математика → приклад на реальних даних → код → результат →
      обмеження. Дані справжні: California Housing, Breast Cancer, Iris, Wine,
      Titanic, MNIST.
    </p>
    <p class="uk-hero__author">Kirill Riazanovskiy, PhD</p>
  </div>

  <section v-for="b in BLOCKS" :key="b.code" class="uk-block">
    <div class="uk-block__tag">БЛОК {{ b.code }}</div>
    <h3>{{ b.name }}</h3>
    <p class="uk-block__lead">{{ b.lead }}</p>
    <div class="uk-cards">
      <a v-for="l in b.items" :key="l.id" class="uk-lec" :href="withBase(`/lectures/${l.id}`)">
        <span class="uk-lec__ic" v-html="icon(l.id, 'lg')" />
        <span class="uk-lec__n">{{ l.id }}</span>
        <span class="uk-lec__t">{{ l.t }}</span>
      </a>
    </div>
  </section>

  <div class="uk-facts">
    <div class="uk-fact"><b>14</b><span>лекцій</span></div>
    <div class="uk-fact"><b>5</b><span>лабораторних</span></div>
  </div>

  <section class="uk-sources">
    <h3>Джерела курсу</h3>
    <p>
      Структура і послідовність тем спираються на курс
      <a href="https://epfml.github.io/cs433-2025/">EPFL CS-433 Machine Learning</a>.
      Педагогічні приклади й теми, яких немає в EPFL, узято з
      <a href="https://www.students.cs.ubc.ca/~cs-340/">UBC CPSC 340/540</a>,
      глибша математика — зі <a href="https://cs229.stanford.edu/">Stanford CS229</a>.
      Схеми глибокого навчання — з
      <a href="https://d2l.ai/">Dive into Deep Learning</a> та
      <a href="https://cs231n.github.io/">Stanford CS231n</a>.
    </p>
    <p>
      Там, де жодне з цих джерел не покриває тему, курс спирається на оригінальні
      статті: Breiman (Random Forests, 2001), Friedman (Gradient Boosting, 2001),
      Arthur &amp; Vassilvitskii (k-means++, 2007), Ester та ін. (DBSCAN, 1996),
      He та ін. (ResNet, 2016), Ioffe &amp; Szegedy (Batch Normalization, 2015),
      Vaswani та ін. (Attention Is All You Need, 2017), Chen та ін. (SimCLR, 2020),
      Kingma &amp; Welling (VAE, 2014), Goodfellow та ін. (GAN, 2014),
      Ho та ін. (DDPM, 2020).
    </p>
    <p class="uk-sources__note">
      Повний перелік із посиланнями — в останньому розділі кожної лекції.
    </p>
  </section>
</template>

<style scoped>
.uk-hero { padding: 0 0 .5rem; }
.uk-hero__eyebrow { font-size: .94rem; font-weight: 640; letter-spacing: 0; text-transform: none; }
.uk-hero h1 {
  width: fit-content;
  font-size: clamp(2.2rem, 5.4vw, 3.9rem);
  line-height: 1.06;
  letter-spacing: -.034em;
  font-weight: 750;
  margin: .6rem 0 1.1rem;
  padding-bottom: .06em;
  background: linear-gradient(100deg, var(--vp-c-text-1) 38%, var(--tc) 62%, var(--tc2));
  -webkit-background-clip: text; background-clip: text;
  color: transparent;
}
.dark .uk-hero h1 { background-image: linear-gradient(100deg, var(--vp-c-text-1) 38%, color-mix(in srgb, var(--tc) 75%, #fff) 62%, color-mix(in srgb, var(--tc2) 60%, #fff)); }
.uk-hero__lead { font-size: 1.18rem; line-height: 1.5; max-width: 46rem; }
.uk-hero__author { margin-top: 1.1rem; font-size: .95rem; font-weight: 600; color: var(--vp-c-text-1); }

/* style.css малював блок рамкою: тут блок — це розділ, а картка — лекція */
.uk-block { margin-top: 3rem; padding: 0; border: 0; border-radius: 0; background: none; }
.uk-block:hover { transform: none; }
.uk-block__tag { font-family: inherit; font-size: .8rem; font-weight: 660; letter-spacing: .04em; }
.uk-block h3 { margin: .2rem 0 .3rem; font-size: 1.42rem; line-height: 1.2; letter-spacing: -.02em; font-weight: 700; }
.uk-block__lead { margin: 0 0 1.1rem; font-size: .97rem; line-height: 1.55; color: var(--vp-c-text-2); max-width: 46rem; }

.uk-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 16px; }
.uk-lec {
  display: grid;
  grid-template: "ic n" auto "t t" 1fr / 1fr auto;
  gap: 1.5rem .5rem;
  min-height: 172px;
  padding: 20px;
  border-radius: 24px;
  background: var(--uk-card);
  box-shadow: var(--nd-shadow);
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: transform .2s ease, box-shadow .2s ease;
}
.uk-lec:hover { transform: translateY(-3px); box-shadow: 0 2px 4px rgba(0, 0, 0, .04), 0 18px 44px rgba(20, 20, 60, .14); }
.uk-lec:focus-visible { outline: 3px solid var(--tc); outline-offset: 3px; }
.uk-lec__ic { grid-area: ic; line-height: 0; }
.uk-lec__n { grid-area: n; font-size: .85rem; font-weight: 560; color: var(--vp-c-text-3); font-variant-numeric: tabular-nums; }
.uk-lec__t { grid-area: t; align-self: end; font-size: 1.02rem; line-height: 1.26; font-weight: 640; letter-spacing: -.012em; overflow-wrap: break-word; }

.uk-facts { display: flex; gap: 16px; margin: 3.2rem 0 0; }
.uk-fact { display: flex; align-items: baseline; gap: .5rem; padding: 14px 22px; border-radius: 20px; background: var(--uk-card); box-shadow: var(--nd-shadow); }
.uk-fact b { font-size: 1.6rem; font-weight: 720; letter-spacing: -.02em; line-height: 1.1; color: var(--uk-accent); font-variant-numeric: tabular-nums; }
.uk-fact span { font-size: .92rem; color: var(--vp-c-text-2); }

.uk-sources { margin-top: 16px; padding: 24px 26px; border-radius: 24px; background: var(--uk-card); box-shadow: var(--nd-shadow); }
.uk-sources h3 { margin: 0 0 .7rem; font-size: 1.15rem; letter-spacing: -.012em; }
.uk-sources p { margin: 0 0 .75rem; font-size: .93rem; line-height: 1.6; color: var(--vp-c-text-2); }
.uk-sources p:last-child { margin-bottom: 0; }
.uk-sources__note { color: var(--vp-c-text-3); }

@media (max-width: 640px) {
  .uk-block { margin-top: 2.4rem; }
  .uk-cards { grid-template-columns: 1fr; gap: 10px; }
  .uk-lec { grid-template: "ic t n" auto / auto 1fr auto; align-items: center; gap: 14px; min-height: 0; padding: 14px 16px; border-radius: 20px; }
  .uk-lec__t { align-self: center; }
  .uk-fact { flex: 1; justify-content: center; padding: 14px 12px; }
  .uk-sources { padding: 20px 18px; }
}
</style>
