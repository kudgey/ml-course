<script setup lang="ts">
/** Головна: карта курсу за блоками. */
import { withBase } from 'vitepress'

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
    <h1>Машинне <em>навчання</em></h1>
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
    <div class="uk-block__tag">Блок {{ b.code }}</div>
    <h2>{{ b.name }}</h2>
    <p class="uk-block__lead">{{ b.lead }}</p>
    <div class="uk-tiles">
      <a v-for="l in b.items" :key="l.id" class="uk-tile" :class="`t-${l.id}`" :href="withBase(`/lectures/${l.id}`)">
        <span class="uk-tile__n">Лекція {{ l.id }}</span>
        <span class="uk-tile__t">{{ l.t }}</span>
      </a>
    </div>
  </section>

  <div class="uk-facts">
    <div class="uk-fact"><b>14</b><span>лекцій</span></div>
    <div class="uk-fact"><b>5</b><span>лабораторних</span></div>
  </div>

  <section class="uk-sources">
    <h2>Джерела курсу</h2>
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
