// Браузер для перевірок: окремий chrome-headless-shell, щоб не чіпати звичайний Chrome користувача.
// Порядок: змінна CHROME → найновіший headless-shell із кешу puppeteer → звичайний Chrome.
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'

const root = homedir() + '/.cache/puppeteer/chrome-headless-shell'
const shells = existsSync(root)
  ? readdirSync(root).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
      .map(v => `${root}/${v}/chrome-headless-shell-mac-arm64/chrome-headless-shell`).filter(existsSync)
  : []
export const CHROME = process.env.CHROME || shells[0] || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
