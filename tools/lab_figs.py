#!/usr/bin/env python3
"""Рисунки до теорії лабораторних: python3 tools/lab_figs.py [--pdf ТЕКА/figs] [--only l2]

Графіки пораховано на навчальних (змодельованих) даних, а не на наборах робіт. Потрібен scikit-learn.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from labfig import *  # noqa: E402,F403


def l1_log(m):
    rng = np.random.default_rng(1)
    y = np.exp(rng.normal(np.log(165), .42, 3000))
    fig, ax = panels(2, m, 2.3, 2.1)
    ax[0].hist(y, 40, color=TEAL, ec='white', lw=.6)
    ax[1].hist(np.log(y), 40, color=VIOLET, ec='white', lw=.6)
    for a, v, t, x in ((ax[0], y, 'Ціна: довгий правий хвіст', 'ціна, тис. дол.'), (ax[1], np.log(y), 'Логарифм ціни: симетрично', 'ln(ціна)')):
        a.axvline(v.mean(), color=RED, lw=1.8); a.axvline(np.median(v), color=INK, lw=1.8, ls='--')
        a.set(title=t, xlabel=x, yticks=[]); a.spines['left'].set_visible(False); comma(a, y=False)
    ax[0].text(.97, .9, 'середнє', color=RED, ha='right', transform=ax[0].transAxes); ax[0].text(.97, .76, '- - медіана', ha='right', transform=ax[0].transAxes)
    return fig


def l1_paths(m):
    """Коефіцієнти ridge і lasso на змодельованих даних: 8 стандартизованих ознак, 3 з них справді впливають."""
    from sklearn.linear_model import Lasso, Ridge
    rng = np.random.default_rng(3)
    n = 120
    X = rng.normal(size=(n, 8)); X[:, 4] = .8 * X[:, 0] + .6 * X[:, 4]
    X = (X - X.mean(0)) / X.std(0)
    y = X @ np.array([3, -2, 1.2, 0, 0, 0, 0, 0]) + rng.normal(0, 1.5, n); y -= y.mean()
    fig, ax = panels(2, m, 2.6, 2.3, sharey=True)
    for a, M, lam, t in ((ax[0], lambda v: Ridge(v), np.logspace(0, 4, 60), 'Ridge: усі ваги стискаються плавно'), (ax[1], lambda v: Lasso(v), np.logspace(-2, .6, 60), 'Lasso: ваги стають рівно нулем')):
        w = np.array([M(v).fit(X, y).coef_ for v in lam])
        for j in range(8):
            a.semilogx(lam, w[:, j], color=(VIOLET, AMBER, TEAL)[j] if j < 3 else '#b9bac8', lw=2 if j < 3 else 1.3, zorder=3 if j < 3 else 2)
        a.axhline(0, color=SOFT, lw=.8); a.set(ylim=(-2.3, 3.8), title=t, xlabel='сила штрафу λ'); a.grid(axis='y'); comma(a, x=False)
        if a is ax[0]:
            for j, s in enumerate(('ознака 1', 'ознака 2', 'ознака 3')):
                a.text(1.1, w[0, j] + .17, s, fontsize=8.8)
            a.text(1.1, -.62, 'п\'ять зайвих ознак', fontsize=8.8, color=SOFT)
    ax[0].set_ylabel('вага')
    if m:
        ax[1].set_ylabel('вага')
    return fig


def l1_split(m):
    rng = np.random.default_rng(6)
    r = np.zeros(20, int); r[rng.choice(20, 5, False)] = 1
    fig, ax = canvas(WM, 2.75) if m else canvas(W, 1.95)
    x0, s = (.03, .177) if m else (1.45, .265)
    for k, (t, v, e, c) in enumerate((('Випадково', r, 'модель бачить угоди, пізніші за тестові', RED), ('За датою', np.r_[np.zeros(15, int), np.ones(5, int)], 'на перевірці лише майбутнє, як у житті', GREEN))):
        y = (1.95 - k * 1.05) if m else (1.35 - k * .78)
        note(ax, .02, y + (.52 if m else .15), t, INK, 9.8, ha='left', weight='bold')
        for i, q in enumerate(v):
            ax.add_patch(Rectangle((x0 + i * s, y), s * .86, .3, fc=AMBER if q else TINT[TEAL], ec=AMBER if q else TEAL, lw=1))
        note(ax, x0, y - .17, e, c, 8.8, ha='left')
    xe = x0 + 20 * s
    arrow(ax, (x0, .32 if m else .22), (xe, .32 if m else .22))
    note(ax, x0, .12 if m else .06, 'раніше', ha='left'); note(ax, xe, .12 if m else .06, 'пізніше', ha='right')
    note(ax, (x0 + xe) / 2, .12 if m else .06, 'дата продажу')
    y = 2.62 if m else 1.86
    for x, a, b, t in ((xe - 2.0, TINT[TEAL], TEAL, 'навчання'), (xe - .85, AMBER, AMBER, 'перевірка')):
        if m:
            x -= .02
        ax.add_patch(Rectangle((x, y - .06), .13, .13, fc=a, ec=b, lw=1)); note(ax, x + .19, y, t, ha='left')
    return fig


def _scores():
    """Оцінки посередньої моделі: 200 000 операцій, 0,17 % позитивних."""
    rng = np.random.default_rng(0)
    n, p = 200000, 340
    y = np.r_[np.zeros(n - p), np.ones(p)]
    return y, np.r_[rng.normal(0, 1, n - p), rng.normal(2.6, 1, p)]


def l2_curves(m):
    from sklearn.metrics import average_precision_score, precision_recall_curve, roc_auc_score, roc_curve
    y, s = _scores()
    fig, ax = panels(2, m, 2.9, 2.9)
    f, t, _ = roc_curve(y, s); p, r, _ = precision_recall_curve(y, s)
    ax[0].plot(f, t, color=TEAL); ax[0].plot([0, 1], [0, 1], '--', color=GRAY, lw=1); ax[0].fill_between(f, t, color=TEAL, alpha=.1)
    ax[1].plot(r[p < 1], p[p < 1], color=RED); ax[1].fill_between(r, p, color=RED, alpha=.1); ax[1].axhline(.0017, ls='--', color=GRAY, lw=1)
    ax[0].text(.55, .4, f'площа {roc_auc_score(y, s):.2f}'.replace('.', ','), fontsize=11, weight='bold'); ax[1].text(.45, .6, f'площа {average_precision_score(y, s):.2f}'.replace('.', ','), fontsize=11, weight='bold')
    ax[1].text(.98, .28, 'випадкова модель: 0,0017', ha='right', fontsize=8.6, color=SOFT)
    ax[0].set(title='ROC: здається, що все добре', xlabel='частка хибних тривог (FPR)', ylabel='повнота (TPR)')
    ax[1].set(title='Влучність–повнота: проблема видна', xlabel='повнота', ylabel='влучність')
    for a in ax:
        a.set(xlim=(0, 1), ylim=(0, 1.02)); a.grid(); comma(a)
    return fig


def l2_matrix(m):
    y, s = _scores()
    k = s > 3
    tp, fn, fp, tn = [int(v) for v in ((k & (y == 1)).sum(), (~k & (y == 1)).sum(), (k & (y == 0)).sum(), (~k & (y == 0)).sum())]
    num = lambda v: f'{v:,}'.replace(',', '\u202f')
    fig, ax = canvas(WM, 3.75) if m else canvas(W, 2.3)
    x, y0 = (.75, 1.55) if m else (1.0, .05)
    note(ax, x + 1.4, y0 + 2.1, 'модель каже', SOFT); note(ax, x + .68, y0 + 1.87, 'шахрайство', INK, 9.3, weight='bold'); note(ax, x + 2.1, y0 + 1.87, 'усе гаразд', INK, 9.3, weight='bold')
    note(ax, x - .1, y0 + 1.3, 'справді\nшахр.', INK, 9.3, ha='right', weight='bold'); note(ax, x - .1, y0 + .42, 'справді\nгаразд', INK, 9.3, ha='right', weight='bold')
    for dx, dy, a, b, c in ((0, .9, num(tp), 'знайдено (TP)', GREEN), (1.42, .9, num(fn), 'пропущено (FN)', RED), (0, .02, num(fp), 'хибна тривога (FP)', AMBER), (1.42, .02, num(tn), 'правильно (TN)', GRAY)):
        box(ax, x + dx, y0 + dy, 1.38, .82, a, b, c, fs=10.5 if not m else 9.8)
    pr, rc = f'{tp / (tp + fp):.2f}'.replace('.', ','), f'{tp / (tp + fn):.2f}'.replace('.', ',')
    if m:
        for yy, t, e in ((.95, f'Влучність {pr}', f'{tp} з {num(tp + fp)} тривог справжні'), (.3, f'Повнота {rc}', f'{tp} з {tp + fn} шахрайств знайдено')):
            note(ax, .1, yy + .2, t, INK, 10.5, ha='left', weight='bold'); note(ax, .1, yy - .03, e, ha='left')
    else:
        for yy, t, e in ((1.35, f'Влучність {pr}', f'стовпець: {tp} з {num(tp + fp)} тривог справжні'), (.5, f'Повнота {rc}', f'рядок: {tp} з {tp + fn} шахрайств знайдено')):
            note(ax, 4.1, yy + .13, t, INK, 11, ha='left', weight='bold'); note(ax, 4.1, yy - .13, e, ha='left')
    return fig


def l2_threshold(m):
    """Очікувана ціна: пропуск коштує 120 доларів, дзвінок оператора 4."""
    y, s = _scores()
    t = np.linspace(0, 6, 200)
    fn = np.array([((s <= v) & (y == 1)).sum() for v in t]) * 120 / 1000
    fp = np.array([((s > v) & (y == 0)).sum() for v in t]) * 4 / 1000
    tot, i = fn + fp, int(np.argmin(fn + fp))
    fig, a = plt.subplots(figsize=(WM, 2.7) if m else (W * .8, 2.6), layout='constrained')
    a.plot(t, fp, color=AMBER, lw=1.7); a.plot(t, fn, color=TEAL, lw=1.7); a.plot(t, tot, color=INK, lw=2.4)
    a.plot(t[i], tot[i], 'o', color=RED, ms=9, mec='white', zorder=5)
    a.annotate('найдешевший поріг', (t[i], tot[i]), (t[i] - .1, tot[i] + 22), color=RED, fontsize=9.3, arrowprops=dict(arrowstyle='-', color=RED, relpos=(.05, 0)), ha='left')
    a.text(1.02, 58, 'хибні тривоги' if not m else 'хибні\nтривоги', color=SOFT, fontsize=9, ha='right'); a.annotate('пропущене\nшахрайство', (t[95], fn[95]), (4.1, 11), color=SOFT, fontsize=9, ha='left', arrowprops=dict(arrowstyle='-', color=TEAL, relpos=(0, .8))); a.text(5.9, tot[-1] + 3, 'разом', fontsize=9.3, weight='bold', ha='right')
    a.set(xlabel='поріг: що правіше, то рідше тривога', ylabel='втрати, тис. дол.', ylim=(0, 90), xlim=(0, 6), xticks=[]); a.grid(axis='y')
    return fig


def _svm(a, X, y, clf, margin=True):
    clf.fit(X, y)
    x0, x1, y0, y1 = X[:, 0].min() - .5, X[:, 0].max() + .5, X[:, 1].min() - .5, X[:, 1].max() + .5
    g = np.meshgrid(np.linspace(x0, x1, 220), np.linspace(y0, y1, 220))
    z = clf.decision_function(np.c_[g[0].ravel(), g[1].ravel()]).reshape(g[0].shape)
    a.contourf(*g, z, [-1e9, 0, 1e9], colors=[TINT[AMBER], TINT[TEAL]]); a.contour(*g, z, [0], colors=INK, linewidths=2)
    if margin:
        a.contour(*g, z, [-1, 1], colors=SOFT, linewidths=1.1, linestyles='--')
    a.scatter(*X[y == 0].T, c=AMBER, s=24, ec='white', lw=.6, zorder=3); a.scatter(*X[y == 1].T, c=TEAL, s=26, marker='s', ec='white', lw=.6, zorder=3)
    a.set(xticks=[], yticks=[]); a.spines[:].set_visible(False)


def l3_svm(m):
    from sklearn.datasets import make_blobs, make_moons
    from sklearn.svm import SVC
    fig, ax = plt.subplots(3, 1, figsize=(WM, 6.6), layout='constrained') if m else plt.subplots(1, 3, figsize=(W, 2.45), layout='constrained')
    X, y = make_blobs(60, centers=[(0, 0), (3.1, 2.4)], cluster_std=.6, random_state=5)
    c = SVC(kernel='linear', C=100); _svm(ax[0], X, y, c)
    ax[0].scatter(*c.support_vectors_.T, s=110, fc='none', ec=RED, lw=1.7, zorder=4); ax[0].set_title('Найширший відступ')
    X, y = make_moons(120, noise=.24, random_state=3)
    for a, g, t in ((ax[1], .5, 'RBF, γ = 0,5: гладко'), (ax[2], 60, 'RBF, γ = 60: завчено')):
        _svm(a, X, y, SVC(gamma=g, C=5), False); a.set_title(t)
    return fig


def l3_contrast(m):
    """Відношення найбільшої попарної відстані до найменшої: 200 незалежних нормальних точок."""
    from scipy.spatial.distance import pdist
    rng = np.random.default_rng(0)
    d = [2, 5, 10, 20, 50, 100, 200, 561]
    r = [np.median([(lambda q: q.max() / q.min())(pdist(rng.normal(size=(200, k)))) for _ in range(9)]) for k in d]
    fig, a = plt.subplots(figsize=(WM, 2.5) if m else (W * .8, 2.4), layout='constrained')
    a.loglog(d, r, '-o', color=VIOLET, ms=6, mec='white'); a.grid(axis='y')
    for i in (0, 2, 7):
        a.annotate((f'{r[i]:.0f}' if r[i] > 5 else f'{r[i]:.1f}'.replace('.', ',')), (d[i], r[i]), (7, 5), textcoords='offset points', fontsize=9.5, weight='bold')
    a.set(xlabel='кількість ознак', ylabel='найбільша / найменша' if m else 'найбільша відстань / найменша', xticks=[2, 10, 50, 200, 561], xticklabels=['2', '10', '50', '200', '561'], yticks=[1, 10, 100, 1000], yticklabels=['1', '10', '100', '1000'], ylim=(1, max(r) * 2.2), xlim=(1.7, 900))
    a.minorticks_off()
    return fig


def l3_cluster(m):
    from sklearn.cluster import DBSCAN, KMeans
    from sklearn.datasets import make_moons
    X, _ = make_moons(260, noise=.06, random_state=2)
    X = np.r_[X, [[-1.1, -.6], [2.1, 1.1], [.5, 1.35], [1.9, -.75], [-.2, -.75]]]
    km = KMeans(2, n_init=10, random_state=0).fit(X); db = DBSCAN(eps=.2, min_samples=5).fit_predict(X)
    fig, ax = panels(2, m, 2.35, 2.2)
    for a, l, t in ((ax[0], km.labels_, 'k-середніх: ріже навпіл'), (ax[1], db, 'DBSCAN: форма і шум')):
        for k, c, mk in ((0, TEAL, 'o'), (1, AMBER, 's')):
            a.scatter(*X[l == k].T, c=c, s=17, marker=mk, ec='white', lw=.4)
        a.set(title=t, xticks=[], yticks=[]); a.spines[:].set_visible(False)
    ax[0].scatter(*km.cluster_centers_.T, c=INK, marker='X', s=120, ec='white', lw=1.2, zorder=5)
    ax[1].scatter(*X[db == -1].T, c=RED, marker='x', s=42, lw=2); ax[1].text(2.02, .86, 'шум', color=RED, ha='center', fontsize=9.3)
    ax[0].text(.5, 1.2, '✕ центри', ha='center', fontsize=9.3, family='DejaVu Sans')
    return fig


def _grid(ax, x, y, A, s, colors=None, hot=(), fs=10):
    for i, row in enumerate(A):
        for j, v in enumerate(row):
            c = colors(v) if colors else 'white'
            ax.add_patch(Rectangle((x + j * s, y + (len(A) - 1 - i) * s), s, s, fc=c, ec='#b9bac8', lw=.9, zorder=2))
            dark = colors and np.mean([int(c[k:k + 2], 16) for k in (1, 3, 5)]) < 130 if isinstance(c, str) else False
            note(ax, x + (j + .5) * s, y + (len(A) - .5 - i) * s, str(v).replace('-', '−'), 'white' if dark else INK, fs)
    for i, j, h, w in hot:
        ax.add_patch(Rectangle((x + j * s, y + (len(A) - i - h) * s), w * s, h * s, fc='none', ec=RED, lw=2.4, zorder=4))


def l4_conv(m):
    """Згортка вертикальним ядром: числа пораховано."""
    I = np.zeros((6, 6), int); I[:, 3:] = 9; I[4:, 2] = 9
    K = np.array([[-1, 0, 1]] * 3)
    O = np.array([[(I[i:i + 3, j:j + 3] * K).sum() for j in range(4)] for i in range(4)])
    gray = lambda v: '#1e4f66' if v else '#e9f3f6'
    heat = lambda v: {0: '#ffffff'}.get(int(v), matplotlib.colors.to_hex(plt.cm.Purples(.12 + .6 * abs(v) / 27)))
    fig, ax = canvas(WM, 4.75) if m else canvas(W, 2.5)
    if m:
        p, s = [(.05, 2.5), (2.35, 2.95), (.9, .1)], .33
        arrow(ax, (1.3, 2.42), (1.5, 2.06)); arrow(ax, (2.85, 2.86), (2.3, 2.06)); note(ax, 2.18, 3.44, '∗', INK, 17)
    else:
        p, s = [(.05, .1), (2.75, .6), (4.95, .43)], .35
        note(ax, 2.45, 1.13, '∗', INK, 17); arrow(ax, (4.0, 1.13), (4.7, 1.13))
    _grid(ax, *p[0], I, s, gray, [(0, 1, 3, 3)]); _grid(ax, *p[1], K, s, hot=[(0, 0, 3, 3)])
    s2 = .42 if m else s
    _grid(ax, *p[2], O, s2, heat, [(0, 1, 1, 1)])
    for (x, y), n, k, t in ((p[0], 6, s, 'знімок 6 × 6'), (p[1], 3, s, 'ядро: 9 ваг'), (p[2], 4, s2, 'карта ознак 4 × 4')):
        note(ax, x + n * k / 2, y + n * k + .15, t, INK, 9.6, weight='bold')
    if not m:
        note(ax, 5.65, .23, 'великі числа — там, де межа', SOFT, 8.6)
    return fig


def l4_grad(m):
    x = np.linspace(-6, 6, 400); s = 1 / (1 + np.exp(-x)); n = np.arange(1, 11)
    fig, ax = panels(2, m, 2.5, 2.3)
    ax[0].plot(x, s * (1 - s), color=RED); ax[0].plot(x[x < 0], 0 * x[x < 0], '--', color=TEAL); ax[0].plot(x[x > 0], 0 * x[x > 0] + 1, '--', color=TEAL)
    ax[0].text(.4, .87, 'ReLU: 1', fontsize=9.3); ax[0].text(-5.8, .3, 'сигмоїда: ≤ 0,25', fontsize=9.3)
    ax[0].set(title='Похідна активації', xlabel='вхід нейрона', ylim=(-.05, 1.1)); comma(ax[0])
    ax[1].semilogy(n, .25 ** n, '-o', color=RED, ms=5); ax[1].semilogy(n, 1. ** n, '--s', color=TEAL, ms=5)
    ax[1].text(7.6, 1.2e-6, '≈ 10⁻⁶', ha='right', fontsize=9.6)
    ax[1].set(title='Множник градієнта, найкращий випадок', xlabel='кількість шарів', xticks=range(1, 11), yticks=[1, 1e-2, 1e-4, 1e-6], yticklabels=['1', '10⁻²', '10⁻⁴', '10⁻⁶'], ylim=(3e-7, 5))
    ax[1].minorticks_off()
    for a in ax:
        a.grid(axis='y')
    if not m:
        ax[1].set_title('Множник градієнта (не більше)')
    return fig


def l5_attention(m):
    """Увага на умовних двовимірних векторах: вага слова «банк» залежить від сусідів."""
    def att(words, V):
        Q = np.array(V, float); S = Q @ Q.T / np.sqrt(2); e = np.exp(S - S.max(1, keepdims=True))
        return words, e / e.sum(1, keepdims=True)
    A = att(['bank', 'of', 'the', 'river'], [(1.5, 1.5), (.1, .1), (.1, .1), (2.2, .2)])
    B = att(['bank', 'sent', 'the', 'money'], [(1.5, 1.5), (.2, .5), (.1, .1), (.2, 2.2)])
    fig, ax = panels(2, m, 2.75, 2.9)
    for a, (w, P), t in ((ax[0], A, 'Поруч «river»: берег'), (ax[1], B, 'Поруч «money»: банк')):
        a.imshow(P, cmap='Purples', vmin=0, vmax=.9)
        for i in range(4):
            for j in range(4):
                a.text(j, i, f'{P[i, j]:.2f}'.replace('.', ','), ha='center', va='center', color='white' if P[i, j] > .55 else INK, fontsize=9.3)
        a.add_patch(Rectangle((-.48, -.48), 3.96, .96, fc='none', ec=RED, lw=2.2))
        a.set(xticks=range(4), yticks=range(4), xticklabels=w, yticklabels=w, title=t, xlabel='на кого дивиться'); a.tick_params(length=0, labelsize=9.3); a.spines[:].set_visible(False)
    ax[0].set_ylabel('хто дивиться')
    return fig


def l5_vae(m):
    if m:
        fig, ax = canvas(WM, 5.2)
        B = [(.8, 4.6, 2.0, .55, 'Вхід x', '', GRAY), (.8, 3.7, 2.0, .6, 'Кодувальник', '', TEAL), (.35, 2.75, 1.35, .62, 'μ', 'середнє', VIOLET), (1.9, 2.75, 1.35, .62, 'σ', 'розкид', VIOLET),
             (.35, 1.75, 2.0, .68, 'z = μ + σ · ε', 'точка в прихованому просторі', AMBER), (.55, .85, 1.6, .58, 'Декодувальник', '', TEAL), (.55, .02, 1.6, .55, 'Відновлене x̂', '', GRAY)]
        for b in B:
            box(ax, *b[:4], b[4], b[5] if b[5][:5] != 'точка' else 'випадкова точка', b[6])
        for a, b in (((1.8, 4.58), (1.8, 4.32)), ((1.5, 3.68), (1.05, 3.39)), ((2.1, 3.68), (2.55, 3.39)), ((1.02, 2.73), (1.2, 2.45)), ((2.55, 2.73), (2.0, 2.45)), ((1.35, 1.73), (1.35, 1.45)), ((1.35, .83), (1.35, .59))):
            arrow(ax, a, b)
        note(ax, 2.98, 2.09, 'ε ~ N(0, 1)', INK, 9.3); arrow(ax, (2.62, 2.09), (2.37, 2.09), RED)
        note(ax, 2.85, 1.55, 'випадковість\nзбоку, градієнт\nіде крізь μ і σ', RED, 8.6)
        return fig
    fig, ax = canvas(W, 1.95)
    box(ax, .02, .85, .75, .6, 'x', 'вхід', GRAY); box(ax, 1.0, .85, 1.2, .6, 'Кодувальник', '', TEAL)
    box(ax, 2.5, 1.27, .9, .62, 'μ', 'середнє', VIOLET); box(ax, 2.5, .42, .9, .62, 'σ', 'розкид', VIOLET)
    box(ax, 3.75, .82, 1.1, .66, 'z = μ + σ·ε', 'точка', AMBER); box(ax, 5.05, .85, .98, .6, 'Декоду-\nвальник', '', TEAL); box(ax, 6.2, .85, .58, .6, 'x̂', 'вихід', GRAY)
    for a, b in (((.78, 1.15), (.99, 1.15)), ((2.21, 1.25), (2.49, 1.5)), ((2.21, 1.05), (2.49, .8)), ((3.41, 1.55), (3.74, 1.28)), ((3.41, .75), (3.74, 1.02)), ((4.86, 1.15), (5.04, 1.15)), ((6.04, 1.15), (6.19, 1.15))):
        arrow(ax, a, b)
    note(ax, 4.3, .36, 'ε ~ N(0, 1)', INK, 9.5); arrow(ax, (4.3, .47), (4.3, .81), RED)
    note(ax, 4.3, .1, 'випадковість подано збоку, тому градієнт іде крізь μ і σ', RED, 8.8)
    return fig


def l5_fgsm(m):
    """FGSM на логістичній регресії з 784 ознак: зсув кожної ознаки на ε дає зсув оцінки ε·‖w‖₁."""
    eps = np.linspace(0, .12, 50)
    fig, ax = panels(2, m, 2.6, 2.4)
    a = ax[0]
    x = np.linspace(-1, 3, 2)
    a.fill_between(x, 2.35 - .55 * x, 4, color=TINT[AMBER]); a.fill_between(x, -1, 2.35 - .55 * x, color=TINT[TEAL]); a.plot(x, 2.35 - .55 * x, color=INK)
    p, e = np.array([.75, 1.35]), .55
    a.add_patch(Rectangle(p - e, 2 * e, 2 * e, fc='none', ec=SOFT, ls='--', lw=1.2)); a.plot(*p, 'o', color=TEAL, ms=9, mec='white', zorder=5); a.plot(*(p + e), 's', color=AMBER, ms=9, mec='white', zorder=5)
    a.annotate('', p + e * .9, p, arrowprops=dict(arrowstyle='-|>', color=RED, lw=2)); a.text(p[0] - .08, p[1] - .3, 'x', ha='center', fontsize=11); a.text(p[0] + e + .13, p[1] + e + .05, 'x̂', fontsize=11)
    a.text(p[0], p[1] - e - .26, 'квадрат: зміни до ε', ha='center', fontsize=8.8, color=SOFT); a.text(-.35, 3.2, 'інший клас', fontsize=9.3); a.text(-.35, .15, 'правильний клас' if m else 'свій клас', fontsize=9.3)
    a.set(xlim=(-.5, 2.4), ylim=(0, 3.5), xticks=[], yticks=[], title='Один крок за знаком градієнта'); a.spines[:].set_visible(False)
    a = ax[1]
    for d, c, ls in ((2, TEAL, '--'), (784, RED, '-')):
        a.plot(eps, d * eps * .1, color=c, ls=ls)
    a.axhline(3, color=INK, lw=1.2, ls=':'); a.text(.119, 2.35, 'досить, щоб змінити клас', fontsize=8.8, ha='right')
    a.text(.088, 7.3, '784 ознаки', fontsize=9.3, ha='right'); a.text(.119, .4, '2 ознаки', fontsize=9.3, ha='right')
    a.set(title='Малі зміни додаються', xlabel='ε, зміна однієї ознаки', ylabel='зсув оцінки', ylim=(0, 9.6), xlim=(0, .12)); a.grid(axis='y'); comma(a, nx=2)
    return fig


FIGS = [l1_log, l1_paths, l1_split, l2_matrix, l2_curves, l2_threshold, l3_svm, l3_contrast, l3_cluster, l4_conv, l4_grad, l5_attention, l5_vae, l5_fgsm]
if __name__ == '__main__':
    main(FIGS, Path(__file__).resolve().parent.parent)
