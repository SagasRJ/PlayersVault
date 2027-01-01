// Destaque no topo da biblioteca, nos layouts que têm um: o jogo que você está jogando, o último que jogou ou uma sugestão.
const SOLTOS = ['cinema', 'painel', 'mesa', 'revista', 'cyberpunk', 'medieval', 'terminal', 'fliperama', 'cordel', 'cartaz', 'refugio'], ARTE_REAL = ['cinema']
// Cenas: a pasta "cenas" vem do Quick Save e não se mexe nela; aqui só se diz qual layout usa qual. Original, Locadora, Menu lateral, Compacto e Blocos têm destaque, mas o menu de plataformas deles fica no cabeçalho, como sempre.
const CENA = { original: 'cinema', refugio: 'refugio', terminal: 'terminal', revista: 'revista', cyberpunk: 'cyberpunk', medieval: 'medieval', fliperama: 'fliperama', cordel: 'cordel', cartaz: 'cartaz', locadora: 'locadora', painel: 'painel', mesa: 'mesa', lateral: 'vitrine', compacta: 'tabela', blocos: 'colunas' }, temDest = l => SOLTOS.includes(l) || !!CENA[l]
let destId = null, destMotivo = '', trocando = false
// A mesma cena, do mesmo jogo, fica de pé quando chegam horas ou notas: só o texto é refeito, e a animação não repete.
function cenaDe(l, g) {
  const im = CP[g.id] ? '' + CP[g.id] : '', d = el('div', { class: 'cenaN', 'aria-hidden': 'true', 'data-c': [l, g.id, im].join() }); d.innerHTML = Cenas.html(CENA[l], { img: im, nome: g.nome }); const c = d.firstElementChild, i = c.querySelector('img'), k = c.dataset.cena
  // A cena já nasce na forma da capa, para nada pular quando a imagem chega. Capa deitada também aparece inteira; no Terminal, a tela toma a forma dela.
  if (i) { c.classList.add('empe'); c.style.setProperty('--capa', 'url("' + im + '")'); i.addEventListener('error', () => c.classList.remove('empe')); i.addEventListener('load', () => { const p = i.naturalWidth / i.naturalHeight, t = c.querySelector('canvas'); c.classList.toggle('deitada', p >= 1.1); if (k === 'terminal' && p >= 1.1) { c.classList.remove('empe'); c.style.aspectRatio = String(p); if (t) { t.width = 340; t.height = Math.round(340 / p) } } }) }
  // O nome no lugar da capa é medido de novo quando a letra carrega ou a cena muda de tamanho.
  const cabe = () => { if (c.isConnected && c.classList.contains('semcapa')) Cenas.cabe(c) }; new ResizeObserver(cabe).observe(c); document.fonts.addEventListener('loadingdone', cabe, { once: true })
  requestAnimationFrame(() => { if (c.isConnected) Cenas.abre(c).then(() => setTimeout(() => { if (c.classList.contains('aberta')) c.classList.add('pronta') }, 6500)) }); return d
}
async function outroDest() {
  if (trocando) return; trocando = true
  try { const c = $('#destaque .cn'); if (c) { c.classList.remove('pronta'); await Cenas.fecha(c); c.parentElement.dataset.c = '' } $('#destaque').dataset.k = ''; escolheDest(true); pintaDest(); pedeDest() } finally { trocando = false }
}
function escolheDest(outro) {
  const at = destId && B.jogos.find(g => g.id === destId); if (at && !outro && naEstante(at) && !(at.x && at.x.oculto)) return at
  const J = meusJogos().filter(g => !(g.x && g.x.oculto)), rec = (a, b) => (val(b, 'ult') || '').localeCompare(val(a, 'ult') || ''); let g = null
  if (!outro) { g = J.filter(g => estado(g) === 'jogando').sort(rec)[0] || J.filter(g => val(g, 'ult') && !['zerado', 'completo', 'largado'].includes(estado(g))).sort(rec)[0]; destMotivo = 'Continue de onde parou' }
  if (!g) { const p = J.filter(g => ehMeu(g) && estado(g) === 'nao' && CP[g.id] && g.id !== destId), i = p.filter(g => val(g, 'inst')), l = i.length > 4 && Math.random() < .5 ? i : p.length ? p : J; g = l[Math.floor(Math.random() * l.length)]; destMotivo = 'Que tal este?' }
  destId = g ? g.id : null; return g
}
// A imagem larga do jogo. Enquanto ela é procurada, a capa desfocada; se não existir ou não abrir, a capa inteira. O desenho do layout só aparece em jogo sem capa nenhuma.
function artePara(cena, g, m) {
  const cp = CP[g.id] && '' + CP[g.id], img = (u, cls, erro) => { const i = el('img', { alt: '', draggable: false, class: cls, onerror: () => { i.remove(); if (erro) erro() } }); i.src = u; return i }
  const capa = inteira => { if (!cp || !cena.isConnected && cena.children.length) return; cena.replaceChildren(img(cp, 'aFundo'), ...(inteira ? [img(cp, 'aCapa')] : [])) }
  capa(g.id in MD && !(m && m.hero)); if (m && m.hero) { const h = img(urlFoto(m.hero), 'aLarga', () => capa(true)); cena.append(h) }
}
function pintaDest() {
  const s = $('#destaque'), l = Skin.layout(), fora = !temDest(l) || aba !== 'bib' || !!v.q || v.s !== 'todos' || v.loja || v.tp.size || v.rep || v.pre !== 'tudo' || Object.values(v.fl).some(Boolean) || !B.jogos.length, bt = $('#bDest'), some = fora || B.cfg.semDestaque; bt.hidden = !!fora; bt.setAttribute('aria-expanded', String(!some)); bt.title = some ? 'Mostrar a sugestão de jogo' : 'Esconder a sugestão de jogo'; bt.setAttribute('aria-label', bt.title); s.hidden = !!some; if (some) return
  const g = escolheDest(); if (!g) { s.hidden = true; return } const m = MD[g.id], min = +val(g, 'min') || 0, al = lojaInst(g).filter(a => !CONSOLE.includes(a.f)), pr = principal(al), chave = [l, g.id, !!(m && m.hero), min, val(g, 'ult'), val(g, 'inst'), CP[g.id], val(g, 'com'), val(g, 'crit'), notasCons(g).map(n => n.v).join(), destMotivo, B.jogos.length].join(); if (s.dataset.k === chave && l !== 'painel') return; s.dataset.k = chave
  const foco = s.contains(document.activeElement) && document.activeElement.dataset.d, cena = el('div', { class: 'cena', 'aria-hidden': 'true' }); if (ARTE_REAL.includes(l)) artePara(cena, g, m)
  const com = val(g, 'com'), mc = val(g, 'crit'), nums = [min > 0 ? [tempo(min), 'jogadas'] : com && [com + '%', 'de avaliações positivas na Steam'], ...(min > 0 || com ? [] : notasCons(g).slice(0, 1).map(n => [n.v, 'de 5 estrelas ' + n.o])), mc && [String(mc), 'no Metacritic', 'mc']].filter(Boolean); if (!nums.length && val(g, 'ano')) nums.push([String(val(g, 'ano')), 'ano de lançamento'])
  const E = conta => PLATS.filter(temPlat).map(p => ({ t: nomePlat(p), n: conta(p), cls: 'l' + p, ir: () => { v.p = p; topo() } }))
  const texto = el('div', { class: 'dTexto' }, el('span', { class: 'dRot' }, destMotivo), el('h2', { class: g.nome.length > 44 ? 'longo2' : g.nome.length > 22 ? 'longo' : '' }, g.nome), el('p', { class: 'dSub' }, [lojasTxt(g), val(g, 'ult') && 'última vez ' + quando(val(g, 'ult')).replace(/^há/, 'há')].filter(Boolean).join(' · ')), !!nums.length && el('div', { class: 'dNums' + (nums.length > 1 ? ' dois' : '') }, ...nums.map(n => el('div', { class: 'dNum' + (n[2] ? ' ' + n[2] : '') }, el('b', {}, n[0]), ' ', el('small', {}, n[1])))),
    l === 'cordel' && el('p', { class: 'verso' }, 'Quem tem estante bem cheia\nnunca fica sem jogar:\nescolha logo uma história,\nque ela vai lhe esperar.'),
    el('div', { class: 'dBots' }, pr && el('button', { class: 'forte', 'data-d': 'abre', onclick: () => abrirNa(g, pr) }, nomeAcao(pr, g)), el('button', { class: pr ? '' : 'forte', 'data-d': 'pag', onclick: () => abrirPagina(g.id) }, 'Abrir página'), el('button', { 'data-d': 'outro', onclick: outroDest }, 'Sugerir outro')))
  const J = l === 'painel' ? meusJogos().filter(g => !(g.x && g.x.oculto)) : [], ult = J.filter(g => val(g, 'ult')).sort((a, b) => val(b, 'ult').localeCompare(val(a, 'ult'))).slice(0, 5), mais = J.filter(g => +val(g, 'com') > 0 && ehMeu(g) && estado(g) === 'nao').sort((a, b) => val(b, 'com') - val(a, 'com')).slice(0, 5)
  const lista = (t, L, f) => ({ t, L, f }), rec = ult.length >= 3 ? lista('Jogados por último', ult, g => quando(val(g, 'ult'))) : lista('Bem avaliados que você não jogou', mais, g => val(g, 'com') + '%')
  const chC = CENA[l] && [l, g.id, CP[g.id] ? '' + CP[g.id] : ''].join(), blocoV = chC && s.querySelector('.dBloco'), fica = !!blocoV && (blocoV.querySelector('.cenaN') || { dataset: {} }).dataset.c === chC
  if (fica) { blocoV.querySelector('.dTexto').replaceWith(texto); while (blocoV.nextSibling) blocoV.nextSibling.remove() } else s.replaceChildren(el('div', { class: 'dBloco' + (chC ? ' comCn' : '') }, !chC || l === 'cyberpunk' ? cena : '', chC ? cenaDe(l, g) : '', texto))
  s.append(...(l === 'painel' ? [el('div', { class: 'dBarras' }, barras('A sua biblioteca', E(p => J.filter(g => lv(g).some(l => plats(l).includes(p))).length), J.length), barras('Como você está jogando', ['jogando', 'zerado', 'completo', 'nao'].map(k => ({ t: EST[k], n: J.filter(g => estado(g) === k).length, ir: () => { v.fl.est = k; topo() } })).filter(x => x.n), J.length)), el('div', { class: 'dBarras' }, el('section', { class: 'cartaoE' }, el('h3', {}, rec.t), el('ul', { class: 'contasP' }, ...rec.L.map(g => el('li', {}, el('button', { class: 'dLinha', onclick: () => abrirPagina(g.id) }, el('span', {}, g.nome), el('small', {}, rec.f(g))))))))] : []))
  if (l === 'refugio') { const n = meusJogos().filter(g => !(g.x && g.x.oculto)).length.toLocaleString('pt-BR'), F = [['Guarde hoje, jogue amanhã', 'Estoque do abrigo: ' + n + ' jogos'], ['Lá fora, só poeira', 'Aqui dentro, ' + n + ' jogos'], ['Reserva de diversão', n + ' jogos, sem prazo de validade'], ['Mantenha o controle', 'De preferência, carregado']], f = F[g.nome.length % F.length]; s.append(el('aside', { class: 'poster', 'aria-hidden': 'true' }, el('img', { src: 'arte/abrigo-cartaz.svg', alt: '', draggable: false }), el('b', {}, f[0]), el('small', {}, f[1]))) }
  for (const x of s.querySelectorAll('.dTexto,.dNums,.dBloco,.dBots,.cartaoE')) limpaTexto(x); limpaTexto(s); if (foco) s.querySelector('[data-d=' + foco + ']')?.focus({ preventScroll: true }); pedeDest()
}
// Só pede a imagem grande quando o layout usa a do próprio jogo.
let notaPedida = null
function pedeDest() { const id = destId; if (id && id !== notaPedida) { notaPedida = id; window.estante.capas('notas', id) } if (!id || !ARTE_REAL.includes(Skin.layout()) || id in MD) return; window.estante.capas('midia', id).then(m => { MD[id] = m || null; if (!m) setTimeout(() => { delete MD[id] }, 6e4); if (id === destId) { $('#destaque').dataset.k = ''; pintaDest() } }) }
function moldaLayout() { const solto = SOLTOS.includes(Skin.layout()), nav = $('#plat'), alvo = solto ? $('#frente') : $('header'); document.body.classList.toggle('solto', solto); $('#frente').classList.toggle('solto', solto); $('#frente').classList.toggle('comDest', temDest(Skin.layout())); if (nav.parentElement !== alvo) alvo.append(nav); if (B) { ordenaAbas(); pintaDest() } }
$('#bDest').addEventListener('click', () => { B.cfg.semDestaque = !B.cfg.semDestaque; window.estante.salvar(B); pintaDest(); medir() })
