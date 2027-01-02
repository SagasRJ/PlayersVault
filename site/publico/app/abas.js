// Aba Assinaturas e tela de Configurações (com os add-ons).
const A = window.Assin; let aba = 'bib', AS = null, ixB = null, ixA = null, visA = [], ateA = 0; const va = { p: [], est: '', plat: [], multi: '', sit: '', m: '' }
const limpaAss = p => Object.assign(va, { p: p ? [p] : [], est: '', plat: [], multi: '', sit: '', m: '' }), nAss = () => !!va.m + va.p.length + va.plat.length + !!va.est + !!va.multi + !!va.sit
// Um filtro elimina o outro: só passa o jogo que atende a tudo que está marcado.
const servDe = s => s.slice(0, 3) === 'ps-' ? 'ps' : s.slice(0, 3) === 'gp-' ? 'gp' : s
// Novidade que já está de saída do mesmo serviço não conta como "Chegaram agora". No Essential a data é só o prazo de resgate: resgatou, o jogo fica.
const marcaS = (j, x, k) => !!x[k] && (k !== 'novo' || x.s === 'ps-ess' || !j.p.some(y => y.sai && y.s !== 'ps-ess' && servDe(y.s) === servDe(x.s)))
function passaAss(j, f, pal, dono) {
  const ent = j.p.filter(x => !x.vem || f.sit === 'vem' || (pal.length && !f.p.length)); if (!ent.length) return false
  const doPlano = f.p.length ? ent.filter(x => f.p.some(k => x.s === k || servDe(x.s) === k)) : ent, d = f.est && dono(j)
  return (!f.p.length || (cruza() ? f.p.every(k => ent.some(x => x.s === k || servDe(x.s) === k)) : doPlano.length > 0)) && (!f.plat.length || f.plat[cruza() ? 'every' : 'some'](c => doPlano.some(x => x.c.includes(c)))) && (!f.sit || doPlano.some(x => marcaS(j, x, f.sit))) &&
    (!f.multi || (new Set(ent.map(x => servDe(x.s))).size > 1) === (f.multi === 'mais')) && (!f.est || (f.est === 'tem' ? !!(d && d.seu) : f.est === 'sem' ? !(d && d.seu) : !!d && !d.seu))
}
let baseA = [], donoA = null
// Os filtros do painel; o serviço, as novidades e "Que eu não tenho" já estão à vista.
const nFilA = () => va.plat.length + !!va.multi + (va.est && va.est !== 'sem' ? 1 : 0)
function painelAss() {
  const p = $('#painel'), b = $('#bFiltrosA'), n = nAss(), aberto = painelOn('painelAss') && !!AS, fecha = () => { poePainel('painelAss', false); painelAss(); $('#bFiltrosA').focus({ preventScroll: true }) }; p.hidden = !aberto; document.body.classList.toggle('comPainel', aberto)
  if (b) { rotFil(b, nFilA()); b.setAttribute('aria-expanded', String(aberto)) } if (!aberto) return
  const foco = p.contains(document.activeElement) && document.activeElement.dataset.t, y = p.scrollTop, pal = palavras(v.q)
  const caixa = (campo, k, t) => {
    const lista = Array.isArray(va[campo]), pai = campo === 'p' && ['ps', 'gp'].includes(servDe(k)) ? servDe(k) : '', filhos = pai ? A.PLANOS.map(x => x[0]).filter(x => servDe(x) === pai && AS.jogos.some(j => j.p.some(y => y.s === x))) : [], on = lista ? va[campo].includes(k) || (!cruza() && !!pai && va[campo].includes(pai)) : va[campo] === k, com = { ...va, [campo]: lista ? cruza() ? [...new Set([...va[campo], k])] : [k] : k }, q = baseA.filter(j => passaAss(j, com, pal, donoA)).length
    return el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-t': campo + ':' + k, checked: on, disabled: !q && !on, onchange: e => { va[campo] = lista ? [...marcaArvore(va[campo], k, e.target.checked, pai, filhos)] : e.target.checked ? k : ''; pintaAss(true) } }), el('span', {}, t), el('small', {}, q.toLocaleString('pt-BR')))
  }
  const grupo = (t, ...f) => el('div', { class: 'grupo', role: 'group', 'aria-label': t }, el('span', { class: 'rot' }, t), ...f.filter(Boolean)), tem = f => AS.jogos.some(j => j.p.some(f)), ex = Object.entries(AS.extra)
  const ORD = ['PC', 'PS5', 'PS4', 'Xbox'], plats = [...new Set([...AS.jogos.flatMap(j => j.p.flatMap(x => x.c)), ...va.plat])].sort((a, b) => (ORD.indexOf(a) + 1 || 9) - (ORD.indexOf(b) + 1 || 9) || a.localeCompare(b))
  p.replaceChildren(el('div', { class: 'ptopo' }, el('h2', {}, 'Filtrar'), el('span', { class: 'junto2' }, el('button', { class: 'elo', disabled: !n, onclick: () => { limpaAss(); pintaAss(true) } }, 'Limpar'), el('button', { class: 'elo', id: 'bRecolheA', title: 'Recolher os filtros', onclick: fecha }, ehCel() ? 'Fechar' : 'Recolher'))),
    ...chaveModo(() => { pintaAss(true); $('#painel .chave')?.focus({ preventScroll: true }) }, true),
    grupo('Na sua biblioteca', caixa('est', 'sem', 'Que eu não tenho'), caixa('est', 'tem', 'Que eu já tenho'), caixa('est', 'serv', 'Só tenho por serviço')),
    grupo('Serviço', ...[['PS Plus', 'ps'], ['Game Pass', 'gp']].filter(([, k]) => AS.fontes[k]).flatMap(([t, k]) => [caixa('p', k, t), el('div', { class: 'filhos', role: 'group', 'aria-label': 'Planos do ' + t }, ...A.PLANOS.filter(x => x[1] === t).map(x => caixa('p', x[0], x[2])))]), ...ex.map(([k, t]) => caixa('p', k, t)), el('hr', {}), caixa('multi', 'mais', 'Em mais de um serviço'), caixa('multi', 'um', 'Em um serviço só')),
    plats.length > 0 && grupo('Plataforma', ...plats.map(c => caixa('plat', c, c))),
    tem(x => x.novo || x.sai || x.vem) && grupo('Novidades dos catálogos', ...[['novo', 'Chegaram agora'], ['sai', 'Saem em breve'], ['vem', 'Vão chegar']].map(([k, t]) => caixa('sit', k, t))), peF(visA.length, fecha))
  for (const x of [...p.childNodes]) if (x.nodeType === 3) x.remove()
  p.scrollTop = y; if (foco) p.querySelector('[data-t="' + CSS.escape(foco) + '"]')?.focus({ preventScroll: true })
}
const chamar = async (a, x) => { const r = await window.estante.addons(a, x); if (r.erro) throw Error(r.erro); return r.ok }
let asS = ''
function chegouAss(d) { const s = JSON.stringify(d); if (AS && s === asS) return; asS = s; AS = d; ixA = A.indiceAss(d.jogos); ligaDes(); if (!B) return; guardaSai(); aba === 'ass' ? pintaAss() : noLog() ? pintaLog() : (naBusca(), detalhe()) }
window.estante.aoAssin(chegouAss)
// Jogos da lista de desejos do Quick Save que estão em algum serviço agora: para a pessoa não comprar o que já pode jogar.
let desJ = new Set()
const ligaDes = () => { desJ = new Set(AS && ixA && haConta() ? Conta.meusDesejos().map(w => A.naAss(ixA, [w.n, ...w.al])).filter(j => j && soHoje(j)) : []) }
if (haConta()) Conta.aoDesejar(() => { ligaDes(); if (aba === 'ass' && !document.querySelector('dialog[open]') && $('#menu').hidden) pintaAss(); else if (B && v.pag && !document.querySelector('dialog[open]') && $('#menu').hidden) detalhe() })
const soHoje = j => j.p.some(x => !x.vem)
const planosDe = j => A.resumo(j.p, AS.extra), ddmm = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '', NSERV = { ps: 'da PS Plus', gp: 'do Game Pass' }
// O jogo do mês do Essential não sai da conta de quem resgatou: o que acaba é o prazo para resgatar.
const txtSai = x => x.s === 'ps-ess' && x.ate ? 'Resgate até ' + ddmm(x.ate) : 'Sai ' + (x.ate ? 'em ' + ddmm(x.ate) : 'em breve'), txtVem = x => x.vz ? 'Vazamento' : x.de ? 'Chega em ' + ddmm(x.de) : 'Em breve'
// O que vai entrar na PS Plus: vazamento nunca se lê como confirmado, e cada aviso leva à notícia.
const MESV = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], NPS = { 'ps-ess': 'Essential', 'ps-extra': 'Extra', 'ps-deluxe': 'Deluxe' }
const txtVaza = x => x.vz ? 'Vazamento: deve entrar na PS Plus ' + NPS[x.s] + (x.de ? ' em ' + MESV[+x.de.slice(5, 7) - 1] + ' (previsto: ' + ddmm(x.de) + ')' : ' em breve') : 'Confirmado pela Sony: entra na PS Plus ' + NPS[x.s] + (x.de ? ' em ' + ddmm(x.de) : ' em breve')
function avisoVem(j, p, rg) {
  const l = j.p.filter(x => x.vem && NPS[x.s] && (x.vz || x.cf)); if (!l.length) return null; const e = rg && X(rg).est, meu = [p && p.seu && 'Você já tem este jogo', e && e !== 'nao' && 'No seu backlog: ' + EST[e], rg && X(rg).fav && 'Nos seus favoritos'].filter(Boolean)
  return el('div', { class: 'vemA' }, meu.length > 0 && el('b', {}, meu.join(' · ')), ...l.flatMap(x => [el('small', {}, txtVaza(x)), (x.fo || []).length > 0 && el('small', { class: 'foA' }, 'Fonte: ', ...x.fo.slice(0, 3).flatMap((f, i) => [i ? ', ' : '', el('button', { class: 'elo', title: 'Abrir a notícia', onclick: () => window.estante.verNaLoja(f.u) }, f.s)]))]))
}
// Com o jogo em mais de um serviço, o aviso diz de qual ele fala.
const aviso = j => { const v = va.p.length ? j.p.filter(x => va.p.some(k => x.s === k || servDe(x.s) === k)) : j.p, q = v.length ? v : j.p, mais = new Set(j.p.map(x => servDe(x.s))).size > 1, de = x => mais && NSERV[servDe(x.s)] ? ' (' + { ps: 'PS Plus', gp: 'Game Pass' }[servDe(x.s)] + ')' : '', sai = q.find(x => x.sai), vem = va.sit === 'vem' || q.every(x => x.vem) ? q.find(x => x.vem) : null, novo = q.find(x => x.novo); return vem && va.sit === 'vem' ? txtVem(vem) + de(vem) : sai ? txtSai(sai) + de(sai) : vem ? txtVem(vem) + de(vem) : novo ? 'Chegou agora' + de(novo) : '' }
// O que você tem: 'Seu: Steam, Epic' ou 'Na sua conta: PlayStation [PS Plus Essential]'
// O índice da biblioteca custa a montar: só é refeito quando algum jogo entra, sai ou muda de nome.
let ixL = [], ixS = '', ixG = null
function indiceB() { const l = meusJogos(), s = JSON.stringify(l.map(g => [g.nome, g.l.map(x => x.t), X(g).al])); if (!ixG || s !== ixS || l.length !== ixL.length || l.some((g, i) => g !== ixL[i])) { ixG = A.indice(l); ixS = s; ixL = l } return ixG }
const versaoDe = j => A.outraVersao(ixB = ixB || indiceB(), [j.n, j.en])
function posse(j) { ixB = ixB || indiceB(); const r = A.procura(ixB, [j.n, j.en]); if (!r) return null; const meus = [...new Set(lv(r.g).filter(licMinha).map(l => l.f))]; return { ...r, meus, seu: meus.length > 0, t: (r.igual ? '' : r.g.nome + ': ') + (meus.length ? meus.join(', ') : lojasTxt(r.g)) } }

