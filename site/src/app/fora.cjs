// Busca de jogos que não estão na biblioteca, para o Backlog: Steam, PlayStation, Nintendo e Wikipédia (que cobre os antigos).
const net = { fetch: (u, o) => fetch(u, { ...o, headers: { 'user-agent': 'PlayersVault/1.0 (https://playersvault.sagasrj.workers.dev)' } }) }, N = require('./nucleo.cjs'), A = require('./achar.cjs'), { acha, palavras, trechos, inic, semAcento, semTraco } = require('./busca.cjs')
const pega = async u => { const r = await net.fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(String(r.status)); return r.json() }
const LIXO = /soundtrack|original score|\bost\b|artbook|\bdemo\b|\bdlc\b|season pass|\bupgrade\b|playtest|trilha sonora|wallpaper|\bpack\b|\bpacote\b|membership|assinatura|digital guide|strategy guide|\bbundle\b|\bconjunto\b/i
const plano = t => N.limpa(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const NIN = { 'Nintendo Switch': 'Switch', 'Nintendo Switch 2': 'Switch 2', 'Wii U': 'Wii U', Wii: 'Wii', 'Nintendo GameCube': 'GameCube', 'Nintendo 64': 'Nintendo 64', 'Super Nintendo Entertainment System': 'Super Nintendo', 'Super Nintendo': 'Super Nintendo', 'Nintendo Entertainment System': 'Nintendinho', 'Nintendo 3DS': 'Nintendo 3DS', 'New Nintendo 3DS': 'Nintendo 3DS', 'Nintendo DS': 'Nintendo DS', 'Nintendo DSi': 'Nintendo DS', 'Game Boy Advance': 'Game Boy', 'Game Boy Color': 'Game Boy', 'Game Boy': 'Game Boy' }
const ano = s => { const a = +(/(19[5-9]\d|20\d\d)/.exec(s || '') || [])[1]; return a || 0 }
const FONTES = {
  steam: async q => {
    const l = ((await pega('https://store.steampowered.com/api/storesearch/?l=brazilian&cc=BR&term=' + encodeURIComponent(q))).items || []).filter(i => i.type === 'app'); if (!l.length) return []
    // A busca da Steam só dá uma imagem deitada; a capa em pé e o ano vêm da ficha.
    const f = new Map((((await pega('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids: l.slice(0, 20).map(i => ({ appid: +i.id })), context: { language: 'english', country_code: 'BR' }, data_request: { include_assets: true, include_release: true } }))).catch(() => ({}))).response || {}).store_items || []).map(x => [String(x.appid || x.id), x]))
    return l.map(i => { const x = f.get(String(i.id)) || {}, t = x.assets || {}, R = x.release || {}, s = R.original_release_date || R.original_steam_release_date || R.steam_release_date, pe = t.library_capsule && t.asset_url_format; return { n: i.name, c: ['PC'], ...(s ? { ano: new Date(s * 1000).getUTCFullYear() } : {}), ...(pe ? { img: 'https://shared.cloudflare.steamstatic.com/store_item_assets/' + t.asset_url_format.replace('${FILENAME}', () => t.library_capsule) } : { img: i.tiny_image, largo: 1 }) } })
  },
  ps: async q => ((await pega('https://store.playstation.com/store/api/chihiro/00_09_000/tumbler/BR/pt/999/' + encodeURIComponent(q) + '?suggested_size=8&mode=game')).links || []).filter(x => x.top_category === 'downloadable_game').map(x => ({ n: x.name, c: [...new Set((x.playable_platform || []).map(p => (/PS[2345]|Vita/i.exec(p) || [''])[0].replace(/vita/i, 'PS Vita')).filter(Boolean))], ano: ano(x.release_date), img: ((x.images || []).find(i => i.type === 10) || (x.images || [])[0] || {}).url })),
  nintendo: async q => (((await pega('https://searching.nintendo-europe.com/en/select?fq=type:GAME&rows=14&start=0&wt=json&fl=title,image_url,image_url_sq_s,system_names_txt,dates_released_dts&q=' + encodeURIComponent(q.replace(/[+\-!(){}[\]^"~*?:\\/&|]/g, ' ')))).response || {}).docs || []).map(d => ({ n: d.title, c: [...new Set((d.system_names_txt || []).map(s => NIN[s]).filter(Boolean))], ano: Math.min(...(d.dates_released_dts || []).map(ano).filter(Boolean), 9999) % 9999, img: d.image_url_sq_s || d.image_url })).filter(x => x.c.length),
  wiki: async q => Object.values(((await pega('https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=14&gsrsearch=' + encodeURIComponent(q + ' video game') + '&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=300&pilicense=any')).query || {}).pages || {}).sort((a, b) => a.index - b.index).filter(p => /\bgame\b|video game/i.test(p.description || '') && !/series|franchise|developer|publisher|company|character|film|soundtrack|list of|console|genre|designer|composer|engine|expansion/i.test(p.description) && !/^(?:List|Impact|Development|Reception|Characters|Music|Marketing|Gameplay) of/i.test(p.title)).map(p => ({ n: p.title.replace(/\s*\((?:\d{4} )?(?:video )?game\)$/i, ''), c: [], ano: ano(p.title.match(/\(\d{4}/) ? p.title.slice(p.title.lastIndexOf('(')) : p.description), img: p.thumbnail && p.thumbnail.source, wiki: 1 }))
}
// O nome por extenso do que foi digitado ("GTA 6", "RE4", "dragonball"), pelos redirecionamentos da Wikipédia: nada aqui é lista feita à mão.
const semP = t => t.replace(/\s*\([^)]*\)$/, ''), cola = t => plano(t).replace(/ /g, ''), cap = w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
async function extenso(q) {
  const W = q.split(/\s+/).filter(Boolean), sig = w => /^(?=.{2,6}$)\p{L}{2,4}\d*$/u.test(w), todo = [q, q.toUpperCase(), W.map(cap).join(' '), W.map(w => sig(w) ? w.toUpperCase() : cap(w)).join(' ')]
  const pedacos = W.length > 6 ? [] : [...W.map((w, i) => [i, 1, cap(w)]).filter(x => x[2].length > 4), ...W.slice(1).map((w, i) => [i, 2, cap(W[i]) + ' ' + cap(w)])]
  const r = (await pega('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=description&titles=' + encodeURIComponent([...new Set([...todo, ...pedacos.map(x => x[2])])].map(t => t.replace(/[|#<>[\]{}]/g, ' ')).join('|')))).query || {}
  const de = new Map([...(r.normalized || []), ...(r.redirects || [])].map(x => [x.from, x.to])), pg = new Map(Object.values(r.pages || {}).filter(p => !('missing' in p)).map(p => [p.title, p])), vai = t => { for (let i = 0; i < 4 && de.has(t); i++) t = de.get(t); return pg.get(t) }
  for (const t of todo) { const p = vai(t); if (p && /\bgames?\b/i.test(p.description || '') && !/character|film|company|developer|publisher|console/i.test(p.description)) return semP(p.title) }
  for (const [i, n, t] of pedacos.sort((a, b) => b[1] - a[1])) { const p = vai(t); if (p && cola(semP(p.title)) === cola(t) && plano(semP(p.title)) !== plano(t)) return [...W.slice(0, i), semP(p.title), ...W.slice(i + n)].join(' ') }
  return ''
}
// Sem redirecionamento ("gta" sozinho é ambíguo), a sigla se abre pelo título que mais aparece nos resultados.
function abreSigla(q, l) {
  let mudou = false; const r = palavras(q).map(p => { if (!/^\p{L}{3,5}$/u.test(p)) return p; const c = new Map(); let lit = 0; for (const x of l) { if (plano(x.n || '').split(' ').includes(p)) lit++; const w = trechos(x.n || '').find(w => inic(p, w)); if (w) { const k = w.slice(0, p.length).join(' '); c.set(k, (c.get(k) || 0) + 1) } } const m = [...c].sort((a, b) => b[1] - a[1])[0]; if (!m || m[1] < 2 || lit > m[1]) return p; mudou = true; return m[0] })
  return mudou ? r.join(' ') : ''
}
// "dragonball", "bio shock": as mesmas letras com o espaço em outro lugar, na grafia mais comum entre os resultados (a mesma regra do Quick Save).
function espaco(q, l) {
  const K = plano(q), t = K.replace(/ /g, ''), V = new Map(); if (t.length < 4) return ''
  for (const n of new Set(l.map(x => plano(x.n || '')))) { const w = n.split(' '); for (let i = 0; i < w.length; i++) { let s = '', j = i; while (j < w.length && s.length < t.length) s += w[j++]; const f = w.slice(i, j).join(' '); if (s === t && f !== K) V.set(f, (V.get(f) || 0) + 1) } }
  return ([...V].sort((a, b) => b[1] - a[1])[0] || [''])[0]
}
// No nome por extenso, o número é uma palavra inteira: "VI" não é o começo de "Vice City".
const ehNum = w => /^(?:\d+|[ivx]+)$/.test(w), inteiro = (pal, p) => pal.every(w => !ehNum(w) || acha([w], p) === 1 || p.split(' ').includes(w))
// Junta o mesmo jogo vindo de lugares diferentes; anos distantes com o mesmo nome (original e remake) ficam separados.
function junta(q, listas, outro = '') {
  const qs = [...new Set([outro, q].filter(Boolean))], pals = qs.map(palavras), r = []
  for (const x of listas.flat()) {
    const n = N.limpa(x.n || ''); if (!n || ((LIXO.test(n) || N.eDemo(n) || N.ePerfil(n)) && !LIXO.test(q))) continue; const p = plano(n); if (!pals.some((w, i) => w.length && acha(w, n) && (!outro || i || inteiro(w, p)))) continue
    const k = N.chave(n), v = r.find(y => y.k === k && (!y.ano || !x.ano || Math.abs(y.ano - x.ano) <= 2)); const img = /^https:/.test(x.img || '') ? x.img : ''
    if (v) { for (const c of x.c) if (!v.c.includes(c)) v.c.push(c); if (x.wiki && x.ano) v.ano = x.ano; else v.ano = v.ano && x.ano ? Math.min(v.ano, x.ano) : v.ano || x.ano || 0; if (img && (!v.img || (v.largo && !x.largo))) { v.img = img; v.largo = x.largo } }
    else r.push({ k, n, c: [...x.c], ano: x.ano || 0, img, largo: x.largo, i: r.length, p })
  }
  // O nome igual vem primeiro, depois o que começa por ele, com a última palavra inteira ("VI" antes de "Vice City"); no resto, o título mais curto.
  const alvos = qs.map(plano), peso = x => Math.min(...alvos.map(a => x.p === a ? 0 : x.p.startsWith(a + ' ') ? 1 : x.p.startsWith(a) ? 3 : 4), acha(palavras(q), x.n) === 1 ? 2 : 4), tam = x => peso(x) === 2 ? x.p.split(' ').length : 0
  return r.map(x => [peso(x), tam(x), x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2].i - b[2].i).slice(0, 30).map(([, , { n, c, ano, img }]) => ({ n, c, ano: ano || undefined, img: img || undefined }))
}
// Todos os jogos com uma palavra no nome: as mesmas lojas e a Wikipédia, com muito mais resultados. Quem junta os repetidos é a tela (uneT), que também conhece os antigos.
const html = t => String(t || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
// A Wikipédia separa "Link's" de "links": o apóstrofo fica.
const wpal = q => String(q).replace(/["“”:|\\()[\]{}~*?!&+]/g, ' ').replace(/’/g, "'").split(/\s+/).map(p => p.replace(/^[-–—.,]+|[-–—.,]+$/g, '')).filter(Boolean).map(p => 'intitle:' + p).join(' ')
const TODAS = {
  w: async q => Object.values(((await pega('https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=50&gsrsearch=' + encodeURIComponent(wpal(q) + ' "video game"') + '&prop=pageimages%7Cdescription&piprop=thumbnail&pilimit=50&pithumbsize=300&pilicense=any')).query || {}).pages || {}).filter(p => /\bgame\b|video games?\b/i.test(p.description || '') && !/series|franchise|developer|publisher|company|character|film|soundtrack|list of|console|genre|designer|composer|engine|expansion|fans of|act of/i.test(p.description) && !/^(?:List|Impact|Development|Reception|Characters|Music|Marketing|Gameplay|Universe) of|\bgames$/i.test(p.title)).map(p => ({ n: p.title.replace(/\s*\((?:\d{4} )?(?:video )?game\)$/i, ''), c: [], ano: ano(/\(\d{4}/.test(p.title) ? p.title.slice(p.title.lastIndexOf('(')) : p.description), img: p.thumbnail && p.thumbnail.source, ...(/games$/i.test(p.description) ? { var: 1 } : {}) })),
  n: async q => (((await pega('https://searching.nintendo-europe.com/en/select?fq=type:GAME&rows=80&start=0&wt=json&fl=title,image_url,image_url_sq_s,system_names_txt,dates_released_dts&q=' + encodeURIComponent(q.replace(/[+\-!(){}[\]^"~*?:\\/&|]/g, ' ')))).response || {}).docs || []).map(d => ({ n: d.title, c: [...new Set((d.system_names_txt || []).map(s => NIN[s]).filter(Boolean))], ano: Math.min(...(d.dates_released_dts || []).map(ano).filter(Boolean), 9999) % 9999, img: d.image_url_sq_s || d.image_url })).filter(x => x.c.length),
  s: async q => {
    const l = ((await pega('https://store.steampowered.com/search/results/?json=1&count=50&category1=998&cc=BR&l=english&term=' + encodeURIComponent(q))).items || []).map(i => [(/\/apps\/(\d+)\//.exec(i.logo || '') || [])[1], html(i.name)]).filter(x => x[0] && serveT(q, x[1])); if (!l.length) return []
    const f = new Map(), P = []; for (let k = 0; k < l.length; k += 25) P.push(l.slice(k, k + 25)); await Promise.all(P.map(async p => { for (const x of ((await pega('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids: p.map(i => ({ appid: +i[0] })), context: { language: 'english', country_code: 'BR' }, data_request: { include_assets: true, include_release: true } }))).catch(() => ({}))).response || {}).store_items || []) f.set(String(x.appid || x.id), x) }))
    return l.map(([id, n]) => { const x = f.get(id) || {}, t = x.assets || {}, R = x.release || {}, s = R.original_release_date || R.original_steam_release_date || R.steam_release_date; return { n, c: ['PC'], ano: s ? new Date(s * 1000).getUTCFullYear() : 0, img: t.library_capsule && t.asset_url_format ? 'https://shared.cloudflare.steamstatic.com/store_item_assets/' + t.asset_url_format.replace('${FILENAME}', () => t.library_capsule) : '' } })
  },
  p: async q => ((await pega('https://store.playstation.com/store/api/chihiro/00_09_000/tumbler/BR/pt/999/' + encodeURIComponent(q) + '?suggested_size=50&mode=game')).links || []).filter(x => x.top_category === 'downloadable_game').map(x => ({ n: x.name, c: [...new Set((x.playable_platform || []).map(p => (/PS[2345]|Vita/i.exec(p) || [''])[0].replace(/vita/i, 'PS Vita')).filter(Boolean))], ano: ano(x.release_date), img: ((x.images || []).find(i => i.type === 10) || (x.images || [])[0] || {}).url }))
}
// A palavra conta do começo dela ("war" acha Warframe, não Software); sigla e grafia diferente passam pela busca do app.
const serveT = (q, n) => { const w = palavras(q), r = w.length ? acha(w, n) : 0; if (r !== 2) return r === 1; const s = semAcento(n), t = s + ' ' + semTraco(s); return w.every(p => t.split(/[^\p{L}\p{N}]+/u).some(x => x.startsWith(soLet(p)))) }, soLet = p => p.replace(/[^\p{L}\p{N}]/gu, '')
async function todos(q) {
  q = N.limpa(String(q || '')).slice(0, 80); if (q.length < 2) return { l: [], falhou: 0 }
  const ex = A.apelido(q) || await extenso(q).catch(() => ''), qs = [...new Set([ex, q].filter(Boolean).map(t => t.trim()))].filter((t, i, v) => v.findIndex(y => plano(y) === plano(t)) === i), l = []; let falhou = 0
  await Promise.all(Object.entries(TODAS).flatMap(([f, le]) => qs.map(async t => { let r; try { r = await le(t) } catch { falhou++; return } for (const x of r) { let n = N.limpa(html(x.n).split(' / ')[0]), a = x.ano || 0; const m = /\s*\(((?:19|20)\d\d)\)$/.exec(n); if (m) { n = n.slice(0, m.index); a = +m[1] } if (!n || ((LIXO.test(n) || N.eDemo(n) || N.ePerfil(n)) && !LIXO.test(q)) || !qs.some(y => serveT(y, n))) continue; l.push({ n, f, c: x.c, ano: a || undefined, img: /^https:/.test(x.img || '') ? x.img : undefined, ...(x.var ? { var: 1 } : {}) }) } })))
  return { l: l.slice(0, 300), falhou, outro: ex || undefined }
}
// Em que plataformas o jogo saiu: a ficha dele na Wikipédia, na ordem de lançamento. Só vale a página com o mesmo nome e do mesmo ano.
const WPLAT = { 'PlayStation (console)': 'PlayStation 1', 'Xbox (console)': 'Xbox original', 'Sega Saturn': 'Saturn', '32X': 'Sega 32X', '3DO Interactive Multiplayer': '3DO', 'Neo Geo (system)': 'Neo Geo', Windows: 'PC', 'Microsoft Windows': 'PC', 'MS-DOS': 'PC', DOS: 'PC', 'IBM PC compatible': 'PC', 'Classic Mac OS': 'Mac', macOS: 'Mac', 'Mac OS X': 'Mac', 'OS X': 'Mac', 'Nintendo Entertainment System': 'Nintendinho', 'Super Nintendo Entertainment System': 'Super Nintendo', 'Sega Genesis': 'Mega Drive', 'Xbox Series X/S': 'Xbox Series X|S', 'Xbox Series X and Series S': 'Xbox Series X|S', 'Xbox Series X/S and Series S': 'Xbox Series X|S', 'Arcade video game': 'Fliperama', 'Arcade game': 'Fliperama', Arcade: 'Fliperama', 'GameCube': 'GameCube', 'Nintendo GameCube': 'GameCube', 'PlayStation Portable': 'PSP', 'PlayStation Vita': 'PS Vita', 'TurboGrafx-16': 'PC Engine' }
function fichaW(t) {
  const c = k => { const i = new RegExp('\\n\\s*\\|\\s*' + k + '\\s*=', 'i').exec(t); if (!i) return ''; const r = t.slice(i.index + i[0].length), f = /\n\s*(?:\|\s*[\w ]+=|\}\})/.exec(r); return (f ? r.slice(0, f.index) : r.slice(0, 2000)).replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, '').replace(/\{\{\s*(?:efn|refn|cite)\b(?:[^{}]|\{\{[^{}]*\}\})*\}\}/gi, '') }
  return { p: [...new Set([...c('platforms?').matchAll(/\[\[([^\]|#]+)[^\]]*\]\]/g)].map(m => m[1].trim()).map(x => WPLAT[x] || x.replace(/\s*\([^)]*\)$/, '')).filter(x => x && x.length < 40))].slice(0, 16), a: ano(c('released')) }
}
async function plats(n, a) {
  n = N.limpa(String(n || '')).slice(0, 120); const w = wpal(n); if (!w) return { p: [], falhou: 0 }; let j
  try { j = await pega('https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=6&gsrsearch=' + encodeURIComponent(w + ' "video game"') + '&prop=revisions%7Cdescription&rvprop=content&rvslots=main&rvsection=0') } catch { return { p: [], falhou: 1 } }
  const L = Object.values((j.query || {}).pages || {}).map(x => { const t = ((((x.revisions || [])[0] || {}).slots || {}).main || {})['*'] || '', f = fichaW(t), T = String(x.title || ''); return { n: T.replace(/\s*\((?:\d{4} )?(?:video )?game\)$/i, ''), a: ano((/\((\d{4})/.exec(T) || [])[1] || x.description) || f.a, p: f.p } }).filter(x => x.p.length && N.chave(x.n) === N.chave(n) && !(a && x.a && Math.abs(a - x.a) > 2)).sort((x, y) => a ? Math.abs((x.a || 9999) - a) - Math.abs((y.a || 9999) - a) : (x.a || 9999) - (y.a || 9999))
  return { p: L.length ? L[0].p : [], falhou: 0 }
}
const lojas = async t => { const r = await Promise.allSettled(Object.values(FONTES).map(f => f(t))), bons = r.filter(x => x.status === 'fulfilled').map(x => x.value); return { bons, falhou: r.length - bons.length } }
async function procura(q) {
  q = N.limpa(String(q || '')).slice(0, 80); if (q.length < 2) return { l: [], falhou: 0 }
  const ap = A.apelido(q), [r, ex] = await Promise.all([lojas(ap || q), ap || extenso(q).catch(() => '')]), achados = r.bons.flat(), outro = ex || abreSigla(q, achados) || espaco(q, achados) || q.replace(/(?<=[\p{L}\p{N}])[-‐‑·](?=[\p{L}\p{N}])/gu, '')
  const mais = !ap && outro && plano(outro) !== plano(q) ? await lojas(outro) : { bons: [] }; return { l: junta(q, [...mais.bons, ...r.bons], outro), falhou: r.falhou }
}
module.exports = { procura, todos, plats, _fichaW: fichaW, _TODAS: TODAS, chave: N.chave, _junta: junta, _FONTES: FONTES, _abreSigla: abreSigla, _extenso: extenso, _espaco: espaco }
