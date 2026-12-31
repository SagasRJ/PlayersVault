// Agrupar, filtros salvos, sortear, estatísticas, página do jogo com fotos e opções de jogo instalado.
const txt = (n, um, mais) => n.toLocaleString('pt-BR') + ' ' + (n === 1 ? um : mais), JOGADO = ['jogando', 'pausa', 'jogado', 'zerado', 'completo', 'largado']

// ---------- Agrupar
const faixa = (v0, l, sem) => { if (v0 == null || v0 === '') return [sem]; const x = l.find(f => f[2] && f[2](+v0)); return [x ? x[1] : sem] }
const quandoFaixa = d => { if (!d) return ['Nunca, ou sem registro']; const n = dias(d); return [n <= 7 ? 'Últimos 7 dias' : n <= 30 ? 'Últimos 30 dias' : n <= 365 ? 'Último ano' : 'Há mais de um ano'] }
const GRUPOS = {
  letra: ['Letra inicial', g => { const c = g.nome.replace(/^(the|a|an) /i, '').normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '')[0] || '#'; return [/\p{L}/u.test(c) ? c.toUpperCase() : '0 a 9'] }],
  plat: ['Plataforma', g => PLATS.filter(p => lv(g).some(l => plats(l).includes(p))).map(nomePlat)],
  loja: ['Loja', g => [...new Set(lv(g).map(l => l.f))]],
  tipo: ['De onde veio', g => [...new Set(lv(g).flatMap(tiposDe).map(t => ({ meu: 'Jogos seus', gratis: 'Gratuitos', conferir: 'A conferir' })[t] || t))], ['Jogos seus', 'Gratuitos']],
  gen: ['Gênero', g => { const l = [val(g, 'gen') || []].flat(); return l.length ? l : ['Sem gênero'] }],
  ano: ['Ano de lançamento', g => [String(val(g, 'ano') || 'Sem ano')], null, true],
  serie: ['Série', g => [val(g, 'serie') || 'Sem série']], dev: ['Desenvolvedora', g => [val(g, 'dev') || 'Sem desenvolvedora']], pub: ['Distribuidora', g => [val(g, 'pub') || 'Sem distribuidora']],
  est: ['Estado de conclusão', g => [EST[estado(g)]], Object.values(EST)], inst: ['Instalado ou não', g => [val(g, 'inst') ? 'Instalados' : 'Não instalados'], ['Instalados']],
  ult: ['Última sessão', g => quandoFaixa(val(g, 'ult')), ['Últimos 7 dias', 'Últimos 30 dias', 'Último ano', 'Há mais de um ano']],
  fim: ['Ano em que terminou', g => { const a = parteData(X(g).fim).a; return [a ? String(a) : 'Sem data'] }, null, true],
  nota: ['Sua nota', g => [faixaEst(estrelasDe(g))], GEST], com: ['Avaliações na Steam', g => faixa(val(g, 'com'), FNOTA, 'Sem avaliação'), FNOTA.map(f => f[1])], cat: ['Categoria', g => (g.x && g.x.cats && g.x.cats.length ? g.x.cats : ['Sem categoria'])]
}
const fechados = new Set()
function agrupar(l, k) {
  const [, f, ordem, desc] = GRUPOS[k], m = new Map(); for (const g of l) for (const n of f(g)) { if (!m.has(n)) m.set(n, []); m.get(n).push(g) }
  const sem = n => /^Sem /.test(n), pos = n => { const i = ordem ? ordem.indexOf(n) : -1; return i < 0 ? 999 : i }
  return [...m].sort(([a], [b]) => sem(a) - sem(b) || pos(a) - pos(b) || (desc ? -1 : 1) * ORDN(a, b))
}
function montaFila() {
  const k = B.cfg.grupo; const com = l => v.s === 'conferir' || v.s === 'novos' || v.pre === 'oculto' ? l : l.flatMap(g => [g, ...expsBib(g)]), so = v.s === 'todos' ? soX.flatMap(g => expsBib(g, palavras(v.q))) : []
  if (!GRUPOS[k] || v.s === 'conferir') { fila = [...com(vis), ...so]; return }
  fila = agrupar(vis, k).flatMap(([n, l]) => [{ cab: n, n: l.length }, ...(fechados.has(n) ? [] : com(l))]).concat(so)
}
function cabeca(c) {
  const ab = !fechados.has(c.cab)
  return el('li', { class: 'gr' }, el('button', { 'aria-expanded': String(ab), onclick: () => { ab ? fechados.add(c.cab) : fechados.delete(c.cab); pintar(); const b = [...document.querySelectorAll('#lista .gr button')].find(x => x.dataset.g === c.cab); if (b) b.focus({ preventScroll: true }) }, 'data-g': c.cab }, el('i', {}, ab ? '▾' : '▸'), el('span', {}, c.cab), el('small', {}, txt(c.n, 'jogo', 'jogos'))))
}
$('#grupo').append(el('option', { value: '' }, 'Sem grupos'), ...Object.entries(GRUPOS).map(([k, [t]]) => el('option', { value: k }, 'Agrupar: ' + t)))
$('#grupo').addEventListener('change', e => { B.cfg.grupo = e.target.value; fechados.clear(); window.estante.salvar(B); topo() })

