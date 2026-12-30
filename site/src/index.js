// Páginas públicas de backlog do Player's Vault. Tudo mora num banco só (Durable Object com SQLite, do plano grátis).
import { DurableObject } from 'cloudflare:workers'
import { slug, slugBom, pagina, IMGS } from './regras.js'
import { html, simples, privacidade, baixar } from './tela.js'
const MAX = 1_900_000, PED = 1_500_000, MAXC = 12_000_000, DIA = 864e5
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))

export class Banco extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.q = (s, ...a) => ctx.storage.sql.exec(s, ...a).toArray()
    this.q('CREATE TABLE IF NOT EXISTS pag (slug TEXT PRIMARY KEY, dono TEXT UNIQUE NOT NULL, dados TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS den (id INTEGER PRIMARY KEY, slug TEXT NOT NULL, motivo TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS fora (dono TEXT PRIMARY KEY, em INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS uso (k TEXT PRIMARY KEY, n INTEGER NOT NULL, ate INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS conta (u TEXT PRIMARY KEY, a TEXT NOT NULL, kw TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS parte (u TEXT NOT NULL, p TEXT NOT NULL, rev INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (u, p))')
    this.q('CREATE TABLE IF NOT EXISTS pedaco (u TEXT NOT NULL, p TEXT NOT NULL, i INTEGER NOT NULL, b BLOB NOT NULL, PRIMARY KEY (u, p, i))')
  }
  // Freio por endereço: guarda só um resumo dele, que vale um dia e some.
  cabe(k, max) { const t = Date.now(); this.q('DELETE FROM uso WHERE ate < ?', t); const r = this.q('INSERT INTO uso VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n', k, t + DIA)[0]; return r.n <= max }
  ver(s) { const r = this.q('SELECT dados, em FROM pag WHERE slug = ?', s)[0]; return r ? { dados: r.dados, em: r.em } : null }
  livre(s, dono) { const r = this.q('SELECT dono FROM pag WHERE slug = ?', s)[0]; return !r || r.dono === dono }
  adm(dono) { const r = this.q("SELECT v FROM meta WHERE k = 'adm'")[0]; return !!r && r.v === dono }
  // A primeira página criada é a de quem cuida do site: só ela vê as denúncias e pode tirar uma página do ar.
  salvar(dono, s, dados, ip) {
    if (this.q('SELECT 1 FROM fora WHERE dono = ?', dono)[0]) return { erro: 'bloqueada' }
    const minha = this.q('SELECT slug FROM pag WHERE dono = ?', dono)[0]
    if (!this.cabe('s' + dono, 300)) return { erro: 'limite' }
    if (!minha && !this.cabe('c' + ip, 5)) return { erro: 'limite' }
    if (!this.livre(s, dono)) return { erro: 'ocupado' }
    this.ctx.storage.transactionSync(() => { this.q('DELETE FROM pag WHERE dono = ?', dono); this.q('INSERT INTO pag VALUES (?, ?, ?, ?)', s, dono, dados, Date.now()); this.q("INSERT OR IGNORE INTO meta VALUES ('adm', ?)", dono) })
    return { ok: true, slug: s, adm: this.adm(dono) }
  }
  apagar(dono) { const p = this.q('SELECT slug FROM pag WHERE dono = ?', dono)[0]; if (p) { this.q('DELETE FROM den WHERE slug = ?', p.slug); this.q('DELETE FROM pag WHERE dono = ?', dono) } return { ok: true } }
  denuncia(s, motivo, ip) { if (!this.ver(s)) return { erro: 'nao' }; if (!this.cabe('d' + ip, 5)) return { erro: 'limite' }; this.q('INSERT INTO den (slug, motivo, em) VALUES (?, ?, ?)', s, motivo, Date.now()); this.q('DELETE FROM den WHERE id NOT IN (SELECT id FROM den ORDER BY id DESC LIMIT 500)'); return { ok: true } }
  painel(dono) { if (!this.adm(dono)) return { erro: 'nao' }; return { ok: true, paginas: this.q('SELECT COUNT(*) n FROM pag')[0].n, den: this.q('SELECT id, slug, motivo, em FROM den ORDER BY id DESC LIMIT 200') } }
  resolver(dono, s, tirar) { if (!this.adm(dono)) return { erro: 'nao' }; if (tirar) { const p = this.q('SELECT dono FROM pag WHERE slug = ?', s)[0]; if (p && p.dono !== dono) { this.q('INSERT OR REPLACE INTO fora VALUES (?, ?)', p.dono, Date.now()); this.q('DELETE FROM pag WHERE slug = ?', s) } } this.q('DELETE FROM den WHERE slug = ?', s); return { ok: true } }
  // ---------- Contas: aqui só há dados fechados. Quem abre é o aparelho da pessoa, com a senha dela.
  cCria(u, a, kw, ip) { if (!this.cabe('k' + ip, 5)) return { erro: 'limite' }; if (this.q('SELECT 1 FROM conta WHERE u = ?', u)[0]) return { erro: 'existe' }; if (this.ctx.storage.sql.databaseSize > 4e9) return { erro: 'cheio' }; this.q('INSERT INTO conta VALUES (?, ?, ?, ?)', u, a, kw, Date.now()); return { ok: true } }
  cQuem(u, a) { const r = this.q('SELECT a, kw FROM conta WHERE u = ?', u)[0]; return r && r.a === a ? r : null }
  // Só as tentativas erradas contam para o freio.
  cEntra(u, a, ip) { for (const [k, m] of [['e' + ip, 40], ['v' + u, 2000]]) { const x = this.q('SELECT n FROM uso WHERE k = ? AND ate > ?', k, Date.now())[0]; if (x && x.n >= m) return { erro: 'limite' } } const r = this.cQuem(u, a); if (!r) { this.cabe('e' + ip, 40); this.cabe('v' + u, 2000); return { erro: 'senha' } } return { kw: r.kw } }
  cLe(u, a, p, rev, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; const x = this.q('SELECT rev, n FROM parte WHERE u = ? AND p = ?', u, p)[0]; if (!x) return { rev: 0 }; if (x.rev === rev) return { rev }; return { rev: x.rev, b: this.q('SELECT b FROM pedaco WHERE u = ? AND p = ? ORDER BY i', u, p).map(y => y.b) } }
  cPoe(u, a, p, rev, b, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; if (!this.cabe('g' + u, 3000)) return { erro: 'limite' }; const x = this.q('SELECT rev FROM parte WHERE u = ? AND p = ?', u, p)[0], at = x ? x.rev : 0; if (rev !== -1 && rev !== at) return { erro: 'mudou' }
    this.ctx.storage.transactionSync(() => { this.q('DELETE FROM pedaco WHERE u = ? AND p = ?', u, p); for (let i = 0, k = 0; i < b.byteLength; i += PED) this.q('INSERT INTO pedaco VALUES (?, ?, ?, ?)', u, p, k++, b.slice(i, i + PED)); this.q('INSERT OR REPLACE INTO parte VALUES (?, ?, ?, ?)', u, p, at + 1, b.byteLength) }); return { rev: at + 1 } }
  cSenha(u, a, na, kw, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; this.q('UPDATE conta SET a = ?, kw = ? WHERE u = ?', na, kw, u); return { ok: true } }
  cTira(u, a, p, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; for (const t of ['pedaco', 'parte']) this.q('DELETE FROM ' + t + ' WHERE u = ? AND p = ?', u, p); return { ok: true } }
  cApaga(u, a, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; for (const t of ['pedaco', 'parte', 'conta']) this.q('DELETE FROM ' + t + ' WHERE u = ?', u); return { ok: true } }
}

