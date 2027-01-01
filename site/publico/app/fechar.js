// O ✕ no canto de cima de toda janela que abre. Ele faz o mesmo que o botão de sair da própria janela, então nada se perde nem fica pela metade.
const SAIR = /^(Fechar|Cancelar|Agora não|Depois|Mais tarde|Parar|Entendi)$/
const botaoSair = d => [...d.querySelectorAll('.pe button')].filter(b => SAIR.test(b.textContent.trim()) && b.offsetParent && !b.disabled).pop()
function fechaJanela(d) { const b = botaoSair(d); if (b) return b.click(); if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close() }
// Puxar pelas bordas muda o tamanho, e o app lembra. A janela cresce para os dois lados, porque fica sempre no meio. Dois cliques na borda voltam ao normal.
const chJan = d => 'janela:' + d.id + (d.classList.contains('doca') ? ':lado' : ''), limJan = (d, w, h) => { if (w) { d.style.maxWidth = '98vw'; d.style.width = Math.round(Math.max(340, Math.min(innerWidth * .98, w))) + 'px' } if (h) { d.style.maxHeight = '97vh'; d.style.height = Math.round(Math.max(260, Math.min(innerHeight * .97, h))) + 'px' } }
function tamJan(d) { for (const k of ['width', 'height', 'maxWidth', 'maxHeight']) d.style[k] = ''; try { const t = JSON.parse(localStorage.getItem(chJan(d)) || 'null'); if (t) limJan(d, t.w, t.h) } catch {} }
function puxavel(d) {
  let pega = null
  const borda = e => { const r = d.getBoundingClientRect(), { clientX: x, clientY: y } = e, F = 9, D = 4; if (x < r.left - F || x > r.right + F || y < r.top - F || y > r.bottom + F) return ''; const h = x < r.left + D ? 'w' : x > r.right - D ? 'e' : '', v = y < r.top + D ? 'n' : y > r.bottom - D ? 's' : ''; return d.classList.contains('doca') ? h === 'w' ? 'w' : '' : v + h }
  d.addEventListener('pointermove', e => { if (pega) { const r = d.getBoundingClientRect(), lad = d.classList.contains('doca'); pega.foi = true; limJan(d, /[we]/.test(pega.b) && (lad ? r.right - e.clientX : 2 * Math.abs(e.clientX - innerWidth / 2)), /[ns]/.test(pega.b) && 2 * Math.abs(e.clientY - innerHeight / 2)); return }
    const b = e.target === d ? borda(e) : ''; d.style.cursor = b ? ({ ne: 'nesw', sw: 'nesw', nw: 'nwse', se: 'nwse' }[b] || (/[we]/.test(b) ? 'ew' : 'ns')) + '-resize' : '' })
  d.addEventListener('pointerdown', e => { const b = !e.button && e.target === d && borda(e); if (!b) return; e.preventDefault(); pega = { b }; d.setPointerCapture(e.pointerId) })
  const solta = () => { if (!pega) return; const { foi, b } = pega; pega = null; if (!foi) return; try { const t = JSON.parse(localStorage.getItem(chJan(d)) || '{}') || {}; if (/[we]/.test(b)) t.w = parseInt(d.style.width); if (/[ns]/.test(b)) t.h = parseInt(d.style.height); localStorage.setItem(chJan(d), JSON.stringify(t)) } catch {} const engole = e => e.stopPropagation(); addEventListener('click', engole, { capture: true, once: true }); setTimeout(() => removeEventListener('click', engole, true), 60); setTimeout(() => { d.style.cursor = '' }, 0) }
  d.addEventListener('pointerup', solta); d.addEventListener('pointercancel', solta); d.addEventListener('dblclick', e => { if (e.target === d && borda(e)) { try { localStorage.removeItem(chJan(d)) } catch {} tamJan(d) } })
}
for (const d of document.querySelectorAll('dialog:not(#folha)')) {
  const poeX = () => { const x = d.querySelector(':scope>.dX'), obriga = d.id === 'tem' && !botaoSair(d); if (obriga || !d.childElementCount) { if (x) x.remove(); return } if (x) { if (d.firstElementChild !== x) d.prepend(x); return }
    d.prepend(el('div', { class: 'dX' }, el('button', { type: 'button', class: 'dXb', tabIndex: -1, 'aria-label': 'Fechar', title: 'Fechar (Esc)', onclick: () => fechaJanela(d) }, '✕'))) }
  puxavel(d); new MutationObserver(() => { poeX(); if (d.open && !d.dataset.vista) { d.dataset.vista = '1'; tamJan(d) } else if (!d.open) delete d.dataset.vista }).observe(d, { childList: true, attributes: true, attributeFilter: ['open'] }); poeX()
}
