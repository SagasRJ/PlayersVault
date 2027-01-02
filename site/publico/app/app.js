const $ = s => document.querySelector(s), N = window.Nucleo
const el = (t, p = {}, ...f) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v) } e.append(...f.filter(x => x != null && x !== false)); return e }
const LIC = { meu: 'Meu', essential: 'PS Plus Essential', extra: 'PS Plus Extra', assinatura: 'Outra assinatura', gratis: 'Gratuito', conferir: 'Conferir' }
// Nome do serviço quando o jogo não é seu: PlayStation [PS Plus Essential], Ubisoft [Ubisoft+]...
const servico = l => l.lic === 'assinatura' ? ({ Ubisoft: 'Ubisoft+', 'Battle.net': 'Game Pass', Microsoft: 'Game Pass', Xbox: 'Game Pass', EA: 'EA Play', Nintendo: 'Nintendo Switch Online', Amazon: 'Amazon Luna' }[l.f] || 'Assinatura') : LIC[l.lic]
// Respostas possíveis para "de onde veio?", conforme a loja.
// Assinatura que vem dentro de outra: o Ubisoft+ Classics vem no Game Pass Ultimate, e o EA Play, no Ultimate e no de PC. O jogo leva as duas etiquetas.
// Os planos de cima (Ubisoft+ Premium e EA Play Pro) não vêm no Game Pass: o que só existe neles fica com uma etiqueta só.
let UBIP = new Set()
const noGP = l => l.lic === 'assinatura' && (l.f === 'Ubisoft' ? UBIP.has(A.raizDe(l.t)) : l.f === 'EA' && (/Game Pass/.test(l.o || '') || !ixA || !!((A.naAss(ixA, [l.t]) || {}).p || []).find(x => /^gp-(ult|pc)$/.test(x.s) && !x.vem)))
const servicos = l => noGP(l) ? [servico(l), 'Game Pass'] : [servico(l)]
const opLic = l => [['meu', 'É meu'], ...(l.f === 'PlayStation' ? [['essential', 'Veio do PS Plus Essential'], ['extra', 'Veio do PS Plus Extra']] : [['assinatura', 'Veio ' + (s => s === 'Assinatura' ? 'de uma assinatura' : 'do ' + s)(servico({ f: l.f, lic: 'assinatura' }))]]), ['gratis', 'É gratuito'], ['conferir', 'Não sei (deixar em Conferir)']]
const tipoDe = l => ['meu', 'gratis', 'conferir'].includes(l.lic) ? l.lic : servico(l), tiposDe = l => ['meu', 'gratis', 'conferir'].includes(l.lic) ? [l.lic] : servicos(l), licMinha = l => l.lic === 'meu' || l.lic === 'gratis', ehMeu = g => lv(g).some(licMinha)
const lojasTxt = g => [...new Set(lv(g).map(l => l.f))].map(f => { const ls = lv(g).filter(l => l.f === f), so2 = ls.every(l => l.c.length === 1 && l.c[0] === 'Switch 2') ? ' (Switch 2)' : ''; return ls.some(l => l.lic === 'meu') ? f + so2 : f + so2 + ' [' + [...new Set(ls.flatMap(servicos))].join(', ') + ']' }).join(', ')
// Logos das lojas embaixo do título (ou os nomes, se você preferir em Configurações).
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const semLogo = new Set(['Mídia física', 'Outra'])
function logoEl(f, dica) { if (semLogo.has(f)) return el('span', {}, f); const s = el('span', { class: 'lg', title: '', 'data-dica': dica || f }), i = el('img', { alt: f, draggable: false, onerror: () => { semLogo.add(f); setTimeout(() => semLogo.delete(f), 6e4); s.replaceWith(el('span', {}, f)) } }); i.src = logoUrl(f); s.append(i); return s }
const lojasEl = g => B.cfg.lojaTexto ? [lojasTxt(g)] : [el('span', { class: 'lgs' }, ...[...new Set(lv(g).map(l => l.f))].flatMap(f => { const ls = lv(g).filter(l => l.f === f), sv = [ls.every(l => l.c.length === 1 && l.c[0] === 'Switch 2') && 'Switch 2', !ls.some(l => l.lic === 'meu') && [...new Set(ls.flatMap(servicos))].join(', ')].filter(Boolean).join(', '); return [logoEl(f, sv ? f + ': ' + sv : f), sv && el('em', {}, sv)].filter(Boolean) }))]
const CONS = ['PC', 'PS3', 'PS4', 'PS5', 'Switch', 'Switch 2', 'Xbox', 'Xbox Series']
const platDe = c => c === 'PC' ? 'PC' : c.startsWith('PS') ? 'PlayStation' : c.startsWith('Xbox') ? 'Xbox' : 'Nintendo'
// Aparelhos que você marcou em "O que você tem". O PS5 roda tudo do PS4, o Switch 2 roda tudo do Switch e o Series X|S roda tudo do Xbox One; o contrário não vale. Jogo de PS3 só roda no PS3.
const APAR = ['PC', 'PS5', 'PS4', 'PS3', 'Xbox Series', 'Xbox', 'Switch 2', 'Switch'], PLATS = ['PC', 'PlayStation', 'Xbox', 'Nintendo']
const RODA = { PS4: ['PS4', 'PS5'], Switch: ['Switch', 'Switch 2'], Xbox: ['Xbox', 'Xbox Series'] }, TRAZ = { PS5: 'PS4', 'Switch 2': 'Switch', 'Xbox Series': 'Xbox' }, NOVO = { PS4: 'PS5', Switch: 'Switch 2', Xbox: 'Xbox Series' }, juntaTem = sel => { for (const k in TRAZ) if (sel.has(k)) sel.add(TRAZ[k]); return sel }, temC = c => { const t = B.cfg.tem; return !t || (RODA[c] || [c]).some(x => t.includes(x)) }
const lv = g => B.cfg.tem ? g.l.filter(l => l.c.some(temC)) : g.l, naEstante = g => lv(g).length > 0, meusJogos = () => B.jogos.filter(naEstante)
const daPlat = p => APAR.filter(x => platDe(x) === p), temPlat = p => !B.cfg.tem || daPlat(p).some(x => B.cfg.tem.includes(x))
// Nome curto, para onde o comprido não cabe (celular e barra do lado).
const curtoPlat = p => p === 'Outros' ? p : nomePlat(p).replace('Nintendo ', '').replace(/^Xbox .*/, 'Xbox').replace(/^PlayStation (.)$/, 'PS$1')
const nomePlat = p => { const t = B.cfg.tem; if (!t || p === 'PC' || !PLATS.includes(p)) return p; if (p === 'Xbox') return t.includes('Xbox Series') ? 'Xbox Series X|S' : 'Xbox One'; if (p === 'Nintendo') return t.includes('Switch 2') ? 'Nintendo Switch 2' : 'Nintendo Switch'; const m = daPlat(p).filter(x => t.includes(x)); return m.includes('PS3') && m.length > 1 ? 'PlayStation' : 'PlayStation ' + (m[0] || '').slice(2) }
// Quem marcou "PlayStation" antes de haver modelos continua vendo tudo o que via.
function modelosPS() {
  // Quem já tinha marcado "Xbox", antes de existirem as duas gerações, continua vendo tudo.
  if (B.cfg.tem) { const s = new Set(B.cfg.tem); if (!B.cfg.xbGer && s.has('Xbox')) s.add('Xbox Series'); juntaTem(s); if (s.size !== B.cfg.tem.length) { B.cfg.tem = B.cfg.tem.includes('PlayStation') ? [...s] : APAR.filter(x => s.has(x)); window.estante.salvar(B) } } B.cfg.xbGer = 1
  const t = B.cfg.tem; if (!t || !t.includes('PlayStation')) return; const so3 = B.jogos.some(g => g.l.some(l => l.c.length && l.c.every(c => c === 'PS3'))); B.cfg.tem = APAR.filter(x => t.includes(x) || x === 'PS5' || x === 'PS4' || (x === 'PS3' && so3)); window.estante.salvar(B) }
const consPadrao = f => f === 'PlayStation' ? 'PS5' : f === 'Nintendo' ? 'Switch' : f === 'Xbox' ? 'Xbox' : 'PC', aparDe = f => CONSOLE.includes(f) ? f : 'PC'
const plats = l => [...new Set(l.c.filter(temC).map(platDe))]
const hoje = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-') }
const br = s => s ? s.split('-').reverse().join('/') : ''
const copia = x => JSON.parse(JSON.stringify(x))
let semTipo = [], CP = {}, D = {}, B, FT, v = { q: '', p: 'Tudo', s: 'todos', pre: 'tudo', fl: {}, tp: new Set(), soFora: false, rep: '', loja: '', ordem: 'nome' }, vis = [], soX = [], fila = [], ate = 0, antes = null, buscando = false

// O registro de um jogo. Se ele ainda não existe (veio da aba Assinaturas), entra em B.fora na hora em que a pessoa muda algo.
function garante(g) {
  const j = achaJ(g.id); if (j || !g.novo) return j || g; const { novo: _, img, ...limpo } = g; B.fora = [...(B.fora || []), limpo]
  if (img) window.estante.fora('capa', { t: g.nome, img }).then(() => setTimeout(() => window.estante.capas('denovo', g.id), 600)); return limpo
}
async function gravar(msg) { N.juntaFora(B, anoLido); N.semDobra(B); try { await window.estante.salvar(B); if (msg) avisar(msg, true) } catch (e) { avisar('Não consegui salvar: ' + e.message) } pintar(); if (aba === 'ass') { const y = scrollY; pintaAss(); scrollTo(0, y) } }
function mudar(f, msg) { antes = copia(B); f(); return gravar(msg) }
let tAviso; const cxAviso = $('#aviso')
function avisar(t, desfaz) { const a = cxAviso; [...document.querySelectorAll('dialog[open]')].concat($('#edit').open ? $('#edit') : []).concat(document.querySelector('dialog[open]') ? [] : document.body).pop().append(a); a.replaceChildren(t); if (desfaz && antes) a.append(el('button', { onclick: async () => { B = antes; antes = null; await gravar(); avisar('Desfeito') } }, 'Desfazer')); a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => a.hidden = true, 6000) }

const anoLido = g => (D[g.id] || {}).ano // ano que o app leu, para não confundir original com remake
const EST = { nao: 'Não jogado', quero: 'Pretendo jogar', jogando: 'Jogando', pausa: 'Em pausa', jogado: 'Jogado', zerado: 'Zerado', completo: '100% completo', largado: 'Abandonado' }
// O que você escreveu vale mais do que o que veio das lojas. x = seus dados, D = dados lidos.
const val = (g, k) => { const m = g.x && g.x[k]; return m !== undefined && m !== '' && m !== null ? m : (D[g.id] || {})[k] }
const estado = g => (g.x && g.x.est) || (val(g, 'min') > 0 ? 'jogado' : 'nao')
// "Jogado" não se escolhe mais. O app ainda usa por dentro para quem tem horas e nenhum estado; e quem já tinha marcado não perde a marca até escolher outra.
const estOps = g => Object.entries(EST).filter(([k]) => k !== 'jogado' || estado(g) === 'jogado').map(([k, t]) => [k, k === 'jogado' && !(g.x && g.x.est) ? 'Sem estado' : t])
const adicao = g => { const a = (D[g.id] || {}).add; return a && (!g.add || a < g.add) ? a : g.add || '' }
const atividade = g => [val(g, 'ult') || '', adicao(g), g.mod || ''].sort().pop()
const poe = (g, k, y) => { g.x = g.x || {}; if (y === undefined || y === '' || y === null || y === false || (Array.isArray(y) && !y.length)) delete g.x[k]; else g.x[k] = y; g.mod = new Date().toISOString() }
const dias = d => (Date.now() - new Date(d)) / 864e5, tempo = m => m >= 60 ? Math.round(m / 60).toLocaleString('pt-BR') + ' h' : m + ' min', quando = d => { const n = dias(d); return n < 1 ? 'hoje' : n < 2 ? 'ontem' : n < 30 ? 'há ' + Math.floor(n) + ' dias' : new Date(d).toLocaleDateString('pt-BR') }
const FNOTA = [['90', 'Excelente (90 a 100)', n => n >= 90], ['75', 'Boa (75 a 89)', n => n >= 75 && n < 90], ['50', 'Média (50 a 74)', n => n >= 50 && n < 75], ['0', 'Baixa (menos de 50)', n => n < 50], ['sem', 'Sem avaliação', null]]
const FDATA = [['1', 'Nas últimas 24 horas', 1], ['7', 'Nos últimos 7 dias', 7], ['30', 'Nos últimos 30 dias', 30], ['180', 'Nos últimos 6 meses', 180], ['365', 'No último ano', 365], ['mais', 'Há mais de um ano', null], ['nunca', 'Nunca', null]]
const GB = 1073741824, FTAM = [['nao', 'Não instalado'], ['1', 'Até 1 GB', 0, GB], ['10', '1 a 10 GB', GB, 10 * GB], ['40', '10 a 40 GB', 10 * GB, 40 * GB], ['100', '40 a 100 GB', 40 * GB, 100 * GB], ['mil', 'Mais de 100 GB', 100 * GB, 1e99], ['sem', 'Instalado, tamanho desconhecido']]
const porNota = k => ({ op: () => FNOTA, ok: (g, y) => { const n = val(g, k), f = FNOTA.find(x => x[0] === y); return y === 'sem' ? n == null : n != null && f[2](+n) } })
const porData = (f, nunca) => ({ op: () => FDATA.filter(x => nunca || x[0] !== 'nunca'), ok: (g, y) => { const d = f(g); if (!d) return y === 'nunca'; const n = dias(d), l = FDATA.find(x => x[0] === y); return y === 'mais' ? n > 365 : !!l[2] && n <= l[2] } })
const porValor = (f, min = 1) => ({ op: () => { const c = new Map(); for (const g of meusJogos()) for (const y of [f(g)].flat()) if (y) c.set(String(y), (c.get(String(y)) || 0) + 1); return [...c].filter(x => x[1] >= min).sort((a, b) => ORDN(a[0], b[0])).map(([y, n]) => [y, y + ' (' + n + ')']) }, ok: (g, y) => [f(g)].flat().map(String).includes(y) })
const FILTROS = {
  cat: ['Categoria', porValor(g => (g.x && g.x.cats) || [])], gen: ['Gênero', porValor(g => val(g, 'gen') || [], 3)], ano: ['Ano de lançamento', porValor(g => val(g, 'ano'))],
  tam: ['Tamanho da instalação', { op: () => FTAM, ok: (g, y) => { const i = val(g, 'inst'), t = val(g, 'tam') || 0, f = FTAM.find(x => x[0] === y); return y === 'nao' ? !i : y === 'sem' ? i && !t : i && t > f[2] && t <= f[3] } }],
  est: ['Estado de conclusão', { op: () => Object.entries(EST), ok: (g, y) => [y].flat().includes(estado(g)) }], serie: ['Série', porValor(g => val(g, 'serie'))], pub: ['Distribuidora', porValor(g => val(g, 'pub'))], dev: ['Desenvolvedora', porValor(g => val(g, 'dev'))], regiao: ['Região', porValor(g => val(g, 'regiao'))],
  fonte: ['Fonte', porValor(g => [...new Set(lv(g).map(l => l.f))])], cls: ['Classificação indicativa', porValor(g => val(g, 'cls'))], versao: ['Versão', { texto: true, ok: (g, y) => String(val(g, 'versao') || '').toLowerCase().includes(y.toLowerCase()) }],
  nota: ['Sua nota, em estrelas', { op: () => FEST, ok: (g, y) => filtroEst.ok(g, y) }], com: ['Avaliações na Steam', porNota('com')], crit: ['Nota no Metacritic', porNota('crit')],
  ult: ['Última sessão', porData(g => val(g, 'ult'), true)], ativ: ['Atividade recente', porData(atividade)], add: ['Data de adição', porData(adicao)], mod: ['Data de modificação', porData(g => g.mod, true)] }
