// Páginas públicas de backlog do Player's Vault. Tudo mora num banco só (Durable Object com SQLite, do plano grátis).
import { DurableObject } from 'cloudflare:workers'
import { slug, slugBom, pagina, IMGS } from './regras.js'
import { html, simples, privacidade } from './tela.js'
const MAX = 1_900_000, DIA = 864e5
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
}

const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
function H(corpo, s, nonce) {
  return new Response(corpo, { status: s, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': s === 200 ? 'public, max-age=30' : 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow', 'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: ${IMGS}; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` } })
}
async function corpo(req, max) { if (+req.headers.get('content-length') > max) return null; const b = await req.arrayBuffer(); if (b.byteLength > max) return null; try { return JSON.parse(new TextDecoder().decode(b)) } catch { return null } }

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', db = env.BANCO.get(env.BANCO.idFromName('unico')), nonce = crypto.randomUUID().replace(/-/g, '')
    const ip = (await sha(new Date().toISOString().slice(0, 10) + '|' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 24)
    try {
      if (p.startsWith('/api/')) {
        if (p === '/api/denuncia' && req.method === 'POST') { if (req.headers.get('sec-fetch-site') !== 'same-origin') return J({ erro: 'nao' }, 403); const b = await corpo(req, 5000), m = String((b && b.motivo) || '').slice(0, 500).trim(); return b && m ? J(await db.denuncia(slug(b.slug), m, ip)) : J({ erro: 'dados' }, 400) }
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
      if (p === '/') return H(simples(nonce, "Player's Vault", 'Todos os seus jogos num lugar só. Aqui ficam as páginas de backlog que cada pessoa escolheu compartilhar.', true), 200, nonce)
      if (p === '/privacidade') return H(privacidade(nonce), 200, nonce)
      const s = decodeURIComponent(p.slice(1)).toLowerCase(), r = slugBom(s) ? await db.ver(s) : null
      return r ? H(html(nonce, s, r.dados, r.em), 200, nonce) : H(simples(nonce, 'Esta página não está no ar', 'O endereço pode estar errado, ou a pessoa parou de compartilhar.'), 404, nonce)
    } catch { return p.startsWith('/api/') ? J({ erro: 'servidor' }, 500) : H(simples(nonce, 'Algo falhou', 'Tente de novo daqui a pouco.'), 500, nonce) }
  }
}
