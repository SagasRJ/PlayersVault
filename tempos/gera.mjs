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

const de = a => Math.floor(Date.UTC(a, 0, 1) / 1000), R = []
for (const a of [1998, 2010, 2017, 2020, 2023, 2024, 2025, 2026]) for (let o = 0; o < 1500; o += 500) { const l = await pede('games', `fields name,game_type,first_release_date,genres,themes,game_modes,total_rating_count,hypes,age_ratings.*,multiplayer_modes.*; where first_release_date >= ${de(a)} & first_release_date < ${de(a + 1)} & cover != null & (total_rating_count > 1 | hypes > 3); sort total_rating_count desc; limit 500; offset ${o};`); R.push(...l.map(x => ({ a, ...x }))); if (l.length < 500) break }
fs.writeFileSync('tempos/probe.json', JSON.stringify({ gen: await pede('genres', 'fields name; limit 100;'), tem: await pede('themes', 'fields name; limit 100;'), modo: await pede('game_modes', 'fields name; limit 50;'), org: await pede('age_rating_organizations', 'fields name; limit 50;'), cat: await pede('age_rating_categories', 'fields rating,organization; limit 200;'), R }))