// ---------- Filtros salvos
const retrato = () => ({ p: v.p, s: v.s, pre: v.pre, fl: Object.fromEntries(Object.entries(v.fl).filter(x => x[1]).sort((a, b) => a[0].localeCompare(b[0]))), tp: [...v.tp].sort(), soFora: !!v.soFora, rep: v.rep || '', loja: v.loja || '', ordem: v.ordem, grupo: B.cfg.grupo || '', cruza: v.tp.size > 1 && cruza() })
const salvos = () => B.cfg.salvos || [], modoDe = f => f.cruza === undefined ? f.tp.length > 1 : f.cruza, igualF = f => JSON.stringify({ ...f, cruza: modoDe(f) }) === JSON.stringify(retrato())
function usaFiltro(f) { Object.assign(v, { p: f.p, s: f.s, pre: f.pre, fl: { ...f.fl }, tp: new Set(f.tp), soFora: f.soFora, rep: f.rep, loja: f.loja, ordem: f.ordem, q: '' }); $('#q').value = ''; B.cfg.grupo = f.grupo; if (f.tp.length > 1) B.cfg.cruza = modoDe(f); fechados.clear(); painel(true); topo() }
const zera = () => { v.fl = {}; limpaTipo(); Object.assign(v, { p: 'Tudo', s: 'todos', pre: 'tudo', loja: '', ordem: 'nome', q: '' }); $('#q').value = ''; B.cfg.grupo = '' }
const chipsSalvos = () => salvos().map(x => el('button', { class: 'salvo', 'aria-pressed': String(igualF(x.f)), title: 'Filtro salvo', onclick: () => { igualF(x.f) ? (zera(), painel(true), topo()) : usaFiltro(x.f) } }, icone('salvo'), x.n))
function blocoSalvos() {
  const algo = temFiltro() || !!B.cfg.grupo || v.ordem !== 'nome', nome = el('input', { type: 'text', id: 'x-salvo', maxLength: 40, placeholder: 'Ex.: RPG que não joguei', 'aria-label': 'Nome do filtro' })
  const guarda = () => { const n = nome.value.trim(); if (!n) { nome.focus(); return avisar('Escreva um nome para o filtro') } B.cfg.salvos = [...salvos().filter(x => x.n.toLowerCase() !== n.toLowerCase()), { n, f: retrato() }]; window.estante.salvar(B); painel(true); pintar(); avisar('Filtro "' + n + '" salvo; ele fica junto de Todos e Favoritos') }
  nome.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); guarda() } })
  return el('div', { class: 'grupo', role: 'group', 'aria-label': 'Filtros salvos' }, el('span', { class: 'rot' }, 'Filtros salvos'),
    ...salvos().map(x => el('div', { class: 'umSalvo' }, el('button', { 'aria-pressed': String(igualF(x.f)), onclick: () => usaFiltro(x.f) }, x.n), el('button', { class: 'risco', 'aria-label': 'Apagar o filtro ' + x.n, title: 'Apagar', onclick: () => { mudar(() => { B.cfg.salvos = salvos().filter(y => y.n !== x.n) }, 'Filtro "' + x.n + '" apagado'); painel(true) } }, '×'))),
    algo ? el('div', { class: 'novoSalvo' }, nome, el('button', { id: 'bSalvaF', onclick: guarda }, 'Salvar')) : el('p', { class: 'dicaT' }, salvos().length ? '' : 'Escolha filtros, ordem ou grupos e salve a combinação com um nome.'))
}