const PRE = { tudo: ['Todos', () => true], fav: ['Favoritos', g => g.x && g.x.fav], mais: ['Mais jogados', g => val(g, 'min') > 0], rec: ['Jogados recentemente', g => !!val(g, 'ult')], inst: ['Instalados', g => val(g, 'inst')], oculto: ['Ocultos', g => g.x && g.x.oculto] }
const visivel = g => v.pre === 'oculto' || v.q || !(g.x && g.x.oculto)

// O jogo passa se UMA mesma licença atende plataforma, loja e situação.
const serve = (l, s = v.s, p = v.p) => (p === 'Tudo' || plats(l).includes(p)) && (!v.loja || l.f === v.loja) && (s === 'todos' || (s === 'novos' ? !!l.novo : l.lic === s))
// Comprado na Steam ou na Epic, o jogo da Ubisoft e o da Rockstar também aparecem no programa delas: é uma compra só. Battle.net e EA vendem cópias separadas.
const lojasMinhas = g => { const s = new Set(lv(g).filter(licMinha).map(l => l.f)); if (s.has('Steam') || s.has('Epic')) { s.delete('Ubisoft'); s.delete('Rockstar') } return s.size }
// Está no PC, não é seu em loja nenhuma e veio de um serviço (ou ninguém sabe de onde: fica para conferir).
const instServ = g => !ehMeu(g) && ((D[g.id] || {}).alvos || []).some(a => a.inst && lv(g).some(l => l.f === a.f && !['meu', 'gratis'].includes(l.lic)))
// Saiu da assinatura e continua ocupando espaço. Só se afirma com a lista do serviço lida há pouco (Xbox e EA) ou com a conta da Ubisoft, e nunca do que é da pessoa.
const SAIU = new Map(), saiuServ = g => { if (!instServ(g)) return ''; const at = new Set(D[g.id].alvos.filter(a => a.inst).map(a => a.f)), l = lv(g).find(l => at.has(l.f) && l.lic === 'assinatura' && (l.sumiu || (SAIU.get(l.f) || new Set()).has(N.chave(l.t)))); return l ? servico(l) : '' }
const doPara = s => (/^(Assinatura|Nintendo)/.test(s) ? 'da ' : 'do ') + s
function avisaSaiu() {
  const l = B.jogos.filter(g => saiuServ(g)), ja = new Set(B.cfg.avSaiu || []), nov = l.filter(g => !ja.has(g.id)); B.cfg.avSaiu = l.map(g => g.id); if (!B.cfg.avSaiu.length) delete B.cfg.avSaiu
  if (nov.length) avisar(nov.length === 1 ? nov[0].nome + ' saiu ' + doPara(saiuServ(nov[0])) + ' e continua instalado' : nov.length + ' jogos saíram da assinatura e continuam instalados. Em Instalados, eles têm a etiqueta Saiu'); return nov.length || ja.size !== l.length
}
const REP = { saiu: ['Saíram da assinatura e continuam instalados', g => !!saiuServ(g), 'fora da assinatura'], rep: ['Só os seus repetidos em mais de uma loja', g => lojasMinhas(g) > 1, 'repetidos'], uma: ['Só os seus que estão em uma loja só', g => lojasMinhas(g) === 1, 'em uma loja só'], inst: ['Só os instalados por serviço, que não são seus', instServ, 'instalados por serviço'] }
// Dois jeitos de combinar o que está marcado, à escolha na chavinha do filtro:
// somar (padrão) = aparece quem for de QUALQUER tipo marcado; cruzar = só quem for de TODOS ao mesmo tempo.
const cruza = () => !!(B && B.cfg.cruza)
// Somando, o serviço "pai" vale por todos os planos dele: marcar o pai marca os filhos e tirar um filho deixa os outros.
function marcaArvore(tem, k, liga, pai, filhos) {
  const s = new Set(tem); if (cruza() || !pai) { liga ? s.add(k) : s.delete(k); return s }
  if (k === pai) { for (const f of filhos) s.delete(f); liga ? s.add(pai) : s.delete(pai) } else if (liga) { s.add(k); if (filhos.every(f => s.has(f))) { for (const f of filhos) s.delete(f); s.add(pai) } } else { if (s.delete(pai)) for (const f of filhos) s.add(f); s.delete(k) }
  return s
}
function chaveModo(muda, grupos) {
  const poe = x => { if (x === cruza()) return; B.cfg.cruza = x; if (!x) { if (v.tp.has('serv')) for (const t of [...v.tp]) if (!['meu', 'serv', 'gratis', 'conferir'].includes(t)) v.tp.delete(t); va.p = va.p.filter(k => servDe(k) === k || !va.p.includes(servDe(k))) } window.estante.salvar(B); muda() }
  return [el('div', { class: 'modoF' }, el('span', { class: cruza() ? '' : 'on', onclick: () => poe(false) }, 'Somar'), el('button', { role: 'switch', class: 'chave', 'data-t': 'modo', 'aria-checked': String(cruza()), 'aria-label': 'Cruzar em vez de somar', onclick: () => poe(!cruza()) }, el('i', {})), el('span', { class: cruza() ? 'on' : '', onclick: () => poe(true) }, 'Cruzar')),
    el('p', { class: 'dicaT' }, cruza() ? 'Só aparece quem atende a tudo que está marcado ao mesmo tempo.' : grupos ? 'Em cada grupo, aparece quem for de qualquer um dos marcados.' : 'Aparece quem for de qualquer um dos marcados.')]
}
const ehServ = l => !['meu', 'gratis', 'conferir'].includes(l.lic), casaTipo = (l, t) => t === 'serv' ? ehServ(l) : t === 'meu' ? licMinha(l) : tiposDe(l).includes(t)
const naPlat = l => v.p === 'Tudo' || plats(l).includes(v.p)
const passaTipo = (g, tp = v.tp) => !tp.size || (!cruza() ? lv(g).some(l => naPlat(l) && (!v.loja || l.f === v.loja) && [...tp].some(t => casaTipo(l, t))) : [...tp].every(t => lv(g).some(l => naPlat(l) && casaTipo(l, t))) && (!v.loja || lv(g).some(l => l.f === v.loja && naPlat(l) && [...tp].some(t => casaTipo(l, t)))))
const passaRep = g => !v.rep || REP[v.rep][1](g)
const soFora = () => v.soFora && v.tp.size && !v.tp.has('meu')
const guardados = q => { const p = palavras(q); return B.jogos.filter(g => !naEstante(g) && acha(p, g.nome, ...g.l.map(l => l.t))) }
// Um comparador só, reaproveitado: montar um a cada comparação deixava a troca de aba lenta em bibliotecas grandes.
const ORDN = new Intl.Collator('pt-BR', { numeric: true }).compare
function filtrar() {
  const pal = palavras(v.q), achou = new Map(), casa = g => { const n = acha(pal, g.nome, ...g.l.map(l => l.t)) || (pal.length && expsBib(g, pal).length ? .5 : 0); achou.set(g.id, n); return n }
  const fl = Object.entries(v.fl).filter(([, y]) => y); const buscaOk = meusJogos().filter(g => visivel(g) && casa(g) && PRE[v.pre][1](g) && fl.every(([k, y]) => FILTROS[k][1].ok(g, y)))
  semTipo = buscaOk.filter(g => lv(g).some(l => serve(l, v.s === 'conferir' ? 'todos' : v.s))); vis = semTipo.filter(g => lv(g).some(l => serve(l)) && passaRep(g) && passaTipo(g) && !(soFora() && ehMeu(g)))
  const nome = g => g.nome.replace(/^(the|a|an) /i, ''), por = (a, b) => ORDN(nome(a), nome(b))
  const rep = lojasMinhas, nov = g => lv(g).map(l => l.novo || '').sort().pop()
  const ord = v.pre === 'mais' ? 'min' : v.pre === 'rec' ? 'ult' : v.ordem
  const n = (g, k) => k === 'conq' ? pctDe(g) : k === 'add' ? new Date(adicao(g) || 0).getTime() : k === 'ult' ? new Date(val(g, 'ult') || 0).getTime() : +(val(g, k) ?? -1)
  vis.sort(['min', 'ult', 'com', 'crit', 'ano', 'add', 'nota', 'conq'].includes(ord) ? (a, b) => n(b, ord) - n(a, ord) || por(a, b) : v.ordem === 'rep' ? (a, b) => rep(b) - rep(a) || por(a, b) : v.ordem === 'novo' ? (a, b) => nov(b).localeCompare(nov(a)) || por(a, b) : por)
  if (pal.length) vis.sort((a, b) => achou.get(b.id) - achou.get(a.id)) // quem só casou pela sigla ou pelo número vai para o fim
  // Só a expansão tem o nome procurado: ela aparece sozinha, sem o jogo.
  soX = pal.length ? vis.filter(g => achou.get(g.id) === .5) : []; if (soX.length) vis = vis.filter(g => achou.get(g.id) !== .5)
}
// Capa: imagem guardada no PC ou, sem ela, o nome sobre a cor da plataforma.
// Capa deitada, quadrada ou comprida demais aparece inteira, com a própria arte desfocada no espaço que sobra. Vale para toda capa do app, de qualquer origem.
const cabe = (r, R) => Math.min(r / R, R / r) >= .8
document.addEventListener('load', e => {
  const i = e.target; if (!(i instanceof HTMLImageElement) || !i.naturalWidth || !i.closest('.capa,.fI,.cqL')) return
  const t = !cabe(i.naturalWidth / i.naturalHeight, i.clientHeight ? i.clientWidth / i.clientHeight : 2 / 3), c = i.parentElement, v = c.querySelector(':scope>.arteF'); i.classList.toggle('inteira', t); if (t && c.dataset.id) window.estante.capas('deitada', c.dataset.id)
  const larga = t && i.naturalWidth > i.naturalHeight * 1.2; nm = c.querySelector(':scope>.arteN'); if (nm) nm.remove(); if (larga && c.dataset.n && !c.classList.contains('lgC') && c.clientWidth > 80) c.append(el('b', { class: 'arteN', 'aria-hidden': 'true' }, c.dataset.n))
  if (!t || !c.classList.contains('capa')) { if (v) v.remove(); return } const f = v || el('i', { class: 'arteF', 'aria-hidden': 'true' }); f.style.backgroundImage = 'url("' + i.src.replace(/"/g, '%22') + '")'; if (!v) i.before(f)
}, true)
// Capa que não abriu: volta o nome e pede outra. No Windows as capas ficam no PC; no site elas vêm das lojas e podem sair do ar.
document.addEventListener('error', e => { const i = e.target, c = i instanceof HTMLImageElement && !i.classList.contains('arteF') && i.parentElement; if (!c || !c.matches('.capa[data-id]') || !c.dataset.id) return; const g = achaJ(c.dataset.id); i.remove(); if (g && !c.querySelector('span')) c.append(el('span', {}, g.nome)); window.estante.capas('falhou', c.dataset.id) }, true)
function capa(g) {
  const p = g.fora ? N.fam(g.fora.con) || 'PC' : PLATS.find(p => lv(g).some(l => plats(l).includes(p))), d = el('div', { class: 'capa l' + p, 'data-id': g.id, 'data-n': g.nome })
  if (CP[g.id]) d.append(el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy', decoding: 'async', draggable: false })); else d.append(el('span', {}, g.nome)); return d
}
function alvo(li, g) {
  li.tabIndex = 0; li.dataset.j = g.id; li.addEventListener('keydown', e => { if (e.target !== li) return; if (e.key === 'F3') { e.preventDefault(); ficha(g.id) } else if (e.key === 'Delete') { e.preventDefault(); remover(g) } })
  li.addEventListener('pointerdown', () => li.focus({ preventScroll: true })); li.addEventListener('contextmenu', e => { e.preventDefault(); const r = li.getBoundingClientRect(); menu(g, e.clientX || r.left + 30, e.clientY || r.top + 30, li) })
}
const fechaMenu = () => { $('#menu').hidden = true; $('#menu').className = '' }
const IC = { desejo: 'M8 13.800C3 10 1.500 7.800 1.500 5.500a3.200 3.200 0 0 1 6.500-1 3.200 3.200 0 0 1 6.500 1c0 2.300-1.500 4.500-6.500 8.300z', preco: 'M2 2.500h5.500l6.500 6.500-5.500 5.500-6.500-6.500zM5 5.500h.010', atual: 'M13.700 8.200A5.700 5.700 0 1 1 11.900 4M13.900 1.600v3.400h-3.400', tudo: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z', pc: 'M1.500 2.500h13v8.500h-13zM5.500 14h5M8 11v3', controle: 'M4.500 4h7a3.500 3.500 0 0 1 3.400 2.800l.6 3.400a1.900 1.900 0 0 1-3.300 1.600L10.500 10.200h-5l-1.700 1.600A1.900 1.900 0 0 1 .5 10.200l.6-3.400A3.500 3.500 0 0 1 4.500 4zM5.200 5.900v2.400M4 7.100h2.400M10.300 6.500h.01M11.800 7.700h.01', portatil: 'M5 3.500h6v9H5zM5 3.500H3.500a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2H5M11 3.500h1.500a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H11M3.200 6.200h.01M12.800 9.800h.01', baixa: 'M8 1v8m0 0L4.5 5.5M8 9l3.5-3.5M2 11v3h12v-3', atalho: 'M2 2h12v12H2zM6 10l4-4m0 0H6.5M10 6v3.5', estrela: 'M8 1.5l2 4.3 4.6.6-3.4 3.2.9 4.7L8 12l-4.1 2.3.9-4.7L1.4 6.4l4.6-.6z', olho: 'M1 8s2.500-4.500 7-4.500S15 8 15 8s-2.500 4.500-7 4.500S1 8 1 8zM3 14L13 2', lapis: 'M2 14l1-4 8-8 3 3-8 8z', pasta: 'M1.500 13V3h4.500l1.500 2H14.500v8z', dado: 'M2.500 2.500h11v11h-11zM5.500 5.500h.01M10.500 5.500h.01M8 8h.01M5.500 10.500h.01M10.500 10.500h.01', pessoa: 'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.500 14.500c.3-3.200 2.500-5 5.500-5s5.200 1.800 5.500 5', salvo: 'M4 1.500h8v13L8 11.500l-4 3z', lixo: 'M2 4h12M6 4V2h4v2M4 4l.700 10h6.600L12 4M6.500 7v4M9.500 7v4', capa: 'M3 1.500h10v13H3zM5.500 11l2-3 1.500 2 1-1' }
function icone(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ic i-' + n); p.setAttribute('d', IC[n] || ''); s.append(p); return s }
const lojaInst = g => ((D[g.id] || {}).alvos || g.l.map(l => ({ f: l.f }))).filter(a => lv(g).some(l => l.f === a.f) && a.f !== 'Mídia física' && a.f !== 'Outra')
// Um grupo com o nome na frente.
const grupo = (nome, cls, ...x) => el('div', { class: 'gp' + (cls ? ' ' + cls : ''), role: 'group', 'aria-label': nome || null }, nome && el('span', { class: 'rot' }, nome), ...x)
// O botão principal: o que está instalado, depois o que dá para instalar e, sem o número do jogo, a loja. Nunca fica sem botão.
const principal = al => al.find(a => a.id && a.inst) || al.find(a => a.id) || al[0]
async function abrirNa(g, a) { const ok = await window.estante.abrir({ f: a.f, id: a.id, inst: a.inst, nome: g.nome, gid: g.id }); avisar(ok === 'steam' || ok === 'busca' ? 'A loja ' + a.f + ' não tem uma página para cada jogo. ' + (ok === 'steam' ? 'Abrindo ' + g.nome + ' na Steam' : 'Procurando ' + g.nome + ' no Google') : ok === 'site' ? 'O programa da ' + a.f + ' não está neste PC; abri o site dela' : ok ? 'Abrindo ' + (a.id ? g.nome + ' em ' : '') + a.f : 'Não consigo abrir ' + a.f + ' daqui; abra o aplicativo da loja') }
const nomeAcao = (a, g) => true ? SEMPAG.has(a.f) ? g && (D[g.id] || {}).sid ? 'Ver na Steam' : 'Procurar a página do jogo' : 'Ver na loja (' + a.f + ')' : a.f === 'Microsoft' && a.id ? 'Abrir no app Xbox' : a.f === 'Xbox' ? 'Ver na loja do Xbox' : a.f === 'PlayStation' || a.f === 'Nintendo' ? 'Ver na loja da ' + a.f : !a.id ? 'Abrir a loja ' + a.f : a.inst && a.f !== 'GOG' ? 'Jogar (' + a.f + ')' : a.f === 'GOG' ? 'Abrir no GOG Galaxy' : 'Instalar (' + a.f + ')'
// Sua resposta vale sobre o que o app achar. Voltar para Conferir também fica, até o app ter uma prova ou você decidir.
// A mesma loja com nomes diferentes no mesmo jogo (dois idiomas, ou dois jogos que a pessoa juntou) é uma linha só, e a resposta vale para todas.
const irmasL = (g, l) => g.l.filter(q => q.f === l.f && q.lic === l.lic && [...q.c].sort().join() === [...l.c].sort().join())
function responder(g, l, k) {
  const ix = irmasL(g, l).map(q => g.l.indexOf(q))
  return mudar(() => { const x = B.jogos.find(j => j.id === g.id); for (const i of ix) { const m = x.l[i]; if (!m) continue; m.lic = k; if (k === 'conferir') { delete m.fixo; m.conf = true; m.o = 'Você marcou para conferir' } else { m.fixo = true; delete m.ded; delete m.conf; if (/confirme|confira|para conferir|pode ter sa[ií]do|mas não diz/i.test(m.o || '')) m.o = '' } } x.mod = new Date().toISOString(); if (l.f === 'PlayStation') irmasPS() }, g.nome + ': ' + (k === 'meu' ? 'é seu' : k === 'conferir' ? 'em Conferir' : servico({ f: l.f, lic: k })))
}
const naoTenho = (g, l) => mudar(() => { const x = B.jogos.find(j => j.id === g.id); for (const q of irmasL(x, l)) tirar(x, x.l.indexOf(q)) }, g.nome + ': removido (' + l.f + ')')
// Jogou sem ter o jogo (emprestado, na casa de alguém, em outra conta): sai da biblioteca, fica no backlog, e a tela de registro pergunta como foi.
// Só aparece quando nenhuma outra loja mostra que a pessoa tem o jogo.
const podeJogueiFora = (g, l) => !g.fora && g.l.every(q => q === l || q.lic === 'conferir')
async function jogueiFora(g) {
  const sem = ['nao', 'quero', 'jogado'].includes(estado(g))
  await mudar(() => { const x = B.jogos.find(j => j.id === g.id); if (!x) return; if (['nao', 'quero'].includes(estado(x))) poe(x, 'est', 'jogado'); while (x.l.length) tirar(x, 0) }, g.nome + ': saiu da biblioteca e ficou no backlog')
  const j = achaJ(g.id); if (j) editaReg(j, sem ? 'zerado' : '')
}
const pergunta = g => lv(g).some(l => l.lic === 'conferir')
const botaoConf = g => pergunta(g) && el('button', { class: 'bConf', 'aria-haspopup': 'menu', title: 'Dizer de onde veio este jogo', onclick: e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); menu(g, r.left, r.bottom + 4, e.currentTarget.closest('li') || e.currentTarget, true) }, onkeydown: e => e.stopPropagation() }, 'Conferir')
const favoritar = g => mudar(() => poe(garante(g), 'fav', !(g.x && g.x.fav)), g.x && g.x.fav ? 'Tirado dos favoritos' : 'Adicionado aos favoritos')
const remover = g => mudar(() => { const x = B.jogos.find(q => q.id === g.id); while (x && x.l.length) tirar(x, 0) }, g.nome + ': removido da lista')
function menu(g, x, y, volta, soLic, extra) {
  const m = $('#menu'), sair = () => { fechaMenu(); const n = document.querySelector('#lista>li[data-j="' + CSS.escape(g.id) + '"]') || volta; if (!document.querySelector('dialog[open]')) n.focus({ preventScroll: true }) }
  const op = (t, f, i, tecla, marca) => el('button', { role: marca === undefined ? 'menuitem' : 'menuitemradio', 'aria-checked': String(!!marca), onclick: () => { sair(); f() } }, i ? icone(i) : el('i', { class: 'ic' }, marca ? '✓' : ''), el('span', {}, t), tecla && el('kbd', {}, tecla))
  const sub = (t, itens, i) => { const s = el('div', { class: 'sub', role: 'menu', hidden: true }, ...itens), b = el('button', { role: 'menuitem', 'aria-haspopup': 'menu', onclick: () => abre(true) }, i ? icone(i) : el('i', { class: 'ic' }), el('span', {}, t), el('kbd', {}, '▸')), w = el('div', { class: 'tem' }, b, s)
    const abre = foco => { for (const o of m.querySelectorAll('.sub')) if (o !== s) o.hidden = true; s.hidden = false; s.style.top = '-7px'; s.className = 'sub' + (w.getBoundingClientRect().right + s.offsetWidth > innerWidth - 6 ? ' esq' : ''); const r = s.getBoundingClientRect(); if (r.bottom > innerHeight - 6) s.style.top = innerHeight - 13 - r.bottom + 'px'; if (foco) (s.querySelector('[aria-checked=true]') || s.querySelector('button')).focus({ preventScroll: true }) }
    w.addEventListener('pointerenter', () => abre(false)); w.abre = abre; return w }
  const traco = () => el('hr', {}), al = lojaInst(g), at = al.find(a => a.id && a.inst) || al.find(a => a.id), e = estado(g)
  // A setinha avisa que, neste estado, o app pergunta em qual plataforma foi.
  const opE = (k, t) => op(t, () => darEstado(g, k, null, [parseFloat(m.style.left) || 6, parseFloat(m.style.top) || 6]), null, pedeOnde(g, k) ? '▸' : null, k === e)
  const reg = () => op('Alterar datas, nota e review…', () => editaReg(achaJ(g.id) || g, g.novo && !achaJ(g.id) ? 'zerado' : ''), 'lapis')
  const subTipo = () => sub('Tipo de jogo', Object.entries(TIPOI).map(([k, [t]]) => op(t, () => mudaTipo(g, k), null, null, tipoI(achaJ(g.id) || g) === k)))
  const lics = ls => ls.flatMap(l => [g.l.length > 1 && el('b', {}, l.f), ...opLic(l).map(([k, t]) => op(t, () => { if (k !== l.lic) responder(g, l, k) }, null, null, k === l.lic)), podeJogueiFora(g, l) && op('Não tenho, mas joguei', () => jogueiFora(g), 'lapis'), op('Não tenho, tirar da lista', () => naoTenho(g, l), 'lixo')]).filter(Boolean)
  const xF = g.fora && ((achaJ(g.id) || g).x || {}), notaF = g.fora && estrelasDe(achaJ(g.id) || g)
  const preco = () => !vendeJ(g) ? null : soSite() ? op('Ver preços no Quick Save', () => abreQuick(g.nome, 'site'), 'preco') : sub('Ver preços no Quick Save', opsQuick(g.nome, temQk, (t, d, f) => op(t, f)), 'preco')
  if (g.fora) m.replaceChildren(el('b', {}, g.nome), ...(extra ? extra(op) : [preco(), desG(g) ? op(POR_DES, () => abreDesejo(g.nome), 'desejo') : null].filter(Boolean)), reg(), aba === 'log' ? subTipo() : null, sub('Definir estado de conclusão', Object.entries(EST).filter(([k]) => !['nao', 'jogado'].includes(k)).map(([k, t]) => opE(k, t))),
    (() => { const s = sub('Dar nota', [op('0 estrelas', () => darNota(g, 0), null, null, notaF === 0), ...(notaF != null ? [op('Tirar a nota', () => darNota(g, null), 'lixo')] : [])], 'estrela'); s.querySelector('.sub').prepend(el('div', { class: 'menuN' }, estrelasEd(achaJ(g.id) || g, sair))); return s })(),
    traco(), achaJ(g.id) ? op('Pôr numa lista…', () => porNaLista(achaJ(g.id))) : null, op(xF.fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos', () => favoritar(achaJ(g.id) || g), 'estrela'),
    extra ? op(xF.oculto ? 'Voltar a mostrar nas assinaturas' : 'Ocultar das assinaturas', () => mudar(() => { const j = garante(g); poe(j, 'oculto', !X(j).oculto) }, xF.oculto ? g.nome + ': voltou para a lista' : g.nome + ': oculto. Veja em Ocultos'), 'olho') : null,
    achaJ(g.id) ? sub('Capa', [op('Escolher outra imagem…', async () => { const r = await window.estante.capas('trocar', g.id); if (r) avisar(r === 'ok' ? 'Capa trocada' : 'Não consegui usar essa imagem') }), op('Buscar de novo', async () => { const r = await window.estante.capas('denovo', g.id); avisar(r === 'ok' ? 'Capa encontrada' : 'Não achei outra capa para ' + g.nome) })], 'capa') : null, achaJ(g.id) && N.temLog(xF) ? traco() : null, achaJ(g.id) && N.temLog(xF) ? op('Tirar do backlog', () => tiraFora([g]), 'lixo') : null)
  else if (soLic) m.replaceChildren(el('b', {}, 'De onde veio ' + g.nome + '?'), ...lics(lv(g).filter(l => l.lic === 'conferir')), traco(), op('Outras correções…', () => ficha(g.id), 'lapis'))
  else m.replaceChildren(el('b', {}, g.nome), ...(aba === 'log' ? [reg(), subTipo(), traco()] : []), al.length === 1 ? op(nomeAcao(al[0], g), () => abrirNa(g, al[0]), 'baixa') : al.length ? sub('Ver na loja', al.map(a => op(nomeAcao(a, g), () => abrirNa(g, a))), 'baixa') : null, preco(), desG(g) ? op(POR_DES, () => abreDesejo(g.nome), 'desejo') : null, traco(),
    false && (() => { const b = op('Criar atalho na área de trabalho', async () => { const ok = await window.estante.atalho({ f: at.f, id: at.id, nome: g.nome, capa: CP[g.id] }); avisar(ok ? 'Atalho criado na área de trabalho (' + at.f + ')' : 'Não consegui criar o atalho') }, 'atalho'); if (!at) { b.disabled = true; b.title = 'Só funciona com jogos de PC que o app sabe abrir' } return b })(),
    
    sub(pergunta(g) ? 'Conferir: de onde veio?' : 'De onde veio', lics(g.l), 'lapis'), op(g.x && g.x.fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos', () => favoritar(g), 'estrela'),
    op(g.x && g.x.oculto ? 'Voltar a mostrar este jogo' : 'Ocultar este jogo', () => mudar(() => poe(g, 'oculto', !(g.x && g.x.oculto)), g.x && g.x.oculto ? 'O jogo voltou para a lista' : 'Jogo ocultado; veja em Ocultos'), 'olho'),
    op(naVitrine(g) ? 'Tirar da vitrine do perfil' : 'Pôr na vitrine do perfil', () => viraVitrine(g), 'pessoa'), op('Corrigir ou editar…', () => ficha(g.id), 'lapis', 'F3'), op('Definir categorias…', () => categorias(g)), op('Pôr numa lista…', () => porNaLista(g)),
    aba === 'log' ? null : reg(), sub('Definir estado de conclusão', Object.entries(EST).filter(([k]) => k !== 'jogado').map(([k, t]) => opE(k, t))),
    (() => { const s = sub('Dar nota', [op('0 estrelas', () => darNota(g, 0), null, null, estrelasDe(g) === 0), ...(estrelasDe(g) != null ? [op('Tirar a nota', () => darNota(g, null), 'lixo')] : [])], 'estrela'); s.querySelector('.sub').prepend(el('div', { class: 'menuN' }, estrelasEd(g, sair))); return s })(),
    sub('Capa', [op('Escolher outra imagem…', async () => { const r = await window.estante.capas('trocar', g.id); if (r) avisar(r === 'ok' ? 'Capa trocada' : 'Não consegui usar essa imagem') }), op('Buscar de novo', async () => { avisar('Procurando a capa de ' + g.nome); const r = await window.estante.capas('denovo', g.id); avisar(r === 'ok' ? 'Capa encontrada' : r === 'nada' ? 'Não achei capa para ' + g.nome : 'Não consegui procurar agora') }), ...(CP[g.id] ? [op('Tirar a capa', () => window.estante.capas('tirar', g.id))] : [])], 'capa'), traco(),
    op('Remover', () => remover(g), 'lixo', 'Delete'))
  for (const n of [...m.childNodes]) if (n.nodeType === 3) n.remove()
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px'; m.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px'
  m.querySelector('button').focus({ preventScroll: true })
  m.onkeydown = ev => { const at = document.activeElement, dentro = at.closest('.sub'), w = at.closest('.tem'), bs = [...(dentro || m).querySelectorAll('button:not(:disabled)')].filter(b => dentro || !b.closest('.sub')), i = bs.indexOf(at), k = ev.key
    if (!['Escape', 'Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(k)) return; ev.preventDefault(); ev.stopPropagation()
    if (k === 'ArrowDown' || k === 'ArrowUp') bs[(i + (k === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus({ preventScroll: true }); else if (k === 'ArrowRight') { if (w && !dentro) w.abre(true) } else if (dentro) { dentro.hidden = true; w.firstChild.focus({ preventScroll: true }) } else if (k !== 'ArrowLeft') sair() }
}
function categorias(g) {
  const d = $('#mais'), sel = new Set((g.x && g.x.cats) || []), todas = [...new Set([...B.jogos.flatMap(j => (j.x && j.x.cats) || []), ...sel])].sort((a, b) => a.localeCompare(b, 'pt-BR')), nova = el('input', { placeholder: 'Ex.: Para jogar com amigos', id: 'cNova' })
  const caixa = t => el('label', { class: 'marca' }, el('input', { type: 'checkbox', checked: sel.has(t), onchange: e => e.target.checked ? sel.add(t) : sel.delete(t) }), t), lst = el('div', { class: 'cons' }, ...todas.map(caixa))
  const junta = () => { const t = nova.value.trim(); if (t && !todas.includes(t)) { todas.push(t); sel.add(t); lst.append(caixa(t)) } nova.value = '' }
  d.replaceChildren(el('h2', {}, 'Categorias'), el('p', {}, g.nome), lst, el('div', { class: 'junta' }, el('label', {}, 'Nova categoria', nova), el('button', { onclick: junta }, 'Adicionar')), el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Cancelar'), el('button', { class: 'forte', onclick: () => { junta(); d.close(); mudar(() => poe(g, 'cats', [...sel]), 'Categorias salvas') } }, 'Salvar')))
  nova.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); junta() } }); d.showModal(); nova.focus()
}
// Tipo: seus, por serviço (com cada serviço), gratuitos e a conferir. Nada marcado = todos.
// Serviços que têm catálogo na aba Assinaturas: [plano, liga]
const CATALOGO = { 'Game Pass': ['gp-ult', 'gp'], 'EA Play': ['add-ea-play', 'ea-play'] }
const SERV = ['PS Plus Essential', 'PS Plus Extra', 'Game Pass', 'Ubisoft+', 'EA Play']
function blocoTipo(onde) {
  // total = o que existe na lista; o número ao lado é quantos jogos sobram se você marcar aquela opção agora.
  const total = new Map(); for (const g of B.jogos) if (!(g.x && g.x.oculto)) for (const t of new Set(lv(g).flatMap(tiposDe))) total.set(t, (total.get(t) || 0) + 1)
  const pool = semTipo.filter(g => !(v.soFora && v.tp.size && !v.tp.has('meu') && ehMeu(g))), poolRep = pool.filter(passaRep)
  const sobra = k => { const tp = cruza() ? new Set(v.tp).add(k) : new Set([k]); return (k === 'meu' ? semTipo.filter(passaRep) : poolRep).filter(g => passaTipo(g, tp)).length }, sobraRep = k => semTipo.filter(g => REP[k][1](g) && passaTipo(g) && !(soFora() && ehMeu(g))).length
  const servs = [...SERV, ...[...total.keys()].filter(t => !SERV.includes(t) && !['meu', 'gratis', 'conferir'].includes(t)).sort()].filter(t => total.get(t) || CATALOGO[t])
  const caixa = (k, t, n, liga, marcado, cls = '') => el('label', { class: 'marca ' + cls }, el('input', { type: 'checkbox', 'data-t': k, checked: marcado, disabled: n === 0 && !marcado, onchange: e => { liga(e.target.checked); if (v.s === 'conferir') v.s = 'todos'; topo(); const novo = document.querySelector('#' + onde + ' [data-t="' + CSS.escape(k) + '"]'); if (novo) novo.focus({ preventScroll: true }) } }), el('span', {}, t), el('small', {}, n == null ? '' : n.toLocaleString('pt-BR')))
  const filhos = servs.filter(t => total.get(t)), tipo = (k, t) => caixa(k, t, sobra(k), l => { v.tp = marcaArvore(v.tp, k, l, k === 'serv' || filhos.includes(k) ? 'serv' : '', filhos) }, v.tp.has(k) || (!cruza() && v.tp.has('serv') && filhos.includes(k)))
  return [...chaveModo(() => { topo(); document.querySelector('#' + onde + ' .chave')?.focus({ preventScroll: true }) }),
    tipo('meu', 'Jogos seus'), tipo('serv', 'Jogos por serviço'),
    el('div', { class: 'filhos', role: 'group', 'aria-label': 'Serviços' }, ...servs.map(t => !total.get(t) ? el('div', { class: 'marca semJogo' }, el('span', {}, t, el('small', {}, 'nenhum na sua lista')), el('button', { onclick: () => verCatalogo(t) }, 'Ver catálogo')) : tipo(t, t))),
    tipo('gratis', 'Gratuitos'), tipo('conferir', 'A conferir'), el('hr', {}),
    v.tp.size && !v.tp.has('meu') ? caixa('fora', 'Esconder os que você também tem como seus', null, l => { v.soFora = l }, v.soFora) : null,
    ...Object.entries(REP).filter(([k]) => k !== 'saiu' || v.rep === k || sobraRep(k)).map(([k, [t]]) => caixa(k, t, sobraRep(k), l => { v.rep = l ? k : '' }, v.rep === k))].filter(Boolean)
}
const limpaTipo = () => { v.tp.clear(); v.rep = ''; v.soFora = false }
// Estado de conclusão e sua nota: caixinhas à vista no alto dos filtros. Nos estados dá para marcar vários, e eles se somam.
function blocoEstado() {
  const conta = k => { const era = v.fl[k]; v.fl[k] = ''; filtrar(); const l = vis; v.fl[k] = era; return l }, eL = conta('est'), nL = conta('nota'); filtrar()
  const m = [v.fl.est || []].flat(), por = f => l => l.filter(f).length
  const caixa = (id, t, n, on, muda, tipo = 'checkbox') => el('label', { class: 'marca' }, el('input', { type: tipo, id, checked: on, disabled: !n && !on, onchange: e => { muda(e.target.checked); topo() } }), el('span', {}, t), el('small', {}, n.toLocaleString('pt-BR')))
  const est = Object.entries(EST).map(([k, t]) => caixa('x-est-' + k, k === 'completo' ? '100% completo (platinado)' : t, por(g => estado(g) === k)(eL), m.includes(k), l => { const s = l ? [...m, k] : m.filter(x => x !== k); v.fl.est = s.length ? s : '' }))
  const nota = FEST.map(f => { const [k, t] = f, n = nL.filter(g => filtroEst.ok(g, k)).length; const c = caixa('x-nota-' + k, t, n, v.fl.nota === k, l => { v.fl.nota = l ? k : '' }); return c })
  const g = (t, dica, l) => el('div', { class: 'grupo', role: 'group', 'aria-label': t }, el('span', { class: 'rot' }, t), dica && el('p', { class: 'dicaT' }, dica), ...l)
  const cL = conta('conq'); filtrar(); const mc = [v.fl.conq || []].flat(), conq = OPMED.map(([k, t]) => { const c = caixa('x-conq-' + k, t, cL.filter(g => passaMed(g, k)).length, mc.includes(k), l => { const s = l ? [...mc, k] : mc.filter(x => x !== k); v.fl.conq = s.length ? s : '' }); if (MED[k]) c.insertBefore(bolinha(k), c.children[1]); return c })
  return [g('Estado de conclusão', 'Marque um ou mais. Para mudar o de um jogo, clique nele com o botão direito.', est), g('Sua nota', '', nota), PGL.length ? g('Conquistas', '', conq) : el('div', { class: 'grupo' }, el('span', { class: 'rot' }, 'Conquistas'), el('p', { class: 'dicaT' }, 'Ainda não li as suas conquistas.'), el('button', { onclick: () => telaCq() }, 'Ler agora'))]
}
const nPainel = () => Object.values(v.fl).filter(Boolean).length + (v.tp.size || v.rep ? 1 : 0) + (v.loja ? 1 : 0), limpaPainel = () => { v.fl = {}; limpaTipo(); v.loja = ''; painel(true); topo() }
function painel(forca) {
  if (aba === 'ass') return painelAss()
  const p = $('#painel'), n = nPainel(); p.hidden = !painelOn('painel') || !['bib', 'est'].includes(aba) || !!v.pag; document.body.classList.toggle('comPainel', !p.hidden)
  $('#bFiltros').setAttribute('aria-expanded', String(!p.hidden)); rotFil($('#bFiltros'), n); const bE = $('#eFiltros'); if (bE) { bE.setAttribute('aria-expanded', String(!p.hidden)); rotFil(bE, n) } if (p.hidden) return; if ($('#bVerF')) $('#bVerF').textContent = 'Ver ' + txt(vis.length, 'jogo', 'jogos')
  if (p.contains(document.activeElement) && document.activeElement.type === 'text' && !forca) return
  const foco = document.activeElement && document.activeElement.id, rola = p.scrollTop, fecha = () => { poePainel('painel', false); pintar(); (aba === 'est' ? $('#eFiltros') : $('#bFiltros')).focus({ preventScroll: true }) }
  const cxL = el('select', { id: 'x-loja', class: v.loja ? 'usado' : '', onchange: e => { v.loja = e.target.value; topo() } }, el('option', { value: '' }, 'Todas as lojas'), ...[...new Set(B.jogos.flatMap(g => lv(g).map(l => l.f)))].sort().map(x => el('option', { value: x }, x))); cxL.value = v.loja
  const campos = Object.entries(FILTROS).filter(([k]) => !['est', 'nota', 'conq'].includes(k)).map(([k, [t, f]]) => {
    if (f.texto) return el('label', {}, t, el('input', { type: 'text', id: 'x-' + k, value: v.fl[k] || '', oninput: e => { v.fl[k] = e.target.value.trim(); topo() } }))
    const op = f.op(), s = el('select', { id: 'x-' + k, onchange: e => { v.fl[k] = e.target.value; topo() } }, el('option', { value: '' }, op.length ? 'Qualquer' : 'Nada preenchido ainda'), ...op.map(o => el('option', { value: o[0] }, o[1])))
    if (v.fl[k] && !op.some(o => o[0] === v.fl[k])) s.append(el('option', { value: v.fl[k] }, v.fl[k])); s.value = v.fl[k] || ''; s.disabled = !op.length && !v.fl[k]; if (v.fl[k]) s.className = 'usado'; const lt = el('div', { class: 'letr', role: 'group', 'aria-label': 'Ir para a letra' }); poeLetras(lt, s); return lt.hidden ? el('label', {}, t, s) : el('div', {}, el('label', {}, t, s), lt) })
  p.replaceChildren(el('div', { class: 'ptopo' }, el('h2', {}, 'Filtrar'), el('span', { class: 'junto2' }, el('button', { class: 'elo', disabled: !n, onclick: limpaPainel }, 'Limpar'), el('button', { class: 'elo', id: 'bRecolhe', title: 'Recolher os filtros', onclick: fecha }, ehCel() ? 'Fechar' : 'Recolher'))), el('div', { class: 'grupo', role: 'group', 'aria-label': 'Tipo' }, el('span', { class: 'rot' }, 'Tipo'), ...blocoTipo('painel')), el('label', {}, 'Loja', cxL), ...blocoEstado(), ...campos, blocoSalvos(), peF(vis.length, fecha)); if (foco && foco.startsWith('x-')) document.getElementById(foco)?.focus({ preventScroll: true })
}
addEventListener('pointerdown', e => { if (!$('#menu').contains(e.target)) fechaMenu() }); addEventListener('scroll', fechaMenu); addEventListener('blur', fechaMenu); addEventListener('resize', fechaMenu)
const modo = () => v.s === 'conferir' ? 'lista' : B.cfg.vista || 'capas'
// Linha curta com o que mais importa: estado que você marcou, horas e última vez.
const info = g => [estado(g) !== 'nao' && estado(g) !== 'jogado' && EST[estado(g)], val(g, 'min') > 0 && tempo(val(g, 'min')), v.pre === 'rec' && val(g, 'ult') && quando(val(g, 'ult')), v.pre !== 'rec' && val(g, 'inst') && 'Instalado'].filter(Boolean).join(' · ')
function cartao(g) {
  const ps = PLATS.filter(p => lv(g).some(l => plats(l).includes(p)))
  const li = el('li', { title: [g.nome, ...lv(g).map(l => l.f + ' (' + l.c.join(', ') + '): ' + (l.lic === 'meu' ? 'é seu' : servicos(l).join(' e ')))].join('\n') }, capa(g), el('span', { class: 'lomb' }, ...ps.map(p => el('i', { class: 'l' + p }))), el('strong', {}, g.nome),
    el('small', {}, ...lojasEl(g)), info(g) && el('small', {}, info(g)), medalha(g), mostraNota(g), botaoConf(g), g.x && g.x.fav && el('span', { class: 'fav', title: 'Favorito' }, icone('estrela')), saiuServ(g) ? el('span', { class: 'tag sai' }, 'Saiu ' + doPara(saiuServ(g))) : lv(g).some(l => l.novo) ? el('span', { class: 'tag' }, 'Novo') : g.x && g.x.oculto && el('span', { class: 'tag' }, 'Oculto')); alvo(li, g); abreAoClicar(li, g); return li
}
function linha(g) {
  const ps = PLATS.filter(p => lv(g).some(l => plats(l).includes(p)))
  const li = el('li', {}, el('div', { class: 'nome' }, el('span', { class: 'lomb', title: ps.join(', ') }, ...ps.map(p => el('i', { class: 'l' + p }))), el('span', {}, g.nome, info(g) && el('small', {}, info(g))), medalha(g), g.x && g.x.fav && el('span', { class: 'fav' }, icone('estrela')), saiuServ(g) ? el('span', { class: 'tag sai' }, 'Saiu ' + doPara(saiuServ(g))) : lv(g).some(l => l.novo) ? el('span', { class: 'tag' }, 'Novo') : g.x && g.x.oculto && el('span', { class: 'tag' }, 'Oculto')),
    el('div', { class: 'lic' }, ...lv(g).map(l => el('span', { class: l.lic === 'conferir' ? 'conferir' : l.lic === 'meu' ? '' : 'sub', title: [l.t, l.o].filter(Boolean).join('\n') }, B.cfg.lojaTexto ? el('b', {}, l.f) : logoEl(l.f), (l.f === 'PlayStation' || l.f === 'Nintendo' ? ' ' + l.c.filter(temC).join(' e ') : l.f === 'Xbox' && l.c.join() === 'Xbox Series' ? ' Series X|S' : '') + (l.lic === 'meu' ? '' : ' [' + servicos(l).join(' e ') + ']'))), v.s !== 'conferir' && botaoConf(g)), mostraNota(g))
  if (estrelasDe(g) != null) li.classList.add('cNota'); li.prepend(capa(g)); alvo(li, g); if (v.s !== 'conferir') abreAoClicar(li, g)
  if (v.s === 'conferir') g.l.forEach((l, i) => { if (l.lic !== 'conferir' || !l.c.some(temC)) return
    li.append(el('div', { class: 'perg' }, el('p', {}, l.f + ': ' + (l.o || 'De onde veio esta licença?')), el('div', {}, ...opLic(l).filter(([k]) => k !== 'conferir').map(([k, t]) => el('button', { onclick: () => responder(g, l, k) }, t)), podeJogueiFora(g, l) && el('button', { class: 'jgFora', title: 'Emprestado, na casa de outra pessoa, em outra conta… O jogo sai da biblioteca e fica só no backlog', onclick: () => jogueiFora(g) }, 'Não tenho, mas joguei'), el('button', { class: 'risco', onclick: () => mudar(() => tirar(g, i), 'Licença removida') }, 'Não tenho')))) })
  return li
}
function tirar(g, i) { const [l] = g.l.splice(i, 1); B.ignorados.push(l.f + '|' + N.chave(l.t)); if (!g.l.length && estado(g) !== 'quero') N.guardaFora(B, g, l); if (!g.l.length) B.jogos = B.jogos.filter(x => x.id !== g.id) }
function mais() { const f = document.createDocumentFragment(); for (const g of fila.slice(ate, ate + 120)) f.append(g.cab ? cabeca(g) : g.dono ? itemX(g) : { capas: cartao, lista: linha, det: item }[modo()](g)); window.estante.capas('primeiro', fila.slice(ate, ate + 120).filter(g => !g.cab && !g.dono && !CP[g.id]).map(g => g.id)); ate += 120; $('#lista').append(f); $('#apoio').hidden = ate < fila.length; pedeX() }
function icPlat(p) {
  const desenho = () => icone({ Tudo: 'tudo', PC: 'pc', PlayStation: 'controle', Xbox: 'controle', Nintendo: 'portatil' }[p]); if (p !== 'Xbox' || semLogo.has('Xbox')) return desenho()
  const i = el('img', { class: 'icX', alt: '', draggable: false, onerror: () => { semLogo.add('Xbox'); setTimeout(() => semLogo.delete('Xbox'), 6e4); i.replaceWith(desenho()) } }); i.src = logoUrl('Xbox'); return i
}
// Ordem das abas: arraste com o mouse, ou Shift + setas com a aba em foco. "Tudo" fica sempre em primeiro.
const ordemPlat = () => { const o = (B.cfg.ordemPlat || []).filter((p, i, l) => PLATS.includes(p) && l.indexOf(p) === i); return [...o, ...PLATS.filter(p => !o.includes(p))] }
let arrasta = null
const navVert = nav => { const [a, b] = nav.querySelectorAll('button'); return !!b && Math.abs(a.offsetLeft - b.offsetLeft) < 4 }
function guardaOrdem(vistas) { let i = 0; B.cfg.ordemPlat = ordemPlat().map(p => vistas.includes(p) ? vistas[i++] : p); window.estante.salvar(B) } // as abas escondidas guardam o lugar delas
const abasPlat = () => [...document.querySelectorAll('#plat button:not([data-p=Tudo])')]
// Vale para toda fileira de abas (plataformas, topo, backlog, configurações): lista() dá os botões que se movem, salva() guarda a ordem nova.
// Os ouvintes da janela são um só para todas, porque algumas fileiras são refeitas a cada pintura.
let pulaClique = false
// ordem guardada + o que for novo no fim
const naOrdem = (T, o, id = t => t[0]) => { const l = (Array.isArray(o) ? o : []).map(k => T.find(t => id(t) === k)).filter(Boolean); return [...new Set([...l, ...T])] }
addEventListener('pointermove', e => {
  const a = arrasta; if (!a || e.pointerId !== a.id) return; const { nav, lista } = a, vert = navVert(nav), pos = vert ? 'offsetTop' : 'offsetLeft', tam = vert ? 'offsetHeight' : 'offsetWidth', m = vert ? e.clientY : e.clientX
  // Em duas linhas ou mais (barra do lado, janela estreita): troca com o botão que está debaixo do ponteiro.
  const l0 = lista(); if (l0.some(b => b.offsetTop !== l0[0].offsetTop) && l0.some(b => b.offsetLeft !== l0[0].offsetLeft)) {
    if (!a.foi) { if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < 6) return; a.foi = true; a.b.setPointerCapture(a.id); a.b.classList.add('arrasta'); nav.classList.add('mexendo') }
    const o = l0.find(b => { const r = b.getBoundingClientRect(); return b !== a.b && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom })
    if (o) { const x = a.b.offsetLeft, y = a.b.offsetTop; l0.indexOf(o) > l0.indexOf(a.b) ? a.b.before(...l0.slice(l0.indexOf(a.b) + 1, l0.indexOf(o) + 1)) : a.b.after(...l0.slice(l0.indexOf(o), l0.indexOf(a.b))); a.x += a.b.offsetLeft - x; a.y += a.b.offsetTop - y }
    a.b.style.transform = 'translate(' + (e.clientX - a.x) + 'px,' + (e.clientY - a.y) + 'px)'; return
  }
  if (!a.foi) { if (Math.abs(m - (vert ? a.y : a.x)) < 6) return; a.foi = true; if (vert) a.x = a.y; a.b.setPointerCapture(a.id); a.b.classList.add('arrasta'); nav.classList.add('mexendo') }
  for (;;) {
    const l = lista(), i = l.indexOf(a.b), meio = a.b[pos] + m - a.x + a.b[tam] / 2, ant = l[i - 1], pro = l[i + 1], era = a.b[pos]
    if (ant && meio < ant[pos] + ant[tam] / 2) a.b.after(ant); else if (pro && meio > pro[pos] + pro[tam] / 2) a.b.before(pro); else break
    a.x += a.b[pos] - era
  }
  const l = lista(), u = l[l.length - 1], min = l[0][pos] - a.b[pos], max = u[pos] + u[tam] - a.b[tam] - a.b[pos]
  a.b.style.transform = 'translate' + (vert ? 'Y' : 'X') + '(' + Math.max(min, Math.min(max, m - a.x)) + 'px)'
})
const solta = e => { const a = arrasta; if (!a || e.pointerId !== a.id) return; arrasta = null; const { nav, salva } = a; if (!a.foi) return; pulaClique = true; setTimeout(() => { pulaClique = false }, 50); a.b.style.transform = ''; a.b.classList.remove('arrasta'); nav.classList.remove('mexendo'); salva() }
addEventListener('pointerup', solta); addEventListener('pointercancel', solta)
function arrastavel(nav, lista, salva) {
  nav.addEventListener('pointerdown', e => { const b = e.target.closest('button'); pulaClique = false; if (e.button || !b || !lista().includes(b)) return; arrasta = { nav, lista, salva, b, x: e.clientX, y: e.clientY, id: e.pointerId, foi: false } })
  nav.addEventListener('click', e => { if (pulaClique) { e.stopPropagation(); e.preventDefault(); pulaClique = false } }, true)
  nav.addEventListener('keydown', e => { const d = e.shiftKey && !e.altKey && { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], b = e.target.closest('button'), l = lista(); if (!d || !l.includes(b)) return; e.preventDefault(); const o = l[l.indexOf(b) + d]; if (!o) return; d < 0 ? b.after(o) : b.before(o); salva(); b.focus() })
}
arrastavel($('#plat'), abasPlat, () => guardaOrdem(abasPlat().map(b => b.dataset.p)))
const abasTopo = () => [...document.querySelectorAll('#abas button')]
function ordenaAbas() { const l = abasTopo(), o = (B.cfg.ordemAbas || []).map(id => l.find(b => b.id === id)).filter(Boolean), nova = [...new Set([...o, ...l])]; if (nova.some((b, i) => b !== l[i])) $('#abas').append(...nova); for (const b of l) b.title = b.getAttribute('aria-label') + ' (arraste para mudar de lugar)' }
arrastavel($('#abas'), abasTopo, () => { B.cfg.ordemAbas = abasTopo().map(b => b.id); window.estante.salvar(B) })
const temFiltro = () => v.p !== 'Tudo' || v.s !== 'todos' || !!v.loja || !!v.tp.size || !!v.rep || v.pre !== 'tudo' || Object.values(v.fl).some(Boolean)
function pintar() {
  pintaFaixa()
  if (aba === 'est') return pintaEst(); if (noLog()) return pintaLog(); if (aba === 'perfil') return pintaPerfil(); if (aba !== 'bib') return
  if (v.p !== 'Tudo' && !temPlat(v.p)) v.p = 'Tudo'
  fechaMenu(); filtrar(); montaFila(); $('#lista').className = { capas: 'grade', lista: '', det: 'lado' }[modo()]; document.body.classList.toggle('comDet', modo() === 'det' && !ehCel()); $('#vista').hidden = v.s === 'conferir'; for (const b of document.querySelectorAll('#vista button')) b.setAttribute('aria-pressed', b.dataset.v === (B.cfg.vista || 'capas'))
  const y = scrollY, tinha = ate; ate = 0; $('#lista').replaceChildren(); do mais(); while (ate < Math.min(tinha, fila.length)); scrollTo(0, y)
  const n = p => B.jogos.filter(g => !(g.x && g.x.oculto) && lv(g).some(l => p === 'Tudo' || plats(l).includes(p))).length
  if (!arrasta) $('#plat').replaceChildren(...['Tudo', ...ordemPlat().filter(temPlat)].map(p => el('button', { 'data-p': p, 'aria-pressed': v.p === p, title: p === 'Tudo' ? '' : 'Arraste para mudar de lugar', onclick: () => { v.p = p; v.loja = ''; topo() } }, icPlat(p), el('span', { class: 'np', 'data-m': curtoPlat(p) }, nomePlat(p)), el('small', {}, n(p).toLocaleString('pt-BR')))))
  const E = meusJogos(), V = E.filter(g => !(g.x && g.x.oculto)), nc = V.filter(pergunta).length, nn = V.filter(g => lv(g).some(l => l.novo)).length, no = E.length - V.length
  const S = [...Object.entries(PRE).filter(([k]) => k !== 'oculto' || no || v.pre === 'oculto').map(([k, [t]]) => [k, 'todos', k === 'oculto' ? t + ' (' + no + ')' : t]), ['tudo', 'conferir', 'Conferir (' + nc + ')'], ...(nn ? [['tudo', 'novos', 'Novos (' + nn + ')']] : [])], esp = v.s === 'conferir' || v.s === 'novos'
  { const m = Math.max(1, ...PLATS.map(n)); for (const b of document.querySelectorAll('#plat button')) b.style.setProperty('--f', b.dataset.p === 'Tudo' ? 1 : (n(b.dataset.p) / m).toFixed(3)) } pintaDest()
  $('#sit').replaceChildren(...S.map(([p, k, t]) => el('button', { 'data-s': k === 'todos' ? p : k, 'aria-pressed': k === 'todos' ? v.pre === p && !esp : v.s === k, onclick: () => { v.pre = p; if (k !== 'todos') v.s = k; else if (esp) v.s = 'todos'; topo() } }, t)), ...chipsSalvos())
  $('#grupo').value = B.cfg.grupo || ''; painel()
  const lojas = [...new Set(B.jogos.flatMap(g => lv(g).map(l => l.f)))].sort(); $('#loja').replaceChildren(el('option', { value: '' }, 'Todas as lojas'), ...lojas.map(x => el('option', { value: x }, x))); $('#loja').value = v.loja; $('#ordem').value = v.ordem
  { const nome = s => s.selectedOptions[0] ? s.selectedOptions[0].textContent : '', b = $('#bOrd'), r = nome($('#ordem')) + ($('#grupo').value ? ' · ' + nome($('#grupo')).replace('Agrupar: ', '') : ''); b.replaceChildren(icB('ordem'), el('span', {}, r)); b.setAttribute('aria-label', 'Ordenar e agrupar: ' + r); $('#bLimpaF').hidden = !nPainel(); if (!$('#vista .icB')) for (const b of document.querySelectorAll('#vista button')) { const t = b.textContent; b.replaceChildren(icB(b.dataset.v), el('span', {}, t)); b.title = t; b.setAttribute('aria-label', t) } }
  $('#conta').textContent = vis.length.toLocaleString('pt-BR') + (vis.length === 1 ? ' jogo' : ' jogos'); { const n = fila.filter(g => g.dono).length; if (n) $('#conta').textContent = [vis.length && $('#conta').textContent, txtExp(n)].filter(Boolean).join(' e ') } $('#conta').append(linhaMesmo())
  loteConf(); const z = $('#vazio'); z.hidden = !!vis.length || fila.some(g => g.dono); const filtro = temFiltro()
  z.textContent = !v.q && v.pre === 'fav' && !B.jogos.some(PRE.fav[1]) ? 'Nenhum favorito ainda. Clique com o botão direito em um jogo para adicionar.' : !v.q && ['mais', 'rec', 'inst'].includes(v.pre) && !B.jogos.some(PRE[v.pre][1]) ? 'Ainda não há dados. O app lê horas e instalações da Steam, da Epic e da GOG neste PC; nos outros jogos, preencha em Corrigir ou editar.' : v.s === 'conferir' && !v.q ? 'Nada para conferir.' : v.q && guardados(v.q).length ? 'Você tem "' + guardados(v.q)[0].nome + '" só em um aparelho que não está marcado em Configurações (' + [...new Set(guardados(v.q)[0].l.flatMap(l => l.c))].join(', ') + ').' : v.q ? 'Você não tem "' + v.q + '"' + (filtro ? ' com estes filtros.' : ' em nenhuma das lojas da lista.') : 'Nenhum jogo com estes filtros.'
  document.body.classList.toggle('semJogos', NAWEB() && !B.jogos.length)
  if (NAWEB() && contaVazia() && !v.q) { const b = el('button', { class: 'forte', id: 'vzSinc', onclick: async () => { b.disabled = true; b.textContent = 'Sincronizando…'; await Conta.roda(true); if (B.jogos.length) return; avisar(Conta.st().erro || 'A conta ainda está sem jogos'); pintar() } }, 'Sincronizar agora'); z.replaceChildren(el('p', {}, 'Você está conectado como ', el('b', {}, Conta.quem()), ', mas a conta ainda está sem jogos.'), el('p', {}, 'No computador, abra o Player\'s Vault, vá em Configurações, Geral, "Sua conta", e entre com este mesmo nome e senha. Os jogos aparecem aqui sozinhos.'), el('div', { class: 'cons' }, b, el('button', { onclick: telaBusca }, 'Outras formas de trazer jogos'))) }
  else if (!B.jogos.length && !v.q) z.replaceChildren(el('p', {}, 'Sua biblioteca ainda está vazia.'), el('button', { class: 'forte', onclick: telaBusca }, 'Buscar meus jogos'))
  detalhe(); naBusca()
}
// Em Conferir, uma resposta só para a loja inteira: útil quando a loja não diz se foi compra ou assinatura.
function loteConf() {
  const c = $('#lote'), m = new Map(); c.hidden = true; if (v.s !== 'conferir') return
  for (const g of vis) for (const l of g.l) if (l.lic === 'conferir' && l.c.some(temC)) { if (!m.has(l.f)) m.set(l.f, []); m.get(l.f).push([g.id, g.l.indexOf(l)]) }
  const l = [...m].filter(x => x[1].length > 2), pq = porQue(); if (!l.length && !pq) return; c.hidden = false
  c.replaceChildren(pq || '', l.length ? el('b', {}, 'Responder de uma vez') : '', ...l.flatMap(([f, x]) => (f === 'Ubisoft' ? ['assinatura', 'meu'] : ['meu']).map(k => [f, x, k])).map(([f, x, k]) => el('button', { onclick: () => mudar(() => { for (const [id, i] of x) { const g = B.jogos.find(j => j.id === id), y = g.l[i]; y.lic = k; delete y.ded; y.fixo = true; delete y.conf; if (/confirme|confira|diga se/i.test(y.o || '')) y.o = ''; g.mod = new Date().toISOString() } }, x.length + ' jogos da ' + f + (k === 'meu' ? ' marcados como seus' : ' marcados como Ubisoft+')) }, f + ': os ' + x.length + (k === 'meu' ? ' são meus' : ' vieram do Ubisoft+'))))
}
// Modo Detalhes: lista estreita à esquerda, ficha do jogo escolhido à direita.
function item(g) {
  const ps = PLATS.filter(p => lv(g).some(l => plats(l).includes(p)))
  const li = el('li', { title: g.nome + '\n' + lojasTxt(g), 'aria-current': String(v.sel === g.id) }, capa(g), el('span', { class: 'lomb' }, ...ps.map(p => el('i', { class: 'l' + p }))), el('span', { class: 'tx' }, el('strong', {}, g.nome), el('small', {}, ...lojasEl(g), info(g) && (B.cfg.lojaTexto ? ' · ' : ' ') + info(g))), mostraNota(g), g.x && g.x.fav && el('span', { class: 'fav' }, icone('estrela')))
  if (estrelasDe(g) != null) li.classList.add('cNota'); alvo(li, g); li.addEventListener('click', e => { if (!ehCel() || !e.target.closest('button,select,input,a')) escolhe(g.id) }); li.addEventListener('contextmenu', () => { if (!ehCel()) escolhe(g.id) })
  setasDet(li); return li
}
function setasDet(li) {
  li.addEventListener('keydown', e => { if (e.target === li && e.key === 'Enter' && ehCel()) { e.preventDefault(); escolhe(li.dataset.j) } })
  li.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); if (d > 0 && !li.nextElementSibling && ate < fila.length) mais(); let o = li; do o = d > 0 ? o.nextElementSibling : o.previousElementSibling; while (o && !o.dataset.j); if (o) { if (!ehCel()) escolhe(o.dataset.j); o.focus({ preventScroll: true }); const r = o.getBoundingClientRect(), t = $('header').offsetHeight + 8; if (r.top < t) scrollBy(0, r.top - t); else if (r.bottom > innerHeight - 8) scrollBy(0, r.bottom - innerHeight + 8) } })
}
// No celular não cabem a lista e o jogo lado a lado: o toque abre a página dele na tela inteira.
function escolhe(id) {
  if (ehCel()) return abrirPagina(id)
  if (v.sel === id && $('#detalhe').dataset.de === id) return
  v.sel = id; for (const l of document.querySelectorAll('#lista>li')) l.setAttribute('aria-current', String(l.dataset.j === id)); detalhe(); $('#detalhe').scrollTop = 0
}
let tInfo
const tamTxt = b => b >= GB ? (b / GB).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' GB' : Math.max(1, Math.round(b / 1048576)) + ' MB', dataTxt = d => { const x = new Date(d); return d && !isNaN(x) ? x.toLocaleDateString('pt-BR') : '' }
function detalhe() {
  if (detalheX()) return; const pg = v.pag && B.jogos.find(x => x.id === v.pag); if (v.pag && !pg) fecharPagina(true)
  const d = $('#detalhe'); d.hidden = !pg && (modo() !== 'det' || ehCel() || !vis.length); if (d.hidden) return
  if (!pg && !vis.some(g => g.id === v.sel)) { v.sel = vis[0].id; const p = $('#lista>li[data-j="' + CSS.escape(v.sel) + '"]'); if (p) p.setAttribute('aria-current', 'true') }
  const g = pg || vis.find(x => x.id === v.sel), foco = d.contains(document.activeElement) && document.activeElement.id; d.dataset.de = g.id
  const V = k => val(g, k), al = lojaInst(g).filter(a => !CONSOLE.includes(a.f)), pr = principal(al)
  const est = el('select', { id: 'dEst', onchange: e => { const k = e.target.value; if (pedeOnde(g, k)) { e.target.value = estado(g); setTimeout(() => darEstado(g, k, null, posDe(est)), 0) } else darEstado(g, k) } }, ...estOps(g).map(([k, t]) => el('option', { value: k }, t))); est.value = estado(g)
  const nota = n => n == null ? null : [el('b', { class: 'nota ' + (n >= 75 ? 'n1' : n >= 50 ? 'n2' : 'n3') }, String(n))]
  const par = (t, x) => x == null || x === '' || x === false || (Array.isArray(x) && !x.length) ? [] : [el('div', {}, el('dt', {}, t), el('dd', {}, ...[x].flat()))]
  const linhasL = g.l.filter(l => irmasL(g, l)[0] === l), outrosL = l => [...new Map(irmasL(g, l).map(q => [N.chave(q.t), q.t])).values()].filter(t => N.chave(t) !== N.chave(g.nome))
  const loja = l => el('li', {}, !B.cfg.lojaTexto && !semLogo.has(l.f) && logoEl(l.f), el('b', {}, l.f), el('span', { class: 'cs' }, l.c.join(', ') + (l.c.some(temC) ? '' : ' (aparelho desmarcado)')), (() => { const s = el('select', { class: 'lc ' + l.lic, id: 'dLic' + g.l.indexOf(l), 'aria-label': 'De onde veio (' + l.f + ')', onchange: e => e.target.value === 'nao' ? naoTenho(g, l) : e.target.value === 'jfora' ? jogueiFora(g) : responder(g, l, e.target.value) }, ...[...opLic(l), ...(podeJogueiFora(g, l) ? [['jfora', 'Não tenho, mas joguei']] : []), ['nao', 'Não tenho, tirar da lista']].map(([k, t]) => el('option', { value: k }, k === 'conferir' ? 'Conferir' : t))); s.value = opLic(l).some(o => o[0] === l.lic) ? l.lic : 'assinatura'; return s })(), (l.o || outrosL(l).length > 0) && el('small', {}, [outrosL(l).length > 0 && 'Lá ele se chama ' + outrosL(l).join(' e '), l.o].filter(Boolean).join(' · ')))
  const cs = [...new Set(g.l.flatMap(l => l.c))]
  d.replaceChildren(pg ? el('button', { id: 'dVolta', onclick: voltar }, '← Voltar') : '',
    fundoPag(g), el('div', { class: 'dtopo' }, capa(g), el('div', { class: 'dtit' }, el('h2', {}, g.nome), el('p', {}, [V('dev') || V('pub'), V('ano')].filter(Boolean).join(' · ')),
      el('div', { class: 'dbot' }, pr && el('button', { class: 'forte', id: 'dAbre', onclick: () => abrirNa(g, pr) }, icone('baixa'), nomeAcao(pr, g)), el('button', { id: 'dFav', 'aria-pressed': String(!!(g.x && g.x.fav)), onclick: () => favoritar(g) }, icone('estrela'), g.x && g.x.fav ? 'Favorito' : 'Favoritar'), avisoSai(g) ? null : btQuick(g), avisoSai(g) ? null : btDesejo(desG(g), { id: 'dDes' })),
      avisoSai(g), saiuServ(g) ? el('p', { class: 'dSaiu' }, 'Este jogo saiu ' + doPara(saiuServ(g)) + ' e continua instalado' + (V('tam') ? ', ocupando ' + tamTxt(V('tam')) : '') + '. ', el('button', { id: 'dTiraI', onclick: () => desinst(g, D[g.id].alvos.find(a => a.inst)) }, 'Desinstalar')) : '',
      el('dl', { class: 'dnum' }, ...par('Tempo jogado', V('min') > 0 ? [tempo(V('min')), !(g.x && g.x.min) && (V('cta') || V('pn')) && el('small', { class: 'viaPn' }, V('cta') ? 'pela conta ' + (V('cta')) : 'pelo Playnite')].filter(Boolean) : 'Sem registro'), ...par('Última sessão', V('ult') ? quando(V('ult')) : 'Sem registro'), ...par('Nota dos jogadores', notasEl(g)), ...par('Tempo para zerar', zerEl(D[g.id])), ...par('Quanto costuma durar', (D[g.id] || {}).zer && D[g.id].zer[3] >= 5 ? null : durTxt(D[g.id])), ...par('Estado', est), ...par('Sua nota', [estrelasEd(g), estrelasDe(g) != null && el('button', { id: 'dSemNota', class: 'tiraN', onclick: () => darNota(g, null) }, 'Tirar a nota')].filter(Boolean))), blocoReg(g), blocoConq(g), achaJ(g.id) ? blocoExp(g) : '', V('desc') ? el('p', { class: 'ddesc' }, V('desc')) : '', linksPag(g))), fotosPag(g),
    el('h3', {}, new Set(g.l.map(l => l.f)).size > 1 ? 'Lojas em que você tem' : 'Loja em que você tem'), el('ul', { class: 'dloj' }, ...linhasL.map(loja)),
    ...assNoDetalhe(g), el('h3', {}, 'Sobre o jogo'), el('dl', { class: 'dinf' }, ...par('Distribuidora', V('pub')), ...par('Desenvolvedora', V('dev')), ...par('Lançamento', V('lanc') && !(g.x && g.x.ano) ? dataTxt(V('lanc')) : V('ano') && String(V('ano'))), ...par('Gênero', (V('gen') || []).slice(0, 5).join(', ')), ...par('Série', V('serie')), ...par('Plataformas', cs.join(', ')), ...par('Classificação indicativa', V('cls')),
      ...par('Avaliações positivas na Steam', V('com') ? V('com') + '%' : null), ...notasCons(g).flatMap(n => par('Nota ' + n.o, n.v + ' de 5, ' + n.q.toLocaleString('pt-BR') + (n.q === 1 ? ' avaliação' : ' avaliações'))), ...par('Nota no Metacritic', nota(V('crit'))), ...par('Instalado', V('inst') ? 'Sim' + (V('tam') ? ', ' + tamTxt(V('tam')) : '') : ''), ...par('Categorias', ((g.x && g.x.cats) || []).join(', ')), ...par('Região', V('regiao')), ...par('Versão', V('versao')), ...par('Data de adição', adicao(g) && dataTxt(adicao(g))), ...par('Modificado em', g.mod && dataTxt(g.mod))))
  for (const n of [...d.childNodes]) if (n.nodeType === 3) n.remove()
  if (foco) document.getElementById(foco)?.focus({ preventScroll: true })
  clearTimeout(tInfo); tInfo = setTimeout(() => { window.estante.capas('info', g.id); window.estante.capas('duracao', g.id); window.estante.capas('notas', g.id); pedeMidia(g) }, 350)
}
$('#detalhe').addEventListener('contextmenu', e => { const g = B.jogos.find(x => x.id === (v.pag || v.sel)); if (g) { e.preventDefault(); menu(g, e.clientX, e.clientY, document.querySelector('#lista>li[aria-current=true]') || document.body) } })
// Notas de jogadores: a de cada loja separada, sem fazer média entre elas.
const notasCons = g => { const d = D[g.id] || {}, tem = (...f) => g.l.some(l => f.includes(l.f)); return [tem('PlayStation') && d.ps && ['na PS Store', d.ps], tem('Xbox', 'Microsoft') && d.xb && ['no Xbox', d.xb]].filter(Boolean).map(([o, [v, q]]) => ({ o, v: v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), q })) }
function notasEl(g) { const l = [val(g, 'com') && [val(g, 'com') + '%', 'positivas na Steam'], ...notasCons(g).map(n => [n.v + ' de 5', n.o])].filter(Boolean); return l.length ? l.map(([a, b]) => el('span', { class: 'ntL' }, a, ' ', el('small', {}, b))) : null }
// Horas de quem jogou na Steam. Acima de 10 h não interessam os minutos.
const hDur = m => m < 60 ? Math.max(5, Math.round(m / 5) * 5) + ' min' : m < 600 ? (Math.round(m / 30) / 2).toLocaleString('pt-BR') + ' h' : Math.round(m / 60).toLocaleString('pt-BR') + ' h'
function zerEl(d) {
  const z = d && d.zer; if (!z) return null; const L = [['História', z[0]], ['Com extras', z[1]], ['100%', z[2]]].filter(x => x[1])
  return [...L.map(([t, m]) => el('span', { class: 'ntL' }, hDur(m), ' ', el('small', {}, t))), el('small', { class: 'durP', title: 'Média do que os jogadores informaram ao IGDB.com. Com poucos relatos, pode variar bastante.' }, (z[3] === 1 ? '1 relato' : z[3].toLocaleString('pt-BR') + ' relatos') + ' no IGDB.com')]
}
function durTxt(d) { const t = d && d.dur; if (!t) return null; const [a, m, b] = t.map(hDur); return ['cerca de ' + m, a !== b && el('small', { class: 'durP', title: 'Horas jogadas por quem avaliou bem o jogo na Steam nos últimos tempos. Metade das pessoas ficou nessa faixa. Inclui quem fez extras ou jogou de novo.' }, 'de ' + a + ' a ' + b + ', na Steam')].filter(Boolean) }
// Página do jogo: abre com um clique (ou Enter) nos modos Capas e Lista.
function abrirPagina(id) { v.pag = id; document.body.classList.add('comPag'); painel(true); detalhe(); scrollTo(0, 0); $('#dVolta')?.focus({ preventScroll: true }); marcaH() }
function fecharPagina(calado) { if (!v.pag) return; const id = v.pag; v.pag = null; document.body.classList.remove('comPag'); if (calado) { painel(true); return marcaH() } pintar(); document.querySelector('#lista>li[data-j="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true }); marcaH() }
// Histórico, como no navegador: cada lugar (aba, lista ou jogo) com a altura em que a tela estava.
const H = [{ aba: 'bib', pag: null, y: 0 }]; let hi = 0, indo = false
function setas() { $('#hAnt').disabled = hi <= 0; $('#hPro').disabled = hi >= H.length - 1 }
function marcaH() { if (indo) return; const a = H[hi], pag = v.pag || null; if (a.aba !== aba || a.pag !== pag) { H.splice(++hi, 1e4, { aba, pag, y: 0 }); if (H.length > 100) { H.shift(); hi-- } } setas() }
function irH(d) {
  let n = hi + d; while (H[n] && H[n].pag && !B.jogos.some(g => g.id === H[n].pag)) n += d
  if (!H[n]) return; const e = H[n], y = e.y; indo = true; hi = n
  try {
    if (e.aba !== aba) mudaAba(e.aba); if (e.pag) abrirPagina(e.pag); else if (v.pag) fecharPagina()
    if (!e.pag && (aba === 'bib' || aba === 'ass')) for (let k = 0; k < 60 && document.documentElement.scrollHeight < y + innerHeight; k++) { if (aba === 'bib' ? ate >= fila.length : ateA >= visA.length) break; aba === 'bib' ? mais() : maisA() }
    scrollTo(0, y); e.y = y
  } finally { indo = false; setas() }
}
// A página pode recarregar sozinha (puxar a tela para baixo no celular faz isso): guarda a aba, a lista, o jogo e a altura, e volta para o mesmo lugar. Vale só para esta janela; abrir o app de novo começa do zero.
const LUGAR = 'pv-lugar', FILV = ['s', 'pre', 'p', 'loja', 'rep', 'ordem', 'soFora', 'fl']
function guardaLugar() { if (!B) return; try { sessionStorage.setItem(LUGAR, JSON.stringify({ H, hi, q: !!v.q, v: Object.fromEntries(FILV.map(k => [k, v[k]])), tp: [...v.tp], lg: { t: lg.t, est: lg.est, ano: lg.ano, por: lg.por, p: lg.p, ate: lg.ate }, li: lgS.l })) } catch {} }
function leLugar() {
  try {
    const l = JSON.parse(sessionStorage.getItem(LUGAR)); sessionStorage.removeItem(LUGAR); const e = l && l.H[l.hi]; if (!e || !['bib', 'log', 'lis', 'ass', 'est', 'perfil'].includes(e.aba)) return false
    if (e.pag && !B.jogos.some(g => g.id === e.pag)) { e.pag = null; e.y = 0 } if (l.q) e.y = 0; for (const k of FILV) if (k in l.v) v[k] = l.v[k]; v.tp = new Set(l.tp); Object.assign(lg, l.lg); lgS.l = l.li || ''; H.splice(0, H.length, ...l.H); hi = l.hi; return true
  } catch { return false }
}
addEventListener('pagehide', guardaLugar); document.addEventListener('visibilitychange', () => { if (document.hidden) guardaLugar() })
const voltar = () => hi > 0 ? irH(-1) : fecharPagina()
addEventListener('scroll', () => { H[hi].y = scrollY })
const livre = () => !document.querySelector('dialog[open]') && $('#menu').hidden
addEventListener('keydown', e => { if (!livre()) return; const d = e.altKey && { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); irH(d) } else if (v.pag && (e.key === 'Escape' || (e.key === 'Backspace' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)))) { e.preventDefault(); voltar() } })
addEventListener('mouseup', e => { const d = { 3: -1, 4: 1 }[e.button]; if (d) { e.preventDefault(); if (livre()) irH(d) } })
$('#hAnt').addEventListener('click', () => irH(-1)); $('#hPro').addEventListener('click', () => irH(1))
const abreAoClicar = (li, g) => { li.addEventListener('click', e => { if (!e.target.closest('button,select,input,a')) abrirPagina(g.id) }); li.addEventListener('keydown', e => { if (e.target === li && e.key === 'Enter') { e.preventDefault(); abrirPagina(g.id) } }) }
// Repinta a lista sem tirar a tela do lugar: a barra de filtros fica onde estava, mesmo que o destaque do topo apareça ou suma.
// Só muda de posição se o lugar deixou de existir (a lista encolheu) ou se você está digitando na busca: aí mostra o começo da lista.
function topo() {
  const pag = !!v.pag, f = $('.filtros'), antes = f.getBoundingClientRect().top, y = scrollY, cab = () => { const h = $('header'); return document.body.dataset.layout !== 'lateral' && getComputedStyle(h).position === 'sticky' ? h.offsetHeight : 0 }
  fecharPagina(true); if (pag || antes > 0) ate = 0; pintar(); if (aba === 'est' || noLog()) return; if (pag || aba !== 'bib') return scrollTo(0, 0); if (y < 2) return
  const agora = f.getBoundingClientRect().top + scrollY, alvo = agora - antes, max = document.documentElement.scrollHeight - innerHeight, digita = document.activeElement === $('#q')
  scrollTo(0, antes < cab() && (alvo > max + 2 || digita) ? Math.max(0, agora - cab()) : Math.max(0, alvo))
}

