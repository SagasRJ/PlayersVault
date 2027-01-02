// As barras de todas as telas, com uma regra só: botão desenhado é para o que faz algo; o que se está vendo são nomes com um traço (abaT);
// os ajustes são discretos, numa linha (barA); e o jeito de ver, ou uma escolha entre duas ou três coisas, é uma caixinha (segT).
const BI = { filtro: 'M3 5.500h14M6 10h8M8.500 14.500h3', ordem: 'M6 4v12M6 16l-3-3M6 16l3-3M14 16V4M14 4l-3 3M14 4l3 3', capas: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z', lista: 'M3 5h14M3 10h14M3 15h14', det: 'M3 3h5v14H3zM11 5h6M11 10h6M11 15h6', medalha: 'M10 7.500a4.700 4.700 0 1 0 .01 0zM7.300 7.800L5 3h3.500L10 6.500 11.500 3H15l-2.300 4.800', mais: 'M10 4v12M4 10h12' }
const icB = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('class', 'icB'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', BI[n]); s.append(p); return s }
// Na tela estreita a fileira rola de lado: a aba escolhida nunca fica escondida na ponta.
const mostraAba = d => { const b = d.isConnected && d.querySelector('[aria-pressed=true]'); if (!b || d.scrollWidth <= d.clientWidth) return; const r = d.getBoundingClientRect(), q = b.getBoundingClientRect(); if (q.right > r.right - 28) d.scrollLeft += q.right - r.right + 28; else if (q.left < r.left + 28) d.scrollLeft += q.left - r.left - 28 }
const abasT = (rot, ...x) => { const d = el('div', { class: 'abaT', role: 'group', 'aria-label': rot }, ...x.filter(Boolean)); requestAnimationFrame(() => mostraAba(d)); return d }, barA = (...x) => el('div', { class: 'barA' }, ...x.filter(Boolean)), segT = (rot, ...x) => el('div', { class: 'segT', role: 'group', 'aria-label': rot }, ...x.filter(Boolean))
// Jeito de ver: no computador, desenho e nome; no celular, só o desenho.
const verT = l => segT('Ver como', ...l.map(([id, t, ic, on, f]) => el('button', { id, title: t, 'aria-label': t, 'aria-pressed': String(on), onclick: f }, icB(ic), el('span', {}, t))))
const rotFil = (b, n) => { b.replaceChildren(icB('filtro'), el('span', {}, 'Filtrar')); if (n) b.append(el('b', {}, String(n))); b.setAttribute('aria-label', n ? 'Filtrar, ' + txt(n, 'filtro ligado', 'filtros ligados') : 'Filtrar') }
// No celular o painel de filtros sobe por cima e fecha ao mudar de aba; no computador fica do lado, e o app lembra se estava aberto.
let painelCel = false
const ehCel = () => matchMedia('(max-width:700px)').matches, painelOn = k => ehCel() ? painelCel : !!B.cfg[k], poePainel = (k, x) => { if (ehCel()) painelCel = x; else { B.cfg[k] = x; window.estante.salvar(B) } }
const peF = (n, fecha) => el('div', { class: 'peF' }, el('button', { class: 'forte', id: 'bVerF', onclick: fecha }, 'Ver ' + n.toLocaleString('pt-BR') + (n === 1 ? ' jogo' : ' jogos')))
// Lista de opções que abre embaixo do botão (no celular, sobe do pé da tela). G: [título, [[valor, nome, quantidade]], escolhido, o que fazer].
function folha(b, G) {
  const d = $('#folha'), id = b.id; d.replaceChildren(el('div', { class: 'foC' }, ...G.flatMap(([t, ops, at, f]) => [el('h3', {}, t), el('div', { class: 'foL', role: at === null ? 'group' : 'radiogroup', 'aria-label': t }, ...ops.map(([k, n, q]) => el('button', { 'data-k': k, ...(at === null ? {} : { role: 'radio', 'aria-checked': String(k === at) }), onclick: () => { d.close(); f(k); const n = document.getElementById(id); if (n && at !== null) n.focus({ preventScroll: true }) } }, el('span', {}, n), q != null ? el('small', {}, q.toLocaleString('pt-BR')) : '')))])))
  for (const e of d.querySelectorAll('button')) limpaTexto(e); d.style.cssText = ''; d.showModal()
  if (!ehCel()) { const r = b.getBoundingClientRect(), h = d.offsetHeight, cima = r.bottom + 6 + h > innerHeight - 8 && r.top > innerHeight - r.bottom; d.style.left = Math.max(8, Math.min(r.left, innerWidth - d.offsetWidth - 12)) + 'px'; d.style.top = (cima ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px'; d.style.maxHeight = (cima ? r.top - 14 : innerHeight - r.bottom - 14) + 'px' }
  const at = d.querySelector('[aria-checked=true]') || d.querySelector('button'); at.focus(); at.scrollIntoView({ block: 'nearest' })
}
$('#folha').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close() })
$('#folha').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...e.currentTarget.querySelectorAll('button')]; l[(l.indexOf(document.activeElement) + d + l.length) % l.length].focus() })
// Tocar fora do painel, no celular, fecha.
addEventListener('click', e => { if (!painelCel || !ehCel() || $('#painel').hidden || !e.target.isConnected || e.target.closest('#painel,dialog,#menu,#bFiltros,#bFiltrosA,#eFiltros')) return; e.preventDefault(); e.stopPropagation(); painelCel = false; painel() }, true)