// ---------- Sortear
let saiu = new Set(), sorteado = null
function telaSorte() {
  const o = B.cfg.sorte || (B.cfg.sorte = { nunca: true, inst: false, meu: true }), d = $('#sorte'), pool = () => vis.filter(g => (!o.nunca || (!JOGADO.includes(estado(g)))) && (!o.inst || val(g, 'inst')) && (!o.meu || ehMeu(g)))
  const tira = () => { const l = pool(); let r = l.filter(g => !saiu.has(g.id)); if (!r.length && l.length) { saiu = new Set(sorteado && l.length > 1 ? [sorteado.id] : []); r = l.filter(g => !saiu.has(g.id)) } sorteado = r.length ? r[Math.floor(Math.random() * r.length)] : null; if (sorteado) saiu.add(sorteado.id); mostra(l.length) }
  const op = (k, t) => el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 's-' + k, checked: !!o[k], onchange: e => { o[k] = e.target.checked; window.estante.salvar(B); tira(); document.getElementById('s-' + k).focus() } }), t)
  const mostra = n => {
    const g = sorteado, al = g && lojaInst(g).filter(a => !CONSOLE.includes(a.f)), pr = g && principal(al), filt = temFiltro() || !!v.q
    d.replaceChildren(el('h2', {}, 'Que tal este?'), g ? el('div', { class: 'sorteado' }, capa(g), el('div', {}, el('h3', {}, g.nome), el('p', {}, [val(g, 'ano'), ([val(g, 'gen') || []].flat()).slice(0, 3).join(', '), val(g, 'min') > 0 && tempo(val(g, 'min')) + ' jogadas', val(g, 'inst') && 'Instalado'].filter(Boolean).join(' · ')), el('p', {}, ...lojasEl(g)), val(g, 'desc') ? el('p', { class: 'sdesc' }, val(g, 'desc')) : '')) : el('p', { class: 'vazioA' }, 'Nenhum jogo atende a essas escolhas. Desmarque alguma.'),
      el('div', { class: 'cons' }, op('nunca', 'Que nunca joguei'), op('inst', 'Já instalado'), op('meu', 'Só os meus')),
      el('p', { class: 'dicaT' }, 'Sorteando entre ' + txt(n, 'jogo', 'jogos') + (filt ? ', com os filtros que estão na tela.' : ' da sua biblioteca.')),
      el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Fechar'), g ? el('button', { onclick: () => { d.close(); abrirPagina(g.id) } }, 'Abrir página') : '', pr ? el('button', { onclick: () => abrirNa(g, pr) }, nomeAcao(pr)) : '', el('button', { class: 'forte', id: 'bOutro', disabled: n < 2, onclick: () => { tira(); $('#bOutro').focus() } }, 'Sortear outro')))
    limpaTexto(d); if (!d.open) d.showModal()
  }
  tira(); $('#bOutro').focus()
}
const limpaTexto = e => { for (const n of [...e.childNodes]) if (n.nodeType === 3 && !n.data.trim()) n.remove() }
$('#bSorte').prepend(icone('dado')); $('#bSorte').addEventListener('click', telaSorte)