function ficha(id) {
  const orig = B.jogos.find(g => g.id === id), g = orig ? copia(orig) : { id: 'm' + Date.now().toString(36), nome: v.q, l: [{ f: 'Steam', t: '', lic: 'meu', c: ['PC'], o: '' }] }
  const d = $('#ficha'), tirados = []
  const des = () => {
    const nome = el('input', { value: g.nome, id: 'fNome', oninput: e => g.nome = e.target.value })
    d.replaceChildren(el('h2', {}, orig ? 'Corrigir jogo' : 'Adicionar jogo'), el('label', {}, 'Nome', nome), el('h3', {}, 'Onde você tem'),
      ...g.l.map((l, i) => el('div', { class: 'caixa' },
        el('div', { class: 'duas' }, el('label', {}, 'Loja', (() => { const s = el('select', { onchange: e => { l.f = e.target.value; l.c = [consPadrao(l.f)]; des() } }, ...[...new Set([...Object.keys(FT), 'Mídia física', 'Outra', l.f])].map(x => el('option', { value: x }, x))); s.value = l.f; return s })()),
          el('label', {}, 'Licença', (() => { const s = el('select', { onchange: e => { l.lic = e.target.value; if (l.lic === 'conferir') { delete l.fixo; l.conf = true } else { l.fixo = true; delete l.conf } } }, ...Object.entries({ ...LIC, assinatura: servico({ f: l.f, lic: 'assinatura' }) === 'Assinatura' ? 'Outra assinatura' : servico({ f: l.f, lic: 'assinatura' }) }).map(([k, t]) => el('option', { value: k }, t))); s.value = l.lic; return s })())),
        el('label', {}, 'Nome ou edição nesta loja', el('input', { value: l.t, placeholder: g.nome, oninput: e => l.t = e.target.value })),
        el('div', { class: 'cons' }, ...CONS.map(c => el('label', { class: 'marca' }, el('input', { type: 'checkbox', checked: l.c.includes(c), onchange: e => { l.c = CONS.filter(x => x === c ? e.target.checked : l.c.includes(x)) } }), c))),
        el('label', {}, 'Anotação', el('input', { value: l.o || '', oninput: e => l.o = e.target.value })),
        el('button', { class: 'risco', onclick: () => { tirados.push(...g.l.splice(i, 1)); des() } }, 'Remover desta loja'))),
      el('button', { onclick: () => { g.l.push({ f: 'Steam', t: g.nome, lic: 'meu', c: ['PC'], o: '' }); des() } }, 'Adicionar outra loja'),
      (() => { const a = (k, y) => { g.x = g.x || {}; if (y === '' || y === undefined) delete g.x[k]; else g.x[k] = y }, lido = k => (D[g.id] || {})[k], cp = (t, k, o = {}) => el('label', {}, t, el('input', { value: (g.x && g.x[k]) ?? '', placeholder: lido(k) != null ? String(lido(k)) : '', oninput: e => a(k, o.type === 'number' && e.target.value !== '' ? Math.max(0, Math.min(o.max || 1e6, +e.target.value)) : e.target.value.trim()), ...o }))
        const est = el('select', { id: 'fEst', onchange: e => a('est', e.target.value) }, ...estOps(g).map(([k, t]) => el('option', { value: k }, t))); est.value = estado(g)
        const h = el('input', { type: 'number', min: 0, step: 'any', id: 'fHoras', value: g.x && g.x.min != null ? Math.round(g.x.min / 6) / 10 : '', placeholder: lido('min') ? String(Math.round(lido('min') / 6) / 10) : '', oninput: e => a('min', e.target.value === '' ? '' : Math.round(+e.target.value * 60)) }), u = el('input', { type: 'date', value: ((g.x && g.x.ult) || '').slice(0, 10), onchange: e => a('ult', e.target.value ? e.target.value + 'T12:00:00.000Z' : '') })
        return el('details', { class: 'caixa' }, el('summary', {}, 'Mais detalhes'), el('p', {}, 'Em cinza, o que o app achou sozinho. O que você escrever vale no lugar.'), el('div', { class: 'duas' }, el('label', {}, 'Estado de conclusão', est), (() => { const s = el('select', { id: 'fNota', onchange: e => a('nota', e.target.value === '' ? '' : +e.target.value) }, el('option', { value: '' }, 'Sem nota'), ...Array.from({ length: 11 }, (_, i) => el('option', { value: String(i * 10) }, txtNota(i / 2)))); s.value = estrelasDe(g) == null ? '' : String(estrelasDe(g) * 20); return el('label', {}, 'Sua nota', s) })(), el('label', {}, 'Horas jogadas', h), el('label', {}, 'Última sessão', u), cp('Série', 'serie'), cp('Distribuidora', 'pub'), cp('Desenvolvedora', 'dev'), cp('Região', 'regiao'), cp('Versão', 'versao'), cp('Classificação indicativa', 'cls'), cp('Ano de lançamento', 'ano', { type: 'number', max: 2100 }))) })(),
      el('div', { class: 'pe' }, orig && el('button', { class: 'esq risco', onclick: () => { d.close(); mudar(() => { const x = B.jogos.find(q => q.id === id); while (x.l.length) tirar(x, 0) }, 'Jogo removido') } }, 'Remover jogo'), el('button', { onclick: () => d.close() }, 'Cancelar'),
        el('button', { class: 'forte', onclick: () => {
          g.nome = g.nome.trim(); if (!g.nome) return avisar('Escreva o nome do jogo'); if (!g.l.length) return avisar('Escolha pelo menos uma loja'); if (g.l.some(l => !l.c.length)) return avisar('Marque ao menos uma plataforma em cada loja')
          for (const l of g.l) { l.t = l.t.trim() || g.nome; delete l.novo }
          g.mod = new Date().toISOString(); g.add = g.add || g.mod
          d.close(); mudar(() => {
            // Se mudou o nome ou a loja de uma licença lida, guarda o antigo para a busca não trazê-lo de volta.
            const agora = new Set(g.l.map(l => l.f + '|' + N.chave(l.t))); for (const l of orig ? orig.l : []) { const k = l.f + '|' + N.chave(l.t); if (!agora.has(k) && !B.ignorados.includes(k)) B.ignorados.push(k) }
            const outro = B.jogos.find(x => x.id !== g.id && N.chave(x.nome) === N.chave(g.nome))
            if (outro) { outro.l.push(...g.l); outro.x = { ...g.x, ...outro.x }; outro.mod = g.mod; B.jogos = B.jogos.filter(x => x.id !== g.id) } else if (orig) Object.assign(orig, g); else B.jogos.push(g)
          }, 'Salvo') } }, 'Salvar')))
  }
  des(); d.showModal(); $('#fNome').focus()
}

