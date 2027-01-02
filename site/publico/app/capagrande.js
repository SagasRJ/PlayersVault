// Capa grande das listas: ao passar o mouse, ao lado do jogo; ao clicar, numa janela. Junto vão o nome, o ano e a plataforma daquela versão.
const nomesC = L => [...new Set((L || []).map(nomeCon))], guardaP = new Map(); let filaP = Promise.resolve(), salvaP = 0
// Jogo da pessoa: a plataforma em que ela tem. Jogo de fora: a do lançamento (i.p) e as outras em que saiu depois (i.pt).
const daPessoa = i => { const g = i.i !== '' && doItem(i); return g ? nomesC(g.fora ? [g.fora.con].filter(Boolean) : g.l.filter(l => l.f !== 'Outra' || l.c.length).flatMap(l => l.c)) : [] }
// A que a pessoa escolheu à mão vale em todas as listas, e o app não mexe nela.
const chP = i => N.chave(i.n) + '|' + (i.a || ''), platMao = i => (B.cfg.platMao || {})[chP(i)] || ''
const platJa = i => { const d = daPessoa(i), mao = platMao(i); return mao ? { p: [mao], pt: [], mao: true } : d.length ? { p: d, pt: [] } : i.p && i.p.length ? { p: [i.p].flat().flatMap(x => x.split(', ')), pt: i.pt || [], falta: !i.pt } : guardaP.get(chP(i)) || null }
function gravaP(i, r) {
  guardaP.set(chP(i), r); let m = false; for (const l of Object.values(LS())) for (const y of [...(l.itens || []), ...Object.values(l.pr || {})]) if (y && chP(y) === chP(i) && !daPessoa(y).length) { y.p = r.p; if (!r.falta) y.pt = r.pt; m = true; if (l.lk) pendeAv(l.lk, l.id) }
  if (m) { clearTimeout(salvaP); salvaP = setTimeout(() => window.estante.salvar(B), 2000) } return r
}
// Primeiro a lista de antigos, que já vem no app. As lojas entram quando ela não tem o jogo ou quando a janela pede tudo.
const achaPlat = (i, tudo, leve) => filaP = filaP.catch(() => {}).then(async () => {
  let r = platJa(i); if (r && !(tudo && r.falta)) return r
  if (!r) { const L = ((await window.estante.fora('retro', { q: i.n, ger: [0, 1, 2, 3, 4, 5, 6, 7] })).ok || {}).l || [], x = L.filter(y => igualI(y.n && { n: y.n, a: y.ano }, i.n, i.a) && (y.c || []).length).sort((a, b) => Math.abs((a.ano || 9999) - (i.a || 0)) - Math.abs((b.ano || 9999) - (i.a || 0)))[0]; if (x) { r = gravaP(i, { p: nomesC(x.c), pt: [], falta: true }); if (!tudo) return r } }
  if (leve) return r; const [q, w] = await Promise.all([window.estante.fora('todos', i.n), window.estante.fora('plats', { n: i.n, a: i.a || 0 })]), t = q.ok || { l: [], falhou: 1 }, W = w.ok || { p: [], falhou: 1 }, P = nomesC(W.p)
  // Cada resposta das lojas é comparada pelo nome e pelo ano. Se a Wikipédia já disse onde saiu, as lojas só completam.
  const C = [...new Set([...P, ...nomesC(t.l.filter(y => igualI({ n: y.n, a: y.ano }, i.n, i.a)).flatMap(y => y.c || [])).filter(c => !P.length || !(c === 'Game Boy' && P.some(x => x.startsWith('Game Boy'))))])]
  if (!C.length && (t.falhou || W.falhou)) return r || { p: [], pt: [], falta: true }; if (!C.length && !r) { const v = { p: [], pt: [] }; guardaP.set(chP(i), v); return v } return gravaP(i, r ? { p: r.p, pt: C.filter(c => !r.p.includes(c) && !(c.startsWith('Game Boy') && r.p.includes('Game Boy'))) } : { p: C, pt: [] })
})
const platTxt = r => r ? r.p.length ? r.p.slice(0, 4).join(', ') + (r.p.length > 4 ? ' e mais ' + (r.p.length - 4) : '') : 'Plataforma não encontrada' : 'Procurando a plataforma…'
// A capa grande com os dados. "tudo" também diz onde mais o jogo saiu.
function fichaG(i, tudo) {
  const pl = el('span', { class: 'cgP' }), mais = el('small', { class: 'cgO' }), ano = lancI(i.i === '' ? { ...i, i: 'nenhum' } : i).slice(0, 4) || i.a, poe = r => { pl.textContent = platTxt(r); mais.textContent = tudo && r && r.pt.length ? 'Saiu também em: ' + r.pt.slice(0, 6).join(', ') : ''; mais.hidden = !mais.textContent }
  const j = platJa(i); poe(j); if (!j || tudo && j.falta) achaPlat(i, tudo).then(r => { if (pl.isConnected) { poe(r); if (!tudo) ondeG() } }).catch(() => { if (pl.isConnected && !j) poe({ p: [], pt: [] }) })
  const cp = capaI(i); if (tudo) { cp.tabIndex = 0; cp.setAttribute('role', 'button'); cp.setAttribute('aria-label', 'Ver a capa de ' + i.n + ' em tela cheia'); cp.title = 'Ver em tela cheia' }
  return [cp, el('div', { class: 'cgT' }, el('strong', {}, i.n), el('span', { class: 'cgA' }, String(ano || '')), pl, mais, tudo ? mudaPlat(i) : null)]
}
// Corrigir a plataforma: uma lista só, na janela do jogo.
function mudaPlat(i) {
  const bt = el('button', { class: 'elo', id: 'cgMu', onclick: () => {
    const at = platMao(i), ja = ((platJa(i) || {}).p || []).map(nomeCon), s = el('select', { id: 'cgSe', 'aria-label': 'Plataforma de ' + i.n, onchange: async () => {
      const k = chP(i), m = { ...(B.cfg.platMao || {}) }; if (s.value) m[k] = s.value; else delete m[k]; B.cfg.platMao = m; for (const l of Object.values(LS())) if (l.lk && todosL(l).some(y => chP(y) === k)) pendeAv(l.lk, l.id)
      await window.estante.salvar(B); avisar(s.value ? 'Plataforma guardada. Vale em todas as suas listas' : 'O app volta a procurar a plataforma sozinho'); const c = bt.closest('.cgJ'); if (c) { c.replaceChildren(...fichaG(i, true)); limpaTexto(c); const b = c.querySelector('#cgMu'); if (b) b.focus({ preventScroll: true }) }
    } }, el('option', { value: '' }, at ? 'Deixar o app procurar' : 'Escolha a plataforma'), ...[...new Set([...(at ? [at] : ja), ...ANTIGOS.filter(c => c !== 'Outro').map(nomeCon)])].map(c => el('option', { value: c }, c))); s.value = at; bt.replaceWith(s); s.after(bt); bt.hidden = true; s.focus({ preventScroll: true })
  } }, 'Corrigir a plataforma'); return bt
}
// ---------- Ao passar o mouse
let cgDe = null, cgT = 0
const cgD = el('div', { id: 'cgD', hidden: true, 'aria-hidden': 'true' }); document.body.append(cgD)
const fechaG = () => { clearTimeout(cgT); cgDe = null; cgD.hidden = true; cgD.replaceChildren() }, ALVOG = '#log .tiJ .capa,#log .liI>li>.capa,#log .prC .capa'
function ondeG() { if (!cgDe || cgD.hidden) return; const r = cgDe.getBoundingClientRect(), w = cgD.offsetWidth, h = cgD.offsetHeight, x = r.right + 12 + w <= innerWidth - 8 ? r.right + 12 : r.left - 12 - w >= 8 ? r.left - 12 - w : Math.max(8, Math.min(innerWidth - w - 8, r.left)); cgD.style.left = x + 'px'; cgD.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2)) + 'px' }
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const t = e.target.closest && e.target.closest('#log .tiJ,#log .liI>li>.capa,#log .prC'), c = t && (t.matches('.capa') ? t : t.querySelector('.capa')); if (c === cgDe) return; fechaG(); if (!c || !itemDe.has(c) || e.buttons) return
  cgDe = c; cgT = setTimeout(() => { if (cgDe !== c || !c.isConnected || document.querySelector('dialog[open]') || document.body.classList.contains('tiArr')) return; cgD.replaceChildren(...fichaG(itemDe.get(c))); cgD.hidden = false; ondeG() }, 220)
})
for (const ev of ['pointerdown', 'scroll', 'wheel', 'keydown', 'blur']) addEventListener(ev, () => { if (cgDe) { const c = cgDe; fechaG(); if (ev === 'pointerdown') cgDe = c } }, { passive: true, capture: ev === 'scroll' })
new MutationObserver(() => { if (cgDe && !cgDe.isConnected) fechaG() }).observe($('#log'), { childList: true, subtree: true })
// ---------- Ao clicar
function telaCapa(i, c) {
  const d = $('#liD'), g = i.i !== '' && doItem(i), nt = i.t
  d.replaceChildren(el('div', { class: 'cgJ' }, ...fichaG(i, true)), nt ? el('p', { class: 'liTx' }, nt) : '', el('div', { class: 'pe' }, g ? el('button', { class: 'esq', onclick: () => { d.close(); if (g.fora) return abreJogo(g); indo = true; mudaAba('bib'); indo = false; abrirPagina(g.id) } }, 'Abrir a página do jogo') : '', el('button', { class: 'forte', id: 'cgF', onclick: () => d.close() }, 'Fechar'))); limpaTexto(d); if (!d.open) d.showModal(); d.scrollTop = 0; $('#cgF').focus({ preventScroll: true })
}
$('#log').addEventListener('click', e => { const c = e.target.closest('.liI>li>.capa,span.tiJ>.capa'), s = !c && e.target.closest('span.tiJ'), x = c || s && s.querySelector('.capa'); if (!x || !itemDe.has(x) || e.target.closest('button')) return; fechaG(); telaCapa(itemDe.get(x)) })

