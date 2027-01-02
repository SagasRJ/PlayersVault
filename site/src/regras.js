// O que pode entrar numa página pública. Tudo que chega é refeito campo por campo: o que não está aqui não é guardado.
export const RESERVADO = new Set(['api', 'app', 'baixar', 'download', 'entrar', 'admin', 'painel', 'privacidade', 'termos', 'ajuda', 'sobre', 'login', 'conta', 'contato', 'suporte', 'oficial', 'playersvault', 'players-vault', 'cloudflare', 'claude', 'anthropic', 'steam', 'epic', 'gog', 'playstation', 'xbox', 'nintendo', 'favicon', 'robots', 'www', 'null', 'undefined'])
// Só imagens de sites das próprias lojas. Ninguém consegue pôr aqui uma imagem dele.
const HOSTS = [/(^|\.)steamstatic\.com$/, /^image\.api\.playstation\.com$/, /^(vulcan|apollo\d*|gs2-sec\.ww\.prod|gmedia)\.dl\.playstation\.net$/, /(^|\.)epicgames\.com$/, /^images(-\d)?\.gog(-statics)?\.com$/, /^store-images\.(s-microsoft|microsoft)\.com$/, /^assets\.nintendo\.com$/, /^img-eshop\.cdn\.nintendo\.net$/, /(^|\.)ubistatic3-a\.akamaihd\.net$/, /^(upload|thumb)\.wikimedia\.org$/, /^www\.nintendo\.com$/, /^thumbnails\.libretro\.com$/, /^images\.igdb\.com$/]
export const IMGS = 'https://*.steamstatic.com https://image.api.playstation.com https://*.dl.playstation.net https://*.epicgames.com https://images.gog.com https://*.gog-statics.com https://store-images.s-microsoft.com https://store-images.microsoft.com https://assets.nintendo.com https://img-eshop.cdn.nintendo.net https://*.akamaihd.net https://upload.wikimedia.org https://thumb.wikimedia.org https://www.nintendo.com https://thumbnails.libretro.com https://images.igdb.com'
export const slug = s => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30)
export const slugBom = s => /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(s) && !RESERVADO.has(s)
const txt = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : ''
const data = v => typeof v === 'string' && /^\d{4}(-\d\d(-\d\d)?)?$/.test(v) ? v : ''
const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b ? Math.round(v) : undefined
export function img(v) { try { const u = new URL(v); return u.protocol === 'https:' && !u.port && !u.username && v.length <= 400 && HOSTS.some(h => h.test(u.hostname)) ? u.href : '' } catch { return '' } }
const FAM = ['PC', 'PlayStation', 'Nintendo', 'Xbox', 'Outro'], EST = ['zerado', 'completo', 'largado', 'jogado', 'jogando', 'pausa', 'quero', 'aberto']
const limpo = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null))
// O visual que a pessoa usa no programa: só cores, letras de uma lista conhecida e o tamanho dos cantos.
export const LETRAS = ['Saira Stencil One', 'Barlow', 'Lilita One', 'Nunito', 'Figtree', 'Big Shoulders Display', 'Zilla Slab', 'Alfa Slab One', 'Chakra Petch', 'Press Start 2P', 'Pixelify Sans', 'Pirata One', 'IM Fell English', 'Share Tech Mono', 'Permanent Marker', 'Archivo', 'Bricolage Grotesque', 'VT323', 'Sora', 'Instrument Sans', 'Outfit', 'Rubik', 'Bowlby One']
export const CORES = ['fundo', 'papel', 'campo', 'tinta', 'fraca', 'risco', 'acao', 'acaot'], PADRAO = { fundo: '#0b0b0a', papel: '#1a1a18', campo: '#262624', tinta: '#f6f4ea', fraca: '#b9b6a6', risco: '#3a3a35', acao: '#ffe100', acaot: '#141400', lt: 'Saira Stencil One', lb: 'Barlow', r: 6, l: 'refugio' }
export function tema(x) {
  if (!x || typeof x !== 'object') return undefined; const r = {}; for (const c of CORES) { if (!/^#[0-9a-f]{6}$/i.test(x[c])) return undefined; r[c] = x[c].toLowerCase() }
  r.lt = LETRAS.includes(x.lt) ? x.lt : 'Barlow'; r.lb = LETRAS.includes(x.lb) ? x.lb : 'Barlow'; r.r = num(x.r, 0, 24) ?? 6; if (x.l === 'refugio') r.l = 'refugio'; return r
}
const ID = /^[a-z0-9]{4,24}$/
// Listas públicas. Só chegam aqui as que a pessoa marcou como públicas.
const PREMIOS = ['jogo', 'hist', 'arte', 'musica', 'multi', 'acao', 'avent', 'rpg', 'luta', 'fam', 'sim', 'esp'], premios = p => { const r = {}; if (p && typeof p === 'object') for (const k of PREMIOS) { const i = p[k], o = i && typeof i === 'object' && limpo({ n: txt(i.n, 120), a: num(i.a, 1950, 2100), c: img(i.c), t: txt(i.t, 300), p: txt(i.p, 160) }); if (o && o.n) r[k] = o } return Object.keys(r).length ? r : undefined }
// Tudo o que há numa lista: a ordem e os prêmios do Jogo do ano.
export const daLista = l => [...l.itens, ...Object.values(l.pr || {})]
// Tier list: até 10 níveis com nome e cor; cada jogo diz em v o nível dele.
const NV = /^[a-z0-9]{1,12}$/, niveis = l => (Array.isArray(l) ? l : []).slice(0, 10).map(x => x && NV.test(x.id) ? { id: x.id, n: txt(x.n, 40) || '?', c: /^#[0-9a-f]{6}$/i.test(x.c) ? x.c : '#b8bcc6' } : null).filter(Boolean)
export const listas = l => (Array.isArray(l) ? l : []).slice(0, 100).map(x => x && typeof x === 'object' && ID.test(x.id) ? limpo({ id: x.id, nome: txt(x.nome, 80), desc: txt(x.desc, 1000), tipo: ['livre', 'ordem', 'goty', 'tier'].includes(x.tipo) ? x.tipo : 'livre', ano: x.tipo === 'goty' ? num(x.ano, 1950, 2100) : undefined, em: num(x.em, 1e12, 1e13), pr: x.tipo === 'goty' ? premios(x.pr) : undefined, nv: x.tipo === 'tier' ? niveis(x.nv) : undefined, inv: ['ordem', 'goty'].includes(x.tipo) && x.inv === true ? true : undefined, itens: (Array.isArray(x.itens) ? x.itens : []).slice(0, 500).map(i => limpo({ n: txt(i && i.n, 120), a: num(i && i.a, 1950, 2100), c: img(i && i.c), t: txt(i && i.t, 300), v: x.tipo === 'tier' && NV.test(i && i.v) ? i.v : undefined, p: txt(i && i.p, 160) })).filter(i => i.n) }) : null).filter(x => x && x.nome)
// O perfil de quem usa a conta: a mesma página do backlog, mais as listas. A foto só pode ser um dos desenhos do programa.
export function perfil(x) { const p = pagina(x); return p && { ...p, foto: /^g:[a-z0-9]{1,20}$/i.test(x.foto) ? x.foto : '', ops: txt(x.ops, 200), listas: listas(x.listas) } }
// Lista "só com o link": uma página só dela, sem nada de quem fez.
export const CHAVEL = /^[a-z0-9]{24}$/
export function avulsa(x) { const l = x && listas([x.l])[0]; return l && { v: 1, so: 1, nome: l.nome, tema: tema(x.tema), cor: '#6a3fc4', jogos: [], listas: [l] } }
export function pagina(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.jogos)) return null
  const nome = txt(x.nome, 40); if (!nome) return null
  return { v: 1, nome, tema: tema(x.tema), cor: /^#[0-9a-f]{6}$/i.test(x.cor) ? x.cor : '#6a3fc4', jogos: x.jogos.slice(0, 5000).map(g => g && typeof g === 'object' ? limpo({ n: txt(g.n, 120), c: img(g.c), f: FAM.includes(g.f) ? g.f : 'Outro', p: txt(g.p, 30), e: EST.includes(g.e) ? g.e : '', d: data(g.d), i: data(g.i), ie: g.ie === 1 && g.i ? 1 : undefined, k: ['onl', 'sim'].includes(g.k) ? g.k : undefined, t: num(g.t, 0, 100), h: num(g.h, 1, 6e6), r: txt(g.r, 4000), x: Array.isArray(g.x) ? g.x.slice(0, 40).map(e => limpo({ n: txt(e && e.n, 80), d: data(e && e.d), c: img(e && e.c), t: num(e && e.t, 0, 100), r: txt(e && e.r, 4000) })).filter(e => e.n) : undefined }) : null).filter(g => g && g.n && g.e) }
}
