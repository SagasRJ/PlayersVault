// Busca de jogos que não estão na biblioteca, para o Backlog: Steam, PlayStation, Nintendo e Wikipédia (que cobre os antigos).
const net = { fetch: (u, o) => fetch(u, { ...o, headers: { 'user-agent': 'PlayersVault/1.0 (https://playersvault.sagasrj.workers.dev)' } }) }, N = require('./nucleo.cjs'), A = require('./achar.cjs')
const pega = async u => { const r = await net.fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(String(r.status)); return r.json() }
const LIXO = /soundtrack|\bost\b|artbook|\bdemo\b|\bdlc\b|season pass|\bupgrade\b|playtest|trilha sonora|wallpaper|\bpack\b|\bpacote\b|membership|assinatura|digital guide|strategy guide|\bbundle\b|\bconjunto\b/i
const plano = t => N.limpa(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const NIN = { 'Nintendo Switch': 'Switch', 'Nintendo Switch 2': 'Switch 2', 'Wii U': 'Wii U', Wii: 'Wii', 'Nintendo GameCube': 'GameCube', 'Nintendo 64': 'Nintendo 64', 'Super Nintendo Entertainment System': 'Super Nintendo', 'Super Nintendo': 'Super Nintendo', 'Nintendo Entertainment System': 'Nintendinho', 'Nintendo 3DS': 'Nintendo 3DS', 'New Nintendo 3DS': 'Nintendo 3DS', 'Nintendo DS': 'Nintendo DS', 'Nintendo DSi': 'Nintendo DS', 'Game Boy Advance': 'Game Boy', 'Game Boy Color': 'Game Boy', 'Game Boy': 'Game Boy' }
const ano = s => { const a = +(/(19[5-9]\d|20\d\d)/.exec(s || '') || [])[1]; return a || 0 }
const FONTES = {
  steam: async q => ((await pega('https://store.steampowered.com/api/storesearch/?l=brazilian&cc=BR&term=' + encodeURIComponent(q))).items || []).filter(i => i.type === 'app').map(i => ({ n: i.name, c: ['PC'], img: i.tiny_image, largo: 1 })),
  ps: async q => ((await pega('https://store.playstation.com/store/api/chihiro/00_09_000/tumbler/BR/pt/999/' + encodeURIComponent(q) + '?suggested_size=8&mode=game')).links || []).filter(x => x.top_category === 'downloadable_game').map(x => ({ n: x.name, c: [...new Set((x.playable_platform || []).map(p => (/PS[2345]|Vita/i.exec(p) || [''])[0].replace(/vita/i, 'PS Vita')).filter(Boolean))], ano: ano(x.release_date), img: ((x.images || []).find(i => i.type === 10) || (x.images || [])[0] || {}).url })),
  nintendo: async q => (((await pega('https://searching.nintendo-europe.com/en/select?fq=type:GAME&rows=14&start=0&wt=json&fl=title,image_url,image_url_sq_s,system_names_txt,dates_released_dts&q=' + encodeURIComponent(q.replace(/[+\-!(){}[\]^"~*?:\\/&|]/g, ' ')))).response || {}).docs || []).map(d => ({ n: d.title, c: [...new Set((d.system_names_txt || []).map(s => NIN[s]).filter(Boolean))], ano: Math.min(...(d.dates_released_dts || []).map(ano).filter(Boolean), 9999) % 9999, img: d.image_url_sq_s || d.image_url })).filter(x => x.c.length),
  wiki: async q => Object.values(((await pega('https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=14&gsrsearch=' + encodeURIComponent(q + ' video game') + '&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=300&pilicense=any')).query || {}).pages || {}).sort((a, b) => a.index - b.index).filter(p => /\bgame\b|video game/i.test(p.description || '') && !/series|franchise|developer|publisher|company|character|film|soundtrack|list of|console|genre|designer|composer|engine|expansion/i.test(p.description) && !/^List of/i.test(p.title)).map(p => ({ n: p.title.replace(/\s*\((?:\d{4} )?(?:video )?game\)$/i, ''), c: [], ano: ano(p.title.match(/\(\d{4}/) ? p.title.slice(p.title.lastIndexOf('(')) : p.description), img: p.thumbnail && p.thumbnail.source, wiki: 1 }))
}
// Junta o mesmo jogo vindo de lugares diferentes; anos distantes com o mesmo nome (original e remake) ficam separados.
function junta(q, listas) {
  const pal = plano(q).split(' ').filter(Boolean), r = []
  for (const x of listas.flat()) {
    const n = N.limpa(x.n || ''); if (!n || ((LIXO.test(n) || N.eDemo(n) || N.ePerfil(n)) && !LIXO.test(q))) continue; const p = plano(n), certas = pal.filter(w => p.includes(w)).length; if (certas < pal.length) continue
    const k = N.chave(n), v = r.find(y => y.k === k && (!y.ano || !x.ano || Math.abs(y.ano - x.ano) <= 2)); const img = /^https:/.test(x.img || '') ? x.img : ''
    if (v) { for (const c of x.c) if (!v.c.includes(c)) v.c.push(c); if (x.wiki && x.ano) v.ano = x.ano; else v.ano = v.ano && x.ano ? Math.min(v.ano, x.ano) : v.ano || x.ano || 0; if (img && (!v.img || (v.largo && !x.largo))) { v.img = img; v.largo = x.largo } }
    else r.push({ k, n, c: [...x.c], ano: x.ano || 0, img, largo: x.largo, i: r.length, p })
  }
  const alvo = pal.join(' '), peso = x => x.p === alvo ? 0 : x.p.startsWith(alvo) ? 1 : 2
  return r.sort((a, b) => peso(a) - peso(b) || a.i - b.i).slice(0, 30).map(({ n, c, ano, img }) => ({ n, c, ano: ano || undefined, img: img || undefined }))
}
async function procura(q) {
  q = N.limpa(String(q || '')).slice(0, 80); if (q.length < 2) return { l: [], falhou: 0 }
  const r = await Promise.allSettled(Object.values(FONTES).map(f => f(A.apelido(q) || q))), bons = r.filter(x => x.status === 'fulfilled').map(x => x.value); return { l: junta(q, bons), falhou: r.length - bons.length }
}
module.exports = { procura, _junta: junta, _FONTES: FONTES }
