// Monta a tabela de tempos para zerar com os dados do IGDB.com. Roda no GitHub Actions; as chaves vêm dos segredos do repositório e nunca são impressas.
import fs from 'node:fs'
const { IGDB_ID, IGDB_SECRET } = process.env, dormir = ms => new Promise(r => setTimeout(r, ms))
const pare = t => { console.log('::error::' + t); process.exit(1) }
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
fs.writeFileSync('tempos/tempos.txt', texto); console.log('Tabela:', linhas.length, 'jogos,', Math.round(texto.length / 1024), 'KB; com id da Steam:', linhas.filter(l => l.split('|')[2]).length)
