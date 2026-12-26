import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, type Theme } from 'vitepress'
import { defineComponent, h, nextTick, onMounted, watch } from 'vue'
import './style.css'
import './look.css'
import './design.css'
import './common.css'      // спільний вигляд чотирьох курсів
import './labs.css'        // сторінки лабораторних, теж спільні

import Figure from './components/Figure.vue'
import RunOutput from './components/RunOutput.vue'
import CodeFold from './components/CodeFold.vue'
import PresButton from './components/PresButton.vue'
import LabHead from './components/LabHead.vue'
import LabLinks from './components/LabLinks.vue'
import LabNav from './components/LabNav.vue'
import LabRel from './components/LabRel.vue'
import LabSteps from './components/LabSteps.vue'
import PanelToggle from './components/PanelToggle.vue'
import LectureLinks from './components/LectureLinks.vue'
import Deck from './deck/Deck.vue'
import Slide from './deck/Slide.vue'
import CourseHome from './components/CourseHome.vue'
import Materials from './components/Materials.vue'

import GradientDescentLab from './components/GradientDescentLab.vue'
import OutlierLab from './components/OutlierLab.vue'
import ThresholdLab from './components/ThresholdLab.vue'
import KMeansLab from './components/KMeansLab.vue'
import ActivationLab from './components/ActivationLab.vue'
import RegularizationLab from './components/RegularizationLab.vue'
import PCALab from './components/PCALab.vue'
import DirectionLab from './components/DirectionLab.vue'
import SgdMatrixLab from './components/SgdMatrixLab.vue'
import TsneGallery from './components/TsneGallery.vue'
import KnnLab from './components/KnnLab.vue'
import PreprocessLab from './components/PreprocessLab.vue'
import ConvolutionLab from './components/ConvolutionLab.vue'
import DbscanLab from './components/DbscanLab.vue'
import BiasVarianceLab from './components/BiasVarianceLab.vue'
import SplitLab from './components/SplitLab.vue'
import BackpropLab from './components/BackpropLab.vue'
import AttentionLab from './components/AttentionLab.vue'
import WordVectorLab from './components/WordVectorLab.vue'
import KernelLab from './components/KernelLab.vue'
import SlackLab from './components/SlackLab.vue'
import AlphaLab from './components/AlphaLab.vue'
import HingeLossLab from './components/HingeLossLab.vue'
import SvmToyLab from './components/SvmToyLab.vue'
import PositionalLab from './components/PositionalLab.vue'
import DiffusionLab from './components/DiffusionLab.vue'
import LikelihoodLab from './components/LikelihoodLab.vue'
import LossLab from './components/LossLab.vue'
import SigmoidLab from './components/SigmoidLab.vue'
import DescentLab from './components/DescentLab.vue'
import CalibrationLab from './components/CalibrationLab.vue'
import SoftmaxLab from './components/SoftmaxLab.vue'
import ForestLab from './components/ForestLab.vue'
import BoostingLab from './components/BoostingLab.vue'

// Кольорова пляма вгорі сторінки і кнопка «Презентація».
// Сама презентація — сторінка /slides/NN зі своїм макетом (layout: deck).
const Layout = defineComponent({
  setup() {
    const { frontmatter } = useData()
    const route = useRoute()
    // Відкрита лекція має бути видною в меню: прокручуємо саме меню, сторінку не чіпаємо
    const reveal = () => nextTick(() => {
      const bar = document.querySelector<HTMLElement>('.VPSidebar'), item = bar?.querySelector<HTMLElement>('.level-1.is-active')
      if (!bar || !item) return
      const b = bar.getBoundingClientRect(), i = item.getBoundingClientRect()
      if (i.top < b.top + 24 || i.bottom > b.bottom - 24) bar.scrollTop += i.top - b.top - (b.height - i.height) / 2
    })
    onMounted(() => { reveal(); watch(() => route.path, reveal, { flush: 'post' }) })
    return () => frontmatter.value.layout === 'deck' ? h(Deck) : h(DefaultTheme.Layout, null, {
      'layout-top': () => h('div', { class: 'aura', 'aria-hidden': 'true' }),
      'nav-bar-content-before': () => h(PanelToggle, { side: 'left' }),
      'nav-bar-content-after': () => h(PanelToggle, { side: 'right' }),
      'doc-before': () => h(PresButton),
    })
  },
})

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Slide', Slide)
    app.component('Figure', Figure)
    app.component('LabHead', LabHead)
    app.component('LabLinks', LabLinks)
    app.component('LabNav', LabNav)
    app.component('LabRel', LabRel)
    app.component('LabSteps', LabSteps)
    app.component('LectureLinks', LectureLinks)
    app.component('RunOutput', RunOutput)
    app.component('CodeFold', CodeFold)
    app.component('CourseHome', CourseHome)
    app.component('Materials', Materials)
    app.component('GradientDescentLab', GradientDescentLab)
    app.component('OutlierLab', OutlierLab)
    app.component('ThresholdLab', ThresholdLab)
    app.component('KMeansLab', KMeansLab)
    app.component('ActivationLab', ActivationLab)
    app.component('RegularizationLab', RegularizationLab)
    app.component('PCALab', PCALab)
    app.component('DirectionLab', DirectionLab)
    app.component('SgdMatrixLab', SgdMatrixLab)
    app.component('TsneGallery', TsneGallery)
    app.component('KnnLab', KnnLab)
    app.component('PreprocessLab', PreprocessLab)
    app.component('ConvolutionLab', ConvolutionLab)
    app.component('DbscanLab', DbscanLab)
    app.component('BiasVarianceLab', BiasVarianceLab)
    app.component('SplitLab', SplitLab)
    app.component('BackpropLab', BackpropLab)
    app.component('AttentionLab', AttentionLab)
    app.component('WordVectorLab', WordVectorLab)
    app.component('KernelLab', KernelLab)
    app.component('SlackLab', SlackLab)
    app.component('AlphaLab', AlphaLab)
    app.component('HingeLossLab', HingeLossLab)
    app.component('SvmToyLab', SvmToyLab)
    app.component('PositionalLab', PositionalLab)
    app.component('DiffusionLab', DiffusionLab)
    app.component('LikelihoodLab', LikelihoodLab)
    app.component('LossLab', LossLab)
    app.component('SigmoidLab', SigmoidLab)
    app.component('DescentLab', DescentLab)
    app.component('CalibrationLab', CalibrationLab)
    app.component('SoftmaxLab', SoftmaxLab)
    app.component('ForestLab', ForestLab)
    app.component('BoostingLab', BoostingLab)
  },
} satisfies Theme
