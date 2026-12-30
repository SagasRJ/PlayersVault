// O que está nas assinaturas agora: PS Plus (site da PlayStation) e Game Pass (catálogo da Microsoft).
(function (raiz) {
  const N = typeof require === 'function' ? require('./nucleo.js') : raiz.Nucleo
  const PLANOS = [['ps-ess', 'PS Plus', 'Essential'], ['ps-extra', 'PS Plus', 'Extra'], ['ps-deluxe', 'PS Plus', 'Deluxe'], ['gp-ess', 'Game Pass', 'Essential'], ['gp-prem', 'Game Pass', 'Premium'], ['gp-ult', 'Game Pass', 'Ultimate'], ['gp-pc', 'Game Pass', 'PC']]
  // Tira só o que não faz parte do nome: plataforma e aviso de prévia.
  const limpo = t => N.limpa(String(t).replace(/[™®©]/g, '')).replace(/\s*[([](game preview|prévia do jogo|pré-?visualização[^)\]]*)[)\]]/gi, '').replace(/\s*[-–:]?\s*[([]?(ps4\s*(&|e|and|\/)\s*ps5|ps5\s*(&|e|and|\/)\s*ps4|(para|for) (xbox series x\|s|xbox one|windows( 1[01])?|ps[45])|xbox series x\|s|windows edition|ps[45])[)\]]?\s*$/i, '').replace(/\s*[-–:]\s*(cross-gen (edition|bundle)|pacote multigeração|edição multigeração)$/i, '').trim() || String(t)
  const EDICAO = /\b(the|a|an|definitive|definitiva|enhanced|complete|completa|deluxe|digital|standard|padrao|ultimate|gold|goty|game of the year|directors? cut|edition|edicao|bundle|pacote|legacy|cross gen|multigeracao|extended|estendida|sid meiers|tom clancys)\b/g
  const semNota = t => limpo(t).replace(/\s*\((pc|windows( 10)?|playstation plus|xbox[^)]*)\)/gi, '').replace(/(edition|edição) pc$/i, '$1').trim()
  const raizDe = t => semNota(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(EDICAO, ' ').replace(/ +/g, '')
  const PSURL = (loc, l) => 'https://www.playstation.com/bin/imagic/gameslist?locale=' + loc + '&categoryList=' + l
  // O site brasileiro da Sony às vezes não responde a lista; a da Argentina tem os mesmos planos (Extra e Deluxe) e o mesmo catálogo.
  const LOCAIS = ['pt-br', 'es-ar', 'es-mx']
  async function lerPS(json) {
    const lista = async l => { let er; for (const loc of l === 'plus-monthly-games-list' ? [...LOCAIS, 'en-us'] : LOCAIS) try { const j = await json(PSURL(loc, l)); const g = Array.isArray(j) ? j.flatMap(x => x.games || []) : []; if (g.length) return g } catch (e) { er = e } throw er || Error('lista vazia') }
    const out = []; for (const [p, l] of [['ps-extra', 'plus-games-list'], ['ps-deluxe', 'plus-classics-list'], ['ps-ess', 'plus-monthly-games-list']]) {
      const g = await lista(l); if (p !== 'ps-ess' && g.length < 40) throw Error('a lista veio incompleta')
      for (const x of g) if (x.name) out.push({ n: limpo(x.name), en: limpo(x.nameEn || x.name), c: [].concat(x.device || []).filter(d => /^PS\d$/.test(d)), s: [p], img: x.imageUrl, url: x.conceptId ? 'https://store.playstation.com/pt-br/concept/' + x.conceptId : undefined })
    } return out
  }
  const SIGLS = 'https://catalog.gamepass.com/sigls/v3?id=', CON = 'ConsoleGen8;ConsoleGen9', ULT = 'cfq7ttc0khs0', PREM = 'cfq7ttc0p85b', ESS = 'cfq7ttc0k5dj', PC = 'cfq7ttc0kgq8'
  const GP = [['gp-ult', 'Xbox', '97c6c862-d28a-4907-a3d5-c401f2296a53', CON, ULT], ['gp-ult', 'PC', '97c6c862-d28a-4907-a3d5-c401f2296a53', 'pc', ULT], ['gp-prem', 'Xbox', '09a72c0d-c466-426a-9580-b78955d8173a', CON, PREM], ['gp-prem', 'PC', '09a72c0d-c466-426a-9580-b78955d8173a', 'pc', PREM], ['gp-ess', 'Xbox', '34031711-5a70-4196-bab7-45757dc2294e', CON, ESS], ['gp-ess', 'PC', '34031711-5a70-4196-bab7-45757dc2294e', 'pc', ESS], ['gp-pc', 'PC', '609d944c-d395-4c0a-9ea4-e9f39b52c1ad', 'pc', PC]]
  const AVISO = [['sai', 'Xbox', '393f05bf-e596-4ef6-9487-6d4fa0eab987', CON, ULT], ['sai', 'PC', 'cc7fc951-d00f-410e-9e02-5e4628e04163', 'pc', PC], ['vem', 'Xbox', '095bda36-f5cd-43f2-9ee1-0a72f371fb96', CON, ULT], ['vem', 'PC', '4165f752-d702-49c8-886b-fb57936f6bae', 'pc', ULT], ['novo', 'Xbox', '06323672-b8c8-43cc-b0de-32d5a9834749', CON, ULT], ['novo', 'PC', '06323672-b8c8-43cc-b0de-32d5a9834749', 'pc', ULT]]
  const EAPC = ['ea', 'PC', '1d33fbb9-b895-4732-a8ca-a55c8b99fa2c', 'pc', ULT] // o que está no EA Play, para reconhecer os instalados pela EA
  async function lerGP(json) {
    const ids = async ([, , id, p, s]) => { const j = await json(SIGLS + id + '&language=pt-br&market=BR&platformContext=' + p + '&subscriptionContext=' + s); return (Array.isArray(j) ? j : []).map(x => x.id).filter(Boolean) }
    const m = new Map(), pega = id => m.get(id) || m.set(id, { id, s: [], c: [] }).get(id), junta = (a, x) => { if (!a.includes(x)) a.push(x) }
    for (const f of GP) { const l = await ids(f); if (l.length < (f[0] === 'gp-ess' ? 20 : 100)) throw Error('a lista do ' + f[0] + ' veio incompleta'); for (const id of l) { const x = pega(id); junta(x.s, f[0]); junta(x.c, f[1]) } }
    for (const f of AVISO) for (const id of await ids(f).catch(() => [])) { if (f[0] === 'vem') { const x = m.get(id); if (x && !x.vem) continue; const y = pega(id); y.vem = true; junta(y.s, 'gp-ult'); if (f[1] === 'PC') junta(y.s, 'gp-pc'); junta(y.c, f[1]) } else if (m.has(id)) m.get(id)[f[0]] = true }
    for (const id of await ids(EAPC).catch(() => [])) { const x = m.get(id); if (x) x.ea = true }
    const todos = [...m.keys()], nomes = async lang => { const r = new Map(); for (let i = 0; i < todos.length; i += 80) { const j = await json('https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=' + todos.slice(i, i + 80).join(',') + '&market=BR&languages=' + lang + '&MS-CV=MinhaEstante.1'); for (const p of j.Products || []) r.set(p.ProductId, p) } return r }
    const pt = await nomes('pt-br'), en = await nomes('en-us'), out = []
    for (const x of m.values()) { const p = pt.get(x.id), l = p && p.LocalizedProperties && p.LocalizedProperties[0]; if (!l || p.ProductKind !== 'Game') continue
      const im = l.Images || [], i = im.find(k => k.ImagePurpose === 'Poster') || im.find(k => k.ImagePurpose === 'BoxArt'), e = en.get(x.id), n = limpo(l.ProductTitle)
      out.push({ n, en: limpo(e && e.LocalizedProperties[0] ? e.LocalizedProperties[0].ProductTitle : n), c: x.c, s: x.s, img: i && i.Uri ? (i.Uri.startsWith('//') ? 'https:' : '') + i.Uri : undefined, url: 'https://www.xbox.com/pt-BR/games/store/jogo/' + x.id, sai: x.sai, vem: x.vem, novo: x.novo, ea: x.ea }) }
    if (out.length < 200) throw Error('a lista veio incompleta'); return out
  }
  // Um cartão por jogo, com tudo em que ele está. p = [{s: plano, c: plataformas, sai, vem, url}]
  function unir(fontes, hoje = new Date().toISOString().slice(0, 10)) {
    const m = new Map(), r = []
    for (const it of fontes.flat()) {
      const k = N.chave(it.n), e = N.chave(it.en || it.n); let g = m.get(k) || m.get(e)
      if (!g) { g = { n: it.n, en: it.en !== it.n ? it.en : undefined, img: it.img, p: [] }; r.push(g) }
      m.set(k, g); m.set(e, g); if (!g.img) g.img = it.img; if (!g.en && it.en && it.en !== g.n) g.en = it.en
      for (const s of it.s) { let q = g.p.find(x => x.s === s); if (!q) g.p.push(q = { s, c: [], vem: it.vem, url: it.url }); for (const c of it.c) if (!q.c.includes(c)) q.c.push(c); if (!it.vem) q.vem = undefined; if (it.sai && !(it.ate && it.ate < hoje)) { q.sai = true; if (it.ate) q.ate = it.ate } if (it.vem && it.de && q.vem) q.de = it.de; if (it.vem && q.vem) for (const k of ['vz', 'cf', 'fo']) if (it[k]) q[k] = it[k]; if (it.novo) q.novo = true }
    } return r
  }
  // Os planos em poucas palavras. extra = nomes vindos de add-ons.
  function resumo(ps, extra = {}) {
    const f = (l, serv) => { const t = PLANOS.filter(p => p[1] === serv && l.some(x => x.s === p[0])).map(p => p[2]); return !t.length ? [] : [serv + (serv === 'Game Pass' && t.length === 4 ? ' (todos os planos)' : ' ' + (t.length > 1 ? t.slice(0, -1).join(', ') + ' e ' + t[t.length - 1] : t[0]))] }
    const g = l => [...f(l, 'PS Plus'), ...f(l, 'Game Pass'), ...l.filter(x => extra[x.s]).map(x => extra[x.s])]
    return [...g(ps.filter(x => !x.vem)), ...g(ps.filter(x => x.vem && !x.vz)).map(t => t + ', em breve'), ...g(ps.filter(x => x.vem && x.vz)).map(t => t + ', só vazamento')]
  }
  // Regras trazidas do Quick Save. Forma comparável: sem o aparelho no fim ("PC", "for Xbox"), sem palavra de edição, romano igual a arábico (Hades II = Hades 2).
  const ROM = { ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16 }
  const semAparelho = t => { let s = semNota(t), o; do { o = s; s = s.replace(/\s*(?:[-–—|]\s*|\s(?:para|for|vers[aã]o)\s+)?\b(?:PC|Windows(?: 1[01])?|Xbox(?: One| Series X ?[|\/]? ?S)?|PS[45]|PlayStation ?[45])$/i, '').trim() } while (s !== o && s); return s || semNota(t) }
  const solto = t => limpo(t.replace(/[™®©](?=[\p{L}\p{N}])/gu, ' ')).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’`.]/g, '').replace(/([a-z]{4})(\d)/g, '$1 $2').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}+]+/gu, ' ').trim()
  const palavrasDe = t => solto(semAparelho(t)).replace(EDICAO, ' ').split(' ').filter(Boolean).map((w, i) => i && ROM[w] ? String(ROM[w]) : w)
  // "Modern Warfare II" e "III" (2022 e 2023) não são "Modern Warfare 2" e "3" (2009 e 2011): são jogos diferentes com o mesmo nome.
  const ambiguo = t => /modern warfare (ii|iii|2|3)\b/.test(solto(t))
  // Versão relançada (Remastered, Remake, HD, ano no nome) é outro produto: ter uma não é ter a outra.
  const VER = /\s+(?:(?:hd|\d+th anniversary)\s+)?(?:remaster(?:ed|izado|izada)?|remake(?: intergrade)?|intergrade|redux|hd|reloaded|ano\s?\d{4})(?:\s+(?:edition|edicao|version|versao))?$/
  // Ano só vale como versão entre parênteses ou depois de traço: "Car Mechanic Simulator 2018" e "2021" são jogos diferentes.
  const tiraVer = t => { const s = solto(semAparelho(t).replace(/\s*(?:\(|[-–—]\s*)((?:19[789]|20[0-2])\d)\)?$/, ' ano$1')), m = s.replace(EDICAO, ' ').replace(/ +/g, ' ').trim(), r = m.replace(VER, ''); return { ver: r !== m, k: r.split(' ').map((w, i) => i && ROM[w] ? ROM[w] : w).join('') } }
  const poe = (m, k, g) => { if (k.length < 3) return; const l = m.get(k); if (!l) m.set(k, [g]); else if (!l.includes(g)) l.push(g) }
  // Índice da sua biblioteca, para dizer se você já tem o jogo (nome igual) ou outra edição dele.
  function indice(jogos) { const a = new Map(), b = new Map(); for (const g of jogos) for (const t of [g.nome, ...g.l.map(l => l.t), ...((g.x && Array.isArray(g.x.al) && g.x.al) || [])]) { const k = N.chave(limpo(t)), r = raizDe(t); for (const [m, x] of [[a, k], [b, r]]) if (x.length > 1) { if (!m.has(x)) m.set(x, []); if (!m.get(x).includes(g)) m.get(x).push(g) } }
    const c = new Map(), d = new Map(), e = new Map(); for (const g of jogos) for (const t of new Set([g.nome, ...g.l.map(l => l.t)])) { if (!t) continue; const w = palavrasDe(t); if (!ambiguo(t)) poe(c, w.join(''), g); if (w.length > 3 && !ambiguo(t)) poe(d, w.slice().sort().join(' '), g); const v = tiraVer(t); poe(e, v.k, g) }
    return { a, b, c, d, e } }
  // Outra versão do mesmo jogo (o original quando você tem o remake, por exemplo). Não conta como ter.
  function outraVersao(ix, nomes) { for (const n of nomes) if (n) { const v = tiraVer(n), l = ix.e.get(v.k); if (l && !/modern warfare/.test(solto(n))) return l.slice().sort((x, y) => igualAte(y.nome, n) - igualAte(x.nome, n))[0] } return null }
  const igualAte = (a, b) => { a = solto(a); b = solto(b); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i }
  function procura(ix, nomes) { for (const n of nomes) if (n) { const g = ix.a.get(N.chave(limpo(n))); if (g) return { g: g[0], igual: true } } for (const n of nomes) if (n) { const r = raizDe(n), g = r.length > 2 && ix.b.get(r); if (g) return { g: g[0], igual: false } }
    for (const n of nomes) if (n) { const w = palavrasDe(n), g = (!ambiguo(n) && ix.c.get(w.join(''))) || (w.length > 3 && !ambiguo(n) && ix.d.get(w.slice().sort().join(' '))); if (g) return { g: g[0], igual: false } }
    // Edição com nome próprio ("Voidheart Edition"): tira a edição do fim e procura o jogo. Número ou outra palavra de edição no resto pode ser outro jogo; aí não arrisca.
    for (const n of nomes) if (n) { const w = semNota(n).split(/\s+/); for (let i = w.length - 1; i > 0 && w.length - i <= 4; i--) { const fim = w.slice(i).join(' ').replace(/^[:\-–\s]+/, ''); if (!/^(.+ (edition|version)|edição .+)$/i.test(fim) || /^(\d|[ivx]+\b)/i.test(fim) || /\b(standard|padrão|ultimate|deluxe|premium|gold)\b.*/i.test(fim.replace(/^\S+ edition$/i, ''))) continue; const g = ix.a.get(N.chave(w.slice(0, i).join(' ').replace(/[:\-–\s]+$/, ''))); if (g) return { g: g[0], igual: false } } }
    return null }
  const indiceAss = js => { const a = new Map(), b = new Map(); for (const j of js) for (const t of [j.n, j.en]) if (t) { const k = N.chave(limpo(t)), r = raizDe(t); if (!a.has(k)) a.set(k, j); if (r.length > 2 && !b.has(r)) b.set(r, j) } return { a, b } }
  const naAss = (ix, nomes) => { for (const n of nomes) { const x = ix.a.get(N.chave(limpo(n))); if (x) return x } for (const n of nomes) { const x = ix.b.get(raizDe(n)); if (x) return x } return null }
  const api = { PLANOS, limpo, raizDe, lerPS, lerGP, unir, resumo, indice, procura, outraVersao, indiceAss, naAss }
  if (typeof module !== 'undefined') module.exports = api; else raiz.Assin = api
})(this)
