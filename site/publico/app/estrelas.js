// Sua nota em estrelas, de 0 a 5, de meia em meia. Fica guardada de 0 a 100 no campo "nota".
const estrelasDe = g => { const n = val(g, 'nota'); return n == null || n === '' ? null : Math.max(0, Math.min(5, Math.round(+n / 10) / 2)) }
const txtNota = n => n === 1 ? '1 estrela' : n === 0.5 ? 'meia estrela' : String(n).replace('.', ',') + ' estrelas'
const estrelas = (n, cls = '') => { const s = el('span', { class: 'est ' + cls, role: 'img', 'aria-label': txtNota(n) + ' de 5', title: 'Sua nota: ' + txtNota(n) }); s.style.setProperty('--n', n * 20 + '%'); return s }
const mostraNota = g => { const n = estrelasDe(g); return n == null ? null : estrelas(n) }
const darNota = (g, n) => mudar(() => poe(garante(g), 'nota', n == null ? null : n * 20), g.nome + ': ' + (n == null ? 'nota tirada' : txtNota(n)))
// Estrelas para clicar: a metade esquerda vale meia. Um pouco antes da primeira vale zero. No teclado, setas.
function estrelasEd(g, feito, solto) {
  const at = estrelasDe(g), s = el('span', { class: 'est ed', role: 'slider', tabIndex: 0, 'aria-label': 'Sua nota, de 0 a 5 estrelas', 'aria-valuemin': 0, 'aria-valuemax': 5 }), t = el('span', { class: 'estT' }), cx = el('span', { class: 'estCx' }, s, t); let n = at
  const pinta = x => { s.style.setProperty('--n', (x || 0) * 20 + '%'); s.setAttribute('aria-valuenow', x || 0); s.setAttribute('aria-valuetext', x == null ? 'sem nota' : txtNota(x)); t.textContent = x == null ? 'Dar nota' : String(x).replace('.', ',') }, em = e => { const r = s.getBoundingClientRect(), p = (e.clientX - r.left) / r.width; return p < .03 ? 0 : Math.max(0, Math.min(5, Math.ceil(p * 10) / 2)) }
  const manda = x => { n = x; pinta(n); if (solto) return solto(x); if (feito) feito(); darNota(g, x) }
  s.addEventListener('pointermove', e => pinta(em(e))); s.addEventListener('pointerleave', () => pinta(n)); s.addEventListener('click', e => { e.stopPropagation(); manda(em(e)) })
  s.addEventListener('keydown', e => { const d = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); n = Math.max(0, Math.min(5, (n || 0) + d)); pinta(n); if (solto) solto(n) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); manda(n || 0) } }); s.addEventListener('blur', () => { if (n !== at && s.isConnected && !feito && !solto) manda(n) })
  pinta(at); return cx
}
const FEST = [['5', '5 estrelas', n => n === 5], ['4', '4 ou mais', n => n >= 4], ['3', '3 ou mais', n => n >= 3], ['2', '2 ou mais', n => n >= 2], ['baixa', 'Menos de 2', n => n < 2], ['com', 'Com nota', () => true], ['sem', 'Sem nota', null]]
const filtroEst = { op: () => FEST, ok: (g, y) => { const n = estrelasDe(g), f = FEST.find(x => x[0] === y); return !f || (y === 'sem' ? n == null : n != null && f[2](n)) } }
const GEST = ['5 estrelas', '4 e 4,5 estrelas', '3 e 3,5 estrelas', '2 e 2,5 estrelas', '1 e 1,5 estrela', 'Menos de 1 estrela'], faixaEst = n => n == null ? 'Sem nota' : GEST[5 - Math.floor(n)]
