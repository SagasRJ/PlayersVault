// Monta a tabela de tempos para zerar com os dados do IGDB.com. Roda no GitHub Actions; as chaves vêm dos segredos do repositório e nunca são impressas.
import fs from 'node:fs'
const { IGDB_ID, IGDB_SECRET } = process.env, dormir = ms => new Promise(r => setTimeout(r, ms))
let extra = false; const pare = t => { if (extra) throw Error(t); console.log('::error::' + t); process.exit(1) }
if (!IGDB_ID || !IGDB_SECRET) pare('Faltam os segredos IGDB_ID e IGDB_SECRET')
// Igual à do programa (nucleo.js): as duas precisam mudar juntas.
const chave = t => String(t).replace(/[™®©]/g, '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/’/g, "'").replace(/sid meier's |tom clancy's /g, '').replace(/['.]/g, '')
  .replace(/[^\p{L}\p{N}_+?]+/gu, ' ').trim().replace(/^(the|a) /, '').replace(/ /g, '')
const t = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: IGDB_ID.trim(), client_secret: IGDB_SECRET.trim(), grant_type: 'client_credentials' }) })
if (!t.ok) { const m = String((await t.json().catch(() => ({}))).message || ''); pare(/secret/i.test(m) ? 'A Twitch recusou o IGDB_SECRET' : /client/i.test(m) ? 'A Twitch recusou o IGDB_ID' : 'A Twitch recusou as chaves (' + t.status + ')') }
const token = (await t.json()).access_token; console.log('Chaves aceitas pela Twitch')
let vez = 0
async function pede(rota, corpo) {
  for (let i = 0; i < 6; i++) {
    const falta = vez + 280 - Date.now(); if (falta > 0) await dormir(falta); vez = Date.now()
    const r = await fetch('https://api.igdb.com/v4/' + rota, { method: 'POST', headers: { 'Client-ID': IGDB_ID.trim(), Authorization: 'Bearer ' + token, Accept: 'application/json' }, body: corpo }).catch(() => null)
    if (r && r.ok) return r.json()
    if (r && r.status !== 429 && r.status < 500) pare('O IGDB respondeu ' + r.status + ' em ' + rota + ': ' + (await r.text()).slice(0, 300))
    await dormir(2000 * (i + 1))
  }
  pare('O IGDB não respondeu em ' + rota)
}
// ---------- Expansões de história de cada jogo. Se algo aqui falhar, a tabela antiga continua valendo.
const LIXO = /soundtrack|\bost\b|art ?book|wallpaper|\bskins?\b|costumes?|outfits?|cosmetic|\bpacks?\b|bundle|\bpass\b|upgrade|deluxe|supporter|\bdemo\b|weapons?\b|armou?rs?\b|vehicles?\b|\bcars?\b|emotes?\b|currency|coins?\b|credits\b|\bbonus|pre-?order|early (?:access|unlock)|texture|voice|dedicated server|\bpatch\b|\bupdate\b|\bmaps?\b|\bsets?\b|\bnew quests?\b|\bside quests?\b/i
const HIST = /\bnew stor(?:y|ies)|\bstory (?:campaign|missions?|arc|expansion|chapter|dlc)|\bcampaign\b|\bnew chapter|\bepisode|\bquests?\b|\bstory\b|\bprequel|\bsequel|\bepilogue|\bset (?:before|after)\b|\bplay as\b|\bmissions?\b/i
const limpo = s => String(s || '').replace(/[|~\t\r\n]+/g, ' ').replace(/ +/g, ' ').trim()
const lista = async (rota, campos, onde) => { const r = []; for (let u = 0; ;) { const l = await pede(rota, `fields ${campos}; where id > ${u}${onde}; sort id asc; limit 500;`); if (!l.length) return r; r.push(...l); u = l.at(-1).id } }
// game_type: 1 = DLC, 2 = expansão. Uma DLC só entra quando o nome e o resumo falam de história.
const ehExp = x => !!x.name && x.first_release_date > 0 && x.first_release_date * 1000 <= Date.now() && !LIXO.test(x.name) && (x.game_type === 2 || x.game_type === 1 && HIST.test(x.summary || ''))
// Guarda só o nome da expansão, sem o do jogo: cada loja escreve o número de um jeito ("Dragon's Dogma II" e "Dragon's Dogma 2"), e o app não reconheceria o começo.
const ROM = ['', '', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi'], pal = t => String(t).split(/\s+/).map(w => { const p = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), i = ROM.indexOf(p); return i > 1 ? String(i) : p })
const acerta = (n, jogo) => { const w = n.split(/\s+/), b = pal(jogo).filter(Boolean), a = []; let i = 0; while (i < w.length && a.length < b.length) { const p = pal(w[i++])[0]; if (p) a.push(p) } const r = w.slice(i).join(' ').replace(/^[\s:–—-]+/, ''); return a.join(' ') === b.join(' ') && r.replace(/[^\p{L}\p{N}]/gu, '').length > 2 ? r : n }
async function expansoes() {
  const l = (await lista('games', 'name,game_type,parent_game,first_release_date,summary,cover.image_id', ' & parent_game != null & game_type = (1,2)')).filter(ehExp), pais = [...new Set(l.map(x => x.parent_game))].sort((a, b) => a - b), J = new Map(), S = new Map()
  const steam = async ids => { for (let i = 0; i < ids.length; i += 500) { const g = '(' + ids.slice(i, i + 500).join(',') + ')'; for (let o = 0; ; o += 500) { const r = await pede('external_games', `fields game,uid; where game = ${g} & external_game_source = 1; sort id asc; limit 500; offset ${o};`); for (const x of r) if (/^\d+$/.test(x.uid || '')) S.set(x.game, [...new Set([...(S.get(x.game) || []), x.uid])]); if (r.length < 500) break } } }
  for (let i = 0; i < pais.length; i += 500) for (const x of await pede('games', `fields name,first_release_date,alternative_names.name; where id = (${pais.slice(i, i + 500).join(',')}); limit 500;`)) J.set(x.id, x)
  await steam(pais); await steam(l.map(x => x.id)); const m = new Map(); for (const x of l) m.set(x.parent_game, [...(m.get(x.parent_game) || []), x]); const linhas = []
  for (const [id, xs] of m) { const g = J.get(id), k = g && g.name && chave(g.name); if (!k) continue; const ano = x => x.first_release_date ? new Date(x.first_release_date * 1000).getUTCFullYear() : ''
    const outros = [...new Set((g.alternative_names || []).map(a => chave(a.name || '')).filter(a => a.length > 3 && a !== k))].slice(0, 12)
    linhas.push([k, ano(g), (S.get(id) || []).join(','), outros.join(','), xs.sort((a, b) => a.first_release_date - b.first_release_date).map(x => [acerta(limpo(x.name), limpo(g.name)), ano(x), (x.cover && x.cover.image_id) || '', (S.get(x.id) || [])[0] || ''].join('~')).join('\t')].join('|')) }
  linhas.sort(); if (linhas.length < 500) throw Error('só ' + linhas.length + ' jogos com expansão'); const texto = '# Expansões de história. Dados: IGDB.com\n# nome|ano|steam|outros nomes|expansões (nome~ano~imagem~steam)\n' + linhas.join('\n') + '\n'
  fs.writeFileSync('tempos/expansoes.txt', texto); console.log('Expansões:', l.length, 'em', linhas.length, 'jogos,', Math.round(texto.length / 1024), 'KB')
}
// ---------- Ano do primeiro lançamento e capa em pé de cada jogo. As lojas dão a data em que o jogo chegou nelas, não a original. Se falhar, a tabela antiga continua valendo.
const PLAT = { 6: 'PC', 7: 'PS1', 8: 'PS2', 9: 'PS3', 48: 'PS4', 167: 'PS5', 38: 'PSP', 46: 'PS Vita', 11: 'Xbox original', 12: 'Xbox 360', 49: 'Xbox One', 169: 'Xbox Series', 130: 'Switch', 508: 'Switch 2', 5: 'Wii', 41: 'Wii U', 20: 'DS', 37: '3DS', 24: 'GBA', 33: 'GBC', 22: 'GB', 18: 'NES', 19: 'SNES', 4: 'N64', 21: 'GC', 29: 'MD', 23: 'DC', 32: 'SAT' }
// Em que categorias do Jogo do ano cada jogo entra. Uma letra por categoria e um número quando o encaixe é mais fraco: "ra1" é RPG e, com menos certeza, ação. Ordem das sugestões: encaixe, depois os mais conhecidos.
// r RPG · l luta · a ação · v ação e aventura · f família · s simulação e estratégia · e esporte e corrida · m multijogador (0 online confirmado, 1 sem saber se é online, 2 só no mesmo aparelho)
function categorias(x) {
  const g = new Set(x.genres), t = new Set(x.themes), m = new Set(x.game_modes), tem = (s, ...l) => l.some(i => s.has(i)), R = (x.age_ratings || []).map(r => r.rating_category), M = (x.multiplayer_modes || []).filter(y => y && typeof y === 'object'), r = [], poe = (c, n) => r.push(c + (n || ''))
  if (t.has(42)) return ''
  const pista = tem(g, 10, 14), acao = t.has(1), tiro = tem(g, 5), bate = g.has(25)
  if (g.has(12)) poe('r', bate ? 1 : 0)
  if (g.has(4)) poe('l')
  if (!pista && !g.has(4) && (bate || tiro)) poe('a', bate || !g.has(31) ? 0 : 1)
  if (g.has(31) && !g.has(14) && !g.has(4) && (acao || tem(g, 5, 8, 9))) poe('v', acao && !bate && !g.has(12) ? 0 : 1)
  if (pista && !tiro) poe('e')
  const est = tem(g, 11, 15, 16) || t.has(41); if (!pista && (est || g.has(13))) poe('s', tem(g, 12, 5) || !est && acao ? 1 : 0)
  const es = R.find(i => i >= 1 && i <= 7), pg = R.find(i => i >= 8 && i <= 12), livre = es ? es <= 4 && es > 1 : pg ? pg <= 9 : null, junto = tem(m, 2, 3, 4)
  if (livre !== false && !(pista && g.has(13)) && (livre || tem(t, 35, 40))) poe('f', tem(t, 35, 40) || junto && !g.has(12) || es === 3 && g.has(8) ? 0 : 1)
  const on = M.some(y => y.onlinecoop || y.onlinemax > 1 || y.onlinecoopmax > 1) || tem(m, 5, 6), off = M.some(y => y.offlinecoop || y.splitscreen || y.offlinemax > 1 || y.offlinecoopmax > 1)
  if (on || off || junto) poe('m', on ? 0 : off || !tem(m, 2, 3) ? 2 : 1)
  return r.join('')
}
async function anos() {
  const l = (await lista('games', 'name,game_type,first_release_date,cover.image_id,platforms,total_rating_count,hypes,genres,themes,game_modes,multiplayer_modes.*,age_ratings.rating_category', ' & first_release_date != null & (total_rating_count > 0 | hypes > 0)')).filter(x => x.name && x.first_release_date * 1000 <= Date.now() && ![1, 5, 12, 13, 14].includes(x.game_type)), S = new Map(), ids = l.map(x => x.id)
  for (let i = 0; i < ids.length; i += 500) { const g = '(' + ids.slice(i, i + 500).join(',') + ')'; for (let o = 0; ; o += 500) { const r = await pede('external_games', `fields game,uid; where game = ${g} & external_game_source = 1; sort id asc; limit 500; offset ${o};`); for (const x of r) if (/^\d+$/.test(x.uid || '')) S.set(x.game, [...new Set([...(S.get(x.game) || []), x.uid])]); if (r.length < 500) break } }
  const linhas = l.map(x => [chave(x.name), new Date(x.first_release_date * 1000).getUTCFullYear(), (S.get(x.id) || []).sort((a, b) => a - b).join(','), /^[a-z0-9_]{3,40}$/i.test((x.cover || {}).image_id || '') ? x.cover.image_id : '', (x.platforms || []).map(p => PLAT[p]).filter(Boolean).join(','), categorias(x)]).filter(x => x[0]).map(x => x.join('|')).sort()
  if (linhas.length < 5000) throw Error('só ' + linhas.length + ' jogos com ano'); const texto = '# Ano do primeiro lançamento e capa. Dados: IGDB.com\n# nome|ano|steam|imagem|aparelhos|categorias\n' + linhas.join('\n') + '\n'
  // Os mais conhecidos de cada ano, para sugerir no Jogo do ano. A medida é quantas pessoas avaliaram no IGDB; no ano que corre, também quantas esperavam o jogo.
  const Y = new Map(); for (const x of l) if ([0, 4, 8].includes(x.game_type || 0) && (x.cover || {}).image_id && /^[a-z0-9_]{3,40}$/i.test(x.cover.image_id)) { const a = new Date(x.first_release_date * 1000).getUTCFullYear(); Y.set(a, [...(Y.get(a) || []), x]) }
  const forca = x => (x.total_rating_count || 0) + (x.hypes || 0) / 4, pop = [...Y].sort((a, b) => a[0] - b[0]).flatMap(([a, xs]) => xs.sort((p, q) => forca(q) - forca(p) || p.id - q.id).slice(0, 300).map(x => [a, x.cover.image_id, limpo(x.name)].join('|')))
  if (pop.length > 1000) fs.writeFileSync('tempos/populares.txt', '# Jogos mais conhecidos de cada ano, em ordem. Dados: IGDB.com\n# ano|imagem|nome\n' + pop.join('\n') + '\n')
  // Para os prêmios por categoria: os 300 mais conhecidos do ano e mais os 72 mais conhecidos de cada categoria, cada um com as suas categorias.
  const grau = (c, k) => { const m = c.match(new RegExp(k + '(\\d?)')); return m ? +m[1] : -1 }, prem = [...Y].sort((a, b) => a[0] - b[0]).flatMap(([a, xs]) => { const L = xs.sort((p, q) => forca(q) - forca(p) || p.id - q.id).map(x => ({ x, c: categorias(x) })), S = new Set(L.slice(0, 300)); for (const k of 'rlavfsem') for (const y of L.filter(y => grau(y.c, k) >= 0).sort((p, q) => grau(p.c, k) - grau(q.c, k)).slice(0, 72)) S.add(y); return L.filter(y => S.has(y)).map(({ x, c }) => [a, x.cover.image_id, c, limpo(x.name)].join('|')) })
  if (prem.length > 1000) fs.writeFileSync('tempos/premios.txt', '# Jogos mais conhecidos de cada ano, em ordem, com as categorias do Jogo do ano. Dados: IGDB.com\n# ano|imagem|categorias|nome\n' + prem.join('\n') + '\n')
  fs.writeFileSync('tempos/anos.txt', texto); console.log('Anos:', linhas.length, 'jogos,', Math.round(texto.length / 1024), 'KB; com id da Steam:', S.size)
}
const T = new Map(); for (let u = 0; ;) {
  const l = await pede('game_time_to_beats', `fields game_id,hastily,normally,completely,count; where id > ${u}; sort id asc; limit 500;`); if (!l.length) break; u = l.at(-1).id
  for (const x of l) if (x.game_id) T.set(x.game_id, x)
}
console.log('Jogos com tempo:', T.size)
const ids = [...T.keys()].sort((a, b) => a - b), J = new Map(), S = new Map()
for (let i = 0; i < ids.length; i += 500) {
  const g = '(' + ids.slice(i, i + 500).join(',') + ')'
  for (const x of await pede('games', `fields name,first_release_date,alternative_names.name; where id = ${g}; limit 500;`)) J.set(x.id, x)
  for (let o = 0; ; o += 500) { const l = await pede('external_games', `fields game,uid; where game = ${g} & external_game_source = 1; sort id asc; limit 500; offset ${o};`); for (const x of l) if (/^\d+$/.test(x.uid || '')) S.set(x.game, [...(S.get(x.game) || []), x.uid]); if (l.length < 500) break }
}
const min = s => s > 0 ? Math.max(1, Math.round(s / 60)) : 0, linhas = []
for (const id of ids) {
  const x = T.get(id), g = J.get(id); if (!g || !g.name) continue
  let h = min(x.hastily), n = min(x.normally), c = min(x.completely); if (n && n < h) n = 0; if (c && c < Math.max(h, n)) c = 0; if (!h && !n && !c) continue
  const k = chave(g.name), outros = [...new Set((g.alternative_names || []).map(a => chave(a.name || '')).filter(a => a.length > 3 && a !== k))].slice(0, 12); if (!k) continue
  linhas.push([k, g.first_release_date ? new Date(g.first_release_date * 1000).getUTCFullYear() : '', [...new Set(S.get(id) || [])].sort((a, b) => a - b).join(','), h || '', n || '', c || '', x.count || '', outros.join(',')].join('|'))
}
linhas.sort(); if (linhas.length < 1000) pare('Só ' + linhas.length + ' jogos: a tabela não foi trocada')
const texto = '# Tempos para zerar em minutos. Dados: IGDB.com\n# nome|ano|steam|historia|extras|completo|envios|outros nomes\n' + linhas.join('\n') + '\n'
fs.writeFileSync('tempos/tempos.txt', texto); extra = true; await expansoes().catch(e => console.log('::warning::As expansões ficaram como estavam: ' + e.message)); await anos().catch(e => console.log('::warning::Os anos ficaram como estavam: ' + e.message)); console.log('Tabela:', linhas.length, 'jogos,', Math.round(texto.length / 1024), 'KB; com id da Steam:', linhas.filter(l => l.split('|')[2]).length)
