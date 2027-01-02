// Expansões de história: contam à parte, dentro do jogo a que pertencem. Zerar uma expansão nunca vira mais um jogo zerado.
// No jogo: x.exp = [{ n: nome, est, fim: data parcial, nota: 0 a 100 }].
const ESX = { quero: 'Pretendo jogar', jogando: 'Jogando', zerado: 'Zerada', largado: 'Abandonada' }, chExp = n => N.chave(n)
const exps = g => (Array.isArray(X(g).exp) ? X(g).exp : []).filter(e => e && typeof e.n === 'string' && ESX[e.est]), expsZ = g => exps(g).filter(e => e.est === 'zerado')
// Vira um registro parecido com o de um jogo, para o diário, o calendário e os números usarem as mesmas contas. dono = o jogo.
const comoReg = (g, e, i) => ({ id: g.id + '~x' + i, nome: e.n, dono: g, ix: i, l: [], x: { est: e.est, fim: e.fim || '', nota: e.nota, rev: typeof e.rev === 'string' ? e.rev : '' } })
const expVistas = () => logVisto().flatMap(g => (Array.isArray(X(g).exp) ? X(g).exp : []).map((e, i) => e && typeof e.n === 'string' && ESX[e.est] ? comoReg(g, e, i) : null).filter(Boolean))
const expDiario = () => expVistas().filter(w => FECHADO.includes(w.x.est)), temExp = () => B.jogos.some(g => exps(g).length) || (B.fora || []).some(g => exps(g).length)
const soJogo = l => l.filter(g => !g.dono), soExp = l => l.filter(g => g.dono), txtExp = n => txt(n, 'expansão', 'expansões')
// "3 jogos e 1 expansão": as duas contas aparecem sempre separadas.
const contaDois = l => [soJogo(l).length && txt(soJogo(l).length, 'jogo', 'jogos'), soExp(l).length && txtExp(soExp(l).length)].filter(Boolean).join(' e ')
const gravaExp = (id, l, msg) => mudar(() => poe(achaJ(id), 'exp', l), msg)
// Tela de uma expansão. i = posição na lista do jogo; sem i, é uma nova.
function editaExp(g0, i = -1, pronto = '') {
  const g = achaJ(g0.id); if (!g) return; const d = $('#expD'), l = (Array.isArray(X(g).exp) ? X(g).exp : []).map(e => ({ ...e })), e = l[i] || { n: pronto, est: 'zerado', fim: '' }, erro = el('p', { class: 'erroA', role: 'alert', hidden: true }); let nota = e.nota == null ? null : e.nota
  const nome = el('input', { id: 'xN', value: e.n, maxLength: 80, placeholder: 'Nome da expansão', autocomplete: 'off' }), sug = el('div', { class: 'xSug' }), est = el('select', { id: 'xE' }, ...Object.entries(ESX).map(([k, t]) => el('option', { value: k }, t))); est.value = e.est
  nome.setAttribute('aria-label', 'Nome da expansão'); const fim = campoData('xF', 'Zerei em', e.fim || '', [['Hoje', hojeD()]]), st = estrelasEd({ id: '', nome: '', l: [], x: { nota: e.nota } }, null, n => { nota = n == null ? null : n * 20 })
  const ve = () => { fim.hidden = !FECHADO.includes(est.value); fim.querySelector('legend').textContent = est.value === 'largado' ? 'Parei em' : 'Zerei em' }; est.addEventListener('change', ve); ve()
  const falha = (t, c) => { erro.textContent = t; erro.hidden = false; c.focus() }
  const salva = async () => { erro.hidden = true; const n = nome.value.trim(); if (!n) return falha('Escreva o nome da expansão.', nome); if (l.some((q, k) => k !== i && chExp(q.n) === chExp(n))) return falha('Essa expansão já está neste jogo.', nome); let f; try { f = fim.hidden ? '' : fim.le() } catch (q) { if (!Array.isArray(q)) throw q; return falha(q[1] + '.', q[0]) }
    const novo = { ...e, n, est: est.value, fim: f }; if (nota == null) delete novo.nota; else novo.nota = nota; if (i < 0) l.push(novo); else l[i] = novo; d.close(); await gravaExp(g.id, l, n + ': ' + ESX[novo.est].toLowerCase()); refazExp(g.id) }
  d.replaceChildren(el('h2', {}, i < 0 ? 'Adicionar expansão' : 'Expansão'), el('p', {}, 'Expansão de história de ', el('b', {}, g.nome), '. Ela conta à parte e não muda o estado do jogo.'), el('label', {}, 'Nome', nome), sug, el('div', { class: 'duas' }, el('label', {}, 'Estado', est), el('div', { class: 'rEst' }, el('span', {}, 'Sua nota'), st)), fim, erro,
    el('div', { class: 'pe fixo' }, i < 0 ? null : el('button', { class: 'esq risco', id: 'xTira', onclick: async () => { l.splice(i, 1); d.close(); await gravaExp(g.id, l, e.n + ': tirada'); refazExp(g.id) } }, 'Tirar'), el('button', { onclick: () => d.close() }, 'Cancelar'), el('button', { class: 'forte', id: 'xSalva', onclick: salva }, 'Salvar')))
  limpaTexto(d); if (!d.open) d.showModal(); if (pronto) est.focus(); else nome.focus()
  // Os nomes que a Steam conhece, para não precisar escrever.
  if (i < 0) nomesExp(g).then(r => { const tem = new Set(l.map(q => chExp(q.n))), q = r.h.filter(n => !tem.has(chExp(n))).slice(0, 12); if (d.open && q.length) sug.replaceChildren(el('small', { class: 'dicaT' }, 'Deste jogo:'), ...q.map(n => el('button', { onclick: () => { nome.value = n; est.focus() } }, n))) })
}
// O que a Steam e a nossa lista conhecem: h = as de história, l = todas. Guarda enquanto o app está aberto.
const NX = new Map(), nomesExp = async g => { if (NX.has(g.id)) return NX.get(g.id); const r = await window.estante.conq('dlcs', { id: g.id, t: g.nome }), o = r && r.ok && Array.isArray(r.ok.h) ? r.ok : null; if (o) NX.set(g.id, o); return o || { h: [], l: [] } }
// Botões com as expansões que o jogo tem e ainda não foram registradas. Espera um pouco, para não perguntar à Steam de cada jogo por onde a pessoa só passou.
function mostraNomes(g, cx) {
  const poe = async r => { const tem = new Set(exps(achaJ(g.id) || g).map(q => chExp(q.n))), q = r.h.filter(n => !tem.has(chExp(n))); if (!q.length) return; const pinta = c => { const o = q.map(n => txtPosse(g, n, c && c[n])), nsei = c && o.find(y => y.v == null && !y.j); cx.replaceChildren(el('small', {}, 'Este jogo tem. Clique para registrar:'), el('div', { class: 'xNs' }, ...q.map((n, i) => (b => o[i].v === 0 ? el('span', { class: 'xQs' }, b, btPreco(nomeQX(g, n), { class: 'xQ', des: 1 })) : b)(el('button', { class: o[i].v === 1 ? 'sim' : '', title: ['Registrar ' + n, o[i].t, o[i].d].filter(Boolean).join('. '), onclick: () => editaExp(g, -1, n) }, (o[i].v === 1 ? '✓ ' : '') + n)))), ...(o.some(y => y.v === 1) ? [el('small', {}, '✓ = você tem.')] : []), ...(o.some(y => y.v === 0) ? [el('small', { class: 'xLeg' }, el('img', { class: 'qsI', src: 'arte/quicksave.png', alt: 'Ícone do Quick Save' }), ' = você não tem. Clique para ver o preço.')] : []), ...(nsei ? [el('small', { class: 'dicaT' }, nsei.d)] : [])) }
    pinta(PO.get(g.id)); const c = await pedePosse(g, q).catch(() => null); if (c && cx.isConnected) pinta(c) }
  if (NX.has(g.id)) poe(NX.get(g.id)); else setTimeout(() => { if (cx.isConnected) nomesExp(g).then(r => { if (cx.isConnected) poe(r) }) }, 900)
}
// Lista das expansões de um jogo, com o botão de acrescentar. Aparece no registro, no painel ao lado e na página do jogo.
function blocoExp(g) {
  const l = Array.isArray(X(g).exp) ? X(g).exp : []
  const cx = el('div', { class: 'xSug2' }), marcas = new Map(); mostraNomes(g, cx); const ns = exps(g).map(e => e.n), poeM = c => { for (const [n, s] of marcas) { const o = txtPosse(g, n, c[n]); s.textContent = o.v === 1 ? '✓ ' + o.t : o.v === 0 || o.j ? o.t : ''; s.title = o.d; s.className = 'xT' + (o.v === 1 ? ' sim' : ''); const pr = s.nextSibling; if (o.v === 0 && !pr) s.after(btPreco(nomeQX(g, n), { class: 'xV', des: 1 }, 'Ver preço')); else if (o.v !== 0 && pr) pr.remove() } }
  if (ns.length) { poeM(PO.get(g.id) || {}); setTimeout(() => { poeM(PO.get(g.id) || {}); if (!ns.every(n => n in (PO.get(g.id) || {}))) setTimeout(() => { const s = [...marcas.values()][0]; if (s && s.isConnected) posseJa(g, ns, poeM) }, 900) }, 0) }
  const marca = n => { const s = el('span', { class: 'xT' }); marcas.set(n, s); return s }
  return el('section', { class: 'xB', 'data-exp': g.id, 'aria-label': 'Expansões de história' }, el('h3', {}, 'Expansões de história'), l.length ? el('ul', {}, ...l.map((e, i) => !e || typeof e.n !== 'string' || !ESX[e.est] ? null : el('li', {}, el('button', { class: 'lgN', title: 'Ver e mudar', onclick: () => vaiExp(g, i) }, e.n), el('span', { class: 'lgE e-' + e.est }, ESX[e.est]), e.nota != null ? estrelas(e.nota / 20) : null, el('small', {}, e.fim ? txtData(e.fim) : ''), marca(e.n))).filter(Boolean)) : null, cx, el('button', { class: 'xMais', onclick: () => editaExp(g) }, 'Adicionar expansão'))
}
function refazExp(id) { const g = achaJ(id); if (g) for (const s of document.querySelectorAll('.xB')) if (s.dataset.exp === id) s.replaceWith(blocoExp(g)) }
// Capa da expansão: a dela, quando a loja tem; senão, a do jogo. A chave usa o nome, porque a posição na lista muda.
const ehX = id => /~(?:x\d+|d.+)$/.test(id || ''), chX = w => w.dono.id + '~' + chExp(w.nome)
const regX = id => { const d = /^(.*?)~d(.+)$/.exec(id || ''), gd = d && achaJ(d[1]); if (d) return (gd && semReg(gd).find(w => w.id === id)) || null; const m = /^(.*)~x(\d+)$/.exec(id || ''), g = m && achaJ(m[1]), e = g && Array.isArray(X(g).exp) && X(g).exp[+m[2]]; return e && typeof e.n === 'string' && ESX[e.est] ? comoReg(g, e, +m[2]) : null }
function capaX(w) {
  const c = capa(w.dono), k = chX(w); delete c.dataset.id; c.dataset.x = k; c.dataset.w = w.id; c.dataset.dono = w.dono.id
  if (CP[k]) c.replaceChildren(el('img', { src: '' + CP[k], alt: '', loading: 'lazy', decoding: 'async', draggable: false })); return c
}
const vesteX = (c, velha) => { if (velha.classList.contains('lgC')) { c.classList.add('lgC'); c.addEventListener('click', () => tocaLado(c.dataset.w)) } return c }
// Pede ao programa a arte das que estão na tela. Cada uma é pedida uma vez por abertura do app.
const pedidasX = new Set()
function pedeX() {
  const l = []; for (const c of document.querySelectorAll('.capa[data-x]')) { const k = c.dataset.x, w = !CP[k] && !pedidasX.has(k) && regX(c.dataset.w); if (w) { pedidasX.add(k); l.push({ k, id: w.dono.id, t: w.dono.nome, n: w.nome }) } }
  if (l.length) window.estante.capas('exp', l)
}
// O que o painel do backlog e a página da biblioteca têm em comum. p = começo dos ids, para os dois não se misturarem.
function partesX(w, p) {
  if (w.ix < 0) return partesD(w, p)
  const g = w.dono, i = w.ix, k = w.x.est, grava = (f, msg) => { const l = X(achaJ(g.id)).exp.map(e => ({ ...e })); if (!l[i]) return; f(l[i], l); return gravaExp(g.id, l, w.nome + ': ' + msg) }
  const st = estrelasEd(w, null, n => grava(e => { if (n == null) delete e.nota; else e.nota = n * 20 }, n == null ? 'nota tirada' : txtNota(n))); st.querySelector('.est').id = p + 'XN'
  const est = el('div', { class: 'lEst', role: 'radiogroup', 'aria-label': 'Estado' }, ...Object.entries(ESX).map(([q, t]) => el('button', { id: p + 'X-' + q, role: 'radio', 'aria-checked': String(q === k), class: 'e-' + q, onclick: () => grava(e => { e.est = q }, t.toLowerCase()) }, t)))
  const jogou = k !== 'quero', data = FECHADO.includes(k) ? el('section', { class: 'lBl', 'aria-label': 'Data' }, dataViva(w, p + 'XF', k === 'largado' ? 'Parei em' : 'Zerei em', w.x.fim || '', [['Hoje', hojeD()]], () => false, s => grava(e => { e.fim = s }, 'salvo')), k === 'zerado' ? blocoFinalX(w) : null) : ''
  const rev = jogou ? el('label', { class: 'rR' }, 'Sua review', el('textarea', { id: p + 'XR', rows: 6, maxLength: 4000, placeholder: 'O que você achou? Só você lê.', value: w.x.rev || '', onchange: e => grava(q => { const t = e.target.value.trim(); if (t) q.rev = t; else delete q.rev }, 'review salva') })) : ''
  return { st, est, data, rev, grava, tiraN: w.x.nota != null ? el('button', { class: 'elo', onclick: () => grava(e => { delete e.nota }, 'nota tirada') }, 'Tirar a nota') : '', nome: el('button', { id: p + 'XE', onclick: () => editaExp(g, i) }, 'Mudar o nome'), tira: depois => el('button', { class: 'risco', id: p + 'XT', onclick: () => { depois(); return grava((e, l) => l.splice(i, 1), 'tirada') } }, 'Tirar') }
}
// Expansão que a pessoa tem e ainda não registrou: escolher um estado é o que a põe na lista.
function partesD(w, p) {
  const g = w.dono, poeE = q => { const l = (Array.isArray(X(achaJ(g.id)).exp) ? X(achaJ(g.id)).exp : []).map(e => ({ ...e })), id = g.id + '~x' + l.length; l.push({ n: w.nome, est: q, fim: '' }); if (v.pag === w.id) v.pag = id; if (v.sel === w.id) v.sel = id; if (ladoId === w.id) ladoId = id; return gravaExp(g.id, l, w.nome + ': ' + ESX[q].toLowerCase()) }
  return { st: '', tiraN: '', data: '', rev: el('p', { class: 'dicaT' }, 'Escolha um estado para dar nota, pôr a data e escrever a sua review.'), nome: '', tira: () => '', est: el('div', { class: 'lEst', role: 'radiogroup', 'aria-label': 'Estado' }, ...Object.entries(ESX).map(([q, t]) => el('button', { id: p + 'X-' + q, role: 'radio', 'aria-checked': 'false', class: 'e-' + q, onclick: () => poeE(q) }, t))) }
}
// ---------- "Você tem": o que cada loja contou sobre a expansão. O que a pessoa marcou vale mais que a loja.
let PX = {}; const PO = new Map(), marcaDx = (g, n) => { const m = X(g).dx && X(g).dx[chExp(n)]; return m ? m.v : null }
const naL = f => (/^(Xbox|itch\.io|Battle\.net)$/.test(f) ? 'no ' : 'na ') + f, eL = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || ''
const PORQ = { fechada: f => 'A ' + f + ' não informa quais expansões você tem.', ler: f => 'Busque de novo os seus jogos da ' + f + ' para o app ver as expansões.', parte: f => 'A ' + f + ' só informou parte das suas expansões, e esta não apareceu.', chave: () => 'A Steam só conta todas as expansões a quem entra pela janela do app. Por enquanto vejo só as instaladas.', edicao: f => 'A sua edição ' + naL(f) + ' pode já incluir esta expansão, mas a loja não diz.', passe: f => 'Você tem o passe de expansões ' + naL(f) + ', que pode incluir esta.', numero: () => 'Não achei esta expansão no catálogo da Steam para conferir.' }
// { v: 1 tem, 0 não tem, null não sei; t: curto; d: explicação }
function txtPosse(g, n, r) {
  const m = marcaDx(g, n); if (m != null) return { v: m, t: m ? 'Você tem' : 'Você não tem', d: 'Marcado por você.', eu: 1 }; if (!r) return { v: null, t: '', d: '' }
  if (r.tem.length) return { v: 1, t: 'Você tem ' + eL(r.tem.map(naL)), d: 'A loja informou.' }; if ((r.jogou || []).length) return { v: null, j: 1, t: 'Você jogou', d: 'Você ganhou conquista dela ' + eL(r.jogou.map(naL)) + '. Isso não diz se você comprou.' }; if (r.nao.length && !r.sei.length) return { v: 0, t: 'Não encontrei na sua conta', d: 'Procurei ' + eL(r.nao.map(naL)) + '.' }
  return { v: null, t: 'Não sei se você tem', d: r.sei.length ? [...new Set(r.sei.map(([f, q]) => PORQ[q](f)))].join(' ') : 'Este jogo não está em nenhuma loja da sua biblioteca.' }
}
async function pedePosse(g, ns) { const c = PO.get(g.id) || PO.set(g.id, {}).get(g.id), falta = ns.filter(n => !(n in c)); if (falta.length) { const r = await window.estante.conq('posse', { id: g.id, ns: falta }); if (r && r.ok) Object.assign(c, r.ok) } return c }
// Mostra na hora o que já está no PC e, se faltou algo, confere de novo depois que a Steam responder.
// O nome que vai para o Quick Save: o do jogo na frente, a não ser que a expansão já o traga.
const nomeQX = (g, n) => N.chave(n).startsWith(N.chave(g.nome)) ? n : Achar.semEd(g.nome) + ' ' + n
const posseJa = (g, ns, f) => pedePosse(g, ns).then(async c => { f(c); if (NX.has(g.id) || ns.every(n => txtPosse(g, n, c[n]).v != null)) return; await nomesExp(g); for (const n of ns) delete c[n]; f(await pedePosse(g, ns)) }).catch(() => {})
const poeDx = (g, n, x) => mudar(() => { const j = achaJ(g.id), d = { ...(X(j).dx || {}) }; if (x == null) delete d[chExp(n)]; else d[chExp(n)] = { n, v: x }; poe(j, 'dx', Object.keys(d).length ? d : undefined) }, n + (x == null ? ': vale o que a loja disser' : x ? ': você tem' : ': você não tem'))
// Linha na página e no painel da expansão.
function linhaPosse(w, p) {
  const g = w.dono, cx = el('div', { class: 'xPo', id: p + 'XP' }), pinta = r => { const o = txtPosse(g, w.nome, r), b = (t, x, id) => el('button', { class: 'elo', id: p + id, onclick: () => poeDx(g, w.nome, x) }, t); cx.replaceChildren(el('b', { class: o.v === 1 ? 'sim' : '' }, (o.v === 1 ? '✓ ' : '') + (o.t || 'Conferindo…')), o.d ? el('small', {}, o.d) : '', el('span', {}, ...(o.eu ? [b('Desfazer', null, 'XPd')] : [o.v !== 1 ? b('Eu tenho', 1, 'XPs') : '', o.v !== 0 ? b('Não tenho', 0, 'XPn') : ''].filter(Boolean))), ...(o.v === 0 ? [btPreco(nomeQX(g, w.nome), { id: p + 'XPq' }, 'Ver o menor preço'), nosDesejos([nomeQX(g, w.nome)]) ? '' : btDesejo(nomeQX(g, w.nome), { id: p + 'XPw' })] : [''])); limpaTexto(cx) }
  pinta((PO.get(g.id) || {})[w.nome]); posseJa(g, [w.nome], c => { if (cx.isConnected) pinta(c[w.nome]) }); return cx
}
// As que a pessoa tem e não registrou, para a biblioteca mostrar embaixo do jogo.
function semReg(g) {
  const m = new Map(), dx = X(g).dx || {}; for (const e of PX[g.id] || []) if (marcaDx(g, e.n) !== 0) m.set(chExp(e.n), e.n); for (const d of Object.values(dx)) if (d && d.v === 1 && typeof d.n === 'string') m.set(chExp(d.n), d.n); if (!m.size) return []
  for (const e of exps(g)) m.delete(chExp(e.n)); return [...m].map(([k, n]) => ({ ...comoReg(g, { n, est: '' }, -1), id: g.id + '~d' + k }))
}
const chegaX = d => { if (JSON.stringify(d) === JSON.stringify(PX)) return; PX = d || {}; PO.clear(); if (B && aba === 'bib' && !document.querySelector('dialog[open]') && $('#menu').hidden) pintar() }
window.estante.aoMinhasX(chegaX); window.estante.conq('minhasX').then(r => { if (r && r.ok) chegaX(r.ok) }).catch(() => {})
const escreve = cx => { const at = document.activeElement; return cx.contains(at) && /^(TEXTAREA|INPUT)$/.test(at.tagName) }
// Painel da expansão, no mesmo lugar do painel do jogo: só ela, com o que é dela.
function pintaLadoX(w, forca) {
  if (!forca && escreve(lado)) return; const g = w.dono, foco = lado.contains(document.activeElement) && document.activeElement.id, y = lado.scrollTop, dd = emD(), P = partesX(w, 'l')
  lado.replaceChildren(dd ? fundoPag(g) : el('div', { class: 'ptopo' }, el('b', {}, 'Sua expansão'), el('button', { id: 'lFecha', 'aria-label': 'Fechar', title: 'Fechar (Esc)', onclick: fechaLado }, 'Fechar')),
    el('div', { class: 'lCab' }, capaX(w), el('div', {}, el('h2', {}, w.nome), el('small', {}, 'Expansão de ', el('button', { class: 'elo', id: 'lXD', title: 'Ver o jogo', onclick: () => abreLado(g.id) }, g.nome)), P.st, P.tiraN, dd ? P.est : '')), dd ? '' : P.est, linhaPosse(w, 'l'),
    P.data, P.rev, el('div', { class: 'lPe' }, P.nome, P.tira(() => { if (!dd) fechaLado() })))
  for (const n of [...lado.childNodes]) if (n.nodeType === 3) n.remove(); for (const e of lado.querySelectorAll('.lCab>div')) limpaTexto(e)
  lado.hidden = false; if (dd) medeDet(); else document.body.classList.add('comLado'); if (!forca) lado.scrollTop = y; const f = foco && lado.querySelector('#' + CSS.escape(foco)); if (f) f.focus({ preventScroll: true }); pedeX()
}
// ---------- Na biblioteca: as expansões registradas ficam logo abaixo do jogo, com página própria.
// pal: só as que têm o nome procurado (sozinho ou junto do nome do jogo).
const expsBib = (g, pal) => (Array.isArray(X(g).exp) ? X(g).exp : []).map((e, i) => e && typeof e.n === 'string' && ESX[e.est] ? comoReg(g, e, i) : null).concat(semReg(g)).filter(w => w && (!pal || !pal.length || acha(pal, w.nome) || acha(pal, w.nome, g.nome, ...g.l.map(l => l.t))))
// Abre a expansão no lugar em que a pessoa está. Dentro da janela de registro, só edita.
function vaiExp(g, i) { const id = g.id + '~x' + i; if ($('#reg').open) return editaExp(g, i); if (aba === 'log') return abreLado(id); if (aba !== 'bib') { indo = true; mudaAba('bib'); indo = false } abrirPagina(id) }
// Em que plataformas a pessoa tem a expansão. Vale o que as lojas contaram; quando não se sabe, só dá para afirmar se o jogo está em uma plataforma só.
function platsX(w) {
  const g = w.dono, m = marcaDx(g, w.nome); if (m === 0) return []; const doJogo = PLATS.filter(p => lv(g).some(l => plats(l).includes(p))), e = (PX[g.id] || []).find(e => chExp(e.n) === chExp(w.nome)); if (!e) return doJogo.length === 1 ? doJogo : []
  const s = new Set(e.f.flatMap(f => { const l = lv(g).filter(l => l.f === f); return l.length ? l.flatMap(plats) : [['PlayStation', 'Xbox', 'Nintendo'].includes(f) ? f : 'PC'] })); return PLATS.filter(p => s.has(p))
}
function itemX(w) {
  const g = w.dono, m = modo(), ps = platsX(w), lomb = el('span', { class: 'lomb' }, ...ps.map(p => el('i', { class: 'l' + p }))), de = 'Expansão de ' + g.nome, tag = el('span', { class: 'tag tagX' }, 'Expansão'), sub = [ESX[w.x.est] || 'Você tem', w.x.fim && txtData(w.x.fim)].filter(Boolean).join(' · '), nt = mostraNota(w)
  const li = el('li', { class: 'bibX', title: w.nome + '\n' + de }, capaX(w))
  if (m === 'capas') li.append(...[lomb, el('strong', {}, w.nome), el('small', {}, de), el('small', {}, sub), nt, tag].filter(Boolean))
  else if (m === 'lista') li.append(...[el('div', { class: 'nome' }, lomb, el('span', {}, w.nome, el('small', {}, de)), tag), el('div', { class: 'lic' }, el('span', {}, sub)), nt].filter(Boolean))
  else { li.setAttribute('aria-current', String(v.sel === w.id)); li.append(...[lomb, el('span', { class: 'tx' }, el('strong', {}, w.nome), el('small', {}, de)), nt].filter(Boolean)) }
  if (nt && m !== 'capas') li.classList.add('cNota'); li.tabIndex = 0; li.dataset.j = w.id; li.addEventListener('pointerdown', () => li.focus({ preventScroll: true })); li.addEventListener('contextmenu', e => { e.preventDefault(); menu(g, e.clientX || 60, e.clientY || 60, li) })
  if (m === 'det') { li.addEventListener('click', () => escolhe(w.id)); setasDet(li) } else abreAoClicar(li, w); return li
}
// Página da expansão. Devolve true se era uma expansão que devia aparecer.
function detalheX() {
  const d = $('#detalhe'), naLista = () => fila.some(q => q.dono && q.id === v.sel); let w = null
  if (v.pag) { if (!ehX(v.pag)) return false; w = regX(v.pag); if (!w) { fecharPagina(true); return false } }
  else { if (modo() !== 'det' || ehCel()) return false; if (!vis.length && !naLista()) { const p = fila.find(q => q.dono); if (!p) return false; v.sel = p.id; const li = $('#lista>li[data-j="' + CSS.escape(p.id) + '"]'); if (li) li.setAttribute('aria-current', 'true') } if (!ehX(v.sel) || !naLista()) return false; w = regX(v.sel); if (!w) return false }
  if (escreve(d) && d.dataset.de === w.id) return true; const g = w.dono, foco = d.contains(document.activeElement) && document.activeElement.id, P = partesX(w, 'd'), pagina = !!v.pag; d.hidden = false; d.dataset.de = w.id; clearTimeout(tInfo)
  const vaiJogo = () => { if (v.pag || !vis.some(q => q.id === g.id)) abrirPagina(g.id); else escolhe(g.id) }
  d.replaceChildren(...[pagina ? el('button', { id: 'dVolta', onclick: voltar }, '← Voltar') : '', fundoPag(g), el('div', { class: 'dtopo' }, capaX(w), el('div', { class: 'dtit pagX' }, el('h2', {}, w.nome), el('p', {}, 'Expansão de ', el('button', { class: 'elo', id: 'dXD', title: 'Ver a página do jogo', onclick: vaiJogo }, g.nome)), P.st, P.tiraN, P.est, linhaPosse(w, 'd'), P.data, P.rev,
    el('div', { class: 'dbot' }, el('button', { onclick: vaiJogo }, 'Ver a página do jogo'), P.nome, P.tira(() => { v.sel = g.id; if (v.pag) v.pag = g.id }))))].filter(Boolean))
  for (const e of d.querySelectorAll('.pagX,.dbot')) limpaTexto(e); const f = foco && d.querySelector('#' + CSS.escape(foco)); if (f) f.focus({ preventScroll: true }); pedeX(); return true
}
// Cartão no diário. Clicar em qualquer ponto abre a expansão, como acontece com os jogos.
function cartaoX(w) {
  const g = w.dono, vai = () => tocaLado(w.id), c = vesteX(capaX(w), { classList: { contains: () => true } }), nb = el('button', { class: 'lgN', title: 'Ver e mudar o seu registro', onclick: vai }, w.nome), tag = el('span', { class: 'xT' }, 'Expansão'), de = el('button', { class: 'elo', title: 'Ver o jogo', onclick: () => tocaLado(g.id) }, g.nome), nt = w.x.nota != null ? estrelas(w.x.nota / 20) : null, qd = w.x.fim ? txtData(w.x.fim) : ['quero', 'jogando'].includes(w.x.est) ? '' : 'sem data', es = el('span', { class: 'lgE e-' + w.x.est }, ESX[w.x.est])
  const pronto = li => { li.dataset.w = w.id; li.addEventListener('click', e => { if (!e.target.closest('button,a,input,select,.lgC')) vai() }); return li }
  if (B.cfg.logVista === 'det' && lg.t === 'diario') return pronto(el('li', { class: 'xL' }, el('span', { class: 'lgCk' }), c, el('div', {}, nb, el('small', {}, ['Expansão de ' + g.nome, qd].filter(Boolean).join(' · '))), nt || el('span', {})))
  if (B.cfg.logVista === 'lista' && lg.t === 'diario') return pronto(el('li', { class: 'xL' }, el('span', {}), c, el('span', { class: 'xN' }, nb, tag), el('span', { class: 'lgEM' }, es), nt || el('span', {}), el('small', {}, [qd, 'de ' + g.nome].join(' · ')), el('button', { class: 'lgA2', onclick: vai, 'aria-label': 'Alterar detalhes de ' + w.nome, title: 'Alterar detalhes' }, icone('lapis'))))
  const t = el('div', { class: 'lgT' }, el('div', { class: 'lgL' }, nb, tag, es), el('small', { class: 'xDe' }, 'de ', de), el('div', { class: 'lgL' }, nt, qd ? el('small', {}, qd) : null), w.x.rev ? el('p', { class: 'lgV' }, w.x.rev) : null); limpaTexto(t); for (const e of t.querySelectorAll('.lgL')) limpaTexto(e); return pronto(el('li', { class: 'xL' }, c, t))
}
// Na fila e em "Jogando": as expansões ficam embaixo dos jogos, em um grupo só delas.
function grupoExp(k) { const l = expVistas().filter(w => w.x.est === k); return l.length ? el('section', { class: 'xG' }, el('h3', {}, 'Expansões de história', el('small', {}, ' ' + l.length)), el('ul', { class: 'lgG' }, ...l.map(cartaoX))) : '' }
FILTROS.exp = ['Expansões de história', { op: () => [['zer', 'Zerei alguma'], ['so', 'Zerei só o jogo, sem expansão'], ['falta', 'Pretendo jogar ou estou jogando'], ['tem', 'Com alguma anotada']], ok: (g, y) => y === 'zer' ? !!expsZ(g).length : y === 'so' ? FIM.includes(estado(g)) && !expsZ(g).length : y === 'falta' ? exps(g).some(e => ['quero', 'jogando'].includes(e.est)) : !!exps(g).length }]
// ---------- Pelas conquistas
function planoEx(l) {
  const acha1 = indiceCq(), nao = cqNao(), por = new Map(), r = { certos: [], talvez: [] }
  for (const x of l || []) { if (foiNao(nao, x)) continue; const g = acha1({ f: x.f, t: x.t }), k = (g ? g.id : N.chave(x.t)) + '|' + chExp(x.n), a = por.get(k); if (!a || x.v > a.x.v || (x.v === a.x.v && (x.fim || '9') < (a.x.fim || '9'))) por.set(k, { x, g, ex: true }) }
  for (const p of por.values()) { const e = p.g && exps(p.g).find(e => chExp(e.n) === chExp(p.x.n)); if (e && (e.est === 'largado' || (e.est === 'zerado' && (e.fim || !p.x.fim)))) continue; (p.x.v >= 2 ? r.certos : r.talvez).push(p) }
  for (const k in r) r[k].sort((a, b) => (b.x.fim || '').localeCompare(a.x.fim || '') || a.x.n.localeCompare(b.x.n, 'pt-BR')); return r
}
function linhaEx(p, marcada, muda) {
  const { x, g } = p, ck = el('input', { type: 'checkbox', checked: marcada, 'data-id': x.id, onchange: muda }), li = el('li', {}, el('label', {}, ck, g && CP[g.id] ? el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy' }) : el('span', { class: 'cqS' }), el('span', { class: 'cqT' }, el('b', {}, x.n), el('small', {}, 'Expansão de ' + (g ? g.nome : x.t) + ' · ' + (LPC.includes(x.f) ? x.f : nomeCon(x.con))), el('small', { class: 'cqC' }, 'Conquista: ' + x.cq + (x.cd ? ' (' + x.cd.replace(/\.$/, '') + ')' : ''))), el('span', { class: 'cqD' }, x.fim ? txtData(x.fim) : 'sem data')), botNao(p, () => li, muda)); p.ck = ck; return barraCq(li)
}
// Roda depois de os jogos entrarem. Se o jogo não está em lugar nenhum, ele entra como jogado, sem dizer que foi zerado.
function aplicaEx(l) {
  for (const p of l) { const { x } = p; let j = (p.g && achaJ(p.g.id)) || indiceCq()({ f: x.f, t: x.t }); if (!j) { const { novo: _, img: __, arte: ___, ...n } = novoFora({ n: x.t, con: x.con }); j = n; B.fora = [...(B.fora || []), j]; poe(j, 'est', 'jogado') }
    const e = (Array.isArray(X(j).exp) ? X(j).exp : []).map(q => ({ ...q })), a = e.find(q => chExp(q.n) === chExp(x.n)); if (a) { a.est = 'zerado'; if (!a.fim) a.fim = x.fim || '' } else e.push({ n: x.n, est: 'zerado', fim: x.fim || '' }); poe(j, 'exp', e) }
}
// ---------- Jogos bem adiantados em que nenhuma conquista fala do final: a pessoa diz qual delas foi.
function planoSf(l) {
  const acha1 = indiceCq(), nao = cqNao(), por = new Map()
  for (const x of l || []) { const g = acha1(x); if (nao.has(x.id)) { B.cfg.conqNao = B.cfg.conqNao.filter(y => y !== x.id); B.cfg.conqAinda = { ...B.cfg.conqAinda, [chAinda({ x, g })]: x.n || 0 }; continue } if (ehAinda(x, g)) continue; if (g && (['zerado', 'completo', 'largado'].includes(estado(g)))) continue; const k = g ? g.id : N.chave(x.t), a = por.get(k); if (!a || x.n > a.x.n) por.set(k, { x: { ...x, v: 1, fim: '', cq: '', cd: '' }, g, sf: true }) }
  return [...por.values()].sort((a, b) => b.x.n / (b.x.tot || 1e4) - a.x.n / (a.x.tot || 1e4))
}
// O palpite do app (um chefe final, 100%…) entra no mesmo grupo dos que não têm conquista clara: vira a primeira opção da lista.
function juntaSf(pl, ps) {
  const l = pl.talvez.map(p => { const { x, g } = p, s = { n: x.cq, d: x.cd || '', q: x.fim || '', sug: 1 }; return { ...p, sf: true, x: { ...x, gan: [s, ...(x.gan || []).filter(a => a.n !== x.cq)], fim: '', cq: '', cd: '' }, g } }); pl.talvez = []
  const tem = new Set(l.map(chAinda)); return [...l, ...ps.filter(p => !tem.has(chAinda(p)))]
}
function linhaSf(p, marcada, muda) {
  const { x, g } = p, VAZ = 'Escolher a conquista (se quiser)', ult = x.ul || ''; let a = null, comUlt = false
  const s = el('button', { class: 'cqSf', 'aria-haspopup': 'dialog', onclick: () => escolheGan(x.t, x.gan, a && a.n, b => { a = b; if (b) p.ck.checked = true; ve(); muda() }) }, VAZ)
  // "Zerei" grava na hora e tira da lista, igual ao "Não zerei". A conquista é opcional: escolhida antes, vai junto; também dá para dizer depois, no registro do jogo.
  const bz = el('button', { class: 'cqNz cqZr', title: 'Vai para o seu backlog agora', 'aria-label': 'Zerei ' + x.t, onclick: async () => {
    bz.disabled = true; const antesJ = g && JSON.stringify(achaJ(g.id)), foras = new Set((B.fora || []).map(f => f.id)); await mudar(() => aplicaCq([p])); if (!g) window.estante.capas('faltantes')
    const n = el('li', { class: 'cqSaiu' }, el('span', {}, el('b', {}, x.t), ': está no seu backlog como zerado' + (x.fim ? ', em ' + txtData(x.fim) : ', sem data') + '.'), el('button', { class: 'elo', onclick: async () => {
      await mudar(() => { if (g) for (const l of [B.jogos, B.fora || []]) { const k = l.findIndex(f => f.id === g.id); if (k >= 0) l[k] = JSON.parse(antesJ) } else B.fora = (B.fora || []).filter(f => foras.has(f.id)) }); bz.disabled = false; n.replaceWith(li); muda(); if (aba === 'log') pintaLog() } }, 'Desfazer'))
    li.replaceWith(n); muda(); if (aba === 'log') pintaLog(); n.querySelector('button').focus() } }, 'Zerei')
  const lu = ult ? el('label', { class: 'marca cqUl' }, el('input', { type: 'checkbox', onchange: e => { comUlt = e.target.checked; ve() } }), 'Usar a data da minha última conquista: ' + txtData(ult)) : null
  const li = linhaCq(p, false, () => { ve(); muda() }), c = li.querySelector('.cqC'), d = li.querySelector('.cqD')
  const ve = () => { if (!p.ck.checked) a = null; Object.assign(x, a ? { fim: a.q, cq: a.n, cd: a.d } : { fim: comUlt ? ult : '', cq: '', cd: '' }); s.textContent = a ? a.n.trim() : VAZ; s.classList.toggle('tem', !!a); bz.classList.toggle('forte', !!a); d.textContent = a ? x.fim ? txtData(x.fim) : 'Sem data' : comUlt ? txtData(ult) : ''; if (lu) lu.hidden = !!a }
  c.textContent = x.n + (x.tot ? ' de ' + x.tot : '') + ' conquistas'; d.textContent = ''; if (x.fn) c.after(el('small', { class: 'cqC cqFn' }, 'A do final costuma ser "' + x.fn.trim() + '", e a ' + (x.f === 'PlayStation' || x.f === 'Xbox' ? 'sua conta' : x.f) + ' diz que você não a ganhou. Se zerou mesmo assim, clique em "Zerei".'))
  li.querySelector('.cqNz').before(bz); p.ck.disabled = true; li.classList.add('cqLsf'); li.append(el('div', { class: 'cqSfL' }, s, el('button', { class: 'elo', title: 'Abre o Google no seu navegador', onclick: () => window.estante.conq('guia', x.t) }, 'Pesquisar qual é'))); if (lu) li.append(lu); return li
}
// Janela para achar uma conquista entre muitas: busca por nome ou descrição, e a ordem quem escolhe é a pessoa.
let ordGan = 'nome'; try { ordGan = localStorage.getItem('ordGan') || 'nome' } catch {}
function escolheGan(titulo, lista, atual, depois) {
  const d = $('#gaD'), pl = t => String(t || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), ul = el('ul', { class: 'gaL' }), nada = el('p', { class: 'vazioA', role: 'status', hidden: true }), fecha = b => { d.close(); depois(b) }
  const q = el('input', { id: 'gaQ', type: 'search', autocomplete: 'off', spellcheck: false, placeholder: 'Digite a letra ou o nome', 'aria-label': 'Procurar conquista', oninput: () => pinta() })
  const AZ = (a, b) => pl(a.n).localeCompare(pl(b.n), 'en', { numeric: true }), ORD = { nome: ['A a Z', AZ], data: ['Mais recentes', (a, b) => (b.q || '').localeCompare(a.q || '') || AZ(a, b)], antiga: ['Mais antigas', (a, b) => (a.q || '9').localeCompare(b.q || '9') || AZ(a, b)] }; if (!ORD[ordGan]) ordGan = 'nome'
  const bo = el('div', { class: 'segs gaO', role: 'group', 'aria-label': 'Ordem' }, ...Object.entries(ORD).map(([k, [t]]) => el('button', { 'data-o': k, onclick: () => { ordGan = k; try { localStorage.setItem('ordGan', k) } catch {} pinta() } }, t)))
  const pinta = () => {
    for (const b of bo.children) b.setAttribute('aria-pressed', String(b.dataset.o === ordGan)); const ps = pl(q.value).split(' ').filter(Boolean), l = lista.filter(a => { const t = pl(a.n + ' ' + a.d); return ps.every(p => t.includes(p)) })
    // Digitou uma letra: primeiro as que começam com ela, depois as que só têm a palavra no meio ou na descrição.
    const ini = pl(q.value), grau = a => !ini ? 0 : pl(a.n).startsWith(ini) ? 0 : pl(a.n).split(' ').some(p => p.startsWith(ps[0])) ? 1 : 2; l.sort((a, b) => (ini ? 0 : (b.sug || 0) - (a.sug || 0)) || grau(a) - grau(b) || ORD[ordGan][1](a, b))
    ul.replaceChildren(...l.map(a => el('li', {}, el('button', { 'aria-pressed': String(a.n === atual), onclick: () => fecha(a) }, el('span', { class: 'gaT' }, a.sug ? el('small', { class: 'gaS' }, 'Pode ser esta') : null, el('b', {}, a.n), a.d ? el('small', {}, a.d) : null), el('span', { class: 'gaD2' }, a.q ? txtData(a.q) : 'Sem data', a.p ? el('small', {}, a.p + '% dos jogadores têm') : null)))))
    for (const e of ul.querySelectorAll('.gaT,.gaD2')) limpaTexto(e); nada.hidden = !!l.length; nada.textContent = 'Nenhuma conquista sua tem isso. Os nomes estão em inglês: tente uma palavra só.'
  }
  d.replaceChildren(el('h2', {}, 'Com qual conquista você zerou?'), el('p', {}, titulo + ': ' + txt(lista.length, 'conquista sua', 'conquistas suas') + ', com os nomes em inglês. Só aparecem as que a loja diz que você ganhou.'), el('div', { class: 'gaB' }, q, bo), nada, ul,
    el('div', { class: 'pe fixo' }, el('button', { class: 'esq', title: 'Abre o Google no seu navegador', onclick: () => window.estante.conq('guia', titulo) }, 'Pesquisar qual é'), atual ? el('button', { onclick: () => fecha(null) }, 'Tirar a conquista') : null, el('button', { onclick: () => d.close() }, 'Cancelar')))
  for (const e of [d, d.querySelector('.pe')]) limpaTexto(e); pinta(); if (!d.open) d.showModal(); d.scrollTop = 0; q.focus()
}
// No registro do jogo: com qual conquista ele foi zerado. Quem só clicou em "Zerei" informa aqui quando quiser.
let GQ = null; const ganhasDe = async g => { GQ = GQ || window.estante.conq('ganhas').then(r => r.ok || []).catch(() => []); const l = await GQ, acha1 = indiceCq(); return l.filter(x => acha1(x) === g).sort((a, b) => b.v - a.v || b.n - a.n)[0] }
// Na expansão é igual: mostra com qual conquista ela foi zerada e deixa escolher outra. e.cqf = a que a pessoa escolheu.
function blocoFinalX(w) {
  const cx = el('div', { class: 'lFin', id: 'lFin', hidden: true }), { id } = w, dono = w.dono.id, k = chExp(w.nome), daEx = q => (q.ex || []).find(e => chExp(e.n) === k)
  const contas = async () => { GQ = GQ || window.estante.conq('ganhas').then(r => r.ok || []).catch(() => []); const l = await GQ, acha1 = indiceCq(), g = achaJ(dono); return l.filter(x => acha1(x) === g).sort((a, b) => !!daEx(b) - !!daEx(a) || b.n - a.n) }
  const grava = f => { const r = regX(id); if (!r || chExp(r.nome) !== k) return; const l = X(achaJ(dono)).exp.map(e => ({ ...e })); f(l[r.ix]); return gravaExp(dono, l, w.nome + ': salvo') }
  const junta = q => { const m = new Map(), e = daEx(q); for (const a of [...(e && e.v < 2 ? [{ n: e.cq, d: e.cd, q: e.fim, sug: 1 }] : []), ...(q.gx || []), ...q.gan, ...(e && e.v >= 2 ? [{ n: e.cq, d: e.cd, q: e.fim }] : [])]) if (a.n && !m.has(a.n)) m.set(a.n, a); return [...m.values()] }
  contas().then(cs => {
    const q = cs[0]; if (!q || !cx.isConnected) return; const rg = regX(id); if (!rg) return; const e = X(rg.dono).exp[rg.ix], au = daEx(q), nome = e.cqf || (au && au.v >= 2 ? au.cq : ''), l = junta(q), a = l.find(y => y.n === nome); if (!l.length && !nome) return
    const escolhe = L => escolheGan(w.nome + ', de ' + w.dono.nome, L, nome, b => grava(j => { if (b) j.cqf = b.n; else delete j.cqf; if (b && b.q && !j.fim) j.fim = b.q }))
    // A leitura antiga pode não ter guardado a lista toda: lê só este jogo de novo antes de abrir.
    const poucas = q.f !== 'RetroAchievements' && q.n > 1 && (q.gan.length < 2 || q.f === 'PlayStation' && !(q.gx || []).length), troca = async ev => {
      if (!poucas) return escolhe(l); const b = ev.currentTarget, tx = b.textContent; b.disabled = true; b.textContent = 'Buscando as suas conquistas…'; GQ = null; const r = await window.estante.conq('umJogo', q.id)
      if (b.isConnected) { b.disabled = false; b.textContent = tx } if (r.erro) return avisar('Não consegui buscar: ' + r.erro); const n = (r.ok || []).find(y => y.id === q.id), L = n ? junta(n) : []; if (!L.length) return avisar('A loja não mandou as conquistas deste jogo'); if ([ladoId, v.pag, v.sel].includes(id)) escolhe(L) }
    const muda = el('button', { id: 'lCqf', class: nome ? 'elo' : '', 'aria-haspopup': 'dialog', onclick: troca }, nome ? 'Trocar' : 'Escolher a conquista')
    cx.append(el('div', { class: 'lFh' }, el('span', { class: 'rotF' }, 'Conquista final'), nome ? muda : null))
    if (nome) cx.append(el('p', { class: 'lFn' }, el('b', {}, nome.trim()), a && a.d ? el('small', {}, a.d) : null)); else cx.append(el('div', { class: 'dtS' }, muda, el('button', { class: 'elo', title: 'Abre o Google no seu navegador', onclick: () => window.estante.conq('guia', w.dono.nome + ' ' + w.nome) }, 'Pesquisar qual é')))
    if (a && a.q && e.fim !== a.q) cx.append(el('button', { class: 'elo', id: 'lCqd', onclick: () => grava(j => { j.fim = a.q }) }, 'Usar a data dela: ' + txtData(a.q)))
    for (const y of cx.querySelectorAll('div,p')) limpaTexto(y); cx.hidden = false
  }).catch(() => {}); return cx
}
function blocoFinal(g) {
  const cx = el('div', { class: 'lFin', id: 'lFin', hidden: true }), { id } = g
  ganhasDe(g).then(q => {
    if (!q || !cx.isConnected) return; const j0 = achaJ(id), x = X(j0), claro = q.v >= 2 && q.cq, nome = x.cqf || (claro ? q.cq : ''), l = q.gan.length ? q.gan : claro ? [{ n: q.cq, d: q.cd, q: q.fim }] : []; if (!l.length && !nome) return
    const a = l.find(y => y.n === nome), desc = nome ? nome.trim() + (a && a.d ? ' (' + a.d.replace(/\.$/, '') + ')' : '') : '', grava = b => grava1(g, j => { poe(j, 'cqf', b ? b.n : ''); if (b && b.q && !X(j).fim && !trocada(X(j).ini, b.q)) poe(j, 'fim', b.q) })
    const poucas = claro && q.gan.length < 2 && q.n !== 1 && q.f !== 'RetroAchievements', troca = async e => {
      if (!poucas) return escolheGan(g.nome, l, nome, grava); const b = e.currentTarget; b.disabled = true; b.textContent = 'Buscando as suas conquistas…'; GQ = null; const r = await window.estante.conq('umJogo', q.id)
      if (b.isConnected) { b.disabled = false; b.textContent = 'Trocar' } if (r.erro) return avisar('Não consegui buscar: ' + r.erro); const n = (r.ok || []).find(y => y.id === q.id); if (!n || n.gan.length < 2) return avisar('A loja não mandou as outras conquistas deste jogo'); if (ladoId === id) { q.gan = n.gan; escolheGan(g.nome, n.gan, nome, grava) } }
    const muda = l.length > 1 || !nome || poucas ? el('button', { id: 'lCqf', class: nome ? 'elo' : '', 'aria-haspopup': 'dialog', onclick: troca }, nome ? 'Trocar' : 'Escolher a conquista') : null, dt = a && a.q && x.fim !== a.q && !trocada(x.ini, a.q)
    cx.append(el('div', { class: 'lFh' }, el('span', { class: 'rotF' }, 'Conquista final'), nome ? muda : null))
    if (nome) cx.append(el('p', { class: 'lFn' }, el('b', {}, nome.trim()), a && a.d ? el('small', {}, a.d) : null)); else cx.append(el('div', { class: 'dtS' }, muda, el('button', { class: 'elo', title: 'Abre o Google no seu navegador', onclick: () => window.estante.conq('guia', g.nome) }, 'Pesquisar qual é')))
    if (dt) cx.append(el('button', { class: 'elo', id: 'lCqd', onclick: () => grava1(g, j => poe(j, 'fim', a.q)) }, 'Usar a data dela: ' + txtData(a.q)))
    for (const e of cx.querySelectorAll('div,p')) limpaTexto(e); cx.hidden = false
  }); return cx
}
// ---------- RetroAchievements: conectar a conta de quem joga em emulador
function telaRA(depois) {
  const d = $('#raD'), u = el('input', { id: 'raU', autocomplete: 'off', spellcheck: false, maxLength: 40, placeholder: 'O mesmo que você usa no site' }), k = el('input', { id: 'raK', type: 'password', autocomplete: 'off', maxLength: 80, placeholder: 'Cole aqui' }), er = el('p', { class: 'erroA', role: 'alert', hidden: true })
  const vai = el('button', { class: 'forte', id: 'raVai', onclick: async () => { er.hidden = true; vai.disabled = true; vai.textContent = 'Conferindo…'; const r = await window.estante.conq('raEntra', { u: u.value, k: k.value }); vai.disabled = false; vai.textContent = 'Conectar'; if (r.erro) { er.textContent = maiusc(r.erro) + '.'; er.hidden = false; return } k.value = ''; d.close(); avisar('RetroAchievements conectado'); if (depois) depois() } }, 'Conectar')
  d.replaceChildren(el('h2', {}, 'Conectar o RetroAchievements'), el('p', {}, 'É um site gratuito que dá conquistas aos jogos antigos, em emulador. O app lê quais você zerou, em que console e quando.'), el('label', {}, 'Seu nome de usuário', u),
    el('ol', { class: 'gPassos' }, el('li', {}, el('button', { class: 'elo', onclick: () => window.estante.conq('raAbre') }, 'Abra a página da sua conta'), ' e entre, se ela pedir.'), el('li', {}, 'Procure "Keys", que quer dizer chaves, e copie a "Web API Key".')), el('label', {}, 'Chave', k),
    el('p', { class: 'dicaT' }, 'Não mostre essa chave a ninguém. Ela fica cifrada, só neste PC. Se alguém vir, crie outra na mesma página.'), er, el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Cancelar'), vai)); k.addEventListener('keydown', e => { if (e.key === 'Enter') vai.click() }); if (!d.open) d.showModal(); u.focus()
}
// Capa da época para os que entram pelo RetroAchievements: a do mesmo nome e console na lista de jogos antigos.
async function capasRA(l) { for (const p of l) { const r = await window.estante.fora('retro', { q: p.x.t, ger: [0, 1, 2, 3, 4, 5, 6, 7] }), y = ((r.ok || {}).l || []).find(y => N.chave(y.n) === N.chave(p.x.t) && (y.arte || {})[p.x.con]); if (y) await window.estante.fora('capa', { t: p.x.t, img: y.arte[p.x.con] }) } window.estante.capas('faltantes') }