const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
function H(corpo, s, nonce) {
  return new Response(corpo, { status: s, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': s === 200 ? 'public, max-age=30' : 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow', 'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: ${IMGS}; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` } })
}
async function corpo(req, max) { if (+req.headers.get('content-length') > max) return null; const b = await req.arrayBuffer(); if (b.byteLength > max) return null; try { return JSON.parse(new TextDecoder().decode(b)) } catch { return null } }

const HEX = /^[a-f0-9]{64}$/, ST = { senha: 401, limite: 429, mudou: 409, existe: 409.1 }
const RC = r => J(r, r.erro === 'existe' ? 400 : r.erro ? Math.floor(ST[r.erro] || 400) : 200)
// A mesma conta vale no Quick Save, que mora em outro endereço. Pode ser aberto a qualquer origem: não há cookie, e sem o nome e a prova da senha nada responde.
const deFora = r => { r = new Response(r.body, r); for (const [k, v] of [['access-control-allow-origin', '*'], ['access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS'], ['access-control-allow-headers', 'authorization, content-type, x-rev'], ['access-control-expose-headers', 'x-rev'], ['access-control-max-age', '86400']]) r.headers.set(k, v); return r }
// Partes: b e w são do Player's Vault; q é do Quick Save. Um nunca mexe na parte do outro.
async function conta(req, p, url, ip, db) {
  if (p === '/api/conta/cria' || p === '/api/conta/entra') { if (req.method !== 'POST') return J({ erro: 'nao' }, 405); const b = await corpo(req, 2000), nome = b && slug(b.u); if (!b || !slugBom(nome) || nome !== b.u) return J({ erro: 'nome' }, 400); if (!HEX.test(b.a)) return J({ erro: 'senha' }, 400); const a = await sha(b.a); if (p.endsWith('entra')) return RC(await db.cEntra(nome, a, ip)); if (typeof b.kw !== 'string' || b.kw.length > 200) return J({ erro: 'dados' }, 400); return RC(await db.cCria(nome, a, b.kw, ip)) }
  const k = /^Perfil ([a-z0-9-]{3,30}):([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!k) return J({ erro: 'senha' }, 401); const nome = k[1], a = await sha(k[2]), d = /^\/api\/conta\/dados\/([bwq])$/.exec(p)
  if (d && req.method === 'GET') { const r = await db.cLe(nome, a, d[1], +url.searchParams.get('rev') || 0, ip); return r.b ? new Response(new Blob(r.b), { headers: { 'content-type': 'application/octet-stream', 'x-rev': String(r.rev), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : RC(r) }
  if (d && req.method === 'PUT') { if (+req.headers.get('content-length') > MAXC) return J({ erro: 'grande' }, 413); const b = await req.arrayBuffer(); if (!b.byteLength) return J({ erro: 'dados' }, 400); if (b.byteLength > MAXC) return J({ erro: 'grande' }, 413); return RC(await db.cPoe(nome, a, d[1], Number(req.headers.get('x-rev')) || 0, b, ip)) }
  if (d && req.method === 'DELETE') return RC(await db.cTira(nome, a, d[1], ip))
  if (p === '/api/conta/senha' && req.method === 'POST') { const b = await corpo(req, 2000); return b && HEX.test(b.a) && typeof b.kw === 'string' && b.kw.length <= 200 ? RC(await db.cSenha(nome, a, await sha(b.a), b.kw, ip)) : J({ erro: 'dados' }, 400) }
  if (p === '/api/conta' && req.method === 'DELETE') return RC(await db.cApaga(nome, a, ip)); return J({ erro: 'nao' }, 404)
}
// Número e capa na Steam de um jogo escrito à mão no site. Só vale nome igual. A resposta fica guardada na borda por um mês.
const lisa = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[™®©]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
async function jogo(url, ip, db) {
  const n = (url.searchParams.get('n') || '').trim().slice(0, 120); if (lisa(n).length < 2) return J({}); const chave = new Request('https://jogo.interno/' + encodeURIComponent(lisa(n))), c = globalThis.caches && caches.default, g = c && await c.match(chave); if (g) return g; if (!await db.cabe('j' + ip, 400)) return J({ erro: 'limite' }, 429)
  let r = {}; try { const q = await (await fetch('https://store.steampowered.com/api/storesearch/?l=english&cc=BR&term=' + encodeURIComponent(n), { signal: AbortSignal.timeout(8000) })).json(), x = (q.items || []).find(i => i.type === 'app' && lisa(i.name) === lisa(n)); if (x) { const a = await (await fetch('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids: [{ appid: x.id }], context: { language: 'english', country_code: 'BR' }, data_request: { include_assets: true } })), { signal: AbortSignal.timeout(8000) })).json(), s = ((a.response || {}).store_items || [])[0] || {}, t = s.assets || {}, v = t.library_capsule && t.asset_url_format ? 'https://shared.cloudflare.steamstatic.com/store_item_assets/' + t.asset_url_format.replace('${FILENAME}', t.library_capsule) : ''; r = { id: x.id, u: v } } } catch { return J({}) }
  const z = new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=2592000', 'x-content-type-options': 'nosniff' } }); if (c) await c.put(chave, z.clone()); return z
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', db = env.BANCO.get(env.BANCO.idFromName('unico')), nonce = crypto.randomUUID().replace(/-/g, '')
    const ip = (await sha(new Date().toISOString().slice(0, 10) + '|' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 24)
    try {
      if (p.startsWith('/api/')) {
        if (p === '/api/denuncia' && req.method === 'POST') { if (req.headers.get('sec-fetch-site') !== 'same-origin') return J({ erro: 'nao' }, 403); const b = await corpo(req, 5000), m = String((b && b.motivo) || '').slice(0, 500).trim(); return b && m ? J(await db.denuncia(slug(b.slug), m, ip)) : J({ erro: 'dados' }, 400) }
        if (p === '/api/jogo' && req.method === 'GET') return await jogo(u, ip, db)
        if (p === '/api/conta' || p.startsWith('/api/conta/')) return deFora(req.method === 'OPTIONS' ? new Response(null, { status: 204 }) : await conta(req, p, u, ip, db))
        // O resto é só do programa: a chave secreta fica no PC da pessoa e aqui só existe o resumo dela.
        const k = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!k) return J({ erro: 'chave' }, 401); const dono = await sha(k[1])
        if (p === '/api/pagina' && req.method === 'PUT') { const b = await corpo(req, MAX), d = pagina(b), s = slug(b && b.slug); if (!d) return J({ erro: 'dados' }, 400); if (!slugBom(s)) return J({ erro: 'nome' }, 400); const t = JSON.stringify(d); if (t.length > MAX) return J({ erro: 'grande' }, 413); return J(await db.salvar(dono, s, t, ip)) }
        if (p === '/api/pagina' && req.method === 'DELETE') return J(await db.apagar(dono))
        if (p === '/api/livre' && req.method === 'GET') { const s = slug(u.searchParams.get('slug')); return J({ slug: s, livre: slugBom(s) && await db.livre(s, dono) }) }
        if (p === '/api/painel' && req.method === 'GET') return J(await db.painel(dono))
        if (p === '/api/painel' && req.method === 'POST') { const b = await corpo(req, 1000); return J(b ? await db.resolver(dono, slug(b.slug), b.tirar === true) : { erro: 'dados' }) }
        return J({ erro: 'nao' }, 404)
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405 })
      if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n')
      if (p === '/favicon.ico') return new Response(null, { status: 204 })
      if (p === '/') return H(simples(nonce, "Player's Vault", 'Todos os seus jogos num lugar só. Use aqui no navegador, também no celular, ou baixe o programa para Windows, que lê as suas lojas sozinho.', true), 200, nonce)
      if (p === '/baixar') return H(baixar(nonce), 200, nonce)
      if (p === '/privacidade') return H(privacidade(nonce), 200, nonce)
      const s = decodeURIComponent(p.slice(1)).toLowerCase(), r = slugBom(s) ? await db.ver(s) : null
      return r ? H(html(nonce, s, r.dados, r.em), 200, nonce) : H(simples(nonce, 'Esta página não está no ar', 'O endereço pode estar errado, ou a pessoa parou de compartilhar.'), 404, nonce)
    } catch { return p.startsWith('/api/') ? J({ erro: 'servidor' }, 500) : H(simples(nonce, 'Algo falhou', 'Tente de novo daqui a pouco.'), 500, nonce) }
  }
}
