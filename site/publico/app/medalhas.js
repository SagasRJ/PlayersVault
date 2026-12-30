// Quanto de cada jogo já foi feito em conquistas: a medalha do jogo, os números do jeito de cada loja e os filtros.
// Bronze: até 39%. Prata: 40% a 74%. Ouro: 75% a 99%. Platina: 100%, ou o troféu de platina na PlayStation.
const MED = { platina: 'Platina', ouro: 'Ouro', prata: 'Prata', bronze: 'Bronze' }, FAIXA = { platina: '100%', ouro: '75% a 99%', prata: '40% a 74%', bronze: 'até 39%' }
let PGL = [], PGM = new Map(), pgK = ''
const nivelPg = x => x.plat || x.pct >= 100 ? 'platina' : x.pct == null ? '' : x.pct >= 75 ? 'ouro' : x.pct >= 40 ? 'prata' : 'bronze'
// Liga cada leitura ao jogo da biblioteca ou do backlog. Refaz só quando a lista muda.
function progDe(g) {
  const k = B.jogos.length + '|' + (B.fora || []).length + '|' + PGL.length + '|' + (PGL.k || 0); if (k !== pgK) { pgK = k; PGM = new Map(); const acha1 = PGL.length ? indiceCq() : null; for (const x of PGL) { const j = acha1(x); if (j) { const l = PGM.get(j.id) || []; l.push(x); PGM.set(j.id, l) } }
    for (const l of PGM.values()) l.sort((a, b) => (nivelPg(b) === 'platina') - (nivelPg(a) === 'platina') || (b.pct ?? -1) - (a.pct ?? -1)) }
  return PGM.get(g.id) || []
}
const medDe = g => { const x = progDe(g)[0]; return x ? nivelPg(x) : '' }, pctDe = g => { const x = progDe(g)[0]; return !x || x.pct == null ? -1 : x.pct + (nivelPg(x) === 'platina' ? 1 : 0) }
const mil = n => n.toLocaleString('pt-BR'), ondeCq = x => x.f === 'PlayStation' ? nomeCon(x.con) : x.f === 'Xbox' ? x.con === 'PC' ? 'Xbox no PC' : nomeCon(x.con) : x.f
const bolinha = k => el('i', { class: 'medB m-' + k, 'aria-hidden': 'true' })
function medalha(g) { const x = progDe(g)[0], k = x && nivelPg(x); if (!k) return null; const t = MED[k] + ' em conquistas: ' + (x.pct == null ? '' : x.pct + '%') + ' (' + ondeCq(x) + ')'; return el('span', { class: 'med', title: t, 'aria-label': t }, bolinha(k), k === 'platina' ? 'Platina' : x.pct + '%') }
// Os números do jeito que cada loja mostra.
const TROF = ['platina', 'ouro', 'prata', 'bronze']
function numerosPg(x) {
  if (x.tr) return x.tr.map(([a, b], i) => b ? el('span', { class: 'trof', title: MED[TROF[i]] + ': ' + a + ' de ' + b }, bolinha(TROF[i]), a + '/' + b) : null).filter(Boolean)
  const q = x.tot ? mil(x.n) + ' de ' + mil(x.tot) + ' conquistas' : txt(x.n, 'conquista', 'conquistas') + ' (a loja não guardou o total)'
  return [el('span', {}, x.g ? mil(x.g[0]) + ' de ' + mil(x.g[1]) + ' G' : x.xp ? mil(x.xp[0]) + ' de ' + mil(x.xp[1]) + ' XP' : q), x.g || x.xp ? el('span', { class: 'pgS' }, q) : null].filter(Boolean)
}
function blocoConq(g) {
  const l = progDe(g); if (!l.length) return ''
  return el('section', { class: 'pgC', 'aria-label': 'Conquistas' }, el('h3', {}, 'Conquistas'), ...l.map(x => { const k = nivelPg(x), b = el('div', { class: 'pgBar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': x.pct ?? 0, 'aria-label': ondeCq(x) }, el('i', { class: 'm-' + (k || 'bronze') })); b.firstChild.style.width = (x.pct ?? 0) + '%'
    return el('div', { class: 'pgL' }, el('div', { class: 'pgT' }, el('b', {}, ondeCq(x)), k ? el('span', { class: 'med' }, bolinha(k), x.f === 'PlayStation' && x.plat ? 'Platinado' : MED[k]) : null, x.pct == null ? null : el('span', { class: 'pgP' }, x.pct + '%')), x.pct == null ? null : b, el('div', { class: 'pgN' }, ...numerosPg(x), x.em && k === 'platina' ? el('span', { class: 'pgS' }, 'em ' + txtData(x.em)) : null)) }))
}
// Filtro da biblioteca, com caixinhas iguais às do estado. Marcadas juntas, elas se somam.
const OPMED = [...Object.entries(MED).map(([k, t]) => [k, t + ' (' + FAIXA[k] + ')']), ['sem', 'Sem conquistas']]
const passaMed = (g, l) => { l = [l || []].flat(); return !l.length || l.includes(medDe(g) || 'sem') }
FILTROS.conq = ['Conquistas', { op: () => OPMED, ok: passaMed }]
async function pegaProg() { const r = await window.estante.conq('progresso'); if (!r.ok) return; const l = r.ok; l.k = Date.now(); PGL = l; if (B) { pintar(); if (aba === 'log') pintaLog() } }