// Cada aba começa com a busca vazia. mantem = quem chamou quer levar o nome digitado junto.
function mudaAba(x, mantem) {
  painelCel = false
  if (x === aba && !v.pag) return; if (x !== aba && !mantem) { clearTimeout(tq); $('#q').value = v.q = '' } if (x !== 'log') fechaLado(true); const era = indo; indo = true; if (v.pag) fecharPagina(true); aba = x; for (const [b, k] of [['#aBib', 'bib'], ['#aLog', 'log'], ['#aLis', 'lis'], ['#aAss', 'ass'], ['#aEst', 'est']]) { $(b).setAttribute('aria-selected', String(k === x)); $(b).tabIndex = k === x || (x === 'perfil' && k === 'bib') ? 0 : -1 } $('#bPerfil').setAttribute('aria-pressed', String(x === 'perfil')); $('#perfil').hidden = x !== 'perfil'
  const as = x === 'ass', fora = x !== 'bib'; $('#ass').hidden = !as; $('#est').hidden = x !== 'est'; $('#log').hidden = !noLog(); $('#bib').hidden = fora; $('.filtros').hidden = fora; $('#plat').hidden = fora; $('#frente').hidden = $('#bBusca').hidden = $('#bNovo').hidden = fora; document.body.classList.toggle('naAss', fora);
  $('#q').placeholder = as ? 'Pensando em comprar? Digite o nome' : x === 'est' ? 'Ver as estatísticas de quais jogos? Digite o nome' : x === 'log' ? 'Buscar no seu backlog' : x === 'lis' ? 'Buscar nas suas listas' : 'Já tenho este jogo? Digite o nome'
  if (as) { if (haConta()) Conta.desejos(true); painelAss(); window.estante.assin().then(chegouAss); pintaAss(true) } else if (fora) { painel(true); if (x === 'log' && !AS) window.estante.assin().then(chegouAss); x === 'est' ? pintaEst() : noLog() ? pintaLog() : pintaPerfil() } else topo(); medir(); scrollTo(0, 0); indo = era; marcaH(); pintaFaixa()
}
$('#aBib').addEventListener('click', () => mudaAba('bib')); $('#aLog').addEventListener('click', () => mudaAba('log')); $('#aLis').addEventListener('click', () => { if (aba === 'lis' && !v.pag && lgS.l) { lgS.l = ''; pintaLog(); return scrollTo(0, 0) } mudaAba('lis') }); $('#aAss').addEventListener('click', () => mudaAba('ass')); $('#aEst').addEventListener('click', () => mudaAba('est'))
$('#abas').addEventListener('keydown', e => { if (e.altKey || e.shiftKey) return; const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const l = abasTopo(), i = l.findIndex(b => b.getAttribute('aria-selected') === 'true'); l[(Math.max(i, 0) + d + l.length) % l.length].click(); $('#abas [aria-selected=true]').focus() })

