// Backlog: jogos de fora da biblioteca, plataforma em que cada um foi jogado, e seleção de vários ao mesmo tempo.
// ---------- Plataforma de cada jogo
const PLX = [...PLATS, 'Outros'], famJ = c => N.fam(c) || 'Outros'
const NCON = { PS3: 'PlayStation 3', PS4: 'PlayStation 4', PS5: 'PlayStation 5', PS2: 'PlayStation 2', Xbox: 'Xbox One', 'Xbox Series': 'Xbox Series X|S', Switch: 'Nintendo Switch', 'Switch 2': 'Nintendo Switch 2', 'Xbox (console)': 'Xbox' }, nomeCon = c => NCON[c] || c
const ANTIGOS = ['PC', 'PS5', 'PS4', 'PS3', 'PS2', 'PlayStation 1', 'PSP', 'PS Vita', 'Xbox Series', 'Xbox', 'Xbox 360', 'Xbox original', 'Switch 2', 'Switch', 'Wii U', 'Wii', 'GameCube', 'Nintendo 64', 'Super Nintendo', 'Nintendinho', 'Nintendo 3DS', 'Nintendo DS', 'Game Boy Advance', 'Game Boy Color', 'Game Boy', 'Virtual Boy', 'Mega Drive', 'Master System', 'Sega CD', 'Sega 32X', 'Saturn', 'Dreamcast', 'Game Gear', 'PC Engine', 'Neo Geo CD', 'Neo Geo Pocket', '3DO', 'Atari 2600', 'Atari 5200', 'Atari 7800', 'Atari Jaguar', 'Atari Lynx', 'Odyssey', 'ColecoVision', 'Intellivision', 'WonderSwan', 'MSX', 'Commodore 64', 'Amiga', 'Celular', 'Fliperama', 'Outro']
// Vale o que a pessoa disse; depois, onde há horas; por fim, todas as plataformas em que ela tem o jogo.
function platsJ(g) {
  if (g.fora) return [famJ(g.fora.con)]; if (ondeDito(g)) return [famJ(ondeDito(g))]
  const l = lv(g).length ? lv(g) : g.l, t = PLATS.filter(p => l.some(x => x.c.some(c => platDe(c) === p))); if (['nao', 'quero'].includes(estado(g))) return t
  const m = (D[g.id] || {}).mp, h = m ? PLATS.filter(p => m[p] > 0) : []; return h.length ? h : t
}
// O que a pessoa respondeu ('?' = não sabe dizer). Sem resposta, vale onde ela tem o jogo, quando só há uma possibilidade.
const ondeDito = g => X(g).onde && X(g).onde !== '?' ? X(g).onde : ''
const licsJ = g => { const l = lv(g).length ? lv(g) : g.l, b = l.filter(x => x.lic !== 'conferir'); return b.length ? b : l }
const horasFam = g => { const m = (D[g.id] || {}).mp; return m ? PLATS.filter(p => m[p] > 0) : [] }
const famTem = g => { const l = licsJ(g), h = horasFam(g); return PLATS.filter(p => h.includes(p) || l.some(x => x.c.some(c => temC(c) && famJ(c) === p))) }
// Aparelho da família: o único possível, ou só o nome dela quando pode ter sido mais de um (PS4 ou PS5).
const conFam = (g, p) => { if (p === 'PC') return 'PC'; const c = [...new Set(licsJ(g).flatMap(l => l.c).filter(c => famJ(c) === p).flatMap(c => [c, ...(RODA[c] || [])]).filter(c => !B.cfg.tem || B.cfg.tem.includes(c)))]; return c.length === 1 ? c[0] : { PlayStation: 'PlayStation', Xbox: 'Xbox (console)', Nintendo: 'Nintendo' }[p] }
const ondeAuto = g => { const f = famTem(g), h = horasFam(g); return f.length === 1 ? conFam(g, f[0]) : h.length === 1 ? conFam(g, h[0]) : '' }
const ondeJ = g => g.fora ? g.fora.con : X(g).onde ? ondeDito(g) : ondeAuto(g)
// De onde veio cada jogo: a loja, se é seu, ou a assinatura. Cada opção junta aparelho e loja: { p: família, con: aparelho, s: loja ou serviço, h: minutos }.
const servCurto = l => { const s = licMinha(l) ? l.f : servico(l); return s === 'Assinatura' ? 'Outra assinatura' : s }
const PLANOPS = [['PS Plus Essential', 'Jogos do mês, que você resgata'], ['PS Plus Extra', 'Catálogo'], ['PS Plus Deluxe', 'Catálogo com clássicos e testes'], ['PS Plus', 'Não lembro o plano']], baseServ = s => /^PS Plus/.test(s) ? 'PS Plus' : s
const nomesAss = () => [...COMOS.slice(0, COMOS.indexOf('Outra assinatura') + 1), 'Amazon Luna', ...Object.values((AS && AS.extra) || {})], servJ = s => nomesAss().includes(s)
function origens(g) {
  const r = new Map(), poeO = (p, con, s, h) => { const k = p + '|' + s, a = r.get(k); if (a) a.h = Math.max(a.h, h || 0); else r.set(k, { p, con, s, h: h || 0 }) }
  if (g.fora) {
    // Fora da biblioteca: as assinaturas que têm esse jogo hoje e a que a pessoa já tinha dito. O plano da PS Plus se escolhe depois.
    const j = ixA && !g.fora.sep && A.naAss(ixA, [g.nome]); for (const q of (j && j.p) || []) { if (q.vem) continue; const k = servDe(q.s), n = { ps: 'PS Plus', gp: 'Game Pass' }[k] || (AS.extra || {})[k]; if (!n) continue; const c = q.c.map(x => x === 'PC' || CONS.includes(x) ? x : platDe(x) === 'Xbox' ? 'Xbox' : x), m = c.filter(x => minhas().includes(x)); for (const x of m.length ? m : c) if (n !== 'PS Plus' || famJ(x) === 'PlayStation') poeO(famJ(x), x, n) }
    if (g.fora.como && !g.novo && ![...r.values()].some(o => o.s === baseServ(g.fora.como))) poeO(famJ(g.fora.con), g.fora.con, g.fora.como, +val(g, 'min') || 0)
    return [...r.values()]
  }
  const d = D[g.id] || {}, mf = d.mf || {}, mp = d.mp || {}
  for (const l of licsJ(g)) for (const p of new Set(l.c.filter(temC).map(famJ))) poeO(p, conFam(g, p), servCurto(l), mp[p] > 0 ? mf[l.f] : 0)
  if (mf['EA Play']) poeO('PC', 'PC', 'EA Play', mf['EA Play']); return [...r.values()]
}
// Loja ou assinatura por onde jogou: a resposta da pessoa ou, sem ela, a única possível (ou a única com horas).
function lojaJ(g) {
  if (g.fora) return TEVE.includes(g.fora.como) ? ({ PlayStation: 'PlayStation', Xbox: 'Xbox', Nintendo: 'Nintendo' }[famJ(g.fora.con)] || '') : g.fora.como || ''; const x = X(g); if (x.loja) return x.loja === '?' ? '' : x.loja; if (COMOS.includes(x.como)) return x.como
  const o = ondeJ(g), l = origens(g).filter(q => !o || q.p === famJ(o)), h = l.filter(q => q.h > 0); return l.length === 1 ? l[0].s : h.length === 1 ? h[0].s : ''
}
// Como conseguiu. Comprei: paguei. Resgatei de graça: jogo pago que a loja deu. Jogo gratuito: é de graça para todo mundo.
// Na Epic não dá para saber se foi compra ou resgate, então o app não chuta. Tudo que está na Amazon Games veio de resgate.
const TEVE = ['Comprei', 'Resgatei de graça', 'Ganhei', 'Jogo gratuito'], ROTC = { Ganhei: 'Ganhei de presente', 'PS Plus': 'PS Plus, sem lembrar o plano' }
function comoAuto(g) {
  const o = ondeJ(g), s = lojaJ(g), ls = lv(g).filter(l => l.lic !== 'conferir' && (!o || l.c.some(c => famJ(c) === famJ(o))) && (!s || servCurto(l) === s)); if (s && (servJ(s) || COMOS.includes(s))) return s
  const t = [...new Set(ls.map(l => !licMinha(l) ? servCurto(l) : l.lic === 'gratis' ? 'Jogo gratuito' : l.f === 'Amazon' ? 'Resgatei de graça' : l.f === 'Epic' ? '' : 'Comprei'))]; return t.length === 1 ? t[0] : ''
}
// Lista com os planos da PS Plus num grupo só.
function opsComo(l) { const ps = l.filter(c => baseServ(c) === 'PS Plus'), o = c => el('option', { value: c }, ROTC[c] || c); let fez = false; return l.flatMap(c => baseServ(c) !== 'PS Plus' ? [o(c)] : fez ? [] : (fez = true, [ps.length > 1 ? el('optgroup', { label: 'PS Plus' }, ...ps.map(o)) : o(c)])) }
// Acha a opção pelo nome. Outro plano da PS Plus vale no mesmo aparelho.
const acheOr = (g, s, p) => { const l = origens(g), c = l.filter(o => o.s === s), d = c.length ? c : l.filter(o => baseServ(o.s) === baseServ(s)), o = d.find(q => q.p === p) || d[0]; return o ? { ...o, s } : null }
// Guarda a resposta; sem opção = "não sei dizer".
function poeOrigem(j, o) {
  if (j.fora) { if (o) j.fora.con = o.con; j.fora.como = o ? o.s : ''; j.mod = new Date().toISOString() } else { poe(j, 'onde', o ? o.con : '?'); poe(j, 'loja', o ? o.s : '?'); poe(j, 'como', '') }
}
function selLoja(g, id, aoMudar) {
  const v = lojaJ(g), s = el('select', { id, ...(aoMudar ? { onchange: aoMudar } : {}) }, ...opsComo([...new Set([...origens(g).flatMap(o => baseServ(o.s) === 'PS Plus' ? PLANOPS.map(p => p[0]) : [o.s]), v].filter(Boolean))]), el('option', { value: '?' }, 'Não sei dizer')); s.value = v || '?'; return s
}
const comoJ = g => g.fora ? g.fora.como || '' : X(g).como === '?' ? '' : X(g).como || comoAuto(g)
// Lista "Onde joguei": primeiro onde a pessoa tem o jogo, depois os outros aparelhos dela.
function selOnde(g, id, aoMudar) {
  const v = ondeJ(g), l = g.fora ? ondePode(g) : [...new Set([...famTem(g).map(p => conFam(g, p)), ...ondePode(g), v].filter(c => c && c !== '?'))]
  // Quando se sabe em quais aparelhos o jogo saiu, só eles aparecem. O resto fica atrás de "Outra plataforma".
  const cs = g.fora && (g.fora.cs || []).length ? [...new Set([...g.fora.cs, v].filter(Boolean))] : null, op = c => el('option', { value: c }, nomeCon(c)); let antesO = v
  const s = el('select', { id, onchange: e => { if (s.value === '+') { s.replaceChildren(...[...new Set([...cs, ...l])].filter(Boolean).map(op)); s.value = antesO || cs[0]; s.focus(); if (s.showPicker) try { s.showPicker() } catch {} } antesO = s.value; if (aoMudar) aoMudar(e) } }, ...(cs ? [v ? null : el('option', { value: '' }, 'Escolha a plataforma'), ...cs.map(op), el('option', { value: '+' }, 'Outra plataforma…')] : [...l.map(op), g.fora ? null : el('option', { value: '?' }, 'Não sei dizer')])); s.value = v || (cs ? '' : '?'); return s
}
// Terminou e pode ter sido por mais de uma loja, assinatura ou plataforma: pergunta por onde foi.
const pedeOnde = (g, k) => { if (!FECHADO.includes(k)) return false; const n = origens(g).length; return n > 1 || (!!g.fora && n === 1 && (!g.fora.como || g.fora.como === 'PS Plus')) }
const ROTQ = { zerado: 'Zerado por onde?', completo: '100% completo por onde?', largado: 'Abandonado por onde?', jogado: 'Jogado por onde?' }
function perguntaOnde(g, k, pos, faz) {
  const m = $('#menu'), volta = document.activeElement, sai = () => { fechaMenu(); if (volta && volta.isConnected && volta !== document.body) volta.focus({ preventScroll: true }) }, lj = lojaJ(g), on = ondeJ(g), nsei = !g.fora && X(g).loja === '?'
  const op = (o, t, det) => el('button', { role: 'menuitemradio', 'data-onde': o ? o.p + '|' + o.s : '?', 'aria-checked': String(o ? lj === o.s && (!on || famJ(on) === o.p) : nsei), onclick: () => { sai(); faz(o) } }, o && PLATS.includes(o.p) ? icPlat(o.p) : el('i', { class: 'ic' }), el('span', {}, t, det && el('small', {}, det)), o && o.h > 0 ? el('kbd', {}, tempo(o.h)) : null)
  const os = origens(g), nome = o => PLATS.includes(o.p) ? nomePlat(o.p) : nomeCon(o.con), planos = o => { m.replaceChildren(el('b', { title: g.nome }, 'Em qual plano da PS Plus?'), ...PLANOPS.map(([s, d]) => op({ ...o, s, h: 0 }, s === 'PS Plus' ? 'Não lembro o plano' : s, s === 'PS Plus' ? '' : d))); limpaTexto(m); cabe(); m.querySelector('button').focus({ preventScroll: true }) }
  // PS Plus sem plano conhecido: a setinha abre os três.
  const opPS = o => el('button', { role: 'menuitem', 'aria-haspopup': 'menu', 'data-onde': o.p + '|' + o.s, onclick: () => planos(o) }, icPlat(o.p), el('span', {}, o.s, el('small', {}, nome(o))), el('kbd', {}, '▸'))
  const cabe = () => { const r = m.getBoundingClientRect(); m.style.left = Math.max(6, Math.min(pos[0], innerWidth - r.width - 6)) + 'px'; m.style.top = Math.max(6, Math.min(pos[1], innerHeight - r.height - 6)) + 'px' }
  m.className = 'ondeM'; m.hidden = false; if (os.length === 1 && os[0].s === 'PS Plus') planos(os[0]); else { m.replaceChildren(el('b', { title: g.nome }, ROTQ[k]), ...os.map(o => o.s === 'PS Plus' ? opPS(o) : op(o, o.s, o.s === o.p ? '' : nome(o))), op(null, 'Não sei dizer')); limpaTexto(m); cabe(); (m.querySelector('[aria-checked=true]') || m.querySelector('button')).focus({ preventScroll: true }) }
  m.onkeydown = e => { const b = [...m.querySelectorAll('button')], i = b.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); b[(i + d + b.length) % b.length].focus() } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); sai() } }
}
// ---------- Quanto se jogou por cada loja e cada assinatura
function porLoja(L) {
  const m = new Map(), q = s => { if (!m.has(s)) m.set(s, { s, n: 0, z: 0, h: 0 }); return m.get(s) }
  for (const g of L) {
    const x = X(g), tot = +val(g, 'min') || 0, mf = (D[g.id] || {}).mf, dito = g.fora || x.loja || COMOS.includes(x.como) || x.min, partes = new Map()
    // Sem resposta da pessoa, cada loja fica com as horas que ela mesma registrou.
    if (!dito && mf) { const os = origens(g), ls = licsJ(g); for (const [f, h] of Object.entries(mf)) { const l = ls.find(y => y.f === f), s = f === 'EA Play' ? f : l ? servCurto(l) : f; partes.set(s, (partes.get(s) || 0) + h) } if (!partes.size && os.length === 1) partes.set(os[0].s, tot) }
    if (!partes.size) partes.set(lojaJ(g) || '', tot)
    const maior = lojaJ(g) || [...partes].sort((a, b) => b[1] - a[1])[0][0]; for (const [s, h] of partes) q(s).h += h; const y = q(maior); y.n++; if (FIM.includes(x.est)) y.z++
  }
  return [...m.values()].sort((a, b) => b.h - a.h || b.n - a.n)
}
function tabelaLoja(tit, l, dica) {
  if (!l.length) return ''; const tl = (t, x, tot) => el('tr', {}, el('th', { scope: 'row' }, tot ? t : el('span', { class: 'junto2' }, !servJ(t) && t && !semLogo.has(t) && FT[t] ? logoEl(t) : null, t || 'Sem loja anotada')), ...[x.n.toLocaleString('pt-BR'), x.z.toLocaleString('pt-BR'), x.h ? tempo(x.h) : '-'].map(y => el('td', {}, y))), s = k => l.reduce((a, x) => a + x[k], 0)
  return el('section', { class: 'cartaoE tabH' }, el('h3', {}, tit), el('div', { class: 'rola' }, el('table', {}, el('thead', {}, el('tr', {}, ...[{ 'Por loja': 'Loja', 'Por assinatura': 'Serviço' }[tit] || 'Como', 'Jogos', 'Zerados', 'Horas'].map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, ...l.map(x => tl(x.s, x))), l.length > 1 ? el('tfoot', {}, tl('Total', { n: s('n'), z: s('z'), h: s('h') }, true)) : null)), dica ? el('p', { class: 'dicaT' }, dica) : null)
}
function blocoLojas(K) {
  const t = porLoja(K); if (!t.length) return []; const a = t.filter(x => servJ(x.s)), l = t.filter(x => !servJ(x.s)), sem = l.find(x => !x.s), soma = (m, k, x) => { const y = m.get(k) || { s: k, n: 0, z: 0, h: 0 }; for (const q of ['n', 'z', 'h']) y[q] += x[q]; m.set(k, y) }, bs = new Map(), cm = new Map()
  for (const x of a) soma(bs, baseServ(x.s), x); const mais = [...bs.values()].sort((x, y) => y.h - x.h || y.n - x.n)[0]
  for (const g of K) { const c = comoJ(g); soma(cm, !c ? 'Sem anotação' : servJ(c) ? 'Assinatura' : ROTC[c] || c, { n: 1, z: FIM.includes(X(g).est) ? 1 : 0, h: +val(g, 'min') || 0 }) }
  return [el('h3', { class: 'numT' }, 'Por onde você jogou'), el('div', { class: 'gradeE' }, tabelaLoja('Por loja', l, sem && 'Em ' + txt(sem.n, 'jogo', 'jogos') + ' ainda não sei a loja. Abra o jogo e escolha em "Loja ou serviço".'), tabelaLoja('Por assinatura', a, mais && 'A que você mais usou: ' + mais.s + (mais.h ? ', com ' + tempo(mais.h) : ', com ' + txt(mais.n, 'jogo', 'jogos')) + '.'), tabelaLoja('Como você conseguiu', [...cm.values()].sort((x, y) => y.n - x.n), 'Resgatei de graça é o jogo pago que a loja deu, como na Epic e na Amazon.'))]
}
const posDe = e => { const r = e.getBoundingClientRect(); return [r.left, r.bottom + 4] }
function horasPlat(L) {
  const m = {}; for (const g of L) { const tot = +val(g, 'min') || 0; if (!tot) continue; const mp = (D[g.id] || {}).mp, meu = g.x && g.x.min, on = ondeJ(g)
    if (!meu && !(g.fora || ondeDito(g)) && mp) for (const [p, n] of Object.entries(mp)) m[p] = (m[p] || 0) + n; else { const p = on ? famJ(on) : platsJ(g)[0]; if (p) m[p] = (m[p] || 0) + tot } }
  return PLX.filter(p => m[p]).sort((a, b) => m[b] - m[a]).map(p => ({ t: p === 'Outros' ? 'Outros aparelhos' : nomePlat(p), n: m[p], v: tempo(m[p]), cls: 'l' + p }))
}
// A mesma fileira de plataformas da biblioteca, com as que a pessoa marcou em Configurações.
function barraPlat(atual, vai, pre, conta, mais = []) {
  const l = [...ordemPlat().filter(p => temPlat(p) || mais.includes(p)), ...(mais.includes('Outros') ? ['Outros'] : [])]
  return el('div', { class: 'platB', role: 'group', 'aria-label': 'Plataforma' }, ...['Tudo', ...l].map(p => el('button', { id: pre + 'P-' + p, 'data-p': p, 'aria-pressed': String((atual || 'Tudo') === p), onclick: () => vai(p) }, p === 'Outros' ? null : icPlat(p), el('span', { class: 'np', 'data-m': curtoPlat(p) }, p === 'Outros' ? 'Outros' : nomePlat(p)), conta ? el('small', {}, conta(p).toLocaleString('pt-BR')) : null)))
}
// ---------- Adicionar um jogo que não está na biblioteca
const COMOS = ['PS Plus Essential', 'PS Plus Extra', 'PS Plus Deluxe', 'PS Plus', 'Game Pass', 'EA Play', 'EA Play Pro', 'Ubisoft+', 'Ubisoft+ Premium', 'Nintendo Switch Online', 'Outra assinatura', 'Emprestado ou alugado', 'Tive em disco ou cartucho', 'Na casa de outra pessoa', 'Em emulador', 'Família Steam', 'Outro jeito']
const minhas = () => APAR.filter(c => !B.cfg.tem || B.cfg.tem.includes(c)), tiraFora = l => { const s = new Set(l.map(g => g.id)); return mudar(() => { B.fora = (B.fora || []).filter(g => !s.has(g.id)) }, l.length === 1 ? l[0].nome + ': saiu do backlog' : l.length + ' jogos saíram do backlog') }
const novoFora = x => ({ id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: x.n, l: [], x: {}, add: new Date().toISOString(), novo: true, img: x.img, arte: x.arte, fora: { con: x.con || (x.arte ? ((x.da || []).length === 1 ? x.da[0] : x.c.length === 1 ? x.c[0] : '') : (x.c || []).find(c => minhas().includes(c)) || (x.c || [])[0] || minhas()[0] || 'PC'), ...(x.arte ? { cs: [...x.c] } : {}), como: x.como || '', ...(x.ano ? { ano: x.ano } : {}), ...(x.sep ? { sep: 1 } : {}) } })
let vezF = 0, GERS = null
function buscaFora(texto = '') {
  const d = $('#foraD'), est = lg.t === 'fila' ? 'quero' : lg.t === 'jogando' ? 'jogando' : 'zerado', cx = el('div', { class: 'fR', 'aria-live': 'polite' }); let tF = 0, jog = []
  const abre = g => { d.close(); editaReg(g, g.novo || estado(g) === 'nao' ? est : '') }
  const noLog = k => (B.fora || []).find(f => N.chave(f.nome) === k)
  const linha = (nome, det, img, f) => el('li', {}, el('button', { onclick: f }, el('span', { class: 'fI' }, img ? (() => { const i = el('img', { alt: '', loading: 'lazy', draggable: false, onerror: () => i.remove() }); i.src = img; return i })() : ''), el('span', { class: 'fN' }, el('b', {}, nome), el('small', {}, det))))
  const grupo = (t, l) => l.length ? [el('h3', {}, t), el('ul', {}, ...l)] : []
  const daConta = x => linha(x.t, [nomeCon(x.con), x.min ? tempo(x.min) : '', x.ult && 'última vez ' + quando(x.ult), x.como || (x.plus && 'PS Plus')].filter(Boolean).join(' · '), x.img && urlFoto(x.img), () => abre(novoFora({ n: x.t, con: x.con, img: x.img, como: x.como || (x.plus ? 'PS Plus' : '') })))
  const contas = pal => { const tem = new Set([...B.jogos, ...(B.fora || [])].flatMap(g => [g.nome, ...g.l.map(l => l.t)]).map(N.chave)), v = new Set(); return jog.filter(x => { const k = N.chave(x.t); if (tem.has(k) || v.has(k) || (pal.length && !acha(pal, x.t))) return false; v.add(k); return true }).sort((a, b) => (b.ult || '').localeCompare(a.ult || '')) }
  // Retrô: a lista vem dentro do app, então responde na hora. As gerações marcadas afinam a busca.
  const ger = new Set((B.cfg.retroGer || []).filter(i => GERS && GERS[i])), nC = c => c === 'PC' ? 'PC antigo' : nomeCon(c)
  const guardaR = () => { B.cfg.retro = ckR.checked; B.cfg.retroGer = [...ger]; window.estante.salvar(B); cxG.hidden = !ckR.checked; const pRA = $('.fRA'); if (pRA) pRA.hidden = !ckR.checked; rotG(); q.placeholder = ckR.checked ? 'Nome do jogo retrô' : 'Nome do jogo'; procura() }
  const ckR = el('input', { type: 'checkbox', id: 'fRetro', checked: !!B.cfg.retro, onchange: () => { cxG.open = ckR.checked; guardaR() } }), sGer = el('summary', {}), rotG = () => { sGer.textContent = 'Gerações: ' + (ger.size && GERS ? [...ger].sort((a, b) => a - b).map(i => GERS[i][0].replace(/,.*/, '')).join(', ') : 'todas até o PlayStation 2') }, cxG = el('details', { class: 'fGer', hidden: !B.cfg.retro }, sGer)
  const pintaG = () => { rotG(); cxG.append(...GERS.map(([t, c], i) => el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-g': i, checked: ger.has(i), onchange: e => { e.target.checked ? ger.add(i) : ger.delete(i); guardaR() } }), el('span', {}, el('b', {}, t), ' ', c.length > 1 ? el('small', {}, '(' + c.map(nC).join(', ') + ')') : null)))) }; if (GERS) pintaG(); else window.estante.fora('geracoes').then(r => { GERS = r.ok || []; for (const i of B.cfg.retroGer || []) if (GERS[i]) ger.add(i); pintaG() })
  async function procuraRetro(t, eu) {
    const r = await window.estante.fora('retro', { q: t, ger: [...ger] }); if (eu !== vezF) return []; const x = r.ok || { l: [], tot: 0 }
    const li = x.l.map(y => linha(y.n, [y.ano, (y.c.length > 5 ? [...y.c.slice(0, 5).map(nC), 'mais ' + (y.c.length - 5)] : y.c.map(nC)).join(', ')].filter(Boolean).join(' · '), y.img && urlFoto(y.img), () => abre(novoFora({ ...y, sep: B.jogos.some(g => N.chave(g.nome) === N.chave(y.n)) }))))
    for (const x of li) x.classList.add('fRt'); return li.length ? [...grupo('Jogos retrô' + (x.tot > li.length ? ' (os ' + li.length + ' primeiros de ' + x.tot.toLocaleString('pt-BR') + ')' : ''), li)] : [el('p', { class: 'dicaT' }, 'Nenhum jogo retrô com esse nome' + (ger.size ? ' nas gerações marcadas. Tente desmarcar alguma.' : '.'))]
  }
  async function procura() {
    const t = q.value.trim(), pal = palavras(t), eu = ++vezF, ct = contas(pal)
    if (!pal.length) { cx.replaceChildren(...(ct.length ? grupo('Você já jogou, segundo as suas contas, e não estão na biblioteca', ct.slice(0, 40).map(daConta)) : [el('p', { class: 'dicaT' }, 'Digite o nome de qualquer jogo, de qualquer época. Ele entra só no seu backlog e não conta como jogo seu.')])); return }
    const meus = B.jogos.filter(g => acha(pal, g.nome, ...g.l.map(l => l.t))).slice(0, 6), foras = (B.fora || []).filter(g => acha(pal, g.nome)), chM = new Set(meus.map(g => N.chave(g.nome)))
    const base = [...grupo('Na sua biblioteca', meus.map(g => linha(g.nome, [lojasB(g), estado(g) !== 'nao' && EST[estado(g)]].filter(Boolean).join(' · '), CP[g.id] && '' + CP[g.id], () => { if (naEstante(g)) return abre(g); mudar(() => poe(g, 'log', true)).then(() => abre(achaJ(g.id))) }))), ...grupo('Já no seu backlog', foras.map(g => linha(g.nome, [nomeCon(g.fora.con), EST[estado(g)]].join(' · '), CP[g.id] && '' + CP[g.id], () => abre(g)))), ...grupo('Jogados na sua conta', ct.slice(0, 8).map(daConta))]
    const rt = ckR.checked ? await procuraRetro(t, eu) : []; if (eu !== vezF) return
    const fim = extra => { if (eu === vezF) { const l = [...base, ...rt, ...extra, ckR.checked ? '' : el('button', { class: 'fM', id: 'fLigaR', onclick: () => { ckR.checked = true; guardaR() } }, 'É de um console antigo? Procurar nos jogos retrô'), el('button', { class: 'fM', onclick: () => abre(novoFora({ n: N.limpa(t) })) }, 'Não achou? Adicionar "' + t + '" assim mesmo')]; cx.replaceChildren(...l) } }
    if (ckR.checked && ger.size) return fim([]) // com geração escolhida, as lojas de hoje só atrapalham
    fim([el('p', { class: 'dicaT' }, 'Procurando em todas as lojas…')]); const r = await window.estante.fora('procura', t); if (eu !== vezF) return
    const l = (r.ok ? r.ok.l : []).filter(x => !ct.slice(0, 8).some(y => N.chave(y.t) === N.chave(x.n)) && !(noLog(N.chave(x.n)) && !x.ano))
    fim(l.length ? grupo('Fora da sua biblioteca', l.map(x => { const igual = chM.has(N.chave(x.n)) || B.jogos.some(g => N.chave(g.nome) === N.chave(x.n)); return linha(x.n, [x.ano, x.c.map(nomeCon).join(', '), igual && 'mesmo nome de um que você tem'].filter(Boolean).join(' · '), x.img && urlFoto(x.img), () => abre(novoFora({ ...x, sep: igual }))) })) : [el('p', { class: 'dicaT' }, r.erro || (r.ok && r.ok.falhou > 3) ? 'Não consegui falar com as lojas. Veja a internet ou adicione só pelo nome.' : 'Nenhuma loja tem jogo com esse nome.')])
  }
  const q = el('input', { type: 'search', id: 'fQ', placeholder: 'Nome do jogo', 'aria-label': 'Nome do jogo', value: texto, oninput: () => { clearTimeout(tF); tF = setTimeout(procura, 350) } })
  d.replaceChildren(el('h2', {}, 'Adicionar jogo ao backlog'), el('p', { class: 'dicaT' }, 'Para o que você jogou por assinatura, emprestado ou em outro aparelho e não está na sua biblioteca.'), q, el('label', { class: 'marca fRet' }, ckR, el('span', {}, el('b', {}, 'Retrô'), ' ', el('small', {}, 'Super Nintendo, Mega Drive, Atari, PlayStation 1, fliperama e outros'))), cxG, el('p', { class: 'dicaT fRA', hidden: !B.cfg.retro }, 'Joga em emulador? ', el('button', { class: 'elo', id: 'fRA', onclick: () => { d.close(); telaCq().then(() => { if (!CQ.ra) telaRA(() => { CQ = null; telaCq() }) }) } }, 'Trazer os zerados do RetroAchievements')), cx, el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Fechar'))); if (!d.open) d.showModal(); q.focus(); procura()
  window.estante.fora('jogados').then(r => { if (r.ok && d.open) { jog = r.ok; procura() } })
}
// ---------- Selecionar vários no Diário, como no Windows
const sel = new Set(); let ancora = ''
const idsDiario = () => [...document.querySelectorAll('#log .lgM li[data-id]')].map(l => l.dataset.id)
function pintaSel() {
  for (const li of document.querySelectorAll('#log .lgM li[data-id]')) { const s = sel.has(li.dataset.id); li.classList.toggle('sel', s); const c = li.querySelector('.lgCk'); if (c) c.checked = s } $('#log').classList.toggle('comSel', sel.size > 0)
  const b = $('#lgBar'); if (!b) return; b.hidden = !sel.size; const n = $('#lgNsel'); if (n) n.textContent = txt(sel.size, 'jogo selecionado', 'jogos selecionados')
}
const limpaSel = () => { sel.clear(); ancora = ''; pintaSel() }
function marcaSel(id, e, caixa) {
  const l = idsDiario(); if (e.shiftKey && ancora && l.includes(ancora)) { const [a, b] = [l.indexOf(ancora), l.indexOf(id)].sort((x, y) => x - y); if (!e.ctrlKey && !caixa) sel.clear(); for (const x of l.slice(a, b + 1)) sel.add(x) } else { if (e.ctrlKey || e.metaKey || caixa) sel.has(id) ? sel.delete(id) : sel.add(id); else { const so = sel.size === 1 && sel.has(id); sel.clear(); if (!so) sel.add(id) } ancora = id } pintaSel()
}
// Ctrl ou Shift em cima do nome e da capa também seleciona, em vez de abrir o jogo.
$('#log').addEventListener('click', e => {
  const li = e.target.closest('.lgM li[data-id]'); if (!li || e.target.closest('.lgCk')) return; const mod = e.ctrlKey || e.shiftKey || e.metaKey
  if (mod ? !e.target.closest('.lgB,.est') : !e.target.closest('button,a,input,select,.lgC,.est,.estN')) { e.preventDefault(); e.stopPropagation(); getSelection().removeAllRanges(); if (mod || sel.size) marcaSel(li.dataset.id, mod ? e : { ctrlKey: true }); else tocaLado(li.dataset.id) }
}, true)
$('#log').addEventListener('mousedown', e => { if (e.shiftKey && e.target.closest('.lgM li[data-id]')) e.preventDefault() })
// ---------- Arrastar para mudar a ordem dentro do mês
let levaD = null, pegouEm = null
$('#log').addEventListener('pointerdown', e => { pegouEm = e.target; const li = e.target.closest('.lgM li[data-id]'); if (li) li.draggable = !noCom() && lg.por !== 'az' && !e.target.closest('.est,input,select,.lgV') })
$('#log').addEventListener('dragstart', e => { const li = e.target.closest && e.target.closest('.lgM li[data-id]'); if (!li) return; const g = achaJ(li.dataset.id); levaD = { li, m: mesDe(g), ul: li.parentElement, foi: false }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', g.nome); setTimeout(() => li.classList.add('leva'), 0) })
$('#log').addEventListener('dragover', e => {
  const a = levaD; if (!a) return; const li = e.target.closest('.lgM li[data-id]'); if (!li || li.parentElement !== a.ul || mesDe(achaJ(li.dataset.id)) !== a.m) return; e.preventDefault(); if (li === a.li) return
  // Nos cartões vale a ordem de leitura; na lista, só a altura. Só troca depois de passar do meio, para não ficar pulando.
  const r = li.getBoundingClientRect(), l = [...a.ul.children], desce = l.indexOf(a.li) < l.indexOf(li), lado = a.li.offsetTop === li.offsetTop && li.offsetWidth < a.ul.offsetWidth - 40, f = lado ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height
  if (desce ? f > .5 : f < .5) { desce ? li.after(a.li) : li.before(a.li); a.foi = true }
})
$('#log').addEventListener('drop', e => { if (levaD) { e.preventDefault(); levaD.ok = true } })
$('#log').addEventListener('dragend', () => { const a = levaD; levaD = null; if (!a) return; a.li.classList.remove('leva'); a.li.draggable = false; if (a.foi && a.ok) guardaOrd(a.m, [...a.ul.children].map(x => x.dataset.id).filter(id => mesDe(achaJ(id)) === a.m)); else if (a.foi) pintaLog() })
// Pelo teclado: Alt + seta para cima ou para baixo, com o jogo em foco.
$('#log').addEventListener('keydown', e => { const d = e.altKey && { ArrowUp: -1, ArrowDown: 1 }[e.key], li = d && !noCom() && lg.por !== 'az' && e.target.closest('.lgM li[data-id]'); if (!li) return; e.preventDefault(); const id = li.dataset.id, m = mesDe(achaJ(id)), l = [...li.parentElement.children].map(x => x.dataset.id).filter(x => mesDe(achaJ(x)) === m), i = l.indexOf(id); if (!l[i + d]) return; [l[i], l[i + d]] = [l[i + d], l[i]]; Promise.resolve(guardaOrd(m, l)).then(() => { const b = document.querySelector('.lgM li[data-id="' + CSS.escape(id) + '"] .lgN'); if (b) b.focus() }) })
addEventListener('keydown', e => { if (aba !== 'log' || lg.t !== 'diario' || !livre() || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.classList.contains('lgCk')) return
  if (e.key === 'Escape' && sel.size) { e.preventDefault(); limpaSel() } else if (e.ctrlKey && e.key.toLowerCase() === 'a') { e.preventDefault(); selTudo() } })
function selTudo() { for (const g of listaDiario()) sel.add(g.id); pintaSel() }
const escolhidos = () => [...sel].map(achaJ).filter(Boolean)
// Põe a mesma data em todos. Quem começou depois dela fica como está, e o app avisa.
function dataSel(mes, ano) {
  if (!mes && !ano) return avisar('Escolha o mês, o ano ou os dois'); if (ano && (ano < 1970 || ano > new Date().getFullYear())) return avisar('Confira o ano')
  const s = String(ano || 0).padStart(4, '0') + (mes ? '-' + String(mes).padStart(2, '0') : ''); if (ano && s > hojeD().slice(0, s.length)) return avisar('Essa data ainda não chegou')
  const l = escolhidos(), com = noCom(), ruim = com ? [] : l.filter(g => { const i = X(g).ini; return i && ano && !/^0000/.test(i) && i.slice(0, Math.min(i.length, s.length)) > s.slice(0, Math.min(i.length, s.length)) }), bons = l.filter(g => !ruim.includes(g)); if (!bons.length) return avisar('Nesses jogos o começo é depois dessa data')
  mudar(() => { for (const g of bons) poe(achaJ(g.id), com ? 'ini' : 'fim', s) }, txt(bons.length, 'jogo', 'jogos') + ' em ' + txtData(s) + (ruim.length ? '. ' + txt(ruim.length, 'ficou', 'ficaram') + ' como ' + (ruim.length === 1 ? 'estava' : 'estavam') + ', porque o começo é depois dessa data' : '')).then(() => { sel.clear(); for (const g of ruim) sel.add(g.id); pintaSel() })
}
function barraSel() {
  const mes = el('select', { id: 'sM', 'aria-label': 'Mês' }, el('option', { value: '' }, 'Mês'), ...MES.map((m, i) => el('option', { value: i + 1 }, maiusc(m)))), ano = el('input', { id: 'sA', type: 'number', min: 1970, max: new Date().getFullYear(), placeholder: 'Ano', 'aria-label': 'Ano', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); $('#sVai').click() } } })
  mes.value = lg.sM || ''; ano.value = lg.sA != null ? lg.sA : new Date().getFullYear(); mes.onchange = () => { lg.sM = mes.value }; ano.oninput = () => { lg.sA = ano.value }
  const est = el('select', { id: 'sE', 'aria-label': 'Mudar o estado', onchange: e => { const k = e.target.value, l = escolhidos(); if (k) mudar(() => { for (const g of l) poe(achaJ(g.id), 'est', k) }, txt(l.length, 'jogo', 'jogos') + ': ' + EST[k]).then(limpaSel) } }, el('option', { value: '' }, 'Mudar estado'), ...FECHADO.filter(k => k !== 'jogado').map(k => el('option', { value: k }, EST[k])))
  const on = el('select', { id: 'sO', 'aria-label': 'Dizer onde joguei', onchange: e => { const c = e.target.value, l = escolhidos(); if (c) mudar(() => { for (const g of l) poeOnde(achaJ(g.id), c) }, txt(l.length, 'jogo', 'jogos') + ': ' + nomeCon(c)).then(limpaSel) } }, el('option', { value: '' }, 'Joguei em'), ...minhas().map(c => el('option', { value: c }, nomeCon(c))))
  return el('div', { id: 'lgBar', role: 'region', 'aria-label': 'Jogos selecionados', hidden: true }, el('b', { id: 'lgNsel' }), el('span', { class: 'junto2' }, el('span', {}, noCom() ? 'Comecei em' : 'Terminei em'), mes, ano, el('button', { class: 'forte', id: 'sVai', onclick: () => dataSel(+mes.value, Math.floor(+ano.value) || 0) }, 'Aplicar')), est, on, el('span', { class: 'junto2 sF' }, el('button', { id: 'sTudo', onclick: selTudo }, 'Selecionar todos'), el('button', { id: 'sLimpa', onclick: limpaSel }, 'Cancelar')))
}
const poeOnde = (g, c) => { if (g.fora) { g.fora.con = c || g.fora.con; g.mod = new Date().toISOString() } else { poe(g, 'onde', c); if (X(g).loja && X(g).loja !== '?' && !origens(g).some(o => baseServ(o.s) === baseServ(X(g).loja) && (!c || c === '?' || o.p === famJ(c)))) poe(g, 'loja', '') } }
// Aparelhos possíveis: primeiro os das licenças e os mais novos que também rodam; depois os outros que a pessoa tem, porque ela pode ter jogado por uma assinatura que já saiu.
const ondePode = g => g.fora ? [...new Set([...minhas(), ...ANTIGOS, g.fora.con])] : [...new Set([...[...g.l.flatMap(l => l.c.flatMap(c => [c, ...(RODA[c] || []).filter(x => !B.cfg.tem || B.cfg.tem.includes(x))])), ...(ondeDito(g) ? [ondeDito(g)] : [])].sort((a, b) => ANTIGOS.indexOf(a) - ANTIGOS.indexOf(b)), ...minhas()])]