// ---------- Página do jogo: imagem de fundo, links e fotos
const MD = {}, urlFoto = u => '' + String(u), pequena = u => u.replace(/\.(jpg|png)(\?|$)/, '.600x338.$1$2')
function pedeMidia(g) { const id = g.id; if (id in MD) return; window.estante.capas('midia', id).then(m => { MD[id] = m || null; if (!m) setTimeout(() => { delete MD[id] }, 6e4); if (m && $('#detalhe').dataset.de === id && !$('#detalhe').hidden) detalhe() }) }
function fundoPag(g) {
  const m = MD[g.id], c = CP[g.id], u = m && m.hero ? urlFoto(m.hero) : c && '' + c, d = el('div', { class: 'fundo' + (m && m.hero ? '' : ' borrado'), 'aria-hidden': 'true' }); $('#detalhe').classList.toggle('comHero', !!(m && m.hero))
  if (u) { const i = el('img', { alt: '', draggable: false, onerror: () => { i.remove(); $('#detalhe').classList.remove('comHero') } }); i.src = u; d.append(i) } return d
}
// Só aparece botão de página que existe e é deste jogo. Enquanto procura, diz que está procurando; se não achar nada, não fica nada.
const LK = {}, NOMEL = [['site', 'Site oficial'], ['youtube', 'Trailer no YouTube'], ['tempo', 'Ver no HowLongToBeat'], ['igdb', 'Ver no IGDB'], ['meta', 'Ver no Metacritic'], ['steam', 'Página na Steam'], ['Epic', 'Página na Epic'], ['GOG', 'Página na GOG'], ['Microsoft', 'Página na loja da Microsoft'], ['Xbox', 'Página na loja do Xbox'], ['PlayStation', 'Página na PlayStation Store'], ['Nintendo', 'Página na loja da Nintendo']]
function linksPag(g) {
  const id = g.id, d = el('div', { class: 'dlinks', role: 'group', 'aria-label': 'Links' }), meus = new Set(lv(g).map(l => l.f))
  const pinta = () => { const L = LK[id] || {}, b = NOMEL.filter(([q]) => q === 'steam' ? (MD[id] || {}).app : L[q] && (!/^[A-Z]/.test(q) || meus.has(q))).map(([q, t]) => el('button', { onclick: async () => { if (!await window.estante.link({ id, qual: q })) avisar('Não consegui abrir esse link') } }, t)), procura = !(id in LK)
    d.replaceChildren(...b, ...(procura ? [el('small', { class: 'lkP', role: 'status' }, 'Procurando as páginas deste jogo…')] : [])); d.hidden = !b.length && !procura }
  pinta(); if (!(id in LK)) setTimeout(async () => { if (!d.isConnected) return; const l = await window.estante.capas('links', id).catch(() => null); LK[id] = l || {}; if (!l) setTimeout(() => { delete LK[id] }, 6e4); if (d.isConnected) pinta(); else { const o = $('#detalhe'); if (o && !o.hidden && o.dataset.de === id) { const n = o.querySelector('.dlinks'); if (n) n.replaceWith(linksPag(g)) } } }, 500)
  return d
}
function fotosPag(g) {
  const l = (MD[g.id] || {}).ss || []; if (!l.length) return ''
  return el('div', { class: 'fotos', role: 'group', 'aria-label': 'Fotos do jogo' }, ...l.map((u, i) => { const im = el('img', { alt: 'Foto ' + (i + 1) + ' de ' + g.nome, loading: 'lazy', decoding: 'async', draggable: false }); im.src = urlFoto(pequena(u)); const b = el('button', { onclick: () => verFoto(g, i) }, im); im.addEventListener('error', () => b.remove()); return b }))
}
// Ao trocar, a foto anterior sai na hora: fica o fundo escuro com "Carregando" até a nova chegar. As vizinhas são buscadas antes, para a troca seguinte ser rápida.
function verFoto(g, i) {
  const l = MD[g.id].ss, d = $('#foto'), im = el('img', { alt: '' }), q = el('div', { class: 'fQ' }, im, el('p', { role: 'status' })), diz = (cls, t) => { q.className = 'fQ ' + cls; q.lastChild.textContent = t }, c = el('span', { 'aria-live': 'polite' }), adianta = () => { for (const n of [i + 1, i - 1]) { const u = l[(n + l.length) % l.length]; if (u !== l[i]) new Image().src = urlFoto(u) } }, vai = n => { i = (n + l.length) % l.length; diz('espera', 'Carregando a foto…'); im.src = urlFoto(l[i]); im.alt = 'Foto ' + (i + 1) + ' de ' + g.nome; c.textContent = i + 1 + ' de ' + l.length }
  im.addEventListener('load', () => { diz('pronta', ''); adianta() }); im.addEventListener('error', () => diz('falhou', 'Não consegui abrir esta foto. Tente a próxima.'))
  d.replaceChildren(q, el('div', { class: 'pe' }, el('button', { id: 'fAnt', 'aria-label': 'Foto anterior', onclick: () => vai(i - 1) }, '←'), c, el('button', { id: 'fPro', 'aria-label': 'Próxima foto', onclick: () => vai(i + 1) }, '→'), el('button', { onclick: () => d.close() }, 'Fechar')))
  q.addEventListener('click', () => vai(i + 1)); d.onkeydown = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && !e.altKey) { e.preventDefault(); vai(i + n) } }; d.onclick = e => { if (e.target === d) d.close() }; vai(i); d.showModal(); $('#fPro').focus()
}