let marcadas = null
const CONSOLE = ['PlayStation', 'Xbox', 'Nintendo']
let noPC = [], lojasPC = []
// Lojas que não deram certo na última busca: cada uma ganha um botão para tentar só ela.
const falhas = new Map()
function poeFalhas() {
  for (const b of document.querySelectorAll('#busca .deNovo')) b.remove()
  for (const [k, x] of falhas) { const e = document.getElementById('e-' + k); if (!e) continue; e.className = x.estado; e.textContent = x.texto
    e.after(el('button', { class: 'deNovo', id: 'dn-' + k, 'aria-label': (x.login ? 'Entrar na conta: ' : 'Tentar de novo: ') + k, onclick: () => buscar([k]) }, x.login ? 'Entrar na conta' : 'Tentar de novo')) }
}
// Humble, Fanatical e GamersGate só vendem chaves para ativar em outra loja, onde o jogo já aparece. Saíram do app: leva embora o login e as chaves que ficaram "a conferir". O que é para baixar direto delas continua na lista.
const SOCHAVE = ['Humble', 'Fanatical', 'GamersGate']
function semLojasChave() {
  if (B.cfg.semChv) return; B.cfg.semChv = 1; for (const g of [...B.jogos]) for (let i = g.l.length - 1; i >= 0; i--) if (SOCHAVE.includes(g.l[i].f) && g.l[i].lic === 'conferir') tirar(g, i)
  if (Array.isArray(B.cfg.buscar)) B.cfg.buscar = B.cfg.buscar.filter(k => !SOCHAVE.includes(k)); window.estante.salvar(B); (async () => { for (const k of SOCHAVE) await window.estante.lojas('sair', k) })()
}
const lojasMarcadas = () => marcadas || (marcadas = new Set(B.cfg.buscar || [...Object.keys(FT).filter(k => FT[k].tipo !== 'manual' && !FT[k].extra), ...(B.cfg.extras || [])]))
// Busca sozinha: só nas lojas em que a pessoa já entrou, sem abrir janela nenhuma. Se um login venceu, avisa e não insiste.
const PRAZO = { dia: 20, semana: 6.5 * 24 }, quandoAuto = () => B.cfg.autoBusca || 'semana'
async function buscaSozinha(forca) {
  if (!B || buscando || document.querySelector('dialog[open]') || !B.jogos.length || (!forca && (quandoAuto() === 'nunca' || Date.now() - new Date(B.cfg.autoQuando || 0) < PRAZO[quandoAuto()] * 36e5))) return null
  const i = await window.estante.lojas('info'); if (i.erro) return null; const fora = new Set(B.cfg.lojasFora || []), l = Object.keys(FT).filter(k => FT[k].tipo !== 'manual' && i.ok[k] && (i.ok[k].conectada || ((i.ok[k].semLogin || i.ok[k].pc) && B.ultima[k])) && !fora.has(k) && (FT[k].addon || temPlat(aparDe(k)))); if (!l.length) return null
  buscando = true; try {
    const r = await window.estante.buscar(l, { ...B.cfg, semConta: false, calado: true }), a0 = copia(B); if (!Object.keys(r).length && !l.some(k => falhas.has(k))) return null
    const { res, mudou, foram } = juntaLojas(r); B.cfg.autoQuando = a0.cfg.autoQuando = new Date().toISOString(); if (res.length) for (const g of B.jogos) for (const x of g.l) if (x.novo && x.novo !== hoje()) delete x.novo
    const venc = l.filter(k => falhas.has(k) && /login venceu/.test(falhas.get(k).texto)); antes = res.length || mudou.length || foram.length ? a0 : null; await gravar()
    if (res.length) avisar((res.length === 1 ? 'Jogo novo na sua biblioteca: ' + res[0] : res.length + ' jogos novos na sua biblioteca: ' + res.slice(0, 3).join(', ') + (res.length > 3 ? ' e mais ' + (res.length - 3) : '')) + (venc.length ? '. O login venceu em: ' + venc.join(', ') : ''), true)
    else if (venc.length) avisar('O login venceu em: ' + venc.join(', ') + '. Os jogos continuam na lista')
    if (venc.length && !cxAviso.hidden) cxAviso.append(el('button', { onclick: () => { cxAviso.hidden = true; telaConf('lojas') } }, 'Entrar de novo')); return { l, res, venc }
  } catch { return null } finally { buscando = false; if ($('#busca').open) telaBusca() }
}
setTimeout(() => buscaSozinha().catch(() => {}), 75000); setInterval(() => buscaSozinha().catch(() => {}), 2 * 36e5)
function telaBusca() {
  const nova = !B.jogos.length && !B.cfg.buscar
  const d = $('#busca'), todos = Object.keys(FT).filter(k => FT[k].tipo !== 'manual' && !(B.cfg.lojasFora || []).includes(k) && (FT[k].addon || temPlat(aparDe(k)))), grupos = [['pc', 'PC', todos.filter(k => !CONSOLE.includes(k) && !FT[k].addon)], ['con', 'Consoles', todos.filter(k => CONSOLE.includes(k))], ['add', 'Add-ons', todos.filter(k => FT[k].addon)]].filter(g => g[2].length)
  // Vale a última escolha. Na primeira vez, só as lojas principais.
  if (nova && !marcadas) marcadas = new Set(todos.filter(k => CONSOLE.includes(k) || noPC.includes(k)))
  lojasMarcadas()
  const guarda = () => { B.cfg.buscar = [...marcadas]; window.estante.salvar(B) }
  const acerta = () => { for (const [id, l] of [['fTodas', todos], ...grupos.map(g => ['g-' + g[0], g[2]])]) { const c = document.getElementById(id), n = l.filter(k => marcadas.has(k)).length; c.checked = n === l.length; c.indeterminate = n > 0 && n < l.length }
    for (const k of todos) document.getElementById('f-' + k).checked = marcadas.has(k); const n = todos.filter(k => marcadas.has(k)).length; $('#bIr').disabled = !n || buscando; $('#bIr').textContent = !n ? 'Escolha uma loja' : n === 1 ? 'Buscar em 1 loja' : 'Buscar em ' + n + ' lojas' }
  const tudo = (id, t, l, cls) => el('label', { class: 'marca ' + cls }, el('input', { type: 'checkbox', id, onchange: e => { for (const k of l) e.target.checked ? marcadas.add(k) : marcadas.delete(k); acerta(); guarda() } }), el('b', {}, t))
  const linha = k => el('div', { class: 'fonte' }, el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'f-' + k, onchange: e => { e.target.checked ? marcadas.add(k) : marcadas.delete(k); acerta(); guarda() } }), k), k === 'Rockstar' ? el('input', { class: 'campoR', placeholder: 'Apelido na Rockstar (só se o app não achar)', 'aria-label': 'Nome do seu perfil Rockstar', value: B.cfg.rockstar || '', onchange: e => { B.cfg.rockstar = e.target.value.trim(); window.estante.salvar(B) } }) : '', el('small', { id: 'e-' + k, title: FT[k].dica }, FT[k].conta && !B.cfg.semConta ? 'Pelo PC e pela sua conta' : { site: 'Pelo site, com login', conta: 'Pela sua conta', addon: 'Add-on, pelo site' }[FT[k].tipo] || 'Pelo aplicativo instalado, sem login'), el('small', {}, B.ultima[k] ? 'Última: ' + br(B.ultima[k]) : noPC.includes(k) ? 'Encontrada neste PC' : ''), antesDeBuscar(k) ? el('small', { class: 'avisoU' }, antesDeBuscar(k)) : '')
  d.replaceChildren(...(!B.jogos.length ? [el('h2', {}, 'Vamos achar os seus jogos'), el('p', {}, (noPC.length ? 'Já marquei as lojas que encontrei neste PC' + (todos.some(k => CONSOLE.includes(k)) ? ' e os consoles que você escolheu' : '') + '. ' : 'Não encontrei lojas instaladas neste PC, e não faz falta: a sua biblioteca vem direto das suas contas. ') + 'Marque todas as lojas em que você tem jogos, mesmo sem o programa dela instalado.'), el('p', {}, 'Nas que pedem login, abre a página oficial da loja: é ela que recebe a sua senha, o app não guarda. Se uma janela ficar parada, feche-a, e a busca segue para a próxima loja.')] : [el('h2', {}, 'Onde você quer buscar?'), el('p', {}, 'O app só procura nas lojas marcadas e lembra da escolha para a próxima vez. Desmarque as que pedem login toda hora.')]),
    el('p', { class: 'dicaT', id: 'dicaProg' }, 'Dica: com o programa da loja instalado neste PC (Steam, Epic, GOG Galaxy, Ubisoft Connect, EA ou Xbox), a leitura fica mais completa e mostra o que está instalado. Não é obrigatório.'),
    tudo('fTodas', 'Selecionar tudo', todos, 'gTudo'), el('div', { class: 'gCols' }, ...grupos.map(([id, t, l]) => el('section', { class: 'gBusca', 'aria-label': t }, tudo('g-' + id, id === 'pc' ? 'Todas as lojas de PC' : id === 'con' ? 'Todos os consoles' : 'Todos os add-ons', l, 'gTopo'), ...l.map(linha)))),
    el('div', { id: 'res' }),
    el('details', { class: 'caixa' }, el('summary', {}, 'Mais opções'), el('label', { class: 'marca junto' }, el('input', { type: 'checkbox', id: 'fConta', checked: !B.cfg.semConta, onchange: e => { B.cfg.semConta = !e.target.checked; window.estante.salvar(B); telaBusca(); d.querySelector('details').open = true } }), el('span', {}, 'GOG, Epic e Ubisoft: conferir também na conta. Desmarcado, lê só o que está no PC e não pede login.')),
      el('p', {}, 'Lojas que você nunca usa podem sair desta tela em Configurações, Add-ons.'), el('h3', {}, 'Colar uma lista'), el('p', {}, 'Para qualquer loja: um nome por linha.'),
      (() => { const s = el('select', { id: 'cLoja' }, ...[...Object.keys(FT), 'Mídia física', 'Outra'].map(x => el('option', { value: x }, x))); s.value = 'Outra'; return s })(), el('textarea', { id: 'cTxt', 'aria-label': 'Nomes dos jogos' }),
      el('button', { onclick: () => { const f = $('#cLoja').value, its = $('#cTxt').value.split('\n').map(t => ({ t, c: [consPadrao(f)] })); receber({ [f]: { itens: its } }) } }, 'Adicionar a lista colada')),
    el('div', { class: 'pe fixo' }, el('button', { id: 'bFecha', onclick: () => buscando ? window.estante.cancelar() : d.close() }, 'Fechar'), el('button', { id: 'bIr', class: 'forte', onclick: buscar }, 'Buscar')))
  if (!d.open) d.showModal(); acerta(); if (!buscando) poeFalhas()
}
async function buscar(so, mais) {
  const uma = Array.isArray(so) ? so : null; for (const b of document.querySelectorAll('#busca .deNovo')) b.remove()
  buscando = true; for (const c of $('#busca').querySelectorAll('input[type=checkbox]')) c.disabled = true; $('#bIr').disabled = true; $('#bFecha').textContent = 'Cancelar'; $('#res').replaceChildren(el('p', { class: 'lendoL', id: 'lendoL', role: 'status' }, el('i', { 'aria-hidden': 'true' }), el('span', {}, uma ? 'Abrindo ' + uma[0] + '…' : 'Começando a busca…'))); $('#lendoL').scrollIntoView({ block: 'nearest' })
  try { const l = uma || Object.keys(FT).filter(k => marcadas.has(k) && (FT[k].addon || temPlat(aparDe(k))) && !(B.cfg.lojasFora || []).includes(k)); for (const k of l) falhas.delete(k); const r = await window.estante.buscar(l, uma ? { ...B.cfg, semConta: false, entrar: true, ...(mais && mais.chave ? { chave: true } : {}) } : B.cfg); await receber(r) } catch (e) { avisar('A busca falhou: ' + e.message) }
  buscando = false; for (const c of $('#busca').querySelectorAll('input[type=checkbox]')) c.disabled = false; $('#bIr').disabled = false; $('#res').scrollIntoView({ block: 'nearest' }); $('#bFecha').textContent = 'Fechar'; poeFalhas()
  const fl = [...falhas].filter(([, x]) => !/pelo GOG Galaxy/.test(x.texto)).map(x => x[0])
  if (fl.length && !uma) $('#res').prepend(el('p', { class: 'caixa' }, (fl.length === 1 ? 'Uma loja não foi lida pela conta: ' : fl.length + ' lojas não foram lidas pela conta: ') + fl.join(', ') + '. Use o botão ao lado do nome para tentar só ela, sem repetir as outras.'))
  if (uma) { const b = $('#dn-' + CSS.escape(uma[0])) || $('#f-' + CSS.escape(uma[0])); if (b && !document.querySelector('#avisoC[open]')) { b.focus(); b.scrollIntoView({ block: 'center' }) } }
}
// Junta o que as lojas entregaram. Vale para a busca pedida e para a que o app faz sozinho.
function juntaLojas(r) {
  const res = []; for (const g of B.jogos) for (const l of g.l) delete l.novo
  const mudou = [], foram = []
  for (const [f, x] of Object.entries(r).sort((a, b) => (a[0] === 'Rockstar') - (b[0] === 'Rockstar'))) { if (f === 'Rockstar') x.itens = semRepetirRockstar(B, x.itens); if (x.soConsole) N.passarXbox(B, x.soConsole); if (x.testes && x.testes.length) N.tiraTestes(B, f, x.testes); N.acertarConsole(B, f, x.itens); mudou.push(...N.promover(B, f, x.itens)); if (x.completo) N.ausentes(B, f, x.itens); if (f === 'Ubisoft') N.rebaixar(B, f, x.itens); const n = N.juntar(B, f, x.itens, hoje()); if (x.naConta) { const s = N.sairam(B, f, [...x.naConta, ...x.itens.map(y => y.t)], hoje(), g => ((D[g.id] || {}).alvos || []).some(a => a.f === f && a.inst)); foram.push(...s.foi) } B.ultima[f] = hoje(); res.push(...n.map(t => t + ' (' + f + ')')) }
  mudou.push(...irmasPS()); compradasUbi(); return { res, mudou, foram }
}
async function receber(r) {
  antes = copia(B)
  const duv = () => new Set(B.jogos.flatMap(g => g.l.filter(l => l.lic === 'conferir' || (l.ded && !l.fixo)).map(l => l.f + '|' + N.chave(l.t)))), eram = duv()
  const { res, mudou, foram } = juntaLojas(r)
  const primeira = !antes.jogos.length; if (primeira) for (const g of B.jogos) for (const l of g.l) delete l.novo
  await gravar(); const box = $('#res')
  box.replaceChildren(el('h3', {}, !Object.keys(r).length ? 'Nenhuma fonte foi lida' : res.length ? res.length + (res.length === 1 ? ' jogo novo' : ' jogos novos') : 'Nenhum jogo novo'), ...(mudou.length ? [el('p', {}, mudou.length === 1 ? '1 licença melhorou:' : mudou.length + ' licenças melhoraram:'), el('ul', { class: 'achados' }, ...mudou.map(m => el('li', {}, m.nome + ': de ' + LIC[m.de] + ' para ' + LIC[m.para])))] : []), ...(foram.length ? [el('p', {}, 'Saíram da biblioteca, porque eram do Ubisoft+ e não estão mais na sua conta:'), el('ul', { class: 'achados' }, ...foram.map(t => el('li', {}, t)))] : []), ...(res.length ? [el('ul', { class: 'achados' }, ...res.map(t => el('li', {}, t))), el('div', { class: 'pe' }, el('button', { onclick: async () => { B = antes; antes = null; await gravar(); box.replaceChildren(el('p', {}, 'Os achados foram descartados.')) } }, 'Descartar achados'), el('button', { onclick: () => { $('#busca').close(); limpaTipo(); Object.assign(v, { s: primeira ? 'todos' : 'novos', pre: 'tudo', fl: {}, p: 'Tudo', loja: '', q: '' }); $('#q').value = ''; topo() } }, 'Ver na lista'))] : []))
  // Terminou de ler as contas: se sobrou dúvida nova, explica o que é e quantos são.
  if ([...duv()].some(k => !eram.has(k))) avisoConf()
}
window.estante.aoBuscar(d => { const e = document.getElementById('e-' + d.fonte); if (e) { e.className = d.estado; e.textContent = d.texto }; const lL = document.querySelector('#lendoL span'); if (lL) lL.textContent = d.fonte + ': ' + d.texto; const pc = /\(conta: /.test(d.texto) || /^\d+ itens lidos, pelo GOG Galaxy/.test(d.texto); if (d.estado === 'erro' || (d.estado === 'ok' && pc)) falhas.set(d.fonte, { estado: d.estado, texto: d.texto, login: pc || /janela|login|conta|entrar|minutos/i.test(d.texto) }); else if (d.estado === 'ok') falhas.delete(d.fonte) })

$('#busca').addEventListener('cancel', e => { if (buscando) e.preventDefault() })
let tq; $('#q').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { v.q = e.target.value.trim(); aba === 'ass' ? pintaAss(true) : aba === 'est' || noLog() ? (lg.ate = 300, pintar()) : aba !== 'bib' ? mudaAba('bib', true) : topo() }, 90) })
$('#loja').addEventListener('change', e => { v.loja = e.target.value; topo() }); $('#ordem').addEventListener('change', e => { v.ordem = e.target.value; topo() })
$('#bBusca').addEventListener('click', telaBusca); $('#bNovo').addEventListener('click', () => ficha()); $('#bMais').addEventListener('click', () => telaConf('geral'))
let altoM = ''; const medir = () => { const c = document.querySelector('header'), a = (document.body.dataset.layout === 'lateral' && c.offsetWidth < innerWidth * .6 ? 38 : c.offsetHeight) + 'px'; if (a !== altoM) document.documentElement.style.setProperty('--alto', altoM = a) }; new ResizeObserver(medir).observe(document.querySelector('header')) // muda com a largura, com a letra que termina de carregar e com o layout
addEventListener('keydown', e => { if (e.ctrlKey && e.key === 'f') { e.preventDefault(); $('#q').focus(); $('#q').select() } })
new IntersectionObserver(x => { if (x[0].isIntersecting && B && aba === 'bib' && ate < fila.length) mais() }, { rootMargin: '600px' }).observe($('#fim'))
for (const b of document.querySelectorAll('#vista button')) b.addEventListener('click', () => { B.cfg.vista = b.dataset.v; window.estante.salvar(B); topo() })
window.estante.aoCapa(({ id, a }) => { if (a) CP[id] = a; else delete CP[id]; const g = B && achaJ(id); if (g) for (const e of document.querySelectorAll('.capa[data-id="' + CSS.escape(id) + '"]')) { const n = capa(g); n.classList.add(...e.classList); e.replaceWith(n) } else for (const e of document.querySelectorAll('.capa[data-x="' + CSS.escape(id) + '"]')) { const w = regX(e.dataset.w); if (w) e.replaceWith(vesteX(capaX(w), e)) } })
let tAnd; window.estante.aoCapas(d => { const a = $('#andamento'); clearTimeout(tAnd); a.hidden = false; const n = d.feitas.toLocaleString('pt-BR') + ' de ' + d.total.toLocaleString('pt-BR'); a.textContent = d.fim ? (d.semInternet ? 'A busca de capas e informações parou por falta de resposta (' + n + '). Tenta de novo quando o app abrir.' : d.capas.toLocaleString('pt-BR') + ' capas prontas') : 'Buscando capas e informações: ' + n; if (d.fim) tAnd = setTimeout(() => a.hidden = true, 7000) })
window.estante.aoDado(({ id, d }) => { D[id] = d; if (B && id === destId) pintaDest(); if (B && id === (v.pag || v.sel) && !(document.activeElement && document.activeElement.id === 'dEst')) detalhe() })
let tD; window.estante.aoDados(d => { D = d; clearTimeout(tD); tD = setTimeout(() => { if (B && !document.querySelector('dialog[open]') && $('#menu').hidden && !$('#painel').contains(document.activeElement)) pintar() }, 200) })
$('#bFiltros').addEventListener('click', () => { poePainel('painel', !painelOn('painel')); pintar() }); $('#bLimpaF').addEventListener('click', () => limpaPainel())
$('#bOrd').addEventListener('click', () => { const poe = (s, k) => { s.value = k; s.dispatchEvent(new Event('change')) }, l = s => [...s.options].map(o => [o.value, o.textContent.replace('Agrupar: ', '')]); folha($('#bOrd'), [['Ordenar por', l($('#ordem')), $('#ordem').value, k => poe($('#ordem'), k)], ['Agrupar por', l($('#grupo')), $('#grupo').value, k => poe($('#grupo'), k)]]) })
// Espera também os outros scripts da página: com a lista vazia, os dados chegam antes deles.
const telaPronta = new Promise(ok => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => ok()) : ok())
// Primeiro sabe se a pessoa já entrou e espera a lista da conta; só depois decide o que oferecer. Antes a tela de trazer jogos abria toda vez, mesmo para quem já tinha entrado.
const NAWEB = () => document.body.classList.contains('web'), contaVazia = () => haConta() && !!Conta.quem() && !B.jogos.length
// Quem já fez lista, diário ou backlog entra direto, mesmo sem ter trazido a biblioteca.
const temAlgo = () => B.jogos.length + (B.fora || []).length + Object.keys(B.cfg.listas || {}).length > 0
window.estante.carregar().then(async r => { await telaPronta; CP = r.capas; D = r.dados; B = r.base; FT = r.fontes; UBIP = new Set(r.ubiPlus || []); semLojasChave(); if (duvidaUbi(r.ubiPlus || []) + irmasPS().length) window.estante.salvar(B); noPC = r.noPC || []; pegaProg(); lojasPC = r.lojasPC || []; modelosPS(); if (!B.cfg.layout && !B.cfg.tem && !B.jogos.length) B.cfg.layout = 'refugio'; Skin.inicia(); pintaBotaoPerfil(); const volta = !(NAWEB() && location.hash) && leLugar(); topo(); if (volta) irH(0); window.estante.assin().then(chegouAss); if (haConta()) await Conta.liga().catch(() => {}); if (contaVazia()) await Promise.race([Conta.roda(true), new Promise(r => setTimeout(r, 6000))]); if (await recebePedido()) return; if (NAWEB()) abaDoEndereco(); if (!B.cfg.tem) B.jogos.length ? telaTem() : boasVindas(); else if (!B.jogos.length) temAlgo() || contaVazia() && NAWEB() ? pintar() : telaBusca(); else agendaPix() }).catch(e => { $('#vazio').hidden = false; $('#vazio').textContent = 'Não consegui abrir a lista: ' + e.message })

