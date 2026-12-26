// O que pode entrar numa página pública. Tudo que chega é refeito campo por campo: o que não está aqui não é guardado.
export const RESERVADO = new Set(['api', 'admin', 'painel', 'privacidade', 'termos', 'ajuda', 'sobre', 'login', 'conta', 'contato', 'suporte', 'oficial', 'playersvault', 'players-vault', 'cloudflare', 'claude', 'anthropic', 'steam', 'epic', 'gog', 'playstation', 'xbox', 'nintendo', 'favicon', 'robots', 'www', 'null', 'undefined'])
// Só imagens de sites das próprias lojas. Ninguém consegue pôr aqui uma imagem dele.
const HOSTS = [/(^|\.)steamstatic\.com$/, /^image\.api\.playstation\.com$/, /^(vulcan|gs2-sec\.ww\.prod|gmedia)\.dl\.playstation\.net$/, /(^|\.)epicgames\.com$/, /^images(-\d)?\.gog(-statics)?\.com$/, /^store-images\.(s-microsoft|microsoft)\.com$/, /^assets\.nintendo\.com$/, /^img-eshop\.cdn\.nintendo\.net$/, /(^|\.)ubistatic3-a\.akamaihd\.net$/, /^upload\.wikimedia\.org$/]
export const IMGS = 'https://*.steamstatic.com https://image.api.playstation.com https://*.dl.playstation.net https://*.epicgames.com https://images.gog.com https://*.gog-statics.com https://store-images.s-microsoft.com https://store-images.microsoft.com https://assets.nintendo.com https://img-eshop.cdn.nintendo.net https://*.akamaihd.net https://upload.wikimedia.org'
export const slug = s => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30)
export const slugBom = s => /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(s) && !RESERVADO.has(s)
const txt = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : ''
const data = v => typeof v === 'string' && /^\d{4}(-\d\d(-\d\d)?)?$/.test(v) ? v : ''
const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b ? Math.round(v) : undefined
export function img(v) { try { const u = new URL(v); return u.protocol === 'https:' && !u.port && !u.username && v.length <= 400 && HOSTS.some(h => h.test(u.hostname)) ? u.href : '' } catch { return '' } }
const FAM = ['PC', 'PlayStation', 'Nintendo', 'Xbox', 'Outro'], EST = ['zerado', 'completo', 'largado', 'jogado', 'jogando', 'pausa', 'quero']
const limpo = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null))
export function pagina(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.jogos)) return null
  const nome = txt(x.nome, 40); if (!nome) return null
  return { v: 1, nome, cor: /^#[0-9a-f]{6}$/i.test(x.cor) ? x.cor : '#6a3fc4', jogos: x.jogos.slice(0, 5000).map(g => g && typeof g === 'object' ? limpo({ n: txt(g.n, 120), c: img(g.c), f: FAM.includes(g.f) ? g.f : 'Outro', p: txt(g.p, 30), e: EST.includes(g.e) ? g.e : '', d: data(g.d), t: num(g.t, 0, 100), h: num(g.h, 1, 6e6), r: txt(g.r, 4000), x: Array.isArray(g.x) ? g.x.slice(0, 40).map(e => limpo({ n: txt(e && e.n, 80), d: data(e && e.d) })).filter(e => e.n) : undefined }) : null).filter(g => g && g.n && g.e) }
}
