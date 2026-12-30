// O mesmo jogo registrado duas vezes, quase sempre porque uma loja usa o nome em português e outra em inglês.
// O app encontra, a pessoa confirma uma vez, e os dois nomes passam a valer para tudo: lojas, conquistas, listas coladas e assinaturas.
const nomesDe = g => [g.nome, ...g.l.map(l => l.t), ...(Array.isArray(X(g).al) ? X(g).al : [])], parM = (a, b) => [N.chave(a.nome), N.chave(b.nome)].sort().join('|')
// "The Plucky Squire (O Escudeiro Valente)" traz os dois nomes.
const doisN = t => { const m = /^(.{4,}?)\s*\(([^()]{4,})\)\s*$/.exec(String(t)); return m && !/\d{4}|edition|edi[cç][aã]o|remaster|preview|beta|demo|classic|ps[1-5]|xbox|switch|vr\b/i.test(m[2]) ? [m[1], m[2]] : [] }
// Uma coletânea não é um dos jogos dela.
const COLET = /\b(?:collections?|cole[cç][aã]o|colet[aâ]nea|trilogy|trilogia|anthology|antologia|compilation)\b/i, coletanea = g => COLET.test(g.nome.normalize('NFC'))
function pares() {
  const T = [...B.jogos, ...(B.fora || []).filter(g => !g.fora.sep)], nao = new Set(B.cfg.naoMesmo || []), r = new Map(), poeP = (a, b, m) => { if (a === b || coletanea(a) !== coletanea(b) || a.fora && b.fora && a.fora.con !== b.fora.con) return; const k = parM(a, b); if (!nao.has(k) && !r.has(k)) r.set(k, { a, b, m }) }
  const sid = new Map(), nm = new Map(); for (const g of T) { const s = (D[g.id] || {}).sid; if (s) sid.set(s, [...(sid.get(s) || []), g]); for (const t of nomesDe(g)) nm.set(N.chave(t), g) }
  { const u = new Map(); for (const g of T) { const k = N.chave(g.nome), o = u.get(k); if (!o) u.set(k, g); else if (/_/.test(o.nome + g.nome)) poeP(o, g, 'O nome só muda num sinal') } }
  for (const l of sid.values()) for (let i = 1; i < l.length; i++) poeP(l[0], l[i], 'As lojas apontam para a mesma página')
  for (const g of T) for (const t of nomesDe(g)) for (const p of doisN(t)) { const o = nm.get(N.chave(p)); if (o) poeP(o, g, 'O nome traz os dois idiomas') }
  // "Faraway 3: Arctic Escape" e "Faraway: Arctic Escape": só o número da série muda.
  for (const g of T) { const q = Achar.semNum(g.nome), o = q && nm.get(N.chave(q)); if (o) poeP(o, g, 'O nome só muda no número da série') }
  // Jogo da Ubisoft, da Battle.net, da Rockstar ou da EA comprado em outra loja de PC: a edição no nome costuma mudar. Juntos, as horas e conquistas de uma valem para o jogo.
  { const LAN = ['Ubisoft', 'Battle.net', 'Rockstar', 'EA'], doPc = g => g.l.some(l => l.c.some(c => famJ(c) === 'PC')), m = new Map(); for (const g of B.jogos) if (doPc(g)) for (const k of new Set(nomesDe(g).map(A.raizDe))) if (k.length > 3) m.set(k, [...new Set([...(m.get(k) || []), g])])
    for (const l of m.values()) if (l.length > 1 && l.length < 5) for (let i = 1; i < l.length; i++) if (l.some(g => g.l.some(q => LAN.includes(q.f)))) poeP(l[0], l[i], 'É o mesmo nome, só muda a edição') }
  // Mesma série e mesmo aparelho: um no backlog sem estar na biblioteca, o outro na biblioteca sem registro. Nome em idioma diferente.
  const serie = t => { const m = /^(.{6,}?)\s*[:–—-]\s+\S/.exec(t); return m ? N.chave(m[1]) : '' }, pt = t => /[ãõçáéíóúâêô]|\b(?:o|a|os|as|do|da|dos|das|de|que|e)\b/i.test(t)
  const ser = new Map(); for (const g of B.jogos) { const s = serie(g.nome); if (s) ser.set(s, [...(ser.get(s) || []), g]) }
  for (const f of T.filter(g => g.fora)) { const s = serie(f.nome); if (!s) continue; const l = (ser.get(s) || []).filter(g => pt(g.nome.slice(s.length)) !== pt(f.nome.slice(s.length)) && !X(g).est && g.l.some(q => q.c.some(c => famJ(c) === famJ(f.fora.con)))); if (l.length === 1) poeP(l[0], f, 'Mesma série e mesmo aparelho, com nomes em idiomas diferentes') }
  return [...r.values()]
}
// Fica o da biblioteca. O que a pessoa escreveu nos dois é somado; onde os dois têm algo, vale o do registro com estado.
function juntaM(a, b) {
  const [p, s] = a.fora && !b.fora || !a.fora && !b.fora && !N.temLog(a.x) && N.temLog(b.x) ? [b, a] : [a, b], J = achaJ(p.id), S = achaJ(s.id); if (!J || !S) return
  const xs = { ...(S.x || {}) }, xj = J.x || {}, manda = N.temLog(xs) && !N.temLog(xj); J.x = manda ? { ...xj, ...xs } : { ...xs, ...xj }; const al = new Map(); for (const t of [...nomesDe({ ...S, x: xs }), ...(xj.al || [])]) if (N.chave(t) !== N.chave(J.nome)) al.set(N.chave(t), t); J.x.al = [...al.values()].slice(0, 12)
  if (S.fora) { if (!J.x.onde && !J.x.loja && !J.fora) J.x.onde = CONS.includes(S.fora.con) ? S.fora.con : ''; if (!J.x.onde) delete J.x.onde; if (S.fora.como && !J.x.como && !J.fora) J.x.como = S.fora.como } else for (const l of S.l) if (!J.l.some(q => q.f === l.f && N.chave(q.t) === N.chave(l.t))) J.l.push(l)
  J.mod = new Date().toISOString(); B.jogos = B.jogos.filter(g => g.id !== S.id); B.fora = (B.fora || []).filter(g => g.id !== S.id)
}
let memoM = { k: '', n: 0 }; const quantosM = () => { const k = [B.jogos.length, (B.fora || []).length, (B.cfg.naoMesmo || []).length, Object.keys(D).length].join(); if (memoM.k !== k || Date.now() - memoM.q > 60000) memoM = { k, n: pares().length, q: Date.now() }; return memoM.n }
function linhaMesmo() { const n = quantosM(); return n ? el('button', { class: 'elo mesmoA', onclick: telaMesmo }, (n === 1 ? '1 jogo parece repetido' : n + ' jogos parecem repetidos') + '. Conferir') : '' }
function telaMesmo() {
  const d = $('#mesD'), l = pares(), diz = g => [g.fora ? 'Fora da biblioteca, ' + nomeCon(g.fora.con) : [...new Set(g.l.map(q => q.f))].join(', '), EST[X(g).est], X(g).fim && txtData(X(g).fim)].filter(Boolean).join(' · '), // Jogo de fora da biblioteca: a pessoa já diz aqui como jogou, sem ter de procurar no backlog. Vale na hora.
    como = g => { if (!g.fora) return ''; const s = el('select', { class: 'mesC' + (g.fora.como ? '' : ' falta'), 'aria-label': 'Como joguei ' + g.nome, onchange: e => { const v = e.target.value; s.classList.toggle('falta', !v); mudar(() => { const j = achaJ(g.id); if (j && j.fora) { j.fora.como = v; j.mod = new Date().toISOString() } }, g.nome + ': ' + (v || 'sem dizer como jogou')) } }, el('option', { value: '' }, 'Como joguei?'), ...opsComo([...new Set([...COMOS, g.fora.como].filter(Boolean))])); s.value = g.fora.como || ''; return s },
    cp = g => el('div', { class: 'mesG' }, capa(g), el('div', {}, el('b', {}, g.nome), el('small', {}, diz(g)), como(g)))
  for (const p of l) for (const k of ['a', 'b']) p[k] = achaJ(p[k].id) || p[k]
  d.replaceChildren(el('h2', {}, 'Jogos que parecem repetidos'), el('p', {}, l.length ? 'Se for o mesmo jogo, junte: ele fica um só, com tudo o que você anotou nos dois. Edições diferentes ou remakes podem ficar separados.' : 'Nenhum jogo repetido.'),
    el('ul', { class: 'mesL' }, ...l.map(({ a, b, m }) => el('li', {}, el('div', { class: 'mesP' }, cp(a), cp(b)), el('small', {}, m + '.'), el('div', { class: 'junto2' }, el('button', { class: 'forte', onclick: async () => { await mudar(() => juntaM(a, b), a.nome + ': agora é um jogo só'); if (aba === 'log') pintaLog(); telaMesmo() } }, 'É o mesmo, juntar'), el('button', { onclick: async () => { B.cfg.naoMesmo = [...(B.cfg.naoMesmo || []), parM(a, b)]; await window.estante.salvar(B); pintar(); if (aba === 'log') pintaLog(); telaMesmo() } }, 'São diferentes'))))), el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Fechar')))
  limpaTexto(d); if (!d.open) d.showModal()
}
