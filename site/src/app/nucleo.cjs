// Regras compartilhadas: comparar nomes, juntar achados, ler arquivos locais.
(function (raiz) {
  // O "_" é enfeite (">observer_" e "Observer" são o mesmo jogo), a não ser que o nome seja só isso.
  const chave = t => { const k = chaveB(t); return k.replace(/_/g, '') || k }
  const chaveB = t => String(t).replace(/[™®©]/g, '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/’/g, "'").replace(/sid meier's |tom clancy's /g, '').replace(/['.]/g, '')
    .replace(/[^\p{L}\p{N}_+?]+/gu, ' ').trim().replace(/^(the|a) /, '').replace(/ /g, '')
  const limpa = t => String(t).replace(/[™®©]/g, '').replace(/\s+/g, ' ').trim()
  // Endereço que abre a página de um jogo, vindo do Quick Save: #jogo=NOME no site, playersvault://abrir?jogo=NOME no programa. Só sai um texto curto.
  const pedido = u => { const m = /^(?:playersvault:\/\/abrir\/?\?|#)jogo=([^&#]{1,1500})(?:&.*)?$/i.exec(String(u || '')); if (!m) return ''; try { return limpa(decodeURIComponent(m[1].replace(/\+/g, ' ')).replace(/\p{C}/gu, ' ')).slice(0, 120).trim() } catch { return '' } }
  const FORA = /\b(playtest|demo|beta|dlc|soundtrack|trilha sonora|assembly kit|test branch|public test(ing)?( server)?|ptr|season pass)\b/i
  // Demo, versão de teste e "experimentação" não são o jogo. "Avatar" e "tema" só contam como item de perfil no fim do nome: Avatar: Frontiers of Pandora e Theme Hospital são jogos.
  const DEMO = /\bdemo\b|\bdemonstra[cç][aã]o\b|vers[aã]o (?:de |para )?(?:teste|avalia[cç][aã]o)|\b(?:game|free|timed|\d+[- ]?h(?:ours?|oras?)?) trial\b|\btrial (?:version|edition)\b|[(\[–:-] ?trial[)\]]?$|experimenta[cç][aã]o do jogo|\bteste gratuito\b/i
  const PERFIL = /\S\s+(?:avatar(?:es|s)?|theme|tema)$|\bavatars? (?:pack|set|bundle|collection)\b|\bavatar(?:es)? (?:de|do|da)\b|\b(?:dynamic|static|ps4|ps5) theme\b|\btheme (?:pack|set|bundle)\b|\btema (?:din[aâ]mico|est[aá]tico|de|do|da|para)\b/i
  const eDemo = t => DEMO.test(limpa(t)), ePerfil = t => PERFIL.test(limpa(t))

  // A mesma loja com o mesmo nome, duas vezes no mesmo jogo: fica uma linha só, com os aparelhos e a resposta mais forte das duas. Nada do que a pessoa escolheu se perde.
  function semDobra(base) {
    const F = { conferir: 0, extra: 1, gratis: 1, assinatura: 1, essential: 2, meu: 3 }, peso = l => (l.fixo ? 10 : 0) + (F[l.lic] ?? 0); let n = 0
    for (const g of base.jogos) for (let i = 0; i < g.l.length; i++) for (let j = i + 1; j < g.l.length; j++) {
      const a = g.l[i], b = g.l[j]; if (a.f !== b.f || chave(a.t) !== chave(b.t)) continue
      const [m, o] = peso(b) > peso(a) ? [b, a] : [a, b]; m.c = [...new Set([...(m.c || []), ...(o.c || [])])]; g.l[i] = m; g.l.splice(j--, 1); n++
    }
    return n
  }
  let serie = 0
  // achados: [{t, c:[consoles], lic, o}]; devolve quantos entraram. Nunca altera nem apaga o que já existe.
  function juntar(base, fonte, achados, hoje) {
    const ign = new Set(base.ignorados)
    const jaTem = new Set(), porNome = new Map()
    for (const g of base.jogos) {
      porNome.set(chave(g.nome), g)
      for (const l of g.l) { if (l.f === fonte) jaTem.add(chave(l.t)); if (!porNome.has(chave(l.t))) porNome.set(chave(l.t), g) }
      // Outros nomes que a pessoa confirmou serem do mesmo jogo.
      for (const t of (g.x && Array.isArray(g.x.al) && g.x.al) || []) if (!porNome.has(chave(t))) porNome.set(chave(t), g)
    }
    const novos = []
    for (const a of achados) {
      const t = limpa(a.t), k = chave(t)
      if (!t || !k || jaTem.has(k) || ign.has(fonte + '|' + k) || FORA.test(t) || eDemo(t) || ePerfil(t)) continue
      jaTem.add(k)
      const lic = { f: fonte, t, lic: a.lic || 'meu', c: a.c || ['PC'], o: a.o || '', novo: hoje, ...(a.ded ? { ded: 1 } : {}), ...(a.prova ? { prova: 1 } : {}) }
      let g = porNome.get(k)
      if (g) g.l.push(lic)
      else { g = { id: 'n' + Date.now().toString(36) + (++serie).toString(36) + Math.random().toString(36).slice(2, 6), nome: t, l: [lic], add: new Date().toISOString() }; base.jogos.push(g); porNome.set(k, g) }
      novos.push(t)
    }
    return novos
  }

  // Aparelho (até os antigos) -> família. Vazio = nenhuma das quatro.
  const fam = c => /^PC/.test(c || '') ? 'PC' : /^(PS|PlayStation)/.test(c || '') ? 'PlayStation' : /^Xbox/.test(c || '') ? 'Xbox' : /^(Switch|Wii|GameCube|Nintend|Super Nintendo|Game Boy|Virtual Boy)/.test(c || '') ? 'Nintendo' : ''
  // Jogos do Backlog que não estão na biblioteca ficam em base.fora, sempre separados dos da pessoa: { id, nome, l: [], x, fora: { con, como, ano, img, sep } }.
  const temLog = x => !!x && ((x.est && x.est !== 'nao') || !!x.fim || !!x.rev || (Array.isArray(x.exp) && !!x.exp.length))
  // Fora da biblioteca também ficam os que a pessoa só favoritou, deu nota ou ocultou nas assinaturas.
  const temFora = x => temLog(x) || (!!x && ((x.nota != null && x.nota !== '') || !!x.fav || !!x.oculto || (Array.isArray(x.cats) && !!x.cats.length)))
  const COMO = l => l.lic === 'essential' ? 'PS Plus Essential' : l.lic === 'extra' ? 'PS Plus Extra' : l.lic === 'assinatura' ? ({ Ubisoft: 'Ubisoft+', EA: 'EA Play', Nintendo: 'Nintendo Switch Online' }[l.f] || (['Microsoft', 'Xbox', 'Battle.net'].includes(l.f) ? 'Game Pass' : 'Outra assinatura')) : ''
  // Um jogo que sai da biblioteca não leva junto o que a pessoa escreveu sobre ele.
  function guardaFora(b, g, l) {
    if (!temLog(g.x)) return false; const x = { ...g.x }; if (!x.est || x.est === 'nao') x.est = 'jogado'; delete x.log
    b.fora = [...(b.fora || []).filter(f => f.id !== g.id), { id: g.id, nome: g.nome, l: [], x, add: g.add, mod: g.mod, fora: { con: (x.onde !== '?' && x.onde) || (l.c || [])[0] || 'PC', como: COMO(l) } }]; return true
  }
  // O contrário: o jogo entrou na biblioteca, então o registro dele passa para lá. anoDe evita confundir original e remake.
  function juntaFora(b, anoDe) {
    if (!Array.isArray(b.fora) || !b.fora.length) return 0; const m = new Map(); let n = 0
    for (const g of b.jogos) for (const t of [g.nome, ...g.l.map(l => l.t), ...((g.x && Array.isArray(g.x.al) && g.x.al) || [])]) if (!m.has(chave(t))) m.set(chave(t), g)
    b.fora = b.fora.filter(f => { if (!temFora(f.x)) return false; const g = !f.fora.sep && m.get(chave(f.nome)); if (!g) return true; const a = anoDe && +anoDe(g); if (a && f.fora.ano && Math.abs(a - f.fora.ano) > 2) return true
      g.x = { ...f.x, ...g.x }; if ((!g.x.est || g.x.est === 'nao') && f.x.est) g.x.est = f.x.est; g.mod = new Date().toISOString(); n++; return false }); return n
  }

  function varint(b, i) { let r = 0, m = 1, x; do { x = b[i++]; r += (x & 127) * m; m *= 128 } while (x > 127); return [r, i] }
  function proto(b) {
    let i = 0; const o = []
    while (i < b.length) {
      let t, v; [t, i] = varint(b, i); const f = Math.floor(t / 8), w = t % 8
      if (!f) throw Error('formato')
      if (w === 0) [v, i] = varint(b, i)
      else if (w === 2) { let n; [n, i] = varint(b, i); if (i + n > b.length) throw Error('formato'); v = b.subarray(i, i + n); i += n }
      else if (w === 5) { v = null; i += 4 } else if (w === 1) { v = null; i += 8 } else throw Error('formato')
      o.push([f, v])
    }
    return o
  }
  function nomesUbisoft(conf) {
    const nomes = new Map(), imagens = new Map()
    for (const [, v] of proto(conf)) {
      let id = 0, y = ''
      for (const [f, x] of proto(v)) { if (f === 1) id = x; if (f === 3) y = Buffer.from(x).toString('utf8') }
      if (!y.includes('start_game') || /is_(ulc|dlc): yes/.test(y)) continue
      const pega = k => ((y.match(new RegExp('^\\s+' + k + ': *(.+)$', 'm')) || [])[1] || '').trim().replace(/^["']|["']$/g, '')
      let n = pega('name'); if (/^(l\d+|[A-Z_]+)$/.test(n)) n = pega(n) || n
      let im = pega('thumb_image'); if (/^(l\d+|[A-Z_]+)$/.test(im)) im = pega(im) || im; if (n) { nomes.set(id, n.replace(/_/g, ' ')); if (/^[\w-]+\.(jpg|png)$/i.test(im)) imagens.set(id, 'https://ubistatic3-a.akamaihd.net/orbit/uplay_launcher_3_0/assets/' + im) }
    }
    return { nomes, imagens }
  }
  function lerUbisoft(conf, posse) {
    const { nomes, imagens } = nomesUbisoft(conf)
    // Cada jogo traz os códigos de ativação. A assinatura libera dezenas com um código só; compra tem código próprio. parc 3 = veio pela Microsoft (Game Pass).
    const itens = proto(posse.subarray(264)).filter(x => x[0] === 1).map(([, v]) => { const p = []; let id = 0, parc = 0, tipo = 0; for (const [f, x] of proto(v)) { if (f === 1) id = x; if (f === 16) p.push(x); if (f === 17) parc = x; if (f === 18) tipo = x } return { id, p, parc, tipo } })
    const uso = {}; for (const i of itens) for (const p of i.p) uso[p] = (uso[p] || 0) + 1
    return itens.filter(i => nomes.has(i.id)).map(i => {
      const unica = i.p.some(p => uso[p] <= 20), meu = unica && !(i.p.length === 1 && i.tipo), gr = /^Rabbids Coding/i.test(nomes.get(i.id))
      return { t: nomes.get(i.id), uid: i.id, img: imagens.get(i.id), c: ['PC'], certo: true, lic: gr ? 'gratis' : meu ? 'meu' : 'assinatura', o: meu ? '' : i.parc === 3 ? 'Liberado pelo Ubisoft+ que vem no Game Pass' : 'Liberado pela assinatura Ubisoft+' }
    })
  }
  // Expansões da conta: na Epic, tudo que aponta para um jogo principal.
  const dlcsEpic = (lib, cat) => lib.items.filter(i => i.owned !== false).flatMap(i => { const c = cat.items[i.appId.itemId], pai = c && c.item.mainGameItem, tp = pai && cat.items[pai.id], pt = (tp && tp.item.title) || (pai && pai.title) || ''; return pai ? [i.title, pt && pt + ' ' + i.title].filter(Boolean) : [] })
  function dlcsUbisoft(conf, posse) {
    const nomes = new Map(); for (const [, v] of proto(conf)) { let id = 0, y = ''; for (const [f, x] of proto(v)) { if (f === 1) id = x; if (f === 3) y = Buffer.from(x).toString('utf8') } if (!/is_(ulc|dlc): yes/.test(y)) continue; const pega = k => ((y.match(new RegExp('^\\s+' + k + ': *(.+)$', 'm')) || [])[1] || '').trim().replace(/^["']|["']$/g, ''); let n = pega('name'); if (/^(l\d+|[A-Z_]+)$/.test(n)) n = pega(n) || n; if (n && !/^(l\d+|[A-Z_]+)$/.test(n)) nomes.set(id, n) }
    return proto(posse.subarray(264)).filter(x => x[0] === 1).map(([, v]) => { for (const [f, x] of proto(v)) if (f === 1) return nomes.get(x) }).filter(Boolean)
  }
  function lerEpic(lib, cat) {
    const tenho = new Set(lib.items.map(i => i.appId.itemId)) // expansão e pacote apontam para o jogo principal
    return lib.items.filter(i => i.owned !== false).flatMap(i => {
      const c = cat.items[i.appId.itemId]; const ps = ((c && c.item.categories) || []).map(x => x.path)
      const im = ((c && c.item.keyImages) || []), pega = t => (im.find(x => x.type === t) || {}).url
      const pai = c && c.item.mainGameItem && c.item.mainGameItem.id; return (pai && tenho.has(pai) && !/complete .*season/i.test(i.title)) || ps.includes('addons') || (ps.length && !ps.includes('games')) ? [] : [{ t: i.title, c: ['PC'], uid: [i.appId.namespaceId, i.appId.itemId, i.appId.appName].map(encodeURIComponent).join('%3A'), app: i.appId.appName, add: i.acquisitionDate, dev: c && c.item.developer, desc: c && c.item.description && c.item.description !== c.item.title ? c.item.description : undefined, gen: (i.tags || []).filter(x => x.groupName === 'genre').map(x => x.name), img: pega('DieselGameBoxTall') || pega('OfferImageTall') || pega('DieselGameBox') }]
    })
  }
  // Chave já revelada de um jogo que você já tem no PC em outra loja não é um segundo jogo.
  function filtrarChaves(itens, base, fonte) {
    const tem = new Set(base.jogos.filter(g => g.l.some(l => l.f !== fonte && l.lic !== 'assinatura' && l.c.includes('PC'))).flatMap(g => [g.nome, ...g.l.map(l => l.t)]).map(chave)); let fora = 0
    const r = itens.flatMap(x => {
      if (!x.chave) return [x]
      if (x.chave === 'usada' && tem.has(chave(x.t))) { fora++; return [] }
      return [{ t: x.t, c: x.c, lic: 'conferir', o: x.chave === 'nova' ? 'Chave para ' + x.l + ' que você ainda não revelou' : 'Chave para ' + x.l + ' já revelada, mas não achei o jogo nas suas outras lojas; confirme se ativou' }]
    })
    return { itens: r, fora }
  }
  // A licença que já está na lista melhora quando a loja prova algo mais forte (Extra que virou Essential, ou que você comprou).
  // Nunca piora e nunca mexe no que você corrigiu à mão.
  function promover(base, fonte, achados) {
    const pos = { conferir: 0, extra: 1, gratis: 1, assinatura: 1, essential: 2, meu: 3 }, r = [], m = new Map(achados.filter(a => a.certo && a.lic !== 'conferir').map(a => [chave(a.t), a]))
    // Um instalado que apareceu nas suas compras deixa de ser tratado como do serviço: vai para você conferir.
    const vi = new Map(achados.map(a => [chave(a.t), a])); for (const g of base.jogos) for (const l of g.l) if (l.f === fonte && l.auto && !l.fixo && vi.has(chave(l.t))) { const x = vi.get(chave(l.t)); delete l.auto; l.lic = x.lic || 'meu'; l.o = x.o || '' }
    for (const g of base.jogos) { const ls = g.l.filter(l => l.f === fonte); if (ls.length !== 1) continue; const l = ls[0], a = m.get(chave(l.t)); if (!a || (l.fixo && !(a.prova && l.lic === 'assinatura')) || !(pos[a.lic] > pos[l.lic])) continue; r.push({ nome: g.nome, de: l.lic, para: a.lic }); l.lic = a.lic; l.o = a.o; if (a.prova) { l.prova = 1; delete l.fixo; delete l.conf } if (a.ded) l.ded = 1; else delete l.ded; for (const c of a.c) if (!l.c.includes(c)) l.c.push(c) }
    return r
  }
  // Jogos instalados por um programa (Xbox, EA) que não estavam na lista. Só a marca 'auto' entra e sai sozinha:
  // desinstalou, some; o que você corrigiu à mão fica.
  function instalados(base, fonte, itens, hoje, tirar) {
    const m = new Map(itens.map(x => [chave(x.t), x])); let n = 0
    // Jogos de um catálogo de assinatura que entraram por engano: ficam só os instalados e os que você marcou à mão.
    if (tirar) { for (const g of base.jogos) for (const l of g.l) if (l.f === fonte && l.lic === 'assinatura' && !l.auto && !l.fixo) { l.auto = true; n++ } }
    for (const g of [...base.jogos]) { for (const l of [...g.l]) if (l.f === fonte && l.auto) { const x = m.get(chave(l.t)); if (!x && l.lic !== 'meu' && !l.fixo) { g.l.splice(g.l.indexOf(l), 1); if (!g.l.length) guardaFora(base, g, l); n++ } else if (x && x.lic && !l.fixo && !l.conf && l.lic !== 'meu' && l.lic !== x.lic) { l.lic = x.lic; l.o = x.o; if (x.ded) l.ded = 1; else delete l.ded; n++ } } if (!g.l.length) base.jogos.splice(base.jogos.indexOf(g), 1) }
    const novos = juntar(base, fonte, itens.filter(x => x.lic), hoje), ks = new Set(novos.map(chave)); for (const g of base.jogos) for (const l of g.l) if (l.f === fonte && ks.has(chave(l.t))) l.auto = true
    return n + novos.length
  }
  // A loja entregou a lista completa de PC: o que estava "a conferir" e não veio nela não é uma cópia de PC.
  function ausentes(base, fonte, achados) { const tem = new Set(achados.map(a => chave(a.t))); for (const g of base.jogos) for (const l of g.l) if (l.f === fonte && l.lic === 'conferir' && !l.fixo && !l.conf && !l.auto && !tem.has(chave(l.t))) l.o = 'A ' + fonte + ' não lista este jogo no PC da sua conta; deve ser de console. Se não tem no PC, tire da lista' }
  // A Ubisoft lista junto o que é da assinatura. Quando a assinatura acaba, o jogo some da conta; compra não some.
  // inst(g) = ainda está no PC: fica na lista, com o aviso, até a pessoa desinstalar.
  // naConta = nomes da lista inteira. O que a pessoa disse que é dela não muda. O que era do Ubisoft+ só sai na segunda falta, em outro dia, para uma falha da loja não apagar nada.
  function sairam(base, fonte, naConta, hoje, inst = () => false) {
    const r = { duvida: [], foi: [] }, tem = new Set(naConta.map(chave)); if (!tem.size) return r
    for (const g of [...base.jogos]) for (const l of [...g.l]) { if (l.f !== fonte || l.auto || l.lic === 'gratis' || !l.c.includes('PC')) continue
      if (tem.has(chave(l.t))) { l.conta = 1; delete l.sumiu; continue } if (!l.conta || (l.lic === 'meu' && ((!l.ded && !l.prova) || l.fixo))) continue
      if (l.lic === 'assinatura') { if (!l.sumiu) l.sumiu = hoje; else if (l.sumiu < hoje && !inst(g)) { g.l.splice(g.l.indexOf(l), 1); if (!g.l.length) { guardaFora(base, g, l); base.jogos.splice(base.jogos.indexOf(g), 1) } r.foi.push(g.nome) } continue }
      if (!l.sumiu) { const comp = l.prova && !l.ded; l.sumiu = hoje; l.lic = 'conferir'; delete l.ded; delete l.prova; l.o = 'Não está mais na sua conta ' + fonte + (comp ? ', mas está nos seus pedidos. Pode ter sido reembolsado; confirme' : '. Se veio do Ubisoft+, saiu com o fim da assinatura; confirme'); r.duvida.push(g.nome) } }
    return r
  }
  // O contrário de promover: o que o app tinha concluído sozinho ser da pessoa, e a loja não sustenta, volta para Conferir.
  function rebaixar(base, fonte, achados) { const pr = new Map(achados.filter(a => a.prova).map(a => [chave(a.t), a])); for (const g of base.jogos) for (const l of g.l) { const a = l.f === fonte && l.lic === 'meu' && l.ded && !l.fixo && pr.get(chave(l.t)); if (a) { l.o = a.o; l.prova = 1; delete l.ded } } const m = new Map(achados.filter(a => a.lic === 'conferir').map(a => [chave(a.t), a])); for (const g of base.jogos) for (const l of g.l) { const a = l.f === fonte && l.ded && !l.fixo && l.lic === 'meu' && !l.prova && m.get(chave(l.t)); if (a) { l.lic = 'conferir'; l.o = a.o; delete l.ded } } }
  // Soma a leitura do PC com a da conta. Casa pelo código do jogo, depois pelo nome; nada se repete.
  const semEdicao = t => limpa(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\b(the|a|standard|deluxe|gold|ultimate|complete|definitive|digital|edition|edicao|tom clancys)\b/g, ' ').replace(/ +/g, '')
  function somar(pc, conta, fora) {
    const r = pc.map(x => ({ ...x })), ids = new Map(r.filter(x => x.uid).map(x => [String(x.uid), x])), nomes = new Map(), largo = new Map(); let so = 0
    for (const x of r) { nomes.set(chave(x.t), x); largo.set(semEdicao(x.t), x) }
    for (const c of conta) {
      if (c.uid && fora && fora.has(String(c.uid))) continue
      const x = (c.uid && ids.get(String(c.uid))) || (c.t && (nomes.get(chave(c.t)) || (!c.uid && largo.get(semEdicao(c.t)))))
      if (!x) { if (c.t) { r.push({ ...c }); nomes.set(chave(c.t), r[r.length - 1]); so++ } continue }
      // Compra provada na conta (pedido) vale mais que a dedução feita pelos arquivos do PC.
      if (c.prova && x.lic !== 'gratis') { x.lic = 'meu'; x.o = c.o; x.certo = true; x.prova = 1; delete x.ded }
      if (c.min > (x.min || 0)) x.min = c.min; if ((c.ult || '') > (x.ult || '')) x.ult = c.ult; if (c.add && (!x.add || c.add < x.add)) x.add = c.add; if (!x.img && c.img) x.img = c.img; if (!x.uid && c.uid) x.uid = c.uid
    }
    return { itens: r, so }
  }
  // Jogos que o app tinha como de PC, mas que na conta Microsoft são só de console: passam para a loja Xbox.
  function passarXbox(base, titulos) {
    const s = new Set(titulos.map(chave)); let n = 0
    for (const g of base.jogos) for (const l of [...g.l]) if (l.f === 'Microsoft' && !l.auto && (s.has(chave(l.t)) || s.has(chave(g.nome)))) { n++; if (g.l.some(x => x.f === 'Xbox')) g.l.splice(g.l.indexOf(l), 1); else { l.f = 'Xbox'; l.c = ['Xbox'] } }
    return n
  }
  // A Nintendo diz se o jogo é de Switch, de Switch 2 ou dos dois. Vale sobre o que o app tinha, menos no que você editou.
  function acertarConsole(base, fonte, achados) { const m = new Map(achados.filter(a => a.console).map(a => [chave(a.t), a.c])); let n = 0; for (const g of base.jogos) if (!g.mod) for (const l of g.l) { const c = l.f === fonte && m.get(chave(l.t)); if (c && c.join() !== l.c.join()) { l.c = [...c]; n++ } } return n }
  // Testes da PS Plus que uma versão antiga pôs na biblioteca como se fossem da assinatura. O que a pessoa respondeu não muda.
  function tiraTestes(base, fonte, nomes) { const ks = new Set(nomes.map(chave)), r = []; for (const g of [...base.jogos]) for (const l of [...g.l]) if (l.f === fonte && l.lic !== 'meu' && l.lic !== 'gratis' && !l.fixo && ks.has(chave(l.t))) { g.l.splice(g.l.indexOf(l), 1); r.push(g.nome); if (!g.l.length) { guardaFora(base, g, l); base.jogos.splice(base.jogos.indexOf(g), 1) } } return r }
  const api = { semDobra, eDemo, ePerfil, tiraTestes, fam, temLog, guardaFora, juntaFora, passarXbox, acertarConsole, ausentes, sairam, rebaixar, instalados, promover, somar, chave, limpa, pedido, juntar, lerUbisoft, nomesUbisoft, dlcsEpic, dlcsUbisoft, lerEpic, filtrarChaves }
  if (typeof module !== 'undefined') module.exports = api; else raiz.Nucleo = api
})(this)
