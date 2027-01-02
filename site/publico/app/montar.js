// Montar o backlog pelas conquistas: mostra o que cada conta diz que já foi zerado e só grava o que a pessoa aprovar.
let CQ = null, cqLendo = ''
const FCQ = ['Steam', 'Epic', 'GOG', 'EA', 'Ubisoft', 'PlayStation', 'Xbox', 'RetroAchievements'], NCQ = { RetroAchievements: 'RetroAchievements (jogos antigos, em emulador)', PlayStation: 'PlayStation e PS Plus (Essential, Extra e Deluxe)', Xbox: 'Xbox e Game Pass de PC' }, LPC = ['Steam', 'Epic', 'GOG', 'EA', 'Ubisoft'], faltaCq = f => f === 'RetroAchievements' ? !CQ.ra : f === 'Steam' ? !CQ.steam : LPC.includes(f) && !CQ[f], cqNao = () => new Set(B.cfg.conqNao || [])
// Acha o jogo na biblioteca ou entre os de fora: primeiro na mesma loja e com o mesmo nome, depois pelo nome sem a edição.
function indiceCq() {
  const e = new Map(), r = new Map(), poeI = (m, k, g, f) => { if (!k || k.length < 2) return; const l = m.get(k) || []; l.push({ g, f }); m.set(k, l) }
  for (const g of [...B.jogos, ...(B.fora || [])]) { if (g.fora && g.fora.sep) continue; for (const [t, f] of [[g.nome, ''], ...g.l.map(l => [l.t, l.f]), ...((X(g).al || []).map(t => [t, '']))]) { poeI(e, N.chave(t), g, f); poeI(r, A.raizDe(t), g, f) } }
  // Emulador: só casa com o mesmo jogo no mesmo console. Um relançamento de hoje na biblioteca é outra coisa.
  const ra = new Map(); for (const g of B.fora || []) ra.set(N.chave(g.nome) + '|' + g.fora.con, g)
  return x => { if (x.f === 'RetroAchievements') return ra.get(N.chave(x.t) + '|' + x.con) || null; const da = l => l && ((l.find(y => y.f === x.f || (x.f === 'Xbox' && y.f === 'Microsoft')) || l[0]).g); const a = da(e.get(N.chave(x.t))); if (a) return a; const l = r.get(A.raizDe(x.t)), u = l && new Set(l.map(y => y.g.id)); return u && u.size === 1 ? l[0].g : null }
}
// Junta as conquistas com o que já está no backlog e separa em grupos. O mesmo jogo em duas contas fica com o final mais antigo.
function planoCq(l) {
  const acha1 = indiceCq(), nao = cqNao(), por = new Map()
  for (const x of l) { if (foiNao(nao, x)) continue; const g = acha1(x); if (!(x.v >= 2) && ehAinda(x, g)) continue; const k = g ? g.id : N.chave(x.t) + (x.f === 'RetroAchievements' ? '|' + x.con : ''), a = por.get(k); if (!a || x.v >= 2 && a.x.v < 2 || (x.v >= 2) === (a.x.v >= 2) && (x.fim || '9') < (a.x.fim || '9')) por.set(k, { x: a && a.x.cem && !x.cem && a.x.f === x.f ? { ...x, cem: true } : x, g }) }
  const r = { certos: [], talvez: [], muda: [] }
  for (const p of por.values()) { const { x, g } = p, e = g ? estado(g) : 'nao', f = g && X(g).fim || '', ja = FIM.includes(e), igual = f && x.fim && f.slice(0, 7) === x.fim.slice(0, 7)
    // A pessoa já disse qual conquista foi a do fim: outra não reabre a pergunta.
    if (ja && f && X(g).cqf && x.cq && N.chave(X(g).cqf) !== N.chave(x.cq)) continue
    if (ja && f && !/^0000/.test(f)) { if (x.v >= 2 && x.fim && f !== x.fim) { p.igual = igual; r.muda.push(p) } continue } if (e === 'largado') { if (x.v >= 2) r.muda.push(p); continue }
    // O começo anotado é depois do fim achado: também é uma troca, então pergunta.
    if (g && x.fim && trocada(X(g).ini, x.fim)) { if (x.v >= 2) { p.ini = true; r.muda.push(p) } continue }
    if (ja && !x.fim) continue; (x.v >= 2 ? r.certos : r.talvez).push(p) }
  const o = (a, b) => (b.x.fim || '').localeCompare(a.x.fim || '') || a.x.t.localeCompare(b.x.t, 'pt-BR'); for (const k in r) r[k].sort(o); return r
}
// Na PlayStation e no Xbox a conquista não diz se o jogo era comprado ou de assinatura. Vale o que a biblioteca ou a conta mostram; sem isso, a pessoa responde.
const OPCQ = { EA: ['Comprei', 'EA Play', 'Game Pass'], Ubisoft: ['Comprei', 'Ubisoft+', 'Game Pass'], PlayStation: ['Comprei', ...COMOS.filter(c => /^PS Plus|EA Play|Ubisoft|Emprestado|disco|outra pessoa/.test(c))], Xbox: ['Comprei', 'Game Pass', ...COMOS.filter(c => /EA Play|Ubisoft|Emprestado|disco|outra pessoa/.test(c))] }
// Família Steam: o jogo é de outra pessoa da família, então nunca entra como comprado sem a pessoa dizer.
const opsCq = x => x.fam ? ['Família Steam', 'Comprei', 'Emprestado ou alugado', 'Outro jeito'] : OPCQ[x.f]
const perguntaCq = p => !!opsCq(p.x) && !(p.g && (p.g.fora ? p.g.fora.como : X(p.g).loja || X(p.g).como))
// Quando não há o que perguntar, diz de onde veio a resposta.
const sabeCq = ({ x, g }) => { const c = g && (g.fora ? g.fora.como : X(g).loja && X(g).loja !== '?' ? X(g).loja : X(g).como !== '?' && X(g).como); return c ? 'Você já disse: ' + c : !opsCq(x) ? 'Pela sua conta ' + x.f : 'Você já respondeu' }
function sugereCq(p) {
  const { x, g } = p; if (x.fam) return g && !g.fora && origens(g).some(o => !servJ(o.s)) ? '' : 'Família Steam'; if (g && !g.fora) { const o = origens(g).filter(y => y.p === famJ(x.con)); if (o.length === 1) return servJ(o[0].s) ? o[0].s : 'Comprei'; if (o.length) return '' }
  const c = x.f === 'PlayStation' && (CQ.jog || []).find(y => y.f === 'PlayStation' && N.chave(y.t) === N.chave(x.t)); return c ? c.plus ? 'PS Plus' : c.cp ? 'Comprei' : '' : ''
}
function poeComo(j, x, v) {
  if (j.fora) { j.fora.como = v; return } const con = x.con; if (!X(j).onde) poe(j, 'onde', con); if (!v) return
  if (v === 'Comprei') { const o = origens(j).find(y => y.p === famJ(con) && !servJ(y.s)); poe(j, 'loja', o ? o.s : x.f === 'Xbox' && con === 'PC' ? 'Microsoft' : x.f); poe(j, 'como', v) } else if (servJ(v)) { poe(j, 'loja', v); poe(j, 'como', '') } else poe(j, 'como', v)
}
// Data de começo: a primeira conquista ganha, no mesmo aparelho em que a pessoa disse que jogou, e nunca depois do fim.
// Sem data: preenche. Com data da pessoa: ela escolhe entre manter e trocar, e o app lembra do "manter".
function planoIni(l) {
  const acha = indiceCq(), por = new Map(), fica = new Set(B.cfg.iniFica || [])
  for (const x of l || []) { const g = acha(x); if (!g || ['nao', 'quero'].includes(X(g).est)) continue; const o = ondeJ(g); if (o && o !== '?' && famJ(o) !== famJ(x.con) || trocada(x.ini, X(g).fim)) continue; const a = por.get(g.id); if (!a || x.ini < a.x.ini) por.set(g.id, { x, g }) }
  const t = [...por.values()].sort((a, b) => b.x.ini.localeCompare(a.x.ini)); return { falta: t.filter(p => !X(p.g).ini && X(p.g).iniE !== p.x.ini), muda: t.filter(p => { const m = X(p.g).ini; return m && X(p.g).iniE !== p.x.ini && !iniEst(p.g) && !p.x.ini.startsWith(m) && !fica.has(p.g.id + '|' + p.x.ini) }) }
}
// x.iniE guarda a data que veio da conquista: enquanto for igual à data de começo, ela é uma estimativa.
const poeIni = l => { for (const p of l) { const j = achaJ(p.g.id); if (j) { poe(j, 'ini', p.x.ini); poe(j, 'iniE', p.x.ini) } } }
// Quem está sem data de começo recebe a da primeira conquista sozinho, com o aviso de estimativa. Data da pessoa nunca é trocada aqui, e a que ela apagou não volta.
async function preencheIni(r) {
  if (!B || document.querySelector('dialog[open]')) return; r = r || (await window.estante.conq('info').catch(() => ({}))).ok; if (!r || !B) return; const l = planoIni(r.ini).falta; if (!l.length) return
  poeIni(l); await window.estante.salvar(B); if (aba === 'log') pintaLog()
}
setTimeout(() => preencheIni(), 15000)
function trocaIni(p, muda) {
  const { x, g } = p, op = (t, v, on) => { const i = el('input', { type: 'radio', name: 'ti' + g.id, checked: on, onchange: muda }); return [i, el('label', { class: 'cqO' }, i, el('span', {}, el('small', {}, t), v))] }, [m, a] = op('Manter a minha', txtData(X(g).ini), true), [ck, b] = op('Usar a da primeira conquista', txtData(x.ini), false); p.ck = ck; p.meu = m
  return el('li', { class: 'cqTr' }, CP[g.id] ? el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy' }) : el('span', { class: 'cqS' }), el('div', { class: 'cqT', role: 'radiogroup', 'aria-label': g.nome }, el('b', {}, g.nome), el('small', { class: 'cqC' }, x.f), el('div', { class: 'cqOs' }, a, b)))
}
function blocoIni() {
  const { falta: l, muda } = planoIni(CQ.ini); if (!l.length && !muda.length) return ''
  const bt = el('button', { class: 'forte', id: 'cqIniP', onclick: async () => { const tr = muda.filter(p => p.ck.checked), fica = muda.filter(p => !p.ck.checked); await mudar(() => { poeIni([...l, ...tr]); if (fica.length) B.cfg.iniFica = [...new Set([...(B.cfg.iniFica || []), ...fica.map(p => p.g.id + '|' + p.x.ini)])] }, l.length + tr.length ? txt(l.length + tr.length, 'data de começo atualizada', 'datas de começo atualizadas') : 'As suas datas ficaram como estavam'); if (aba === 'log') pintaLog(); telaCq(true) } })
  const conta = () => { const t = muda.filter(p => p.ck && p.ck.checked).length; bt.textContent = [l.length && 'Preencher ' + txt(l.length, 'data', 'datas'), t && (l.length ? 'trocar ' : 'Trocar ') + t].filter(Boolean).join(' e ') || 'Manter as minhas' }, todos = v => { for (const p of muda) (v ? p.ck : p.meu).checked = true; conta() }
  const s = el('section', { class: 'caixa', id: 'cqIni' }, el('h3', {}, 'Data em que comecei'), el('p', {}, 'As lojas não dizem quando você abriu o jogo pela primeira vez. O app usa o dia da primeira conquista. É uma estimativa: você pode ter começado um pouco antes. O calendário dos jogos já zerados não muda.'),
    l.length ? el('details', {}, el('summary', {}, 'Sem data de começo (' + l.length.toLocaleString('pt-BR') + ')'), el('p', { class: 'dicaT' }, 'Vão receber a data da primeira conquista, com o aviso de estimativa.'), el('ul', { class: 'iniL' }, ...l.map(p => el('li', {}, el('span', {}, p.g.nome), el('small', {}, txtData(p.x.ini) + ' · ' + p.x.f))))) : '',
    muda.length ? el('details', { open: true, class: 'cqG' }, el('summary', {}, 'Você já pôs a data nestes (' + muda.length.toLocaleString('pt-BR') + ')'), el('p', { class: 'dicaT' }, 'A sua fica como está, a não ser que você escolha trocar. ', el('button', { class: 'elo', onclick: () => todos(false) }, 'Manter todas'), ' ', el('button', { class: 'elo', id: 'iniT', onclick: () => todos(true) }, 'Trocar todas')), el('ul', { class: 'cqL' }, ...muda.map(p => trocaIni(p, conta)))) : '', bt)
  conta(); return s
}
function aplicaCq(l) {
  for (const p of l) {
    const { x, g } = p, pede = perguntaCq(p), via = p.via !== undefined ? p.via : pede ? sugereCq(p) : ''
    let j = g && achaJ(g.id); if (!j) { const { novo: _, img: __, arte: ___, ...n } = novoFora({ n: x.t, con: x.con, ...(x.f === 'RetroAchievements' ? { sep: 1, como: 'Em emulador' } : {}) }); j = n; B.fora = [...(B.fora || []), j] }
    if (estado(j) !== 'completo') poe(j, 'est', x.cem ? 'completo' : 'zerado'); if (x.fim) { const i = X(j).ini; if (i && trocada(i, x.fim)) poe(j, 'ini', ''); poe(j, 'fim', x.fim) } if (x.cq && x.cq !== 'Todas as conquistas') poe(j, 'cqf', x.cq); poe(j, 'mot', '')
    // Plataforma, loja e como jogou só entram onde a pessoa ainda não disse nada. Nota, review e horas nunca mudam.
    if (pede) poeComo(j, x, via); else if (!j.fora && !X(j).onde && !X(j).loja && !X(j).como) { const p = famJ(x.con), os = origens(j).filter(o => o.p === p), o = LPC.includes(x.f) ? os.find(y => y.s === x.f) : os.length === 1 ? os[0] : null; if (o) poeOrigem(j, { ...o, con: x.f === 'PlayStation' && /^PS\d/.test(x.con) ? x.con : o.con }); else poe(j, 'onde', x.con) }
  }
}
// "Não zerei" vale para o estado de agora. O app guarda quantas conquistas havia: ganhou outra, o jogo volta para a lista.
// Quando a conquista do final era clara, guarda qual era: só volta se aparecer outra. Dá para desfazer na hora.
const chAinda = p => p.g ? p.g.id : N.chave(p.x.t), ehAinda = (x, g) => { const n = (B.cfg.conqAinda || {})[chAinda({ x, g })]; return n !== undefined && (x.n || 0) <= n }, foiNao = (nao, x) => nao.has(x.id) || nao.has(x.id + '|' + x.cq)
function botNao(p, li, muda) {
  const palpite = !p.ex && (p.sf || !(p.x.v >= 2)), nome = p.ex ? p.x.n : p.x.t, k = palpite ? chAinda(p) : p.x.id + '|' + p.x.cq
  const poe = on => { if (palpite) { const o = { ...(B.cfg.conqAinda || {}) }; if (on) o[k] = p.x.n || 0; else delete o[k]; B.cfg.conqAinda = o } else B.cfg.conqNao = [...(B.cfg.conqNao || []).filter(y => y !== k), ...(on ? [k] : [])]; window.estante.salvar(B) }
  return el('button', { class: 'cqNz', title: palpite ? 'Sai da lista. Se você ganhar outra conquista nele, volta' : 'Sai da lista. Só volta se aparecer outra conquista de final', 'aria-label': 'Não zerei ' + nome, onclick: () => {
    const l = li(), n = el('li', { class: 'cqSaiu' }, el('span', {}, el('b', {}, nome), palpite ? ': saiu da lista. Volta se você ganhar outra conquista nele.' : ': saiu da lista.'), el('button', { class: 'elo', onclick: () => { poe(false); n.replaceWith(l); muda() } }, 'Desfazer'))
    poe(true); l.replaceWith(n); muda(); n.querySelector('button').focus() } }, 'Não zerei')
}
// O texto usa a largura toda; a data e os botões ficam embaixo dele, e nada é espremido nem cortado.
const barraCq = li => { const lb = li.querySelector('label'); li.append(el('div', { class: 'cqB' }, li.querySelector('.cqD'), ...[...li.children].filter(e => e !== lb))); return li }
// A capa que a própria conta mandou, enquanto o jogo ainda não está na biblioteca nem no backlog.
// A conta pode dar o nome com a edição ("State of Decay 2: Juggernaut Edition"). Se nem assim houver imagem, procura nas lojas, uma de cada vez.
const EDC = /^(?:the)?[a-z]*(?:edition|remastered|definitive|enhanced|complete|goty|gameoftheyear|ultimate|deluxe)/, capaAch = new Map(); let filaCapa = Promise.resolve()
const mesmoJogo = (a, b) => { const x = N.chave(a), y = N.chave(b), [c, l] = x.length < y.length ? [x, y] : [y, x]; return x === y || A.raizDe(a) === A.raizDe(b) && c.length > 3 || c.length > 5 && l.startsWith(c) && EDC.test(l.slice(c.length)) }
// "Lessaria" na loja é "Lessaria: Fantasy Kingdom Sim"; "Pokémon Sword" é "Pokémon Sword and Shield". Só vale quando existe um único nome assim.
const plano2 = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim(), subtit = (q, t) => { const l = q.filter(y => String(y.n).toLowerCase().startsWith(t.toLowerCase()) && /^\s*(?:[:–—-]|and\b|e\b)/i.test(y.n.slice(t.length))); const d = l.length > 1 ? l.filter(y => y.n.slice(t.length).trim()[0] === ':') : l; if (d.length === 1) return d[0]
  // "Pokémon Violet" está em "Pokémon Scarlet and Violet".
  const p = plano2(t).split(' '), u = p.pop(); return q.find(y => { const m = /^(.*) \S+ and (\S+)$/.exec(plano2(y.n)); return m && m[1] === p.join(' ') && m[2] === u }) || null }
function capaCq(x) {
  const poeI = u => el('img', { src: '' + String(u), alt: '', loading: 'lazy', onerror: e => e.target.replaceWith(el('span', { class: 'cqS' })) }), l = ((CQ || {}).jog || []).filter(y => y.img), k = N.chave(x.t), j = l.find(y => N.chave(y.t) === k) || l.find(y => mesmoJogo(y.t, x.t)); if (j) return poeI(j.img)
  const v = el('span', { class: 'cqS' }); filaCapa = filaCapa.then(async () => { if (B.cfg.semCapas) return; if (!capaAch.has(k)) { const r = await window.estante.fora('procura', x.t).catch(() => null), q = ((r && r.ok && r.ok.l) || []).filter(y => y.img && y.n), a = q.find(y => N.chave(y.n) === k) || q.find(y => mesmoJogo(y.n, x.t)) || subtit(q, x.t); if (r && r.ok) capaAch.set(k, a ? a.img : '') } const u = capaAch.get(k); if (u && v.isConnected) v.replaceWith(poeI(u)) }).catch(() => {}); return v
}
function linhaCq(p, marcada, muda) {
  const { x, g } = p, ck = el('input', { type: 'checkbox', checked: marcada, 'data-id': x.id, onchange: muda }), li = el('li', {}, el('label', {}, ck, g && CP[g.id] ? el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy' }) : capaCq(x), el('span', { class: 'cqT' }, el('b', {}, x.t), el('small', {}, [x.f === 'Xbox' && x.con === 'PC' ? 'Xbox no PC' : LPC.includes(x.f) ? x.f : nomeCon(x.con), !g && 'fora da sua biblioteca', x.cem && '100%'].filter(Boolean).join(' · ')), el('small', { class: 'cqC' }, 'Conquista: ' + x.cq + (x.cd && x.cd !== 'Platina' ? ' (' + x.cd.replace(/\.$/, '') + ')' : ''))), el('span', { class: 'cqD' }, g && X(g).fim && FIM.includes(estado(g)) ? el('small', {}, 'hoje: ' + txtData(X(g).fim)) : g && estado(g) === 'largado' ? el('small', {}, 'hoje: Abandonado') : null, x.fim ? txtData(x.fim) : 'sem data')), botNao(p, () => li, muda))
  p.ck = ck; if (perguntaCq(p)) { if (p.via === undefined) p.via = sugereCq(p); const s = el('select', { class: 'cqV' + (p.via ? '' : ' falta'), 'aria-label': 'Como joguei ' + x.t, onchange: e => { p.via = e.target.value; s.classList.toggle('falta', !p.via) } }, el('option', { value: '' }, 'Como joguei?'), ...opsComo([...new Set([...opsCq(x), p.via].filter(Boolean))])); s.value = p.via; p.sv = s; li.insertBefore(s, li.lastChild) } else li.insertBefore(el('small', { class: 'cqV cqSab', title: 'Aqui não há dúvida, então o app não pergunta' }, sabeCq(p)), li.lastChild)
  return barraCq(li)
}
// Jogo que a pessoa já configurou: ela escolhe, um por um, entre manter o dela e trocar.
function linhaTroca(p, muda) {
  const { x, g } = p, n = 'tq' + x.id, e = estado(g), meu = [EST[e], X(g).fim && txtData(X(g).fim), p.ini && 'começou em ' + txtData(X(g).ini)].filter(Boolean).join(' · '), novo = [e === 'completo' || x.cem ? EST.completo : EST.zerado, txtData(x.fim), p.ini && 'sem a data de começo'].filter(Boolean).join(' · ')
  const op = (t, v, on) => { const i = el('input', { type: 'radio', name: n, checked: on, value: v, onchange: muda }); return [i, el('label', { class: 'cqO' }, i, el('span', {}, el('small', {}, t), v))] }, [, a] = op('Manter o meu', meu, true), [ck, b] = op('Trocar pelo da conquista', novo, false)
  p.ck = ck; return el('li', { class: 'cqTr' }, CP[g.id] ? el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy' }) : el('span', { class: 'cqS' }), el('div', { class: 'cqT', role: 'radiogroup', 'aria-label': g.nome }, el('b', {}, g.nome), el('small', { class: 'cqC' }, (x.f === 'PlayStation' ? nomeCon(x.con) : x.f) + ' · Conquista: ' + x.cq + (x.cd ? ' (' + x.cd.replace(/\.$/, '') + ')' : '')), el('div', { class: 'cqOs' }, a, b)))
}
// A mesma opção aparece aqui, no alto do Backlog e em Configurações. Vale na hora em que é marcada, sem precisar salvar.
function chaveAuto(id) {
  return el('label', { class: 'marca cqLig', title: 'O app confere as suas conquistas uma vez por dia. Só entra o que você zerar depois de ligar.' }, el('input', { type: 'checkbox', id, checked: !!B.cfg.conqAuto, onchange: async e => {
    const on = e.target.checked; B.cfg.conqAuto = on; if (on) B.cfg.conqDesde = hojeD(); else delete B.cfg.conqDesde; for (const o of document.querySelectorAll('.cqLig input')) o.checked = on; await window.estante.salvar(B); if (!on) return avisar('Desligado. Nada mais entra sozinho no backlog')
    const r = await window.estante.conq('info'), leu = r.ok && Object.values(r.ok.info).some(x => x.quando); avisar(leu ? 'Ligado. O que você zerar daqui para a frente entra sozinho' : 'Ligado. Falta ler as conquistas uma vez, em Montar pelas conquistas') } }), 'Pôr sozinho no backlog o que eu zerar daqui para a frente')
}
async function telaCq(ja) {
  const d = $('#conq'); if (!ja) { const r = await window.estante.conq('info'); if (r.erro) return avisar('Não consegui: ' + r.erro); CQ = { ...r.ok, info: { ...Object.fromEntries(FCQ.map(f => [f, { n: 0, com: 0 }])), ...r.ok.info } }; const h = await window.estante.fora('jogados'); CQ.jog = h.ok || []; CQ.usa = CQ.usa || FCQ.filter(f => (LPC.includes(f) || f === 'RetroAchievements' ? !faltaCq(f) : B.jogos.some(g => g.l.some(l => l.f === f || (f === 'Xbox' && l.f === 'Microsoft'))))) }
  const leu = FCQ.some(f => CQ.info[f].quando), pl = planoCq(CQ.l), px = planoEx(CQ.ex), ps = juntaSf(pl, planoSf(CQ.sf)), todos = () => [...ps, ...pl.certos, ...pl.talvez, ...pl.muda, ...px.certos, ...px.talvez].filter(p => p.ck && p.ck.isConnected && p.ck.checked)
  const vai = el('button', { class: 'forte', id: 'cqVai', onclick: async () => { const l = todos(); const je = l.filter(p => !p.ex), xe = l.filter(p => p.ex); await mudar(() => { aplicaCq(je); aplicaEx(xe); poeIni(planoIni(CQ.ini).falta.filter(p => je.some(q => q.x.f === p.x.f && q.x.t === p.x.t))) }, 'Backlog atualizado: ' + [je.length && txt(je.length, 'jogo', 'jogos'), xe.length && txtExp(xe.length)].filter(Boolean).join(' e ')); const rn = je.filter(p => p.x.f === 'RetroAchievements' && !p.g); if (rn.length) capasRA(rn); d.close(); if (aba === 'log') { lg.t = 'diario'; lg.ate = 300; pintaLog() } window.estante.capas('faltantes') } })
  const conta = () => { const n = todos().length; vai.disabled = !n; const t = pl.muda.filter(p => p.ck && p.ck.checked).length, e = todos().filter(p => p.ex).length, a = n - t - e; vai.textContent = !n ? 'Pôr no backlog' : [(a || e) && 'Pôr ' + [a && txt(a, 'jogo', 'jogos'), e && txtExp(e)].filter(Boolean).join(' e ') + ' no backlog', t && (a || e ? 'trocar ' : 'Trocar ') + t].filter(Boolean).join(' e ') }
  const zeroEpic = x => { const e = x.epic, c = x.conta ? 'na conta ' + x.conta : 'nesta conta', l = e.tem || []
    return !e.jog ? 'A Epic não tem nenhum tempo de jogo ' + c + '. Se você já jogou pela Epic, deve ter sido em outra conta: saia e entre com ela em Configurações, Lojas'
      : !l.length ? 'Você jogou ' + txt(e.jog, 'jogo', 'jogos') + ' ' + c + ', e ' + (e.jog === 1 ? 'ele não tem' : 'nenhum deles tem') + ' conquistas na Epic'
        : 'Você jogou ' + txt(e.jog, 'jogo', 'jogos') + ' ' + c + '. ' + (l.length === 1 ? 'Só este tem' : 'Estes têm') + ' conquistas na Epic: ' + l.slice(0, 5).join(', ') + (l.length > 5 ? ' e mais ' + (l.length - 5) : '') + '. Ela respondeu que você não ganhou nenhuma' + (e.priv ? '. O seu perfil na Epic está como privado: deixe público e leia de novo' : '') }
  const est = f => { const x = CQ.info[f]; return x.erro && x.login && !(f === 'RetroAchievements') ? 'Falta entrar na conta ' + (f === 'Xbox' ? 'do Xbox' : f === 'PlayStation' ? 'da PlayStation' : 'da ' + f) + (f === 'Xbox' ? '. Marque aqui e clique em Ler: a janela de login abre sozinha.' : ', em Configurações, Lojas.') : /fechou a janela/.test(x.erro || '') ? 'Você fechou a janela de login antes de terminar. Marque aqui e clique em Ler de novo para tentar outra vez.' : x.erro ? x.erro[0].toUpperCase() + x.erro.slice(1) + '.' : faltaCq(f) ? f === 'RetroAchievements' ? 'Precisa conectar a sua conta.' : f === 'Ubisoft' ? 'Precisa do Ubisoft Connect neste PC.' : 'Falta entrar na ' + f + ', em Configurações, Lojas.' : x.quando ? (x.n ? txt(x.n, 'jogo com conquista sua', 'jogos com conquista sua') + ', ' + txt(x.com, 'final encontrado', 'finais encontrados') : f === 'Ubisoft' ? 'Este PC não guarda conquista sua da Ubisoft. As de outro PC, ou de antes de formatar este, não aparecem' : x.epic ? zeroEpic(x) : x.lidos ? 'Conferi ' + txt(x.lidos, 'jogo', 'jogos') + (x.conta ? ' na conta ' + x.conta : '') + ' e não achei conquista sua' : 'Não achei conquista sua nesta conta') + (x.fechado ? '. Faltam ' + txt(x.fechado, 'jogo', 'jogos') + ' que a Steam escondeu' : '') + (x.semNome ? '. Não reconheci o nome de mais ' + x.semNome.toLocaleString('pt-BR') : '') + ' · ' + quando(x.quando) : 'Ainda não lida' }
  const faltam = () => [...LPC.filter(f => f !== 'Ubisoft' && faltaCq(f)), ...(CQ.info.PlayStation.login ? ['PlayStation'] : [])]
  const grupo = (t, dica, l, marca, aberto = true) => l.length ? el('details', { open: aberto, class: 'cqG' }, el('summary', {}, t + ' (' + l.length.toLocaleString('pt-BR') + ')'), el('p', { class: 'dicaT' }, dica, ' ', l[0].sf ? '' : el('button', { class: 'elo', onclick: e => { const cs = [...e.target.closest('details').querySelectorAll('input[type=checkbox]')], v = !cs.every(c => c.checked); for (const c of cs) c.checked = v; conta() } }, 'Marcar ou desmarcar todos')), semVia(l), el('ul', { class: 'cqL' }, ...l.map(p => (p.ex ? linhaEx : p.sf ? linhaSf : linhaCq)(p, marca(p), conta)))) : ''
  // Uma resposta só para todos os que ficaram sem: útil para quem só usou Game Pass, por exemplo.
  function semVia(l) { const cx = el('div', { class: 'cqVs' }); for (const f of ['Xbox', 'PlayStation']) { const q = l.filter(p => !p.ex && p.x.f === f && perguntaCq(p) && !(p.via === undefined ? sugereCq(p) : p.via)); if (q.length < 2) continue
    const s = el('select', { 'aria-label': 'Responder os do ' + f + ' de uma vez', onchange: e => { const v = e.target.value; if (!v) return; for (const p of q) if (p.sv && !p.via) { p.via = v; p.sv.value = v; p.sv.classList.remove('falta') } } }, el('option', { value: '' }, 'Escolher'), ...opsComo(OPCQ[f])); cx.append(el('label', {}, txt(q.length, 'jogo', 'jogos') + (f === 'Xbox' ? ' do Xbox' : ' da PlayStation') + ' sem dizer como. Responder todos: ', s)) } return cx.childNodes.length ? cx : '' }
  const trocas = l => { if (!l.length) return ''; const poeT = v => { for (const p of l) { const r = [...p.ck.closest('.cqOs').querySelectorAll('input')]; r[v ? 1 : 0].checked = true } conta() }
    return el('details', { open: true, class: 'cqG' }, el('summary', {}, 'Você já configurou estes (' + l.length.toLocaleString('pt-BR') + ')'), el('p', { class: 'dicaT' }, 'O seu fica como está, a não ser que você escolha trocar. A troca só mexe no estado e na data: loja, plataforma, assinatura, nota e review continuam os seus. ', el('button', { class: 'elo', id: 'cqMantem', onclick: () => poeT(false) }, 'Manter todos'), ' ', el('button', { class: 'elo', id: 'cqTroca', onclick: () => poeT(true) }, 'Trocar todos')), el('ul', { class: 'cqL' }, ...l.map(p => linhaTroca(p, conta)))) }
  d.replaceChildren(el('h2', {}, 'Montar o backlog pelas conquistas'), el('p', {}, 'O app lê as suas conquistas e procura a que marca o fim de cada jogo, com a data. É uma estimativa: nem todo jogo tem uma conquista de final, então alguns podem faltar ou vir errados. Você confere antes, e nada muda sem o seu aval.'),
    el('div', { class: 'cqF' }, ...FCQ.map(f => el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'cq-' + f, checked: CQ.usa.includes(f), onchange: e => { CQ.usa = e.target.checked ? [...CQ.usa, f] : CQ.usa.filter(y => y !== f); ler.disabled = !CQ.usa.length } }), el('span', {}, el('b', {}, NCQ[f] || f), el('small', { id: 'cqE-' + f, class: CQ.info[f].erro ? 'erroA' : '' }, est(f))), f === 'RetroAchievements' ? el('button', { class: 'elo cqRA', id: 'cqRA', onclick: async e => { e.preventDefault(); if (!CQ.ra) return telaRA(() => { CQ = null; telaCq() }); await window.estante.conq('raSai'); CQ = null; telaCq() } }, CQ.ra ? 'Desconectar ' + CQ.ra : 'Conectar') : null))))
  if (querSteam(CQ)) d.append(avisoSteam())
  if (querGog(CQ)) d.append(avisoGog(async () => { const r = await window.estante.conq('info'); if (r.ok) CQ = { ...CQ, ...r.ok }; if (d.open) telaCq(true) }))
  const ler = el('button', { id: 'cqLer', class: leu ? '' : 'forte', disabled: !CQ.usa.length || !!cqLendo, onclick: async () => { cqLendo = 'x'; ler.disabled = true; ler.textContent = 'Lendo…'; parar.hidden = false; const usa = CQ.usa, r = await window.estante.conq('ler', usa); cqLendo = ''; GQ = null; pegaProg(); if (r.erro) avisar('Não consegui ler: ' + r.erro); else CQ = { ...CQ, ...r.ok, usa }; if (d.open) telaCq(true); else if (r.ok) avisar('Li as suas conquistas. Veja em Backlog, Montar pelas conquistas') } }, cqLendo ? 'Lendo…' : leu ? 'Ler de novo' : 'Ler as minhas conquistas'), parar = el('button', { id: 'cqPara', hidden: !cqLendo, onclick: () => { parar.disabled = true; window.estante.conq('parar') } }, 'Parar')
  d.append(el('div', { class: 'junto2' }, ler, parar, faltam().length ? el('button', { onclick: () => { d.close(); telaConf('lojas') } }, (l => l.length > 1 ? 'Entrar nas lojas que faltam' : 'Entrar na ' + l[0])(faltam())) : ''), el('p', { class: 'dicaT' }, leu ? 'Na PlayStation entram todos os jogos com troféu: comprados, de disco e do PS Plus. A Ubisoft só mostra o que foi ganho neste PC. Amazon e Nintendo não têm conquistas.' : 'A primeira vez pode levar alguns minutos. Depois só lê o que mudou.'))
  if (leu) { d.append(blocoIni(), grupo('Zerados', 'A conquista diz claramente que o jogo acabou.', pl.certos, () => true), grupo('Você zerou estes? Não achei a conquista final', 'Você já tem várias conquistas neles, mas nenhuma diz com clareza que a história acabou. Se zerou, clique em "Zerei": ele vai para o backlog na hora. A conquista é opcional: escolha antes, ou depois, no registro do jogo. Se não zerou, clique em "Não zerei": o jogo só volta para cá se você ganhar outra conquista nele.', ps, () => false), grupo('Expansões de história zeradas', 'Entram dentro do jogo e contam à parte. O estado do jogo não muda.', px.certos, () => true), grupo('Talvez expansões zeradas', 'Confira: pode ser só uma parte da expansão, ou conteúdo extra que não é de história.', px.talvez, () => false), trocas(pl.muda)); if (!ps.length && !px.certos.length && !px.talvez.length && !pl.certos.length && !pl.talvez.length && !pl.muda.length) d.append(el('p', { class: 'vazioA' }, 'Nada de novo: não achei outro final além dos que já estão no seu backlog.')) }
  d.append(chaveAuto('cqAuto'), el('div', { class: 'pe fixo' }, (n => n ? el('button', { class: 'esq', onclick: () => { B.cfg.conqNao = []; B.cfg.conqAinda = {}; window.estante.salvar(B); telaCq(true) } }, n === 1 ? 'Trazer de volta 1 "Não zerei"' : 'Trazer de volta os ' + n + ' "Não zerei"') : null)((B.cfg.conqNao || []).length + Object.keys(B.cfg.conqAinda || {}).length), el('button', { onclick: () => d.close() }, 'Fechar'), leu ? vai : null))
  limpaTexto(d); conta(); if (!d.open) d.showModal()
}
const novoCq = p => p.x.fim && (B.cfg.conqDesde ? p.x.fim >= B.cfg.conqDesde : (Date.now() - new Date(p.x.fim)) < 45 * 864e5)
// Leitura sozinha: o canto da tela mostra em que ponto está e avisa quando acaba.
// O perfil da GOG vem com a lista de jogos fechada: sem ela não há horas, e as conquistas são conferidas jogo por jogo.
function avisoGog(depois) {
  const bt = el('button', { id: 'gogVe', onclick: async () => {
    bt.disabled = true; bt.textContent = 'Conferindo…'; const r = await window.estante.conq('gogVe')
    if (r.ok !== true) { bt.disabled = false; bt.textContent = 'Já mudei, conferir'; diz.hidden = false; diz.textContent = r.erro ? 'Não consegui conferir: ' + r.erro : 'Ainda está fechada. Veja se a linha certa ficou em "all visitors" e tente de novo.'; return }
    bt.textContent = 'Deu certo. Lendo a GOG…'; const s = await buscaGog(); const c = await window.estante.conq('ler', ['GOG']); cx.remove(); avisar(s && !c.erro ? 'Deu certo: as horas e as conquistas da GOG já estão aqui' : 'A GOG está aberta para o app. Falta sincronizar: Configurações, Lojas'); if (depois) depois()
  } }, 'Já mudei, conferir'), diz = el('p', { class: 'gogD', role: 'status', hidden: true })
  const cx = el('section', { class: 'gogAv' }, el('h3', {}, 'Traga as horas jogadas da GOG'), el('p', {}, 'A lista de jogos do seu perfil da GOG está fechada. As conquistas entram mesmo assim, mas a leitura demora mais e as horas não vêm.'),
    el('ol', { class: 'gPassos' }, el('li', {}, el('button', { class: 'elo', id: 'gogAbre', onclick: () => window.estante.conq('gogAbre') }, 'Abra a página de privacidade da GOG'), ' e entre na sua conta, se ela pedir.'), el('li', {}, 'Ache a linha ', el('b', {}, 'Your full game library can be seen by'), ', que quer dizer "sua lista completa de jogos pode ser vista por".'), el('li', {}, 'Escolha ', el('b', {}, 'all visitors'), ', que quer dizer "todos os visitantes".'), el('li', {}, 'Volte aqui e clique em "Já mudei, conferir".')),
    el('p', { class: 'dicaT' }, 'Só essa linha precisa mudar. Enquanto ela estiver assim, qualquer pessoa pode ver no seu perfil quais jogos você tem na GOG.'), diz, el('div', { class: 'junto2' }, bt, el('button', { id: 'gogNao', onclick: () => { B.cfg.gogNao = true; window.estante.salvar(B); cx.remove() } }, 'Agora não')))
  limpaTexto(cx); return cx
}
// A Steam esconde as conquistas de quem nunca mexeu na privacidade: é o padrão das contas.
const querSteam = r => r && r.steam && r.info && (r.info.Steam || {}).fechado > 0 && !(r.info.Steam.n && B.cfg.steamNao)
function avisoSteam() {
  const s = CQ.info.Steam, bt = el('button', { id: 'stVe', class: 'forte', disabled: !!cqLendo, onclick: async () => { bt.disabled = true; bt.textContent = 'Lendo…'; cqLendo = 'x'; $('#cqLer').disabled = true; const p = $('#cqPara'); if (p) p.hidden = false; const r = await window.estante.conq('ler', ['Steam']); cqLendo = ''; GQ = null; pegaProg(); if (r.erro) avisar('Não consegui ler: ' + r.erro); else { CQ = { ...CQ, ...r.ok }; avisar((CQ.info.Steam || {}).fechado ? 'A Steam ainda está escondendo. Ela pode levar alguns minutos para mudar' : 'Deu certo: as conquistas da Steam já estão aqui') } if ($('#conq').open) telaCq(true) } }, cqLendo ? 'Lendo…' : 'Já mudei, ler a Steam')
  const cx = el('section', { class: 'gogAv', id: 'stAv' }, el('h3', {}, s.n ? 'A Steam escondeu parte das suas conquistas' : 'A Steam está escondendo as suas conquistas'), el('p', {}, s.n ? 'Li ' + txt(s.n, 'jogo', 'jogos') + ' pelo programa da Steam deste PC. ' + (s.fechado > 1 ? 'Outros ' + s.fechado.toLocaleString('pt-BR') + ' podem ter conquistas que eu não consigo ver.' : 'Outro pode ter conquistas que eu não consigo ver.') : 'Não é um problema da sua conta: a Steam vem assim para todo mundo. É só mudar duas opções.'),
    el('ol', { class: 'gPassos' }, el('li', {}, el('button', { class: 'elo', id: 'stAbre', onclick: () => window.estante.conq('steamAbre') }, 'Abra a privacidade do seu perfil da Steam'), ' e entre na sua conta, se ela pedir.'), el('li', {}, 'Em ', el('b', {}, 'Meu perfil'), ', escolha ', el('b', {}, 'Público'), '.'), el('li', {}, 'Em ', el('b', {}, 'Detalhes dos jogos'), ' (ou "Game details"), escolha ', el('b', {}, 'Público'), '. A Steam salva sozinha.'), el('li', {}, 'Volte aqui e clique em "Já mudei, ler a Steam".')),
    el('p', { class: 'dicaT' }, 'Enquanto estiver assim, qualquer pessoa pode ver no seu perfil os seus jogos e as suas conquistas. Depois de ler, você pode fechar de novo: o que já entrou fica.'), el('div', { class: 'junto2' }, bt, s.n ? el('button', { id: 'stNao', onclick: () => { B.cfg.steamNao = true; window.estante.salvar(B); cx.remove() } }, 'Agora não') : null))
  limpaTexto(cx); return cx
}
// Uma sincronização só da GOG, sem abrir janela.
async function buscaGog() { if (buscando) return false; buscando = true; try { const r = await window.estante.buscar(['GOG'], { ...B.cfg, semConta: false, calado: true }); if (!r.GOG) return false; juntaLojas(r); await gravar(); return true } catch { return false } finally { buscando = false } }
const querGog = r => r && r.gogFechado && r.GOG && !B.cfg.gogNao
let cqAnda = null, tCqA; const NLJ = f => f === 'Xbox' ? 'Xbox e Game Pass' : f
const txtAnda = a => 'Lendo as suas conquistas: ' + NLJ(a.f) + (a.tot ? ', ' + a.n.toLocaleString('pt-BR') + ' de ' + a.tot.toLocaleString('pt-BR') + ' jogos' : '') + (a.lojas > 1 ? ' (conta ' + a.loja + ' de ' + a.lojas + ')' : '')
function mostraAnda(fim) {
  let c = $('#cqAnda'); if (!c) { c = el('div', { id: 'cqAnda', role: 'status' }); document.body.append(c) } clearTimeout(tCqA); c.hidden = !cqAnda && !fim; if (c.hidden) return
  if (cqAnda) { const b = el('progress', { max: 100, value: Math.round(100 * (cqAnda.loja - 1 + (cqAnda.tot ? cqAnda.n / cqAnda.tot : 0)) / cqAnda.lojas), 'aria-label': 'Andamento' }); c.replaceChildren(el('span', {}, txtAnda(cqAnda)), b); return }
  c.replaceChildren(el('span', {}, el('b', {}, 'Conquistas lidas. '), fim.novos ? txt(fim.novos, 'jogo novo para conferir.', 'jogos novos para conferir.') : 'Nada novo para conferir.', fim.falhou.length ? ' Não consegui ler: ' + fim.falhou.map(NLJ).join(', ') + '.' : '', fim.gog ? ' As horas da GOG não vieram: a lista de jogos do seu perfil está fechada.' : ''), el('div', { class: 'junto2' }, fim.novos ? el('button', { class: 'forte', id: 'cqAv', onclick: () => { c.hidden = true; mudaAba('log'); telaCq() } }, 'Conferir') : null, fim.gog ? el('button', { id: 'cqGog', onclick: () => { c.hidden = true; telaConf('lojas') } }, 'Ver como abrir') : null, el('button', { onclick: () => { c.hidden = true } }, 'Fechar'))); limpaTexto(c); for (const n of [...c.querySelectorAll('.junto2')]) limpaTexto(n)
  if (!fim.novos) tCqA = setTimeout(() => { c.hidden = true }, 15000)
}
window.estante.aoConq(async x => {
  if (x.anda) { cqAnda = x.anda; const s = $('#cqE-' + x.anda.f); if (s) s.textContent = 'Lendo ' + x.anda.n + ' de ' + x.anda.tot; return mostraAnda() }
  // Terminou: a leitura grande sempre avisa; a do dia a dia só quando achou algo ou falhou.
  if (x.fim || x.auto) { GQ = null; setTimeout(() => preencheIni(), 3000) }
  if (x.fim) { cqAnda = null; const r = await window.estante.conq('info'), nov = r.ok ? planoCq(r.ok.l).certos.length + planoEx(r.ok.ex).certos.length : 0; mostraAnda(x.fim.tudo || nov || x.fim.falhou.length ? { novos: nov, falhou: x.fim.falhou, gog: !!(r.ok && querGog(r.ok)) } : null); if ($('#conq').open && r.ok) { const h = await window.estante.fora('jogados'); CQ = { ...CQ, ...r.ok, jog: h.ok || [] }; telaCq(true) } }
  if (x.f) { const s = $('#cqE-' + x.f); if (s) { s.className = ''; s.textContent = 'Lendo ' + x.n + ' de ' + x.tot } return }
  // Leitura diária: só entra sozinho o que é certo e aconteceu depois de a pessoa ligar a opção.
  if (x.auto) pegaProg()
  if (!x.auto || !B || !B.cfg.conqAuto || document.querySelector('dialog[open]')) return; const r = await window.estante.conq('info'); if (!r.ok) return; const h = await window.estante.fora('jogados'); CQ = { ...r.ok, jog: h.ok || [] }; const l = planoCq(r.ok.l).certos.filter(novoCq), xe = planoEx(r.ok.ex).certos.filter(novoCq); if (!l.length && !xe.length) return
  mudar(() => { aplicaCq(l); aplicaEx(xe); poeIni(planoIni(CQ.ini).falta.filter(p => l.some(q => q.x.f === p.x.f && q.x.t === p.x.t))) }, l.length + xe.length === 1 ? (l[0] ? l[0].x.t + ': zerado' : xe[0].x.n + ', expansão de ' + xe[0].x.t + ': zerada') + ', segundo a conquista. Já está no backlog' : [l.length && txt(l.length, 'jogo', 'jogos'), xe.length && txtExp(xe.length)].filter(Boolean).join(' e ') + ' entraram no backlog, pelas conquistas')
})