// ---------- Botão direito: jogo instalado
const desinst = async (g, a) => { const r = await window.estante.desinstalar({ f: a.f, id: a.id, nome: g.nome }); avisar(r === 'steam' ? 'A Steam vai pedir a sua confirmação' : r === 'loja' ? 'Abri o programa da ' + a.f + '. Desinstale ' + g.nome + ' por lá' : r === 'windows' ? 'Abri a lista de aplicativos do Windows. Procure ' + g.nome + ' e clique em Desinstalar' : 'Não consegui abrir o programa da ' + a.f) }
function opInst(g, op, sub) {
  const l = lojaInst(g).filter(a => a.inst); if (!l.length) return []
  return [l.some(a => a.dir) && op('Abrir a pasta do jogo', async () => { if (!await window.estante.local(g.id)) avisar('Não achei a pasta de ' + g.nome + ' neste PC') }, 'pasta'), l.length === 1 ? op('Desinstalar (' + l[0].f + ')…', () => desinst(g, l[0]), 'lixo') : sub('Desinstalar', l.map(a => op(a.f + '…', () => desinst(g, a))), 'lixo')].filter(Boolean)
}

// ---------- Estatísticas
let estSo = false, estMarca = ''
const pct = (x, n) => { const p = n ? x / n * 100 : 0; return p > 0 && p < .1 ? '<0,1%' : p.toLocaleString('pt-BR', { maximumFractionDigits: p < 1 ? 1 : 0 }) + '%' }
const irPara = f => { zera(); f(); mudaAba('bib'); painel(true) }
function barras(t, linhas, total, dica) {
  linhas = linhas.filter(x => x.n > 0); if (!linhas.length) return ''; const max = Math.max(...linhas.map(x => x.n))
  return el('section', { class: 'cartaoE' }, el('h3', {}, t), dica && el('p', {}, dica), el('ul', {}, ...linhas.map(x => {
    const f = el('i', { class: x.cls || '' }); f.style.width = Math.max(1, x.n / max * 100) + '%'
    const dentro = [el('span', { class: 'nomeE' }, x.logo && !B.cfg.lojaTexto && !semLogo.has(x.logo) && logoEl(x.logo), el('span', {}, x.t)), el('span', { class: 'trilho' }, f), el('b', {}, x.v || x.n.toLocaleString('pt-BR')), el('small', {}, total ? pct(x.n, total) : '')]
    return el('li', {}, x.ir ? el('button', { title: x.dica || 'Ver estes jogos', onclick: x.ir }, ...dentro) : el('div', {}, ...dentro))
  })))
}
function pintaEst() {
  // Mexeu em qualquer filtro ou na busca do topo: já mostra só aqueles jogos.
  filtrar(); const s = $('#est'), filt = temFiltro() || !!v.q, marca = filt ? JSON.stringify([v.p, v.s, v.pre, v.loja, v.q, v.fl, [...v.tp], v.rep, v.soFora]) : ''; if (!filt) estSo = false; else if (marca !== estMarca) estSo = true; estMarca = marca; painel()
  const foco = s.contains(document.activeElement) && document.activeElement.id, lojasE = [...new Set(meusJogos().flatMap(g => lv(g).map(l => l.f)))].sort(), sl = el('select', { id: 'eLoja', 'aria-label': 'Loja', onchange: e => { v.loja = e.target.value; pintaEst() } }, el('option', { value: '' }, 'Todas as lojas'), ...lojasE.map(x => el('option', { value: x }, x))); sl.value = v.loja
  const L = estSo ? vis : meusJogos().filter(g => !(g.x && g.x.oculto)), n = L.length, soma = k => L.reduce((a, g) => a + (+val(g, k) || 0), 0), conta = f => { const m = new Map(); for (const g of L) for (const k of new Set(f(g))) if (k) m.set(k, (m.get(k) || 0) + 1); return m }
  const min = soma('min'), inst = L.filter(g => val(g, 'inst')), tam = inst.reduce((a, g) => a + (+val(g, 'tam') || 0), 0), jog = L.filter(g => JOGADO.includes(estado(g))).length, meus = L.filter(ehMeu).length, rep = L.filter(g => lojasMinhas(g) > 1).length, comH = L.filter(g => val(g, 'min') > 0).length
  const bloco = (t, x, sub, ir) => el(ir ? 'button' : 'div', { class: 'numE', ...(ir ? { onclick: ir, title: 'Ver estes jogos' } : {}) }, el('span', {}, t), el('b', {}, x), el('small', {}, sub || '')), pc = x => pct(x, n), abre = f => estSo ? null : () => irPara(f)
  const P = conta(g => PLATS.filter(p => lv(g).some(l => plats(l).includes(p)))), F = conta(g => lv(g).map(l => l.f)), T = conta(g => lv(g).flatMap(tiposDe)), E = conta(g => [estado(g)]), G = conta(g => [val(g, 'gen') || []].flat()), A = conta(g => val(g, 'ano') ? [Math.floor(val(g, 'ano') / 10) * 10] : [])
  const NT = { meu: 'Seus', gratis: 'Gratuitos', conferir: 'A conferir' }, ord = m => [...m].sort((a, b) => b[1] - a[1]), alto = (k, q) => L.filter(g => +val(g, k) > 0).sort((a, b) => val(b, k) - val(a, k)).slice(0, q)
  const jogos = (l, k, f) => l.map(g => ({ t: g.nome, n: +val(g, k), v: f(val(g, k)), dica: 'Abrir a página do jogo', ir: () => { indo = true; mudaAba('bib'); indo = false; abrirPagina(g.id) } }))
  // Horas por plataforma: a loja diz de onde veio cada hora. As que a pessoa escreveu vão para a plataforma em que ela disse que jogou.
  const H = horasPlat(L)
  s.replaceChildren(el('div', { class: 'topoE' }, el('h2', {}, 'Estatísticas'), filt && el('div', { class: 'filtrosA filaTopo', role: 'group', 'aria-label': 'Quais jogos contar' }, el('span', { class: 'rot' }, 'Contar'), el('button', { 'aria-pressed': String(!estSo), onclick: () => { estSo = false; pintaEst() } }, 'Biblioteca toda'), el('button', { id: 'eFilt', 'aria-pressed': String(estSo), onclick: () => { estSo = true; pintaEst() } }, 'Só os filtros atuais (' + vis.length.toLocaleString('pt-BR') + ')'))),
    el('div', { class: 'eBarra' }, barraPlat(v.p, p => { v.p = p; pintaEst() }, 'e')), el('div', { class: 'eBarra filaDois' }, grupo('Filtrar', '', sl, el('button', { id: 'eFiltros', onclick: () => { B.cfg.painel = !B.cfg.painel; window.estante.salvar(B); pintaEst() } }, 'Filtros'), filt ? el('button', { id: 'eLimpa', onclick: () => { zera(); painel(true); pintaEst() } }, 'Limpar tudo') : '')),
    filt && estSo && !n ? el('p', { class: 'vazioA' }, 'Nenhum jogo da sua biblioteca passa por essa busca e esses filtros.') : '',
    el('div', { class: 'numsE' }, bloco('Jogos', n.toLocaleString('pt-BR'), txt(meus, 'é seu', 'são seus')), bloco('Já jogados', pc(jog), jog.toLocaleString('pt-BR') + ' de ' + n.toLocaleString('pt-BR')), bloco('Horas jogadas', Math.round(min / 60).toLocaleString('pt-BR') + ' h', 'em ' + txt(comH, 'jogo', 'jogos')), L.some(g => expsZ(g).length) ? bloco('Expansões zeradas', L.reduce((a, g) => a + expsZ(g).length, 0).toLocaleString('pt-BR'), 'de ' + txt(L.filter(g => expsZ(g).length).length, 'jogo', 'jogos'), abre(() => { v.fl.exp = 'zer' })) : '', bloco('Instalados', inst.length.toLocaleString('pt-BR'), tam ? tamE(tam) : '', abre(() => { v.pre = 'inst' })), bloco('Repetidos', rep.toLocaleString('pt-BR'), 'seus em mais de uma loja', abre(() => { v.rep = 'rep' }))),
    el('div', { class: 'gradeE' },
      barras('Mais jogados', jogos(alto('min', 10), 'min', tempo), 0, 'As horas vêm das lojas de PC' + (L.some(g => val(g, 'pn')) ? ', do Playnite' : '') + (L.some(g => val(g, 'cta')) ? ' e das contas PlayStation, Xbox e Nintendo' : '') + '.'),
      H.length ? barras('Onde você mais jogou', H, H.reduce((a, x) => a + x.n, 0), 'Pelas horas de jogo em cada plataforma.') : '',
      barras('Por loja', ord(F).map(([k, x]) => ({ t: k, n: x, logo: k, ir: abre(() => { v.loja = k }) })), n, F.size > 1 ? 'Um jogo em duas lojas conta nas duas.' : ''),
      barras('Por plataforma', PLATS.filter(p => P.get(p)).map(p => ({ t: nomePlat(p), n: P.get(p), cls: 'l' + p, ir: abre(() => { v.p = p }) })), n), barras('De onde vieram', ord(T).map(([k, x]) => ({ t: NT[k] || k, n: x, ir: abre(() => { v.tp.add(k) }) })), n),
      ...(L.some(g => estrelasDe(g) != null) ? [barras('Suas notas', GEST.map(t => ({ t, n: L.filter(g => faixaEst(estrelasDe(g)) === t).length, ir: abre(() => { v.fl.nota = 'com'; v.ordem = 'nota' }) })).filter(x => x.n), 0)] : []), barras('Estado de conclusão', Object.keys(EST).map(k => ({ t: EST[k], n: E.get(k) || 0, ir: abre(() => { v.fl.est = k }) })), n), barras('Gêneros mais comuns', ord(G).slice(0, 10).map(([k, x]) => ({ t: k, n: x, ir: abre(() => { v.fl.gen = k }) })), n),
      barras('Década de lançamento', [...A].sort((a, b) => b[0] - a[0]).map(([k, x]) => ({ t: 'Anos ' + k, n: x })), n), barras('Ocupam mais espaço', jogos(alto('tam', 10).filter(g => val(g, 'inst')), 'tam', tamE), 0)))
  limpaTexto(s); for (const e of s.querySelectorAll('.topoE,.gradeE,.eBarra,.gp')) limpaTexto(e); painel(); if (foco && document.getElementById(foco)) document.getElementById(foco).focus({ preventScroll: true })
}
const tamE = b => b >= 1024 * GB ? (b / GB / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' TB' : tamTxt(b)