// Lista com link: descobre aos poucos a plataforma dos que faltam, para a página mostrar também.
const jaEnche = new Set(); async function enchePlat(l) { if (!l || jaEnche.has(l.id)) return; jaEnche.add(l.id); for (const i of todosL(l)) { const r = platJa(i); if (!r || !r.p.length && !guardaP.has(chP(i))) await achaPlat(i).catch(() => {}) } }
// ---------- A capa em tela cheia: clicar nela dentro da janela. Outro clique ou Esc volta.
const cgZ = el('dialog', { id: 'cgZ', onclick: () => cgZ.close() }); document.body.append(cgZ); let zMeu = false
function zoomG(c) {
  const m = c && c.querySelector('img:not(.arteF)'); if (!m || !m.naturalWidth) return; cgZ.replaceChildren(el('img', { src: m.src, alt: 'Capa de ' + (c.dataset.n || 'jogo') }), el('button', { id: 'cgZx', 'aria-label': 'Fechar a capa' }, '×')); cgZ.showModal(); $('#cgZx').focus({ preventScroll: true })
  const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen) { zMeu = true; d.requestFullscreen({ navigationUI: 'hide' }).catch(() => { zMeu = false }) }
}
cgZ.addEventListener('close', () => { if (zMeu && document.fullscreenElement) document.exitFullscreen().catch(() => {}); zMeu = false; const c = $('#liD .cgJ .capa'); if (c) c.focus({ preventScroll: true }) })
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && cgZ.open) { zMeu = false; cgZ.close() } })
$('#liD').addEventListener('click', e => { const c = e.target.closest('.cgJ .capa'); if (c) zoomG(c) }); $('#liD').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cgJ .capa')) { e.preventDefault(); zoomG(e.target) } })
