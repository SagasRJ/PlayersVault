// A mesma tela do programa, no navegador. Aqui ficam as respostas que, no Windows, vêm do main.js.
// Tudo mora no navegador da pessoa (IndexedDB). O que só o Windows sabe fazer responde com um aviso, nunca com erro solto.
;(() => { // isolado: os nomes daqui não podem bater com os do programa
const SO_PC = 'Isso só funciona no programa para Windows'
const Loja = (() => {
  let db; const abre = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('players-vault', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(Error('o navegador não deixou guardar os dados')) })
  const faz = async (modo, f) => { const d = await abre(); return new Promise((ok, no) => { const t = d.transaction('k', modo), r = f(t.objectStore('k')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error?.name === 'QuotaExceededError' ? Error('o navegador está sem espaço') : t.error || Error('não consegui guardar')) }) }
  return { le: k => faz('readonly', s => s.get(k)), poe: (k, v) => faz('readwrite', s => s.put(v, k)), tira: k => faz('readwrite', s => s.delete(k)), limpa: () => faz('readwrite', s => s.clear()) }
})()
const VAZIA = { versao: 5, ignorados: [], ultima: {}, jogos: [], fora: [], cfg: {} }
// Lojas sem página pública de cada jogo: a Amazon, por exemplo, só tem a de resgate. Aqui o botão leva à página do jogo na Steam ou, sem ela, à busca pelo nome.
const SEMPAG = new Set(['Amazon', 'EA', 'Battle.net', 'Rockstar', 'IndieGala', 'GamersGate'])
async function abrePagina(nome, gid) {
  const vai = s => s ? 'https://store.steampowered.com/app/' + s : 'https://www.google.com/search?q=' + encodeURIComponent('"' + N.limpa(nome) + '" jogo'), sid = W.web?.d?.[gid]?.sid; if (sid) { abreUrl(vai(sid)); return 'steam' }
  const w = window.open('about:blank', '_blank'); if (w) w.opener = null; let s = ''; try { s = (await (await fetch('/api/jogo?v=4&n=' + encodeURIComponent(nome), { signal: AbortSignal.timeout(6000) })).json()).id } catch {} if (w) w.location.replace(vai(s)); else abreUrl(vai(s)); return s ? 'steam' : 'busca'
}
const W = { troca: {}, web: null, imgs: {}, urls: {}, ouve: {}, base: null }
const emite = (q, ...x) => (W.ouve[q] || []).forEach(f => f(...x)), ouvir = q => f => { (W.ouve[q] ||= []).push(f) }
const bom = async f => { try { return { ok: await f() } } catch (e) { return { erro: e.message || String(e) } } }, naoDa = async () => ({ erro: SO_PC })
const blobUrl = (nome, b64) => { const t = /\.(png|webp|gif|avif)$/.exec(nome)?.[1] || 'jpeg', b = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return URL.createObjectURL(new Blob([b], { type: 'image/' + t })) }
const abreUrl = u => { window.open(u, '_blank', 'noopener,noreferrer'); return true }
const baixa = (nome, dado, tipo = 'text/plain;charset=utf-8') => { const a = document.createElement('a'); a.href = URL.createObjectURL(dado instanceof Blob ? dado : new Blob([dado], { type: tipo })); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return nome }
const escolhe = aceita => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = aceita; i.onchange = () => ok(i.files[0] || null); i.oncancel = () => ok(null); i.click() })
const lerB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f) })
async function reduz(f, quadrada, max, tipo) {
  const im = await createImageBitmap(f).catch(() => { throw Error('esse arquivo não é uma imagem') }), l = Math.min(im.width, im.height), c = document.createElement('canvas'), w0 = quadrada ? l : im.width, h0 = quadrada ? l : im.height, k = Math.min(1, max / w0)
  c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); c.getContext('2d').drawImage(im, quadrada ? (im.width - l) / 2 : 0, quadrada ? (im.height - l) / (im.height > im.width ? 4 : 2) : 0, w0, h0, 0, 0, c.width, c.height)
  return c.toDataURL(tipo, .85).split(',')[1]
}
// Endereço de cada capa: a que a pessoa escolheu, a da loja que o programa já conhecia, ou a da Steam pelo número.
const steamCapa = id => 'https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps/' + id + '/library_600x900.jpg'
function capasDe(b) {
  const r = {}, w = W.web || {}; for (const g of [...b.jogos, ...(b.fora || [])]) { const u = w.capas?.[g.id] || (w.d?.[g.id]?.sid && steamCapa(w.d[g.id].sid)); if (u) r[g.id] = W.troca[u] || u }
  for (const [k, u] of Object.entries(w.capas || {})) if (k.includes('~')) r[k] = W.troca[u] || u
  for (const [k, x] of Object.entries(W.imgs)) if (k.startsWith('c:')) r[k.slice(2)] = W.urls[k] ||= blobUrl(x.n, x.b); return r
}
const imgDoPerfil = n => { const k = 'p:' + n, x = W.imgs[k]; return x ? W.urls[k] ||= blobUrl(x.n, x.b) : '' }
// Confere um save, venha de onde vier. É a mesma peneira do save.js.
async function abreSave(f) {
  if (f.size > 3e8) throw Error('esse arquivo é grande demais para ser um save'); let s
  try { s = JSON.parse(await new Response(f.stream().pipeThrough(new DecompressionStream('gzip'))).text()) } catch { throw Error('esse arquivo não é um save do Player\'s Vault, ou está danificado') }
  return confereSave(s)
}
function confereSave(s) {
  const t = x => typeof x === 'string', b = s && s.tipo === 'players-vault-save' && s.base; if (!b || !Array.isArray(b.jogos)) throw Error('esse arquivo não é um save do Player\'s Vault')
  b.jogos = b.jogos.filter(g => g && t(g.id) && t(g.nome) && Array.isArray(g.l)); for (const g of b.jogos) { g.l = g.l.filter(l => l && t(l.f) && t(l.t) && Array.isArray(l.c)); for (const l of g.l) { l.c = l.c.filter(t); if (!t(l.lic)) l.lic = 'conferir' } if (g.x && typeof g.x !== 'object') delete g.x } b.jogos = b.jogos.filter(g => g.l.length)
  b.fora = (Array.isArray(b.fora) ? b.fora : []).filter(g => g && t(g.id) && t(g.nome) && g.x && typeof g.x === 'object' && g.fora && typeof g.fora === 'object').map(g => ({ ...g, l: [] }))
  b.ignorados = Array.isArray(b.ignorados) ? b.ignorados.filter(t) : []; b.cfg = b.cfg && typeof b.cfg === 'object' ? b.cfg : {}; b.ultima = b.ultima && typeof b.ultima === 'object' ? b.ultima : {}; b.versao = Math.max(5, +b.versao || 5); return s
}
// Save antigo, sem a parte do site: aproveita o que dá das informações que ele já levava.
function webDoInfo(info, b) {
  const d = {}, capas = {}, N = Nucleo; for (const g of [...b.jogos, ...b.fora]) { const o = { ...((info.d || {})[g.id] || {}) }; delete o.k; delete o.q; delete o.v; const s = (info.s || {})[g.id]; if (s && s.k === N.chave(g.nome) && /^\d+$/.test(String(s.id || ''))) o.sid = String(s.id); let min = 0; for (const l of g.l) { const u = (info.u || {})[l.f + '|' + N.chave(l.t)]; if (u) { min = Math.max(min, u.min || 0); if ((u.ult || '') > (o.ult || '')) o.ult = u.ult } } if (min) o.min = min; o.alvos = []; d[g.id] = o
    for (const n of [g.nome, ...g.l.map(l => l.t)]) { const u = (info.dicas || {})[N.chave(n)]; if (typeof u === 'string' && /^https:/.test(u)) { capas[g.id] = u; break } } }
  return { v: 0, d, capas }
}
async function aplicaSave(s) {
  const imgs = {}; for (const [n, b] of Object.entries(s.imgs || {})) if (typeof b === 'string' && /^(foto|capa)-[a-z0-9]+\.(png|jpeg)$/.test(n)) imgs['p:' + n] = { n, b }
  for (const [id, y] of Object.entries((s.info || {}).c || {})) if (y && y.x && typeof y.b === 'string' && /\.(jpeg|png|webp|gif|avif)$/.test(y.x.a || '')) imgs['c:' + id] = { n: y.x.a, b: y.b }
  const skins = Object.entries(s.skins || {}).flatMap(([arquivo, x]) => { try { return [{ arquivo, skin: JSON.parse(x) }] } catch { return [] } })
  const web = s.web && s.web.d ? s.web : webDoInfo(s.info || {}, s.base), ant = await Loja.le('base'); if (ant && ant.jogos.length) await Loja.poe('antes', { quando: new Date().toISOString(), base: ant })
  await Loja.poe('imgs', imgs); await Loja.poe('skins', skins); await Loja.poe('web', web); await Loja.poe('base', s.base); return { jogos: s.base.jogos.length }
}
async function montaSave() {
  const b = await Loja.le('base') || VAZIA, imgs = {}, c = {}; for (const [k, x] of Object.entries(W.imgs)) if (k[0] === 'p') imgs[x.n] = x.b; else c[k.slice(2)] = { x: { a: x.n, k: '', m: 1 }, b: x.b }
  const s = { tipo: 'players-vault-save', v: 1, quando: new Date().toISOString(), base: b, imgs, skins: Object.fromEntries((await Loja.le('skins') || []).map(x => [x.arquivo, JSON.stringify(x.skin)])), info: { c }, web: W.web }
  return new Response(new Blob([JSON.stringify(s)]).stream().pipeThrough(new CompressionStream('gzip'))).blob()
}
const guardaImg = async (k, n, b) => { W.imgs[k] = { n, b }; if (W.urls[k]) URL.revokeObjectURL(W.urls[k]); delete W.urls[k]; await Loja.poe('imgs', W.imgs) }
// Capa e número na Steam de um jogo posto na mão: quem pergunta é o nosso site, porque a Steam não responde direto ao navegador.
const pedidas = new Set(); let fila = Promise.resolve()
const abreFoto = u => new Promise(ok => { const i = new Image(), t = setTimeout(() => ok(false), 12000); i.onload = () => { clearTimeout(t); ok(i.naturalWidth > 1) }; i.onerror = () => { clearTimeout(t); ok(false) }; i.referrerPolicy = 'no-referrer'; i.src = u })
// Endereço de capa que saiu do ar: procura outra que abra e guarda a troca, que vale também quando o programa mandar de novo o endereço antigo.
const ruins = new Set()
async function capaFalhou(id) {
  const g = [...(W.base?.jogos || []), ...(W.base?.fora || [])].find(x => x.id === id), u = g && !W.imgs['c:' + id] && capasDe({ jogos: [g] })[id]; if (!u || ruins.has(u) || navigator.onLine === false) return; ruins.add(u)
  try { const r = await fetch('/api/jogo?v=4&x=1&n=' + encodeURIComponent(g.nome)); if (!r.ok) return; const j = await r.json(); for (const n of [...new Set([j.u, ...(j.us || [])])]) if (n && !ruins.has(n) && await abreFoto(n)) { for (const [k, x] of Object.entries(W.troca)) if (x === u) W.troca[k] = n; W.troca[u] = n; await Loja.poe('troca', W.troca); emite('capa', { id, a: n }); return } } catch {}
}
// "deitadas": já têm imagem, mas não em pé. A que a pessoa escolheu não muda.
async function procuraCapas(ids, deitadas) {
  const Q = [...ids]; let parou = false; await Promise.all([0, 1, 2, 3].map(async () => { while (Q.length && !parou) { const id = Q.shift(); if (pedidas.has(id)) continue; pedidas.add(id); const g = [...(W.base?.jogos || []), ...(W.base?.fora || [])].find(x => x.id === id); if (!g || (deitadas ? W.imgs['c:' + id] : capasDe({ jogos: [g] })[id])) continue
    try { const r = await fetch('/api/jogo?v=4&n=' + encodeURIComponent(g.nome)); if (r.status === 429) { pedidas.delete(id); parou = true; return } if (!r.ok) throw Error(r.status); const j = await r.json(); if (!j.u) continue; W.web ||= { v: 1, d: {}, capas: {} }; (W.web.capas ||= {})[id] = j.u; (W.web.d ||= {})[id] = { alvos: [], ...W.web.d[id], ...(j.id ? { sid: String(j.id) } : {}), ...(j.ano ? { ano: j.ano } : {}), ...(j.pc ? { pc: j.pc } : {}) }; await Loja.poe('web', W.web); emite('capa', { id, a: j.u }); emite('dado', { id, d: W.web.d[id] }) } catch { pedidas.delete(id); if (navigator.onLine === false) parou = true } } }))
}
const TIPOS_F = ['Steam', 'Epic', 'GOG', 'Ubisoft', 'EA', 'Battle.net', 'Rockstar', 'Amazon', 'Microsoft', 'itch.io', 'PlayStation', 'Xbox', 'Nintendo']
window.estante = {
  async carregar() { const [b, imgs, web, troca] = await Promise.all([Loja.le('base'), Loja.le('imgs'), Loja.le('web'), Loja.le('troca').catch(() => null)]); W.troca = troca || {}; W.imgs = imgs || {}; W.web = web || null; W.base = b || structuredClone(VAZIA)
    return { capas: capasDe(W.base), dados: W.web?.d || {}, base: structuredClone(W.base), fontes: Object.fromEntries(TIPOS_F.map(f => [f, { tipo: 'login', dica: '', extra: false, conta: false }])), ubiPlus: [], noPC: [], lojasPC: [] } },
  // Jogo pedido pelo Quick Save no endereço (#jogo=NOME). Lido uma vez; o endereço volta a ficar limpo.
  async pedido() { const n = N.pedido(location.hash); if (n) history.replaceState(history.state, '', location.pathname + location.search); return n }, aoPedido: f => addEventListener('hashchange', () => { if (N.pedido(location.hash)) f() }),
  async salvar(b) { W.base = structuredClone(b); await Loja.poe('base', W.base); emite('salvou'); return true },
  buscar: async () => ({}), cancelar: async () => {},
  async capas(a, x) {
    if (a === 'primeiro') { procuraCapas(x || []); return }
    if (a === 'falhou') { capaFalhou(x); return }
    if (a === 'deitada') { fila = fila.then(() => procuraCapas([x], true)); return }
    if (a === 'trocar') { const f = await escolhe('image/*'); if (!f) return ''; try { await guardaImg('c:' + x, 'web-' + Date.now().toString(36) + '.jpeg', await reduz(f, false, 600, 'image/jpeg')); emite('capa', { id: x, a: capasDe({ jogos: [] })[x] }); return 'ok' } catch { return 'erro' } }
    if (a === 'tirar' || a === 'denovo') { delete W.imgs['c:' + x]; await Loja.poe('imgs', W.imgs); const u = capasDe({ jogos: [{ id: x }] })[x]; emite('capa', { id: x, a: a === 'tirar' ? '' : u }); return true }
    if (a === 'info') return W.web?.d?.[x?.id ?? x] || null
    return null
  },
  aoCapa: ouvir('capa'), aoCapas: ouvir('capas'), aoDado: ouvir('dado'), aoDados: ouvir('dados'), aoAssin: ouvir('assin'), aoQuick: ouvir('quick'), aoInstalados: ouvir('inst'), aoGog: ouvir('gog'), aoAtualizar: ouvir('atu'), aoMinhasX: ouvir('mx'), aoConq: ouvir('conq'), aoBuscar: ouvir('busca'), aoSalvar: ouvir('salvou'),
  abrir: async ({ f, id, nome, gid }) => { if (SEMPAG.has(f)) return abrePagina(nome, gid); const q = encodeURIComponent(N.limpa(nome)), u = { Steam: /^\d+$/.test(id || '') ? 'https://store.steampowered.com/app/' + id : 'https://store.steampowered.com/search/?term=' + q, PlayStation: 'https://store.playstation.com/pt-br/search/' + q, Xbox: 'https://www.xbox.com/pt-BR/search/results/games?q=' + q, Microsoft: 'https://www.xbox.com/pt-BR/search/results/games?q=' + q, Nintendo: 'https://www.nintendo.com/pt-br/search/#q=' + q, Epic: 'https://store.epicgames.com/pt-BR/browse?q=' + q, GOG: 'https://www.gog.com/en/games?query=' + q, Ubisoft: 'https://store.ubisoft.com/br/search?q=' + q, 'itch.io': 'https://itch.io/search?q=' + q, Humble: 'https://www.humblebundle.com/store/search?search=' + q, Fanatical: 'https://www.fanatical.com/pt/search?search=' + q }[f] || 'https://www.google.com/search?q=' + q + '+' + encodeURIComponent(f); return abreUrl(u) }, atalho: async () => false, local: async () => false, desinstalar: async () => '', playnite: naoDa, gog: naoDa, quickSave: async (n, como) => n === undefined ? false : como === 'app' ? (el('a', { href: 'quicksave://buscar?jogo=' + encodeURIComponent(N.limpa(String(n)).slice(0, 120)) }).click(), 'ok') : como === 'desejo' ? (abreUrl('https://quick-save.pages.dev/#desejo=' + encodeURIComponent(N.limpa(String(n)).slice(0, 120))), 'site') : como === 'instala' ? (abreUrl('https://github.com/SagasRJ/QuickSave/releases/latest/download/Instalar_Quick_Save_Windows.exe'), 'ok') : (abreUrl('https://quick-save.pages.dev/#jogo=' + encodeURIComponent(N.limpa(String(n)).slice(0, 120))), 'site'), pasta: async () => '', sair: async () => true, addons: naoDa,
  assin: async () => W.web?.ass || { jogos: [], extra: {}, fontes: {}, lendo: false },
  verNaLoja: async u => /^https:/.test(u) && abreUrl(u),
  link: async x => { const u = x && x.u; return typeof u === 'string' && /^https:/.test(u) ? abreUrl(u) : false },
  site: i => bom(async () => abreUrl(['https://howlongtobeat.com/', 'https://backloggd.com/settings/', 'https://www.grouvee.com/export/', 'https://infinitebacklog.net/', 'https://www.completionator.com/'][i])),
  textoCopiado: () => bom(() => navigator.clipboard.readText()), abreTexto: () => bom(async () => { const f = await escolhe('.csv,.json,.tsv,.txt,.md'); return f ? (await f.text()).slice(0, 1e7) : '' }),
  exportar: async t => t && typeof t.lista === 'string' ? !!baixa('jogos zerados.txt', '\ufeff' + t.lista.replace(/\r?\n/g, '\r\n')) : baixa('players-vault.csv', '\ufeff' + t, 'text/csv;charset=utf-8'),
  skins: (a, x) => bom(async () => { const l = await Loja.le('skins') || []
    if (a === 'lista') return l; if (a === 'salvar') { const f = x.arquivo || (String(x.skin?.nome || 'skin').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'skin') + ' ' + Date.now().toString(36) + '.json'; await Loja.poe('skins', [...l.filter(s => s.arquivo !== f), { arquivo: f, skin: x.skin }]); return f }
    if (a === 'apagar') { await Loja.poe('skins', l.filter(s => s.arquivo !== x)); return true } if (a === 'exportar') return !!baixa((x.nome || 'skin') + '.json', JSON.stringify(x, null, 2), 'application/json')
    if (a === 'importar') { const f = await escolhe('.json'); if (!f) return []; if (f.size > 9e6) throw Error('esse arquivo é grande demais para ser uma skin'); return [{ nome: f.name.replace(/\.json$/i, ''), skin: JSON.parse((await f.text()).replace(/^\uFEFF/, '')) }] }
    if (a === 'imagem') { const f = await escolhe('image/*'); return f ? 'data:image/jpeg;base64,' + await reduz(f, false, 2200, 'image/jpeg') : '' } return true }),
  perfil: (a, x) => bom(async () => { if (a === 'foto' || a === 'capa') { const f = await escolhe('image/*'); if (!f) return ''; const png = a === 'foto', n = a + '-' + Date.now().toString(36) + (png ? '.png' : '.jpeg'); await guardaImg('p:' + n, n, await reduz(f, png, png ? 512 : 1920, png ? 'image/png' : 'image/jpeg')); return n }
    if (a === 'limpar') { for (const k of Object.keys(W.imgs)) if (k[0] === 'p' && !x.includes(k.slice(2))) delete W.imgs[k]; await Loja.poe('imgs', W.imgs); return true }
    if (a === 'guardaImg' || a === 'copiaImg') { const b = new Blob([Uint8Array.from(atob(x.url.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' }); if (a === 'guardaImg') { baixa(x.nome, b); return true }
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': (async () => { const m = await createImageBitmap(b), c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return new Promise(ok => c.toBlob(ok, 'image/png')) })() })]); return true } catch { throw Error('Este navegador não deixou copiar. Use "Salvar imagem".') } } throw Error(SO_PC) }),
  save: a => bom(async () => { if (a === 'info') return { teste: false, web: true, pasta: '', quando: '' }; if (a === 'procura') return null
    if (a === 'exportar') return baixa('Players Vault.save', await montaSave(), 'application/octet-stream'); if (a === 'abrir') { const f = await escolhe('.save'); if (!f) return ''; const r = await aplicaSave(await abreSave(f)); location.reload(); return r } return '' }),
  atualiza: async a => a === 'chegou' ? {} : { ok: { atual: '', auto: false, nova: null } },
  fora: (a, x) => bom(async () => a === 'jogados' ? W.web?.jogados || [] : a === 'geracoes' ? (await retroWeb()).GER : a === 'procura' ? { l: ((await fetch('/api/busca?n=' + encodeURIComponent(x)).then(r => r.json()).catch(() => ({}))).l || []), falhou: 0 } : a === 'plats' ? await fetch('/api/busca?t=2&n=' + encodeURIComponent(x.n) + '&a=' + (+x.a || 0)).then(r => r.ok ? r.json() : { p: [], falhou: 1 }).catch(() => ({ p: [], falhou: 1 })) : a === 'todos' ? await fetch('/api/busca?t=1&n=' + encodeURIComponent(x)).then(r => r.ok ? r.json() : { l: [], falhou: 4 }).catch(() => ({ l: [], falhou: 4 })) : a === 'doAno' ? (await fetch('/api/ano?v=3&a=' + (+x || 0)).then(r => r.json()).catch(() => ({}))).l || [] : a === 'retro' ? (await retroWeb()).procura(x || {}) : true),
  horas: () => bom(async () => W.web?.horas || { PlayStation: { n: 0, h: 0 }, Xbox: { n: 0, h: 0 }, Nintendo: {} }),
  conq: (a, x) => bom(async () => { const c = W.web?.conq || {}; if (a === 'info') return { info: c.info || {}, l: c.l || [], ex: c.ex || [], ini: c.ini || [], sf: c.sf || [] }; if (a === 'ganhas' || a === 'umJogo') return c.ganhas || {}; if (a === 'progresso') return c.progresso || []; if (a === 'minhasX') return c.minhasX || {}; if (a === 'dlcs') return { h: [], l: [] }; if (a === 'posse') return {}; if (a === 'semfim') return []
    if (a === 'guia') return abreUrl('https://www.google.com/search?q=' + encodeURIComponent(x + ' trueachievements "Story Completed" achievement')); throw Error(SO_PC) }),
  conta: (a, x) => bom(async () => {
    if (a === 'le') return await Loja.le('conta') || null; if (a === 'guarda') { await Loja.poe('conta', x); return true } if (a === 'esquece') { await Loja.tira('conta'); await Loja.tira('ult'); return true }
    if (a === 'ult') { if (x === undefined) return await Loja.le('ult') || null; if (x === null) await Loja.tira('ult'); else await Loja.poe('ult', x); return true }
    if (a === 'copia') { const b = await Loja.le('base'); if (b && b.jogos.length) await Loja.poe('antes', { quando: new Date().toISOString(), base: b }); return true } if (a === 'web' || a === 'antigo') return null
    if (a === 'recebe') { await Loja.poe('web', W.web = x.web || W.web); const im = Object.fromEntries(Object.entries(W.imgs).filter(([, v]) => /^web-/.test(v.n))); for (const [n, b] of Object.entries(x.imgs || {})) im['p:' + n] = { n, b }; for (const [id, y] of Object.entries(x.c || {})) im['c:' + id] ||= { n: y.x.a, b: y.b }; W.imgs = im; await Loja.poe('imgs', im); const l = await Loja.le('skins') || [], tem = new Set(l.map(s => s.arquivo)); for (const [arquivo, t] of Object.entries(x.skins || {})) if (!tem.has(arquivo)) try { l.push({ arquivo, skin: JSON.parse(t) }) } catch {} await Loja.poe('skins', l); emite('recebeu', { capas: capasDe(W.base), d: W.web?.d || {}, ass: W.web?.ass }); return true }
    if (a === 'pede') { let r; try { r = await fetch(x.rota, { method: x.m || 'GET', headers: { ...x.h, ...(x.j ? { 'content-type': 'application/json' } : {}) }, body: x.j ? JSON.stringify(x.j) : x.b ? Uint8Array.from(atob(x.b), c => c.charCodeAt(0)) : undefined, cache: 'no-store' }) } catch { throw Error('Não consegui falar com o site. Confira a internet.') }
      const t = r.headers.get('content-type') || '', rev = +r.headers.get('x-rev') || 0; if (/octet-stream/.test(t)) { const u = new Uint8Array(await r.arrayBuffer()); let b = ''; for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode(...u.subarray(i, i + 32768)); return { s: r.status, rev, b: btoa(b) } } const j = await r.json().catch(() => ({ erro: 'servidor' })); return { s: r.status, rev: j.rev ?? rev, j } }
    throw Error('pedido desconhecido') }), aoReceber: ouvir('recebeu'),
  lojas: () => bom(async () => ({})), pagina: (a, x) => bom(async () => a === 'capas' ? capasPub(x) : ({ pronto: false, ligada: false, ops: {} }))
}
const capasPub = l => { const c = capasDe(W.base || { jogos: [] }), r = {}; for (const { id } of l) if (/^https:/.test(c[id] || '')) r[id] = c[id]; return r }
Object.assign(window, { SEMPAG, imgDoPerfil, PonteWeb: { Loja, W, emite, abreSave, aplicaSave, confereSave, montaSave, capasDe } })
})()

const logoUrl = f => 'https://www.google.com/s2/favicons?sz=128&domain=' + ({ Steam: 'store.steampowered.com', Epic: 'store.epicgames.com', GOG: 'www.gog.com', Ubisoft: 'store.ubisoft.com', 'Battle.net': 'shop.battle.net', Microsoft: 'www.microsoft.com', Xbox: 'www.xbox.com', EA: 'www.ea.com', Rockstar: 'www.rockstargames.com', PlayStation: 'store.playstation.com', Nintendo: 'www.nintendo.com', Amazon: 'luna.amazon.com', 'itch.io': 'itch.io', Humble: 'www.humblebundle.com', Fanatical: 'www.fanatical.com', IndieGala: 'www.indiegala.com', GamersGate: 'www.gamersgate.com' }[f] || 'example.invalid')

let retroP = null; const retroWeb = () => retroP ||= fetch('/app/retro.gz').then(async r => { if (!r.ok) throw Error('A lista de jogos antigos não abriu agora.'); const TXT = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text(); return montaRetro(TXT) }).catch(e => { retroP = null; throw e })
function montaRetro(TXT) {
// Jogos retrô (do PlayStation 2 para trás, e a geração do 3 à parte): a lista de nomes, consoles e anos vai no app, sem internet. As capas vêm de fora, só quando aparecem.
// Dados: libretro-database (CC BY-SA 4.0). Capas: thumbnails.libretro.com.
const GER = [['2ª geração', ['Atari 2600', 'Atari 5200', 'ColecoVision', 'Intellivision', 'Odyssey']], ['3ª geração, 8 bits', ['Nintendinho', 'Master System', 'Atari 7800']],
  ['4ª geração, 16 bits', ['Super Nintendo', 'Mega Drive', 'Sega CD', 'Sega 32X', 'PC Engine', 'Neo Geo CD', 'Game Boy', 'Game Gear', 'Atari Lynx']], ['5ª geração', ['PlayStation 1', 'Nintendo 64', 'Saturn', '3DO', 'Atari Jaguar', 'Virtual Boy', 'Game Boy Color', 'Neo Geo Pocket', 'WonderSwan']],
  ['6ª geração', ['PS2', 'GameCube', 'Xbox original', 'Dreamcast', 'Game Boy Advance']], ['7ª geração', ['PS3', 'Xbox 360', 'Wii', 'Nintendo DS', 'PSP']], ['Computadores antigos', ['PC', 'MSX', 'Commodore 64', 'Amiga']], ['Fliperama', ['Fliperama']]]
const plano = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
// "Legend of Zelda, The - A Link to the Past" vira "The Legend of Zelda: A Link to the Past".
const bonito = b => b.replace(/^(.+?), (The|A|An|Les|Le|La|Die|Das|Der|El|Los|Las|Il)(?= - |$)/, '$2 $1').replace(' - ', ': ')
let D = null, solta
function abre() {
  if (!D) { const t = TXT, i = t.indexOf('\n'), c = JSON.parse(t.slice(0, i))
    D = { ...c, l: t.slice(i + 1).split('\n').map(x => { const [b, ano, j, s] = x.split('\t'), p = plano(bonito(b)); return { b, ano: +ano || 0, j: !!j, s, p, sis: s.split(';').map(y => parseInt(y, 10)) } }) } }
  clearTimeout(solta); solta = setTimeout(() => { D = null }, 5 * 60000); if (solta.unref) solta.unref(); return D // sem uso, devolve a memória
}
const ficha = (d, x) => { const arte = {}; for (const y of x.s.split(';')) { const [s, p, t, b] = y.split(','); if (t === undefined) continue; const n = (b ? b.replace(/\x01/g, ';').replace(/\x02/g, ',') : x.b) + d.tags[+t]; arte[d.sis[+s]] = 'https://thumbnails.libretro.com/' + encodeURIComponent(d.pastas[+p]) + '/Named_Boxarts/' + encodeURIComponent(n.replace(/[&*/:`<>?\\|"]/g, '_')) + '.png' } return arte }
// ger: números das gerações marcadas; vazio = até o PlayStation 2. A do PlayStation 3 só entra se for marcada.
function procura({ q, ger } = {}) {
  const d = abre(), pal = plano(String(q || '').slice(0, 80)).split(' ').filter(Boolean); if (!pal.join('') || pal.join('').length < 2) return { l: [], tot: 0 }
  const quer = new Set((Array.isArray(ger) && ger.length ? ger : [0, 1, 2, 3, 4, 6, 7]).flatMap(i => (GER[i] || [0, []])[1]).map(c => d.sis.indexOf(c))), alvo = pal.join(' '), r = []
  const ini = pal.map(w => ' ' + w), ps = palavras(String(q).slice(0, 80))
  for (const x of d.l) { if (!x.sis.some(s => quer.has(s))) continue; const p = ' ' + x.p; let ok = true; for (const w of ini) if (!p.includes(w)) { ok = false; break } if (!ok && !(ps.every(w => /\d/.test(w) || p.includes(' ' + w[0])) && acha(ps, x.b))) continue
    r.push([(x.p === alvo || x.p === 'the ' + alvo ? 0 : x.p.startsWith(alvo) || x.p.startsWith('the ' + alvo) ? 2 : 2.5) + (x.j ? 1.5 : 0) + (x.s.includes(',') ? 0 : 1.5) - Math.min(x.sis.length, 5) * 0.12, x]) }
  r.sort((a, b) => a[0] - b[0] || a[1].p.length - b[1].p.length || a[1].p.localeCompare(b[1].p))
  return { tot: r.length, l: r.slice(0, 60).map(([, x]) => { const arte = ficha(d, x), c = [...new Set(x.sis)].map(s => d.sis[s]), da = c.filter(k => quer.has(d.sis.indexOf(k))), k = da.find(y => arte[y]) || c.find(y => arte[y]); return { n: bonito(x.b), c, da, ano: x.ano || undefined, j: x.j || undefined, img: k && arte[k], arte } }) }
}
// Reserva das capas: o mesmo acervo no GitHub.
const reserva = u => { const m = /^https:\/\/thumbnails\.libretro\.com\/([^/]+)\/(.+)$/.exec(u); return m ? 'https://raw.githubusercontent.com/libretro-thumbnails/' + decodeURIComponent(m[1]).replace(/ /g, '_') + '/master/' + m[2] : '' }
return { procura, GER, reserva }

}