// Nome da loja ao passar o mouse na logo.
const cxDica = el('div', { id: 'dica', role: 'tooltip', hidden: true }); document.body.append(cxDica)
addEventListener('pointerover', e => { const a = e.target.closest && e.target.closest('[data-dica]'); if (!a) { cxDica.hidden = true; return } cxDica.textContent = a.dataset.dica; cxDica.hidden = false; const r = a.getBoundingClientRect(), w = cxDica.offsetWidth, h = cxDica.offsetHeight; cxDica.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; cxDica.style.top = (r.top - h - 6 < 4 ? r.bottom + 6 : r.top - h - 6) + 'px' })
addEventListener('scroll', () => { cxDica.hidden = true }); addEventListener('blur', () => { cxDica.hidden = true })

// "O que você tem": aparece na primeira vez e fica em Configurações.
const NAPAR = { PC: ['PC', 'Steam, Epic, GOG e outras lojas de computador'], PlayStation: ['PlayStation', 'Marque quais você tem'], Xbox: ['Xbox', 'Marque quais você tem. São os jogos de console, separados dos de PC'], Nintendo: ['Nintendo', 'Marque quais você tem'],
  PS5: ['PlayStation 5', 'Marca o PS4 junto, porque roda os jogos dele'], PS4: ['PlayStation 4', 'Sem os exclusivos do PS5'], PS3: ['PlayStation 3', 'Os jogos de PS3 só rodam nele'], 'Switch 2': ['Nintendo Switch 2', 'Marca o Switch junto, porque roda os jogos dele'], Switch: ['Nintendo Switch', 'Sem os exclusivos do Switch 2'], 'Xbox Series': ['Xbox Series X|S', 'Marca o Xbox One junto, porque roda os jogos dele'] }
