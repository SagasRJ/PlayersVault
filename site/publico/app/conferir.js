// "Conferir" em palavras simples: o que cada loja não conta, o que o app concluiu sozinho e o aviso no fim da busca.
const MOTIVO = {
  Ubisoft: ['A Ubisoft não informa se o jogo foi comprado ou se veio do Ubisoft+, que pode ser assinado à parte e também vem no Game Pass Ultimate.', 'O que está nos seus pedidos da Ubisoft o app já confirma sozinho. Brindes, códigos e compras em outras lojas não aparecem lá, então ele pergunta.'],
  'Battle.net': ['Se a sua conta tem o Game Pass ligado, a Battle.net não informa se o jogo é seu ou do Game Pass.', 'Marque como seu só o que você comprou ou ativou com um código.'],
  Microsoft: ['Alguns jogos dos seus pedidos já saíram da loja, e a Microsoft não informa mais o que eles são. Os instalados podem ter vindo do Game Pass.'],
  Xbox: ['A Microsoft não informa se estes jogos foram comprados ou vieram do Game Pass. Jogos em disco não aparecem na conta.'],
  EA: ['A EA não informou como estes jogos entraram na sua conta: podem ser seus, do EA Play ou da versão de console.'],
  PlayStation: ['Estes jogos têm o selo PS Plus, mas a Sony não informou quando foram resgatados. Podem ser do Essential ou do Extra.'],
  Rockstar: ['O perfil da Rockstar mostra os jogos que você já jogou, sem dizer onde comprou.'],
  Humble: ['São chaves para ativar em outra loja. A Humble não informa se você já ativou.']
}
// Na tela de escolher as lojas, só o que muda o resultado. Os do primeiro grupo somem quando o programa da loja está no PC; os do segundo, depois da primeira busca nela.
const SEM_PROGRAMA = {
  Ubisoft: 'Com o Ubisoft Connect instalado e a sua conta aberta nele, o app separa sozinho o que é seu do que é do Ubisoft+.',
  GOG: 'Sem o GOG Galaxy neste PC, você entra na sua conta pelo navegador e copia um endereço. O app mostra como.',
  Steam: 'A lista vem completa pelo site. Com a Steam instalada, o app traz também as suas horas jogadas.'
}
const ANTES = {
  'Battle.net': 'Se a sua conta tem o Game Pass ligado, o app confere pelas suas compras. O que ele não achar fica em Conferir.',
  EA: 'Ao entrar, marque "Lembrar de mim", para não precisar repetir o login.',
  Rockstar: 'O perfil só mostra jogos que você já jogou e não diz onde comprou.',
  Microsoft: 'Traz o que você comprou. Do Game Pass, só entram os que estão instalados neste PC.',
  PlayStation: 'Jogos em disco não aparecem na conta. Adicione à mão.',
  Xbox: 'Jogos em disco e os do Game Pass não aparecem aqui. Os de disco, adicione à mão.',
  Nintendo: 'Jogos em cartucho não aparecem na conta. Adicione à mão.',
  Humble: 'Muitos são chaves para ativar em outra loja. A Humble não diz se você já ativou.'
}
const antesDeBuscar = k => (!lojasPC.includes(k) && SEM_PROGRAMA[k]) || (!B.ultima[k] && ANTES[k]) || ''
const motivoDe = f => MOTIVO[f] || ['A ' + f + ' não informou de onde vieram estes jogos.']
const aConferir = () => { const m = new Map(); for (const g of B.jogos) for (const l of g.l) if (l.lic === 'conferir' && l.c.some(temC)) { if (!m.has(l.f)) m.set(l.f, []); m.get(l.f).push(g) } return m }
const deduzidos = () => B.jogos.flatMap(g => g.l.filter(l => l.ded && !l.fixo && l.lic !== 'conferir' && l.c.some(temC)).map(l => ({ g, l })))
// PS4 e PS5 do mesmo jogo às vezes vêm como dois jogos na conta. Se as duas têm o selo PS Plus e a origem de uma é conhecida, a da outra é a mesma.
// Vale para o que a loja contou e para o que a pessoa respondeu. Duas origens diferentes: não chuta.
function irmasPS() {
  const m = new Map(), r = [], ks = (g, l) => ['g|' + g.id, 'r|' + A.raizDe(l.t)].filter(k => k.length > 4)
  for (const g of B.jogos) for (const l of g.l) if (l.f === 'PlayStation' && (l.lic === 'essential' || l.lic === 'extra')) for (const k of ks(g, l)) m.set(k, m.has(k) && m.get(k) !== l.lic ? '' : l.lic)
  for (const g of B.jogos) for (const l of g.l) { if (l.f !== 'PlayStation' || l.lic !== 'conferir' || l.conf || !/PS Plus/i.test(l.o || '')) continue; const p = ks(g, l).map(k => m.get(k)).find(x => x !== undefined); if (!p) continue
    r.push({ nome: g.nome, de: l.lic, para: p }); l.lic = p; l.ded = 1; l.o = 'Tem o selo PS Plus, e a outra versão deste jogo veio do ' + (p === 'extra' ? 'Extra' : 'Essential') } return r
}
// Jogo da Ubisoft que está na conta porque foi comprado na Steam ou na Epic: a compra prova que é da pessoa.
function compradasUbi() { let n = 0; for (const g of B.jogos) if (g.l.some(l => (l.f === 'Steam' || l.f === 'Epic') && l.lic === 'meu' && l.c.includes('PC'))) for (const l of g.l) if (l.f === 'Ubisoft' && l.lic === 'conferir' && !l.conf && !l.sumiu) { l.lic = 'meu'; l.ded = 1; l.prova = 1; l.o = 'Você tem este jogo na ' + g.l.find(q => (q.f === 'Steam' || q.f === 'Epic') && q.lic === 'meu').f + ', e ele abre pela Ubisoft'; n++ } return n }
// Até a 1.77.1 o app concluía que tudo da Ubisoft era comprado quando via poucos jogos do catálogo. Isso não prova: volta para Conferir. O que a pessoa respondeu fica.
function duvidaUbi(cat) { const s = new Set(cat); let n = 0; for (const g of B.jogos) for (const l of g.l) if (l.f === 'Ubisoft' && l.lic === 'meu' && l.ded && !l.fixo && /não mostra sinal de Ubisoft/.test(l.o || '')) { n++; if (s.has(A.raizDe(l.t))) { l.lic = 'conferir'; delete l.ded; l.o = 'Está na sua conta Ubisoft, mas ela não diz se você comprou ou se veio do Ubisoft+; confirme' } else l.o = 'Está na sua conta Ubisoft e fora do catálogo Ubisoft+ Classics, que vem no Game Pass' } if (n) compradasUbi(); return n }
const nJogos = n => n.toLocaleString('pt-BR') + (n === 1 ? ' jogo' : ' jogos')
const linhaLoja = (f, n, extra) => el('li', {}, el('div', { class: 'afT' }, el('b', {}, f), el('span', {}, nJogos(n))), ...extra.map((t, i) => el('p', { class: i ? 'dicaT' : '' }, t)))
function irConferir() { for (const d of document.querySelectorAll('dialog[open]')) d.close(); limpaTipo(); Object.assign(v, { s: 'conferir', pre: 'tudo', fl: {}, p: 'Tudo', loja: '', q: '' }); $('#q').value = ''; aba !== 'bib' ? mudaAba('bib') : topo(); scrollTo(0, 0) }
function avisoConf() {
  const m = aConferir(), ded = deduzidos(), n = new Set([...m.values()].flat().map(g => g.id)).size; if (!n && !ded.length) return
  const d = $('#avisoC'), fecha = () => d.close()
  d.replaceChildren(el('h2', {}, n ? (n === 1 ? 'Falta conferir 1 jogo' : 'Faltam ' + nJogos(n) + ' para conferir') : 'Tudo separado'),
    n ? el('p', {}, 'Encontrei ' + (n === 1 ? 'este jogo' : 'estes jogos') + ' nas suas contas, mas a loja não diz se ' + (n === 1 ? 'ele é seu ou veio' : 'eles são seus ou vieram') + ' de uma assinatura. Em Conferir, você responde com um clique. Até lá, ' + (n === 1 ? 'ele não conta' : 'eles não contam') + ' como ' + (n === 1 ? 'seu.' : 'seus.')) : el('p', {}, 'Nenhum jogo ficou em dúvida.'),
    n ? el('ul', { class: 'avisoL' }, ...[...m].sort((a, b) => b[1].length - a[1].length).map(([f, l]) => linhaLoja(f, new Set(l.map(g => g.id)).size, motivoDe(f)))) : null,
    ded.length ? el('details', { class: 'caixa' }, el('summary', {}, (ded.length === 1 ? '1 jogo foi separado' : nJogos(ded.length) + ' foram separados') + ' por conclusão do app'), el('p', {}, 'A loja não disse de onde vieram. O app concluiu pelas suas compras e pelo que está nas assinaturas. Se algum estiver errado, clique no nome e corrija.'),
      el('ul', { class: 'avisoL ded' }, ...ded.slice(0, 300).map(({ g, l }) => el('li', {}, el('button', { class: 'elo', onclick: () => { fecha(); if ($('#busca').open) $('#busca').close(); ficha(g.id) } }, g.nome), el('span', {}, l.f + ': ' + (l.lic === 'meu' ? 'seu' : servico(l))), el('p', { class: 'dicaT' }, l.o))))) : null,
    el('div', { class: 'pe fixo' }, el('button', { id: 'avDepois', onclick: fecha }, n ? 'Depois' : 'Fechar'), n ? el('button', { class: 'forte', id: 'avVai', onclick: irConferir }, 'Conferir agora') : null))
  limpaTexto(d); if (!d.open) d.showModal(); d.scrollTop = 0; ($('#avVai') || $('#avDepois')).focus()
}
// No alto da tela Conferir: por que cada loja está ali.
function porQue() {
  const m = aConferir(); if (!m.size) return null; const ded = deduzidos().length
  return el('details', { class: 'caixa porque' }, el('summary', {}, 'Por que estes jogos estão aqui?'), el('ul', { class: 'avisoL' }, ...[...m].map(([f, l]) => linhaLoja(f, new Set(l.map(g => g.id)).size, motivoDe(f)))), ded ? el('button', { class: 'elo', onclick: avisoConf }, 'Ver o que o app separou por conclusão própria (' + ded + ')') : null)
}
// O perfil da Rockstar não diz onde o jogo foi comprado. Se ele já está na sua lista por outra loja ou console, é a mesma cópia.
function semRepetirRockstar(b, itens) { const s = new Set(b.jogos.filter(g => g.l.some(l => l.f !== 'Rockstar')).flatMap(g => [g.nome, ...g.l.map(l => l.t)]).flatMap(t => [N.chave(t), Assin.raizDe(t)])); return itens.filter(x => !s.has(N.chave(x.t)) && !s.has(Assin.raizDe(x.t))) }