// Do filtro Tipo para o catálogo do serviço (ligando o add-on, se for o caso).
async function verCatalogo(t) {
  const [plano, liga] = CATALOGO[t]
  try { if (plano.startsWith('add-')) { if (!AS || !AS.extra[plano]) FT = (await chamar('ligar', { id: liga, sim: true })).fontes } else if ((B.cfg.servFora || []).includes(liga)) { B.cfg.servFora = B.cfg.servFora.filter(x => x !== liga); await window.estante.salvar(B) } } catch (e) { return avisar(e.message) }
  $('#q').value = v.q = ''; limpaAss(plano); mudaAba('ass')
}
window.estante.aoInstalados(({ loja, itens, tirar }) => { if (!B) return; SAIU.set(loja, new Set(itens.filter(x => x.saiu).map(x => N.chave(x.t)))); setTimeout(() => { if (!buscando && avisaSaiu()) { window.estante.salvar(B); if (!document.querySelector('dialog[open]') && aba === 'bib' && $('#menu').hidden) pintar() } }, 1500); if (buscando) return; if (!(N.instalados(B, loja, itens, '', tirar) + N.juntaFora(B, anoLido))) return; window.estante.salvar(B); if (!document.querySelector('dialog[open]') && aba === 'bib' && $('#menu').hidden) pintar() })
const mini64 = u => btoa(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
// As lojas em que o jogo está, uma por endereço: o Xbox e o PC usam a mesma página da Microsoft.
function lojasAss(j) {
  const m = new Map(); for (const x of [...j.p].sort((a, b) => !!a.vem - !!b.vem)) if (x.url) { const s = servDe(x.s), k = s === 'ps' || s === 'gp' ? s : x.url, y = m.get(k); if (y) y.c.push(...x.c); else m.set(k, { s, url: x.url, c: [...x.c], t: s === 'ps' ? 'PlayStation Store' : s === 'gp' ? 'Loja da Microsoft' : (AS.extra || {})[x.s] || 'Loja do serviço' }) }
  return [...m.values()].map(l => ({ ...l, c: [...new Set(l.c)] }))
}
window.estante.aoQuick(x => { if (x.e === 'baixa' && x.p % 5 === 0) avisar('Baixando o Quick Save: ' + x.p + '%'); if (x.e === 'instala') avisar('Siga o instalador do Quick Save. Depois, o jogo abre nele sozinho') })
// Manda o jogo para o Quick Save. A pessoa escolhe: no aplicativo, no navegador ou, se ele não está neste PC, instalar.
async function abreQuick(n, como) { const r = await window.estante.quickSave(n, como).catch(() => 'erro'); if (r === 'erro') avisar('Não consegui abrir o Quick Save'); if (r === 'ocupado') avisar('O Quick Save já está sendo baixado'); if (r === 'site' && !window.PonteWeb) avisar(como === 'site' ? 'O Quick Save abriu no navegador' : 'O aplicativo não abriu. Abri o Quick Save no navegador'); return r }
// O navegador não conta se o programa está instalado. No celular só existe o site, então não há o que escolher.
const soSite = () => !!window.PonteWeb && !/Windows NT/.test(navigator.userAgent)
function opsQuick(n, temQ, op) {
  const nav = op('Ver no navegador', 'Sem instalar nada', () => abreQuick(n, 'site')), ap = d => op('Ver no aplicativo', d, () => abreQuick(n, 'app')), ins = op('Instalar o aplicativo', 'Grátis. Avisa quando o preço cai', () => abreQuick(n, 'instala'))
  return soSite() ? [nav] : window.PonteWeb ? [nav, ap('Se ele já está neste PC'), ins] : temQ ? [ap('Está instalado neste PC'), nav] : [nav, ins]
}
// Botão de preço. rot: o que está escrito; sem ele, só o ícone. Dentro de um cartão que abre o jogo, o clique não passa para o cartão.
const btPreco = (n, { des, ...a }, rot) => el('button', { title: 'Ver o preço de ' + n + ' no Quick Save', ...(rot ? {} : { 'aria-label': 'Ver o preço de ' + n + ' no Quick Save' }), ...a, ...(soSite() && !des ? {} : { 'aria-haspopup': 'menu' }), onclick: async e => {
  e.stopPropagation(); const ds = des && !nosDesejos([n]) ? n : ''; if (soSite() && !ds) return abreQuick(n, 'site'); const b0 = e.currentTarget, temQ = await window.estante.quickSave().catch(() => false), b = b0.isConnected ? b0 : a.id && document.getElementById(a.id); if (b) menuDe(b, op => [el('b', {}, 'Preços no Quick Save'), ...opsQuick(n, temQ, op), ...opDesejo(ds, op)], true)
} }, el('img', { class: 'qsI', src: 'arte/quicksave.png', alt: '' }), rot || '')
const btQuick = g => vendeJ(g) ? btPreco(g.nome, { id: 'dQuick' }, 'Ver preços no Quick Save') : null
// Só em aparelho antigo: as lojas que o Quick Save compara não vendem mais.
const VELHOS = new Set(['PS2', 'PlayStation 1', 'PSP', 'Xbox original', 'Wii U', 'Wii', 'GameCube', 'Nintendo 64', 'Super Nintendo', 'Nintendinho', 'Nintendo 3DS', 'Nintendo DS', 'Game Boy Advance', 'Game Boy Color', 'Game Boy', 'Virtual Boy', 'Mega Drive', 'Master System', 'Sega CD', 'Sega 32X', 'Saturn', 'Dreamcast', 'Game Gear', 'PC Engine', 'Neo Geo CD', 'Neo Geo Pocket', '3DO', 'Atari 2600', 'Atari 5200', 'Atari 7800', 'Atari Jaguar', 'Atari Lynx', 'Odyssey', 'ColecoVision', 'Intellivision', 'WonderSwan', 'MSX', 'Commodore 64', 'Amiga', 'Fliperama'])
const vendeJ = g => { const c = g.fora ? [g.fora.con].filter(Boolean) : g.l.flatMap(l => l.c); return !c.length || c.some(x => !VELHOS.has(x)) }
// Pôr na lista de desejos do Quick Save: só para o que a pessoa não comprou e que ainda não está lá. Quem põe na lista é ela, na pergunta que o Quick Save faz.
const nosDesejos = ns => { const l = haConta() ? Conta.meusDesejos() : []; if (!l.length) return false; const k = new Set(ns.filter(Boolean).map(n => N.chave(A.limpo(n)))); return l.some(w => [w.n, ...w.al].some(n => k.has(N.chave(A.limpo(n))))) }
const POR_DES = 'Pôr na lista de desejos', desG = g => { g = achaJ(g.id) || g; const ass = g.fora ? /^(PS Plus|Game Pass|EA Play|Ubisoft\+|Nintendo Switch Online|Outra assinatura)/.test(g.fora.como || '') : g.l.length > 0 && g.l.every(l => !['meu', 'gratis', 'conferir'].includes(l.lic)); return ass && vendeJ(g) && !nosDesejos([g.nome, ...g.l.map(l => l.t)]) ? g.nome : '' }
async function abreDesejo(n) { const r = await window.estante.quickSave(n, 'desejo').catch(() => 'erro'); avisar(r === 'erro' ? 'Não consegui abrir o Quick Save' : 'Abri o Quick Save. Confirme lá para pôr “' + n + '” na sua lista') }
const btDesejo = (n, a) => n ? el('button', { title: 'Abre o Quick Save, e você confirma lá', ...a, onclick: e => { e.stopPropagation(); abreDesejo(n) } }, icone('desejo'), POR_DES) : null
const opDesejo = (n, op) => n ? [el('hr', {}), op(POR_DES, 'Você confirma no Quick Save', () => abreDesejo(n))] : []
// O menu do botão direito abre na hora: se o programa está neste PC é perguntado antes, ao abrir o app e ao voltar para ele.
let temQk = false; const veQk = () => { if (!soSite()) window.estante.quickSave().then(r => { temQk = !!r }).catch(() => {}) }; setTimeout(veQk, 3000); addEventListener('focus', veQk)
// Vai sair da assinatura e ainda não foi zerado: a data e, ao lado, o preço. Quem comprou o jogo não vê.
const avisoSai = g => { const s = saiEm(g), e = estado(g); return !s || FIM.includes(e) || e === 'largado' ? '' : el('p', { class: 'dSaiu', role: 'note' }, el('span', {}, el('b', {}, s), ', e você ainda não zerou.'), vendeJ(g) ? btPreco(g.nome, { id: 'dSaiQ' }, 'Ver o menor preço') : '', btDesejo(desG(g), { id: 'dDes' })) }
async function menuLojas(j, p, lojas, b) {
  const temQ = await window.estante.quickSave().catch(() => false); if (!b.isConnected) return
  menuDe(b, op => [lojas.length ? el('b', {}, 'Ver ' + j.n + ' em') : null, ...lojas.map(l => op(l.t, l.c.join(', '), () => window.estante.verNaLoja(l.url))), lojas.length ? el('hr', {}) : null, el('b', {}, 'Menor preço no Quick Save'), ...opsQuick(p ? p.g.nome : j.en || j.n, temQ, op), ...opDesejo(p ? desG(p.g) : desJ.has(j) || nosDesejos([j.n, j.en]) ? '' : j.en || j.n, op)].filter(Boolean))
}
// Menu com explicação embaixo de cada linha, ao lado do botão ou, se pedir, embaixo dele.
function menuDe(b, filhos, baixo) {
  const m = $('#menu'), id = b.id, fecha = () => { fechaMenu(); const q = b.isConnected ? b : id && document.getElementById(id); if (q) q.focus({ preventScroll: true }) }, op = (t, det, f) => el('button', { role: 'menuitem', onclick: () => { fecha(); f() } }, el('span', {}, t, det && el('small', {}, det)))
  m.replaceChildren(...filhos(op)); for (const x of m.querySelectorAll('button,span')) limpaTexto(x); limpaTexto(m); m.className = 'lojasM'; m.hidden = false
  const r = b.getBoundingClientRect(), t = m.getBoundingClientRect(), dir = r.right + 8 + t.width <= innerWidth - 6; m.style.left = Math.max(6, baixo ? Math.min(r.left, innerWidth - t.width - 6) : dir ? r.right + 8 : r.left - 8 - t.width) + 'px'; m.style.top = Math.max(6, Math.min(baixo ? r.bottom + 6 : r.bottom - t.height, innerHeight - t.height - 6)) + 'px'
  const L = [...m.querySelectorAll('button')]; L[0].focus({ preventScroll: true })
  m.onkeydown = e => { const i = L.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: L.length - 1 }[e.key]; if (d) { e.preventDefault(); L[(i + d) % L.length].focus({ preventScroll: true }) } else if (['Escape', 'Tab', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); fecha() } }
}
// O que a pessoa já anotou de um jogo do catálogo que não está na biblioteca dela.
let ixF = null
function foraDe(j) { if (!ixF) { ixF = new Map(); for (const f of B.fora || []) if (!f.fora.sep) ixF.set(N.chave(f.nome), f) } return ixF.get(N.chave(A.limpo(j.n))) || ixF.get(N.chave(j.n)) || (j.en && ixF.get(N.chave(j.en))) || null }
const regAss = (j, p) => p ? p.g : foraDe(j)
// Botão direito (ou os três pontos): na biblioteca, o menu completo dela; fora, o que faz sentido sem ter o jogo.
function menuAss(j, x, y, volta) {
  const p = posse(j), ls = lojasAss(j), b = volta; if (p) return menu(p.g, x, y, volta)
  const s = j.p.map(q => servDe(q.s)), f = foraDe(j), g = f || novoFora({ n: A.limpo(j.n), c: [...new Set(j.p.flatMap(q => q.c))].map(c => c === 'PC' || CONS.includes(c) ? c : platDe(c) === 'Xbox' ? 'Xbox' : c), img: j.img, como: s.includes('ps') ? 'PS Plus' : s.includes('gp') ? 'Game Pass' : Object.values(AS.extra || {}).find(t => COMOS.includes(t)) || 'Outra assinatura' })
  menu(g, x, y, volta, false, op => [ls.length ? op('Ver na loja ou menor preço…', () => menuLojas(j, null, ls, b), 'baixa') : null, ...(desJ.has(j) || nosDesejos([j.n, j.en]) ? [] : [op(POR_DES, () => abreDesejo(j.en || j.n), 'desejo')]), ls.length ? el('hr', {}) : null].filter(Boolean))
}
function cartaoAss(j) {
  const p = posse(j), ov = !p && versaoDe(j), t = aviso(j), vai = () => { indo = true; mudaAba('bib'); indo = false; abrirPagina(p.g.id) }, d = el('div', { class: 'capa' }, el('span', {}, j.n)); if (j.img) { const i = el('img', { alt: '', loading: 'lazy', decoding: 'async', draggable: false, onerror: () => i.remove() }); i.src = '' + String(j.img); d.append(i) }
  const cs = [...new Set(j.p.flatMap(x => x.c))], lojas = lojasAss(j), rg = regAss(j, p), xr = rg ? X(rg) : {}, nt = rg ? estrelasDe(rg) : null, marca = [xr.est && !['nao'].includes(xr.est) && el('span', { class: 'lgE e-' + xr.est }, EST[xr.est]), nt != null && estrelas(nt), xr.fav && el('span', { class: 'favA', title: 'Favorito' }, icone('estrela')), desJ.has(j) && el('span', { class: 'desA' }, 'Nos seus desejos')].filter(Boolean)
  if (p) { d.classList.add('clica'); d.title = 'Abrir na sua biblioteca'; d.addEventListener('click', vai) }
  const li = el('li', { oncontextmenu: e => { e.preventDefault(); const r = li.getBoundingClientRect(); menuAss(j, e.clientX || r.left + 30, e.clientY || r.top + 30, li.querySelector('.verLoja')) } }, d, el('button', { class: 'pontos', 'aria-haspopup': 'menu', 'aria-label': 'Mais opções de ' + j.n, title: 'Estado, nota, favoritos…', onclick: e => { const r = e.currentTarget.getBoundingClientRect(); menuAss(j, r.left, r.bottom + 4, e.currentTarget) } }, '⋯'), el('strong', {}, j.n), marca.length ? el('span', { class: 'marcaA' }, ...marca) : null, el('small', { class: 'serv' }, planosDe(j).join(' · ')), avisoVem(j, p, rg), el('small', {}, cs.join(', ')), el('small', { class: p ? p.seu ? 'tem' : 'temServ' : 'naoTem' }, p ? (p.seu ? p.igual ? 'Você tem: ' : 'Você tem outra edição, ' : p.igual ? 'Na sua conta: ' : 'Na sua conta, outra edição, ') + (p.seu && !B.cfg.lojaTexto ? p.igual ? '' : p.g.nome + ' ' : p.t) : ov ? 'Você tem outra versão: ' + ov.nome : 'Você não tem', p && p.seu && !B.cfg.lojaTexto && el('span', { class: 'lgs' }, ...p.meus.map(f => logoEl(f)))), t && el('span', { class: 'tag' + (/^(Sai|Resgate)/.test(t) ? ' sai' : '') }, t), el('button', { class: 'verLoja', 'aria-haspopup': 'menu', onclick: e => menuLojas(j, p, lojas, e.currentTarget) }, 'Ver na loja', el('i', { 'aria-hidden': 'true' }, '▸'))); return li
}
// Explica o que falta nas datas, só quando a pessoa está olhando para elas e a PS Plus está no meio.
function notaDatas() {
  if (!va.sit || !AS.fontes.ps || (va.p.length && !va.p.some(x => servDe(x) === 'ps'))) return ''; const d = AS.fontes.ps.datas || {}, tem = AS.jogos.some(j => j.p.some(x => servDe(x.s) === 'ps' && x[va.sit]))
  if (!d.ok) return AS.lendo ? 'Lendo as datas da PS Plus…' : 'Não consegui ler as datas da PS Plus agora. Clique no botão de atualizar, no alto à direita, para tentar de novo.'
  if (va.sit === 'novo') return AS.jogos.some(j => j.p.some(x => x.s === 'ps-ess' && x.novo && !x.vem && x.sai)) && (!va.p.length || va.p.some(k => k === 'ps' || k === 'ps-ess')) ? 'Os jogos com "Resgate até" são do PS Plus Essential. Resgate na PlayStation Store até a data: depois disso, eles continuam seus enquanto você assinar. Quem não resgatar perde a vez.' : ''
  if (d.semNot) return 'Não consegui ler ' + (va.sit === 'sai' ? 'as saídas do Extra e do Deluxe' : 'os próximos jogos da PS Plus') + ' agora. O app tenta de novo sozinho; você também pode clicar no botão de atualizar, no alto à direita.'
  if (va.sit === 'vem' && AS.jogos.some(j => j.p.some(x => x.vz))) return 'Vazamento não é confirmação, e a lista pode estar incompleta. Quando a Sony anunciar' + (d.ag ? ' (costuma ser por volta de ' + ddmm(d.ag.anuncioEss) + ' no Essential e ' + ddmm(d.ag.anuncioCat) + ' no Extra e Deluxe)' : '') + ', o app troca o aviso sozinho.'
  if (va.sit === 'vem') return tem ? '' : 'A Sony ainda não anunciou os próximos jogos da PS Plus. ' + (d.ag ? 'O costume é anunciar por volta de ' + ddmm(d.ag.anuncioEss) + ' (Essential) e ' + ddmm(d.ag.anuncioCat) + ' (Extra e Deluxe). Perto dessas datas o app procura várias vezes por dia.' : '')
  return va.sit === 'sai' ? tem ? 'Na PS Plus, a lista de saída pode crescer ao longo do mês. Jogo do Essential não sai para quem já resgatou e continua assinando.' : 'A Sony ainda não divulgou as próximas saídas da PS Plus.' : ''
}
function pintaAss(doTopo) {
  const s = $('#ass'), foco = s.contains(document.activeElement) && document.activeElement.dataset.k; ixB = ixF = null
  if (!AS) { s.replaceChildren(el('p', { class: 'vazioA' }, 'Abrindo as listas…')); return }
  const pal = palavras(v.q), conta = k => AS.jogos.filter(j => j.p.some(x => x.s === k && !x.vem)).length, liga = f => () => { f(); pintaAss(true) }
  const bt = (k, t, n, on, f) => el('button', { 'data-k': k, 'aria-pressed': String(on), onclick: liga(f) }, t, n != null && el('small', {}, n.toLocaleString('pt-BR')))
  // O serviço usa o desenho das plataformas: PS Plus com o da PlayStation, Game Pass com o do Xbox e o do PC, e os outros pelas plataformas dos jogos que eles têm.
  const platsS = k => k === 'Tudo' ? ['Tudo'] : k === 'ps' ? ['PlayStation'] : k === 'gp' ? ['Xbox', 'PC'] : (c => PLATS.filter(p => c.some(x => (/^PS/.test(x) ? 'PlayStation' : /^Xbox/.test(x) ? 'Xbox' : /^(Switch|Nintendo)/.test(x) ? 'Nintendo' : 'PC') === p)))([...new Set(AS.jogos.flatMap(j => j.p.filter(x => x.s === k).flatMap(x => x.c)))]).slice(0, 2)
  const btS = (k, t, n, on, f, s) => { const P = platsS(s); return el('button', { 'data-k': k, 'data-p': P[0] || 'PC', 'aria-pressed': String(on), onclick: liga(f) }, el('span', { class: 'icD' }, ...(P.length ? P : ['PC']).map(icPlat)), el('span', {}, t), el('small', {}, n.toLocaleString('pt-BR'))) }
  // Em cima, o serviço. Clicar nele abre os planos embaixo; clicar de novo recolhe e tira a seleção. Clicar num plano escolhido volta ao serviço inteiro.
  const ex = Object.entries(AS.extra), servs = [['PS Plus', 'ps'], ['Game Pass', 'gp']].filter(([, k]) => AS.fontes[k]), abertos = servs.filter(([, k]) => va.p.some(x => servDe(x) === k)), doServ = k => AS.jogos.filter(j => j.p.some(x => (x.s === k || servDe(x.s) === k) && !x.vem)).length
  const serv = (t, k) => { const on = va.p.some(x => servDe(x) === k), b = btS('serv-' + k, t, doServ(k), on, () => { va.p = on ? [] : [k] }, k); if (k === 'ps' || k === 'gp') { b.setAttribute('aria-expanded', String(on)) } return b }
  const abasS = el('div', { class: 'platB platS', role: 'group', 'aria-label': 'Serviço' }, btS('serv-todos', 'Todos', AS.jogos.filter(j => j.p.some(x => !x.vem)).length, !va.p.length, () => { va.p = [] }, 'Tudo'), ...servs.map(([t, k]) => serv(t, k)), ...ex.map(([k, t]) => serv(t, k)))
  const bAtual = el('button', { 'data-k': 'atual', class: 'bAtual' + (AS.lendo ? ' lendo' : ''), 'aria-label': AS.lendo ? 'Atualizando as listas' : 'Atualizar as listas', title: AS.lendo ? 'Atualizando…' : 'Atualizar as listas', 'aria-disabled': String(!!AS.lendo), onclick: () => { if (AS.lendo) return; AS.lendo = true; pintaAss(); window.estante.assin(true).then(chegouAss) } }, icone('atual'))
  const planosS = abertos.map(([t, k]) => el('div', { class: 'gplano g' + k.toUpperCase(), role: 'group', 'aria-label': 'Planos ' + NSERV[k] }, abertos.length > 1 && el('b', {}, t), segT('Planos ' + NSERV[k], ...A.PLANOS.filter(p => p[1] === t).map(([p, , n]) => bt(p, n, conta(p), va.p.includes(p), () => { va.p = va.p.includes(p) ? [k] : [p] })))))
  const donos = new Map(); donoA = j => { if (!donos.has(j)) donos.set(j, posse(j)); return donos.get(j) }; const oc = j => { const f = foraDe(j); return !!(f && X(f).oculto) }, fv = j => { const g = regAss(j, donoA(j)); return !!(g && X(g).fav) }, temOc = (B.fora || []).some(f => X(f).oculto) && AS.jogos.some(oc), temFv = [...B.jogos, ...(B.fora || [])].some(g => X(g).fav) && AS.jogos.some(fv); if (va.m === 'des' && !desJ.size) va.m = ''; if ((va.m === 'oculto' && !temOc) || (va.m === 'fav' && !temFv)) va.m = ''
  baseA = (pal.length ? AS.jogos.filter(j => acha(pal, j.n, j.en)) : AS.jogos).filter(j => va.m === 'oculto' ? oc(j) : va.m === 'des' ? desJ.has(j) : (pal.length || !oc(j)) && (va.m !== 'fav' || fv(j)))
  visA = baseA.filter(j => passaAss(j, va, pal, donoA))
    .map(j => [j.n.replace(/^(the|a|an|o|os|as) /i, ''), j]).sort((a, b) => ORDN(a[0], b[0])).map(x => x[1])
  const st = Object.entries(AS.fontes).map(([, f]) => f.nome + ': ' + (f.quando ? 'lista de ' + (dias(f.quando) < 1 ? 'hoje' : new Date(f.quando).toLocaleDateString('pt-BR')) + (f.erro ? ' (não consegui atualizar: ' + f.erro + ')' : '') : f.erro ? 'não consegui ler (' + f.erro + ')' : 'lendo…'))
  const unico = va.p.length === 1 ? va.p[0] : '', nota = unico === 'ps-deluxe' ? 'O Deluxe também inclui tudo do Essential e do Extra. Aqui aparece só o que o Deluxe tem a mais.' : unico === 'ps-extra' ? 'Também inclusos em quem assina o Deluxe.' : unico === 'ps-ess' ? 'Jogos deste mês. Quem resgata fica com eles enquanto assinar.' : ''
  // Resposta direta quando há uma busca: a sua biblioteca primeiro.
  const meus = pal.length ? meusJogos().filter(g => acha(pal, g.nome, ...g.l.map(l => l.t))) : []
  const ja = visA.filter(soHoje), resp = pal.length ? el('div', { class: 'resposta', role: 'status' }, el('p', {}, el('b', {}, 'Na sua biblioteca: '), meus.length ? meus.length === 1 ? 'você já tem' : meus.length + ' jogos com esse nome' : 'nenhum jogo com esse nome'), meus.length ? el('ul', {}, ...meus.slice(0, 6).map(g => el('li', {}, el('b', {}, g.nome), ' ', lojasTxt(g)))) : '', meus.length > 6 ? el('p', {}, 'e mais ' + (meus.length - 6)) : '', el('p', {}, el('b', {}, 'Nas assinaturas: '), ja.length ? ja.length + (ja.length === 1 ? ' jogo' : ' jogos') + (nAss() ? ' com estes filtros' : '') : 'nenhum' + (nAss() ? ' com estes filtros' : Object.values(AS.fontes).some(f => !f.n) ? ' nas listas que consegui ler' : ' agora'))) : ''
  s.replaceChildren(el('div', { class: 'planos filaUm' }, abasS, bAtual), planosS.length > 0 && el('div', { class: 'planosS' }, ...planosS), abasT('O que ver', bt('todos', 'Todos', null, !va.sit && !va.m, () => { va.sit = va.m = '' }), desJ.size > 0 && bt('mdes', 'Meus desejos', desJ.size, va.m === 'des', () => { va.m = va.m === 'des' ? '' : 'des'; va.sit = '' }), ...[['novo', 'Chegaram agora'], ['sai', 'Saem em breve'], ['vem', 'Vão chegar']].filter(([k]) => AS.jogos.some(j => j.p.some(x => marcaS(j, x, k)))).map(([k, t]) => bt(k, t, null, va.sit === k, () => { va.sit = va.sit === k ? '' : k; va.m = '' })), temFv && bt('mfav', 'Favoritos', null, va.m === 'fav', () => { va.m = va.m === 'fav' ? '' : 'fav'; va.sit = '' }), temOc && bt('moc', 'Ocultos', null, va.m === 'oculto', () => { va.m = va.m === 'oculto' ? '' : 'oculto'; va.sit = '' })),
    barA(el('button', { id: 'bFiltrosA', 'data-k': 'filtros', 'aria-controls': 'painel', onclick: () => { poePainel('painelAss', !painelOn('painelAss')); painelAss() } }, 'Filtrar'), el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-k': 'sem', checked: va.est === 'sem', onchange: liga(() => { va.est = va.est === 'sem' ? '' : 'sem' }) }), el('span', {}, 'Que eu não tenho'))),
    el('div', { class: 'contaL' }, el('span', { class: 'contaA' }, txt(visA.length, 'jogo', 'jogos')), nFilA() ? el('button', { class: 'lpF', 'data-k': 'limpa', onclick: liga(() => { va.plat = []; va.multi = ''; if (va.est !== 'sem') va.est = '' }) }, 'Limpar filtros') : ''),
    resp, va.m === 'des' && el('p', { class: 'notaA' }, 'Estes jogos da sua lista de desejos do Quick Save estão nestes serviços agora. Se você assina, dá para jogar sem comprar.'), nota && el('p', { class: 'notaA' }, nota), notaDatas() && el('p', { class: 'notaA' }, notaDatas()), el('ul', { id: 'listaA' }), !visA.length && !pal.length ? el('p', { class: 'vazioA' }, AS.lendo && (!AS.jogos.length || (unico && !baseA.some(j => j.p.some(x => x.s === unico || servDe(x.s) === unico)))) ? 'Lendo as listas dos serviços. Na primeira vez leva alguns segundos.' : !AS.jogos.length ? 'As listas do PS Plus, do Game Pass e das outras assinaturas vêm do programa para Windows. Entre com a mesma conta nos dois, e elas aparecem aqui.' : 'Nenhum jogo aqui.') : '', el('div', { class: 'peA' }, el('small', {}, st.join(' · '))))
  for (const n of [...s.childNodes]) if (n.nodeType === 3) n.remove()
  painelAss()
  const tinha = doTopo ? 0 : ateA; ateA = 0; do maisA(); while (ateA < Math.min(tinha, visA.length)); if (foco) s.querySelector('[data-k="' + CSS.escape(foco) + '"]')?.focus({ preventScroll: true })
}
function maisA() { const l = $('#listaA'); if (!l) return; l.append(...visA.slice(ateA, ateA + 90).map(cartaoAss)); ateA += 90 }
addEventListener('scroll', () => { if (aba === 'ass' && ateA < visA.length && innerHeight + scrollY > document.body.scrollHeight - 900) maisA() })
// Na biblioteca: ao buscar, lembra que o jogo está em alguma assinatura.
function naBusca() {
  ixB = null; const c = $('#tambem'), pal = palavras(v.q); c.hidden = true; if (!AS || !pal.length || v.q.length < 2) return
  const js = AS.jogos.filter(j => acha(pal, j.n, j.en)); if (!js.length) return
  c.replaceChildren(el('b', {}, js.some(soHoje) ? 'Nas assinaturas agora' : 'Ainda não chegou às assinaturas'), el('ul', {}, ...js.slice(0, 5).map(j => el('li', {}, el('span', {}, j.n), el('small', {}, planosDe(j).join(' · ') + (j.p.some(x => x.sai) ? ' (' + txtSai(j.p.find(x => x.sai)).toLowerCase() + ')' : ''))))), el('button', { onclick: () => mudaAba('ass', true) }, js.length > 5 ? 'Ver os ' + js.length : 'Abrir em Assinaturas')); c.hidden = false
}
function assNoDetalhe(g) { const j = AS && ixA && (A.naAss(ixA, [g.nome, ...g.l.map(l => l.t)]) || AS.jogos.find(x => { const p = posse(x); return p && p.g.id === g.id })); return j ? [el('h3', {}, soHoje(j) ? 'Nas assinaturas agora' : 'Ainda não chegou às assinaturas'), el('ul', { class: 'dloj' }, el('li', {}, el('b', {}, planosDe(j).join(' · ')), j.p.some(x => x.sai) && el('span', { class: 'lc conferir' }, txtSai(j.p.find(x => x.sai))), N.chave(A.limpo(j.n)) !== N.chave(g.nome) && el('small', {}, j.n)))] : [] }

function telaConf(qual) {
  const d = $('#conf'), corpo = el('div', { role: 'tabpanel', class: 'cCorpo' }), T = [['geral', 'Geral', confGeral], ['plat', 'Plataformas', confPlat], ['lojas', 'Lojas', confLojas], ['visual', 'Aparência', confVisual], ['addons', 'Add-ons', confAddons]], L = naOrdem(T, B.cfg.ordemConf)
  const vai = k => { Skin.sai(); for (const b of tabs.children) b.setAttribute('aria-selected', String(b.dataset.c === k)); corpo.replaceChildren(); T.find(t => t[0] === k)[2](corpo) }
  const tabs = el('div', { class: 'ctabs', role: 'tablist' }, ...L.map(([k, t]) => el('button', { role: 'tab', 'data-c': k, title: t + ' (arraste para mudar de lugar)', onclick: () => vai(k) }, t)))
  tabs.children[0].autofocus = true // sem isto o foco inicial cairia no botão Apoiar
  arrastavel(tabs, () => [...tabs.children], () => { B.cfg.ordemConf = [...tabs.children].map(b => b.dataset.c); window.estante.salvar(B) })
  d.replaceChildren(el('div', { class: 'cfTopo' }, el('h2', {}, 'Configurações'), botaoApoiar(tabs, corpo), tabs), corpo, el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Fechar'))); vai(qual); if (!d.open) d.showModal()
}
// Clicar de novo na engrenagem fecha. Com a janela aberta o clique cai no fundo escuro, então vale a posição do botão.
$('#conf').addEventListener('click', e => { const d = $('#conf'); if (e.target !== d || d.classList.contains('doca')) return; const r = $('#bMais').getBoundingClientRect(), c = d.getBoundingClientRect(), em = (q, f) => e.clientX >= q.left - f && e.clientX <= q.right + f && e.clientY >= q.top - f && e.clientY <= q.bottom + f; if (em(r, 4) && !em(c, 0)) d.close() })
function blocoSave() {
  const cx = el('div', { class: 'caixa', id: 'cSave' }), faz = (a, msg) => async () => { const r = await window.estante.save(a); if (r.erro) return avisar(r.erro); if (r.ok && msg) avisar(msg); pinta() }
  const pinta = async () => { const { ok: s } = await window.estante.save('info'); if (!s) return
    cx.replaceChildren(el('p', {}, s.teste ? 'Modo de teste: o save não é gravado.' : 'Tudo que você faz aqui (zerados, estrelas, categorias, perfil, visual) é gravado sozinho neste save. Ele continua no PC se você desinstalar o programa. Logins e senhas não vão junto.'),
      el('p', {}, el('b', {}, 'Pasta: '), s.pasta), s.erro ? el('p', { class: 'erroA' }, 'O último save falhou: ' + s.erro) : s.quando && el('p', {}, el('b', {}, 'Último save: '), new Date(s.quando).toLocaleString('pt-BR')),
      el('p', { class: 'dicaT' }, s.naNuvem ? 'Esta pasta vai para a nuvem: depois de formatar, é só entrar na mesma conta e abrir o app.' : 'Para sobreviver a uma formatação, escolha uma pasta do OneDrive, Google Drive ou Dropbox, ou guarde uma cópia em um pendrive.'),
      el('div', { class: 'cons' }, s.oneDrive && el('button', { class: 'forte', id: 'svOne', onclick: faz('oneDrive', 'O save agora fica no OneDrive') }, 'Guardar no OneDrive'), el('button', { onclick: faz('pasta', 'Pasta do save trocada') }, 'Mudar a pasta…'), el('button', { onclick: faz('ver') }, 'Abrir a pasta'), el('button', { onclick: faz('exportar', 'Cópia salva') }, 'Salvar uma cópia…'), el('button', { id: 'svAbre', onclick: faz('abrir') }, 'Restaurar de um save…'))); limpaTexto(cx) }
  pinta(); return el('div', { class: 'grupoS' }, el('h3', {}, 'Seu save'), cx)
}
// Aba Plataformas: os aparelhos da pessoa.
function confPlat(c) {
  const tem = new Set(B.cfg.tem || APAR), fora = el('p', { class: 'dicaT' }), conta = () => { const n = B.jogos.length - meusJogos().length; fora.textContent = n ? n.toLocaleString('pt-BR') + (n === 1 ? ' jogo está guardado' : ' jogos estão guardados') + ' fora da lista, por ser só de aparelhos desmarcados. Nada foi apagado.' : 'Desmarcar não apaga nenhum jogo: ele volta quando você marcar de novo.' }; conta()
  c.append(el('h3', {}, 'O que você tem'), el('p', {}, 'Marque os aparelhos em que você joga. O app mostra só os jogos deles.'), caixasTem(tem, e => { if (!tem.size) { avisar('Deixe pelo menos um aparelho marcado'); return false } B.cfg.tem = APAR.filter(k => tem.has(k)); gravar(); if (aba === 'ass') pintaAss(); conta() }), fora,
    el('h3', {}, 'Rockstar'), el('label', {}, 'Nome do perfil (usado na busca de jogos)', el('input', { value: B.cfg.rockstar || '', onchange: e => { B.cfg.rockstar = e.target.value.trim(); gravar() } })))
}
function confGeral(c) {
  c.append(el('img', { class: 'capaPV', src: 'arte/capa.svg', alt: "Player's Vault: todos os seus jogos num lugar só", draggable: false }), el('div', { class: 'cons' }, el('button', { id: 'cBV', onclick: () => { $('#conf').close(); boasVindas(true) } }, 'Rever a tela de boas-vindas')), blocoAtu(), haConta() ? blocoConta() : '', blocoNav(), blocoSave(),
    el('h3', {}, 'Lojas embaixo do título'), el('div', { class: 'cons', role: 'radiogroup', 'aria-label': 'Lojas embaixo do título' }, ...[['', 'Logo (o nome aparece ao passar o mouse)'], ['1', 'Só o nome']].map(([k, t]) => el('label', { class: 'marca' }, el('input', { type: 'radio', name: 'lojaTexto', id: 'mLoja' + k, checked: !!B.cfg.lojaTexto === !!k, onchange: () => { B.cfg.lojaTexto = !!k; gravar() } }), t))),
    el('h3', {}, 'Capas'), el('p', {}, 'O app procura as capas sozinho na sua loja, na Steam, na GOG, na PlayStation Store e na Nintendo, e guarda as imagens neste PC. Também busca na Steam distribuidora, gênero, série, ano, classificação indicativa e avaliações.'),
    el('div', { class: 'cons' }, el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'mCapas', checked: !B.cfg.semCapas, onchange: e => { B.cfg.semCapas = !e.target.checked; if (B.cfg.semCapas) window.estante.capas('pausar'); gravar() } }), 'Procurar capas e informações'), el('button', { onclick: () => { window.estante.capas('faltantes'); avisar('Procurando de novo as capas que faltam') } }, 'Tentar de novo as que faltam')),
    el('h3', {}, 'Horas do Playnite'), el('p', {}, 'Se você usa o Playnite, o app aproveita as horas que ele guarda. Quando a loja também informa, vale o número maior.'),
    el('div', { class: 'cons' }, el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'mPn', checked: !B.cfg.semPlaynite, onchange: async e => { B.cfg.semPlaynite = !e.target.checked; await window.estante.salvar(B); if (B.cfg.semPlaynite) { await window.estante.playnite(false); avisar('Horas do Playnite retiradas') } else trazHoras() } }), 'Usar as horas do Playnite'), el('button', { id: 'bPn', onclick: () => { if (B.cfg.semPlaynite) return avisar('Marque a opção ao lado primeiro'); trazHoras() } }, 'Trazer agora')),
    el('h3', {}, 'Backlog automático'), el('p', {}, 'O app confere as suas conquistas uma vez por dia, com ele aberto. Quando uma delas mostra que você terminou um jogo, ele entra no backlog com a data. O que você já configurou não muda.'), el('div', { class: 'cons' }, chaveAuto('gAuto'), el('button', { onclick: () => { $('#conf').close(); telaCq() } }, 'Escolher as contas')),
    el('h3', {}, 'Horas da PlayStation, do Xbox e da Nintendo'), el('p', {}, 'Essas contas guardam quanto tempo você jogou e quando foi a última vez, também nos jogos de assinatura. O app lê isso sozinho uma vez por dia, com o login que você já fez.'), blocoHoras(),
    el('h3', {}, 'Dados'), el('p', {}, 'O app guarda uma cópia por dia, das últimas 15 vezes em que você mudou algo.'),
    el('div', { class: 'cons' }, el('button', { onclick: async () => { const c = s => '"' + String(s).replace(/"/g, '""') + '"'; const t = ['Jogo;Loja;Título na loja;Plataforma;Licença;Anotação;Sua nota (estrelas);Estado;Começou;Terminou;Review;Expansões', ...[...B.jogos, ...(B.fora || []).map(g => ({ ...g, l: [{ f: 'Fora da biblioteca', t: g.nome, c: [g.fora.con], lic: 'fora', o: g.fora.como || '' }] }))].flatMap(g => g.l.map(l => [g.nome, l.f, l.t, l.c.join(' '), LIC[l.lic] || 'Não é seu', l.o || '', estrelasDe(g) == null ? '' : String(estrelasDe(g)).replace('.', ','), EST[estado(g)], txtData(X(g).ini), txtData(X(g).fim), X(g).rev || '', exps(g).map(e => e.n + ' (' + ESX[e.est] + (e.fim ? ', ' + txtData(e.fim) : '') + ')').join(' | ')].map(c).join(';')))].join('\r\n'); const f = await window.estante.exportar(t); if (f) avisar('Planilha salva') } }, 'Exportar planilha'), el('button', { onclick: () => window.estante.pasta() }, 'Abrir pasta dos dados')),
    el('h3', {}, 'Lojas e logins'), el('p', {}, 'Veja quais estão conectadas, entre, saia e escolha as que o app sincroniza.'), el('button', { id: 'cLojas', onclick: () => telaConf('lojas') }, 'Gerenciar as lojas'))
  c.append(el('h3', {}, 'Apoiar o projeto'), quadroPix())
}
function blocoHoras() {
  const cx = el('div', { id: 'cHoras' }), linha = (f, x) => el('p', { class: x.erro ? 'erroA' : 'dicaT' }, el('b', {}, f + ': '), x.erro ? (x.login ? 'precisa entrar na conta de novo. Use Buscar jogos novos e marque ' + f + '.' : 'não consegui ler (' + x.erro + ').') + (x.n ? ' Vale a última leitura.' : '') : x.quando ? x.n.toLocaleString('pt-BR') + (x.n === 1 ? ' jogo, ' : ' jogos, ') + x.h.toLocaleString('pt-BR') + ' horas no total. Lido ' + quando(x.quando) + '.' : 'ainda não lido.')
  const pinta = I => cx.replaceChildren(linha('PlayStation', I.PlayStation), linha('Xbox', I.Xbox), I.Nintendo.quando ? linha('Nintendo', I.Nintendo) : '', el('button', { id: 'bHoras', onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Lendo as contas…'; const r = await window.estante.horas('ler'); if (r.erro) { b.disabled = false; b.textContent = 'Trazer agora'; return avisar('Não consegui: ' + r.erro) } pinta(r.ok); if (!document.querySelector('#cHoras .erroA')) avisar('Horas atualizadas') } }, 'Trazer agora'))
  window.estante.horas('info').then(r => { if (r.ok) pinta(r.ok) }); return cx
}
async function trazHoras() { avisar('Lendo o Playnite'); const r = await window.estante.playnite(true); avisar(r.erro ? 'Não consegui: ' + r.erro : r.ok && r.ok.n ? 'Horas do Playnite usadas em ' + r.ok.n + (r.ok.n === 1 ? ' jogo' : ' jogos') : 'O Playnite não tem horas a mais que as das lojas') }
const MODELO = `// ==Estante==
// @id minha-loja
// @nome Minha Loja
// @tipo loja
// @versao 1.0
// @autor Seu nome
// @descricao Lê os jogos comprados na Minha Loja.
// @abre https://www.exemplo.com/minha-conta/jogos
// @sites exemplo.com
// @pronto .lista-de-jogos
// @entrar Entre na sua conta da Minha Loja.
// ==/Estante==
// O script roda dentro da página, depois do login. Devolva a lista de jogos.
const jogos = []
for (const cartao of document.querySelectorAll('.lista-de-jogos .jogo')) {
  jogos.push({ nome: texto(cartao.querySelector('.titulo')), plataforma: 'PC' })
}
return jogos
`
async function confAddons(c) {
  let r; try { r = await chamar('lista') } catch (e) { return c.append(el('p', {}, e.message)) }
  const desenha = x => { if (x) r = x; FT = r.fontes; c.replaceChildren(
    el('p', {}, 'Cada add-on ensina o app a ler mais uma loja ou mais uma assinatura. Ligue, desligue, instale os que outras pessoas fizerem ou escreva o seu.'),
    el('div', { class: 'cons' }, el('button', { class: 'forte', onclick: async () => { try { const t = await chamar('arquivo'); if (t) revisar(t, desenha) } catch (e) { avisar('Não consegui instalar: ' + e.message) } } }, 'Instalar de um arquivo'), el('button', { onclick: () => editar(MODELO, desenha, true) }, 'Criar um add-on')),
    el('h3', {}, 'Add-ons'), el('div', { class: 'lAdd' }, ...r.lista.map(a => cartaoAdd(a, desenha))),
    el('h3', {}, 'Lojas que já vêm no app'), el('p', {}, 'Desligue as que você não usa: elas somem da busca de jogos novos. O que já está na lista continua.'),
    el('div', { class: 'gradeL' }, ...Object.keys(FT).filter(k => !FT[k].addon && FT[k].tipo !== 'manual').map(k => chave_('lojasFora', k, k))),
    el('h3', {}, 'Assinaturas que já vêm no app'), el('div', { class: 'gradeL' }, chave_('servFora', 'ps', 'PS Plus', true), chave_('servFora', 'gp', 'Game Pass', true))) }
  const chave_ = (campo, k, t, ass) => el('label', { class: 'marca' }, el('input', { type: 'checkbox', 'data-l': k, checked: !(B.cfg[campo] || []).includes(k), onchange: async e => { const s = new Set(B.cfg[campo] || []); e.target.checked ? s.delete(k) : s.add(k); B.cfg[campo] = [...s]; await window.estante.salvar(B); if (ass) { va.p = []; window.estante.assin().then(chegouAss) } } }), t)
  desenha()
}
const TIPO = { loja: 'Loja', assinatura: 'Assinatura' }
function cartaoAdd(a, desenha) {
  const faz = (acao, x, msg) => async () => { try { desenha(await chamar(acao, x)); if (msg) avisar(msg) } catch (e) { avisar(e.message) } }
  const c = a.erro ? null : el('input', { type: 'checkbox', id: 'ad-' + a.id, checked: a.ligado, onchange: e => { va.p = []; faz('ligar', { id: a.id, sim: e.target.checked }, a.nome + (e.target.checked ? ': ligado' : ': desligado'))() } })
  return el('div', { class: 'caixa add' }, el('label', { class: 'marca' }, c, el('b', {}, a.nome), el('small', {}, a.erro ? '' : [TIPO[a.tipo], 'versão ' + a.versao, a.doApp ? 'vem no app' : a.autor && 'por ' + a.autor].filter(Boolean).join(' · '))), a.erro ? el('p', { class: 'erroA' }, 'Não funciona: ' + a.erro) : el('p', {}, a.descricao || ''), !a.erro && el('small', {}, 'Acessa: ' + a.sites.join(', ')),
    el('div', { class: 'cons' }, !a.erro && el('button', { onclick: () => editar(a.texto, desenha) }, 'Ver ou editar'), !a.erro && el('button', { onclick: async () => { try { if (await chamar('salvarComo', a.texto)) avisar('Arquivo salvo; pode mandar para outra pessoa') } catch (e) { avisar(e.message) } } }, 'Salvar arquivo'), !a.doApp && el('button', { class: 'risco', onclick: faz('remover', a.id, a.nome + ': removido. Os jogos já trazidos continuam na lista') }, 'Remover')))
}
// Antes de instalar o add-on de outra pessoa, mostra o que ele acessa.
async function revisar(texto, desenha) {
  let a; try { a = await chamar('conferir', texto) } catch (e) { return avisar('Não posso instalar: ' + e.message) }
  const d = $('#edit'); d.replaceChildren(el('h2', {}, 'Instalar ' + a.nome + '?'), el('p', {}, [TIPO[a.tipo], 'versão ' + a.versao, a.autor && 'por ' + a.autor, a.troca && 'substitui a versão ' + a.troca].filter(Boolean).join(' · ')), a.descricao ? el('p', {}, a.descricao) : '',
    el('div', { class: 'caixa' }, el('b', {}, 'Ele vai poder ler e agir nestes sites, com o login que você fizer nele:'), el('ul', { class: 'sitesA' }, ...a.sites.map(s => el('li', {}, s))), el('small', {}, 'Ele não vê os arquivos do PC, os logins das outras lojas nem outros sites.')), el('p', {}, 'Instale só se confiar em quem fez.'),
    el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Cancelar'), el('button', { onclick: () => editar(texto, desenha) }, 'Ver o código'), el('button', { class: 'forte', id: 'bInst', onclick: async () => { try { const r = await chamar('instalar', texto); d.close(); desenha(r); avisar(r.nome + ' instalado') } catch (e) { avisar(e.message) } } }, 'Instalar'))); if (!d.open) d.showModal()
}
function editar(texto, desenha, novo) {
  const d = $('#edit'), t = el('textarea', { id: 'eTxt', spellcheck: false, value: texto, 'aria-label': 'Código do add-on' }), res = el('div', { id: 'eRes', role: 'status' }); let testando = false
  const testa = el('button', { id: 'bTesta', onclick: async () => {
    if (testando) return window.estante.cancelar(); testando = true; testa.textContent = 'Parar'; res.replaceChildren(el('p', {}, 'Testando. Se o site pedir, entre na sua conta na janela que abrir.'))
    try { const r = await chamar('testar', t.value); res.replaceChildren(el('p', {}, el('b', {}, r.n + (r.n === 1 ? ' jogo lido. ' : ' jogos lidos. ')), 'Nada foi adicionado à sua lista.'), el('ul', { class: 'achados' }, ...r.nomes.map(n => el('li', {}, n)), r.n > r.nomes.length ? el('li', {}, 'e mais ' + (r.n - r.nomes.length)) : '')) } catch (e) { res.replaceChildren(el('p', { class: 'erroA' }, 'Não funcionou: ' + e.message)) }
    testando = false; testa.textContent = 'Testar' } }, 'Testar')
  d.replaceChildren(el('h2', {}, novo ? 'Criar um add-on' : 'Código do add-on'), el('p', {}, 'Troque os dados do cabeçalho e o script. Teste antes de salvar.'), t,
    el('details', { class: 'caixa' }, el('summary', {}, 'Como escrever'), el('ul', { class: 'ajudaA' }, ...[['@tipo', 'loja (traz jogos para a sua biblioteca) ou assinatura (aparece na aba Assinaturas).'], ['@abre', 'página que o app abre, começando com https://.'], ['@sites', 'únicos sites com que o add-on pode falar, separados por vírgula.'], ['@pronto', 'seletor CSS de algo que só aparece depois do login.'], ['return', 'lista de jogos: { nome, plataforma, licenca, obs, capa }. Só o nome é obrigatório.'], ['plataforma', 'PC, PS4, PS5, Switch, Switch 2, Xbox, ou uma lista delas.'], ['licenca', 'meu, assinatura, gratis ou conferir. Sem ela, vale meu.'], ['Em assinatura', 'use também link, nomeIngles, saiEmBreve: true e emBreve: true.'], ['Atalhos prontos', 'texto(elemento), await pagina(endereço), await json(endereço), await dorme(1000).']].map(([a, b]) => el('li', {}, el('b', {}, a), ': ' + b)))), res,
    el('div', { class: 'pe' }, el('button', { onclick: () => { if (testando) window.estante.cancelar(); d.close() } }, 'Cancelar'), testa, el('button', { class: 'forte', id: 'bSalvaA', onclick: async () => { try { const r = await chamar('instalar', t.value); d.close(); desenha(r); avisar(r.nome + ' salvo e ligado') } catch (e) { res.replaceChildren(el('p', { class: 'erroA' }, 'Não posso salvar: ' + e.message)) } } }, 'Salvar e ligar'))); if (!d.open) d.showModal(); t.focus(); t.setSelectionRange(0, 0); t.scrollTop = 0
}