const NMOD = { ...NAPAR, Xbox: ['Xbox One', 'Sem os exclusivos do Series X|S'] }
function caixasTem(sel, muda) {
  const cx = el('div', { class: 'aparelhos', role: 'group', 'aria-label': 'Aparelhos' }), usual = { PlayStation: 'PS5', Nintendo: 'Switch', Xbox: 'Xbox Series' }, ultimo = {}
  const pinta = (foco, modelo) => {
    cx.replaceChildren(...PLATS.map(p => {
      const ms = daPlat(p), on = ms.some(m => sel.has(m)), um = ms.length === 1
      const pai = el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-a': p, checked: on, onchange: e => { if (e.target.checked) for (const m of ultimo[p] || [um ? ms[0] : usual[p]]) sel.add(m); else { ultimo[p] = ms.filter(m => sel.has(m)); for (const m of ms) sel.delete(m) } juntaTem(sel); if (muda(e) === false) for (const m of ultimo[p]) sel.add(m); pinta(p) } }), el('span', {}, el('b', {}, NAPAR[p][0]), el('small', {}, NAPAR[p][1])))
      return el('div', { class: 'aparelho a' + p }, pai, !um && on && el('div', { class: 'modelos', role: 'group', 'aria-label': 'Quais ' + p }, ...ms.map(m => el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-a': m, checked: sel.has(m), disabled: sel.has(NOVO[m]), onchange: e => { e.target.checked ? sel.add(m) : sel.delete(m); juntaTem(sel); if (muda(e) === false) sel.add(m); pinta(m, true) } }), el('span', {}, el('b', {}, NMOD[m][0]), el('small', {}, sel.has(NOVO[m]) ? 'Já vem com o ' + NMOD[NOVO[m]][0] : NMOD[m][1]))))))
    })); if (foco) (cx.querySelector((modelo ? '.modelos ' : '') + '[data-a="' + foco + '"]') || cx.querySelector('[data-a="' + platDe(foco) + '"]'))?.focus()
  }
  pinta(); return cx
}
function telaTem() {
  const cs = new Set(B.jogos.flatMap(g => g.l.flatMap(l => l.c))), sel = new Set(); for (const c of cs) if (c !== 'PS3' && c !== 'PS4') sel.add(c)
  if (cs.has('PS4') && !cs.has('PS5')) sel.add('PS4'); if (B.jogos.some(g => g.l.some(l => l.c.length && l.c.every(c => c === 'PS3')))) sel.add('PS3'); juntaTem(sel)
  const d = $('#tem'), ok = el('button', { class: 'forte', id: 'bTem', disabled: !sel.size, onclick: async () => { B.cfg.tem = APAR.filter(k => sel.has(k)); d.close(); await gravar(); topo(); if (!B.jogos.length) telaBusca() } }, 'Continuar')
  d.replaceChildren(el('img', { class: 'capaPV', src: 'arte/capa.svg', alt: "Player's Vault: todos os seus jogos num lugar só", draggable: false }), el('h2', {}, 'O que você tem?'), el('p', {}, 'Marque os aparelhos em que você joga. O app mostra só as bibliotecas deles.' + (sel.size ? ' Já deixei marcados os que têm jogos na sua lista.' : '')), caixasTem(sel, () => { ok.disabled = !sel.size }), el('p', { class: 'dicaT' }, 'Dá para mudar quando quiser em Configurações. Desmarcar não apaga nenhum jogo.'), el('div', { class: 'pe' }, ok)); d.showModal()
}
$('#tem').addEventListener('cancel', e => e.preventDefault()); $('#tem').addEventListener('close', () => { if (!B.cfg.tem) B.jogos.length ? telaTem() : boasVindas() })
