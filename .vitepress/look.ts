// Ключ вигляду сторінки: номер лекції, «home» чи «labs»; клас t-<ключ> задає кольори
// --tc, --tc2 і колір тексту --tct (theme/look.css, генерує tools/gen_look.py).
export const lookKey = (path: string) => /^lectures\/(\d\d)\.md$/.exec(path)?.[1] ?? (path === 'labs.md' || path.startsWith('labs/') ? 'labs' : 'home')
