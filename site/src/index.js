// Páginas públicas de backlog do Player's Vault. Tudo mora num banco só (Durable Object com SQLite, do plano grátis).
import { DurableObject } from 'cloudflare:workers'
import Fora from './app/fora.cjs'
import { slug, slugBom, pagina, perfil, avulsa, CHAVEL, IMGS, daLista, img } from './regras.js'
import { html, simples, privacidade, baixar } from './tela.js'
import { ligado, email, meio, limpaC, sorteia, lacra, deslacra, manda, acorda } from './recupera.js'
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
    this.q('CREATE TABLE IF NOT EXISTS perfil (u TEXT PRIMARY KEY, nome TEXT NOT NULL, busca TEXT NOT NULL, foto TEXT NOT NULL, cor TEXT NOT NULL, aprova INTEGER NOT NULL, dados TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS segue (de TEXT NOT NULL, para TEXT NOT NULL, ok INTEGER NOT NULL, em INTEGER NOT NULL, PRIMARY KEY (de, para))')
    this.q('CREATE INDEX IF NOT EXISTS segue_para ON segue (para)')
    this.q('CREATE TABLE IF NOT EXISTS bloq (u TEXT NOT NULL, quem TEXT NOT NULL, PRIMARY KEY (u, quem))')
    this.q('CREATE TABLE IF NOT EXISTS ativ (id INTEGER PRIMARY KEY, u TEXT NOT NULL, t TEXT NOT NULL, n TEXT NOT NULL, d TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE INDEX IF NOT EXISTS ativ_u ON ativ (u, id)')
    this.q('CREATE TABLE IF NOT EXISTS avulsa (k TEXT PRIMARY KEY, u TEXT NOT NULL, dados TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE INDEX IF NOT EXISTS avulsa_u ON avulsa (u)')
    this.q('CREATE TABLE IF NOT EXISTS recup (u TEXT PRIMARY KEY, e TEXT NOT NULL, mostra TEXT NOT NULL, dk TEXT NOT NULL, em INTEGER NOT NULL)')
    this.q('CREATE INDEX IF NOT EXISTS recup_e ON recup (e)')
    this.q('CREATE TABLE IF NOT EXISTS codigo (k TEXT PRIMARY KEY, c TEXT NOT NULL, x TEXT NOT NULL, n INTEGER NOT NULL, ate INTEGER NOT NULL)')
    this.q('CREATE TABLE IF NOT EXISTS pedaco (u TEXT NOT NULL, p TEXT NOT NULL, i INTEGER NOT NULL, b BLOB NOT NULL, PRIMARY KEY (u, p, i))')
  }
  // Freio por endereço: guarda só um resumo dele, que vale um dia e some.
  cabe(k, max) { const t = Date.now(); this.q('DELETE FROM uso WHERE ate < ?', t); const r = this.q('INSERT INTO uso VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n', k, t + DIA)[0]; return r.n <= max }
  ver(s) { const r = this.q('SELECT dados, em FROM pag WHERE slug = ?', s)[0]; return r ? { dados: r.dados, em: r.em } : null }
  verL(k) { const r = this.q('SELECT dados, em FROM avulsa WHERE k = ?', k)[0]; return r ? { dados: r.dados, em: r.em } : null }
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
  denuncia(s, motivo, ip) { if (s.startsWith('l/') ? !this.verL(s.slice(2)) : s.startsWith('u/') ? !this.q('SELECT 1 FROM perfil WHERE u = ?', s.slice(2))[0] : !this.ver(s)) return { erro: 'nao' }; if (!this.cabe('d' + ip, 5)) return { erro: 'limite' }; this.q('INSERT INTO den (slug, motivo, em) VALUES (?, ?, ?)', s, motivo, Date.now()); this.q('DELETE FROM den WHERE id NOT IN (SELECT id FROM den ORDER BY id DESC LIMIT 500)'); return { ok: true } }
  painel(dono) { if (!this.adm(dono)) return { erro: 'nao' }; return { ok: true, paginas: this.q('SELECT COUNT(*) n FROM pag')[0].n, den: this.q('SELECT id, slug, motivo, em FROM den ORDER BY id DESC LIMIT 200') } }
  resolver(dono, s, tirar) { if (!this.adm(dono)) return { erro: 'nao' }; if (tirar && s.startsWith('l/')) { this.q('INSERT OR REPLACE INTO fora VALUES (?, ?)', s, Date.now()); this.q('DELETE FROM avulsa WHERE k = ?', s.slice(2)) } else if (tirar && s.startsWith('u/')) { this.q('INSERT OR REPLACE INTO fora VALUES (?, ?)', s, Date.now()); this.q('DELETE FROM perfil WHERE u = ?', s.slice(2)); this.q('DELETE FROM ativ WHERE u = ?', s.slice(2)) } else if (tirar) { const p = this.q('SELECT dono FROM pag WHERE slug = ?', s)[0]; if (p && p.dono !== dono) { this.q('INSERT OR REPLACE INTO fora VALUES (?, ?)', p.dono, Date.now()); this.q('DELETE FROM pag WHERE slug = ?', s) } } this.q('DELETE FROM den WHERE slug = ?', s); return { ok: true } }
  // ---------- Contas: aqui só há dados fechados. Quem abre é o aparelho da pessoa, com a senha dela.
  cCria(u, a, kw, ip) { if (!this.cabe('k' + ip, 5)) return { erro: 'limite' }; if (this.q('SELECT 1 FROM conta WHERE u = ?', u)[0]) return { erro: 'existe' }; if (this.ctx.storage.sql.databaseSize > 4e9) return { erro: 'cheio' }; this.q('INSERT INTO conta VALUES (?, ?, ?, ?)', u, a, kw, Date.now()); return { ok: true } }
  cQuem(u, a) { const r = this.q('SELECT a, kw FROM conta WHERE u = ?', u)[0]; return r && r.a === a ? r : null }
  // Só as tentativas erradas contam para o freio.
  cEntra(u, a, ip) { for (const [k, m] of [['e' + ip, 40], ['v' + u, 2000]]) { const x = this.q('SELECT n FROM uso WHERE k = ? AND ate > ?', k, Date.now())[0]; if (x && x.n >= m) return { erro: 'limite' } } const r = this.cQuem(u, a); if (!r) { this.cabe('e' + ip, 40); this.cabe('v' + u, 2000); return { erro: 'senha' } } return { kw: r.kw } }
  cLe(u, a, p, rev, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; const x = this.q('SELECT rev, n FROM parte WHERE u = ? AND p = ?', u, p)[0]; if (!x) return { rev: 0 }; if (x.rev === rev) return { rev }; return { rev: x.rev, b: this.q('SELECT b FROM pedaco WHERE u = ? AND p = ? ORDER BY i', u, p).map(y => y.b) } }
  cPoe(u, a, p, rev, b, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; if (!this.cabe('g' + u, 3000)) return { erro: 'limite' }; const x = this.q('SELECT rev FROM parte WHERE u = ? AND p = ?', u, p)[0], at = x ? x.rev : 0; if (rev !== -1 && rev !== at) return { erro: 'mudou' }
    this.ctx.storage.transactionSync(() => { this.q('DELETE FROM pedaco WHERE u = ? AND p = ?', u, p); for (let i = 0, k = 0; i < b.byteLength; i += PED) this.q('INSERT INTO pedaco VALUES (?, ?, ?, ?)', u, p, k++, b.slice(i, i + PED)); this.q('INSERT OR REPLACE INTO parte VALUES (?, ?, ?, ?)', u, p, at + 1, b.byteLength) }); return { rev: at + 1 } }
  cSenha(u, a, na, kw, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; this.q('UPDATE conta SET a = ?, kw = ? WHERE u = ?', na, kw, u); return { ok: true } }
  // ---------- Recuperar por e-mail. O endereço não fica escrito: só um resumo dele, para achar a conta, e o começo, para a pessoa reconhecer.
  cofre() { const r = this.q("SELECT v FROM meta WHERE k = 'cofre'")[0]; if (r) return r.v; const v = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))); this.q("INSERT INTO meta VALUES ('cofre', ?)", v); return v }
  resumo(t) { return sha(this.cofre() + '|' + t) }
  async poeCodigo(k, x) { const c = sorteia(), h = await this.resumo(k + '|' + c); this.q('DELETE FROM codigo WHERE ate < ?', Date.now()); this.q('INSERT OR REPLACE INTO codigo VALUES (?, ?, ?, 0, ?)', k, h, x, Date.now() + 9e5); return c }
  // Cinco tentativas por código; cada uma conta antes de conferir.
  async vale(k, c) { const h = await this.resumo(k + '|' + c), r = this.q('UPDATE codigo SET n = n + 1 WHERE k = ? AND ate > ? RETURNING c, x, n', k, Date.now())[0]; return r && r.n <= 5 && r.c === h ? r : null }
  podeMandar(ip, h) { return this.cabe('m' + ip, 20) && this.cabe('n' + h, 8) && this.cabe('mail', 280) }
  eVe(u, a, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; const x = this.q('SELECT mostra FROM recup WHERE u = ?', u)[0]; return { e: x ? x.mostra : '' } }
  async ePede(u, a, e, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; const h = await this.resumo(e); if (!this.podeMandar(ip, h)) return { erro: 'limite' }; return { c: await this.poeCodigo('c/' + u, h + '|' + meio(e)) } }
  async eConfirma(u, a, c, dk, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; const x = await this.vale('c/' + u, c); if (!x) return { erro: 'codigo' }; const d = await lacra(this.cofre(), u, dk), [h, m] = x.x.split('|'); if (!this.cQuem(u, a)) return { erro: 'senha' }
    if (this.q('SELECT COUNT(*) n FROM recup WHERE e = ? AND u <> ?', h, u)[0].n >= 5) return { erro: 'muitas' }; this.q('DELETE FROM codigo WHERE k = ?', 'c/' + u); this.q('INSERT OR REPLACE INTO recup VALUES (?, ?, ?, ?, ?)', u, h, m, d, Date.now()); return { e: m } }
  eTira(u, a, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; this.q('DELETE FROM recup WHERE u = ?', u); return { ok: true } }
  // Não diz se o e-mail tem conta: quem pergunta pode não ser o dono dele.
  async rPede(e, ip) { const h = await this.resumo(e); if (!this.cabe('m' + ip, 20)) return { erro: 'limite' }; const l = this.q('SELECT u FROM recup WHERE e = ? ORDER BY em', h).map(x => x.u); if (!l.length || !this.cabe('n' + h, 8) || !this.cabe('mail', 280)) return {}; return { c: await this.poeCodigo('r/' + h, ''), l } }
  async rVe(e, c, ip) { if (!this.cabe('t' + ip, 60)) return { erro: 'limite' }; const h = await this.resumo(e); if (!await this.vale('r/' + h, c)) return { erro: 'codigo' }; const l = []; for (const x of this.q('SELECT u, dk FROM recup WHERE e = ? ORDER BY em', h)) l.push({ u: x.u, dk: await deslacra(this.cofre(), x.u, x.dk) }); return { l } }
  async rTroca(e, c, u, a, kw, ip) { if (!this.cabe('t' + ip, 60)) return { erro: 'limite' }; const h = await this.resumo(e); if (!await this.vale('r/' + h, c)) return { erro: 'codigo' }; if (!this.q('SELECT 1 FROM recup WHERE e = ? AND u = ?', h, u)[0]) return { erro: 'codigo' }; this.q('DELETE FROM codigo WHERE k = ?', 'r/' + h); this.q('UPDATE conta SET a = ?, kw = ? WHERE u = ?', a, kw, u); this.q('DELETE FROM uso WHERE k = ?', 'v' + u); return { ok: true } }
  cTira(u, a, p, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; for (const t of ['pedaco', 'parte']) this.q('DELETE FROM ' + t + ' WHERE u = ? AND p = ?', u, p); return { ok: true } }
  cApaga(u, a, ip) { const r = this.cEntra(u, a, ip); if (r.erro) return r; for (const y of this.q('SELECT k FROM avulsa WHERE u = ?', u)) this.q('DELETE FROM den WHERE slug = ?', 'l/' + y.k); for (const t of ['pedaco', 'parte', 'conta', 'perfil', 'ativ', 'bloq', 'avulsa', 'recup']) this.q('DELETE FROM ' + t + ' WHERE u = ?', u); this.q('DELETE FROM bloq WHERE quem = ?', u); this.q('DELETE FROM codigo WHERE k = ?', 'c/' + u); this.q('DELETE FROM segue WHERE de = ? OR para = ?', u, u); this.q('DELETE FROM den WHERE slug = ?', 'u/' + u); return { ok: true } }
  // ---------- Pessoas: seguir, listas públicas e novidades. Só existe para quem liga o perfil público, e só com o que ela marcou.
  cartao(u) { const r = this.q('SELECT nome, foto, cor FROM perfil WHERE u = ?', u)[0]; return r ? { u, nome: r.nome, foto: r.foto, cor: r.cor } : { u, sem: 1 } }
  bloqueados(a, b) { return !!this.q('SELECT 1 FROM bloq WHERE (u = ? AND quem = ?) OR (u = ? AND quem = ?)', a, b, b, a)[0] }
  // quem = '' é um visitante sem conta, na página da internet.
  sPerfil(u, quem) { const r = this.q('SELECT * FROM perfil WHERE u = ?', u)[0]; if (!r || quem && this.bloqueados(u, quem)) return { erro: 'nao' }; const s = quem ? this.q('SELECT ok FROM segue WHERE de = ? AND para = ?', quem, u)[0] : null, k = { ...this.cartao(u), aprova: r.aprova, sigo: s ? (s.ok ? 2 : 1) : 0, seg: this.q('SELECT COUNT(*) n FROM segue WHERE para = ? AND ok = 1', u)[0].n, segue: this.q('SELECT COUNT(*) n FROM segue WHERE de = ? AND ok = 1', u)[0].n, em: r.em }; return r.aprova && quem !== u && !(s && s.ok) ? { ...k, fechado: 1 } : { ...k, dados: r.dados } }
  // Compara com o que estava no ar e anota o que é novidade. Data antiga não é novidade, e muita coisa de uma vez vira uma linha só.
  novidades(u, V, D) {
    const nv = [], ch = g => g.n + '|' + g.f, antes = new Map(V ? V.jogos.map(g => [ch(g), g]) : []), limite = new Date(Date.now() - 45 * DIA).toISOString().slice(0, 10)
    if (V && V.ops === D.ops) for (const g of D.jogos) { const a = antes.get(ch(g)); if (['zerado', 'completo', 'largado', 'jogando'].includes(g.e) && (!a || a.e !== g.e)) { if (g.e === 'jogando' || !g.d || (g.d + '-99').slice(0, 10) >= limite) nv.push([g.e, g]) } else if (a && g.t !== undefined && g.t !== a.t && g.e !== 'quero') nv.push(['nota', g]) }
    const lv = new Set(V ? V.listas.map(l => l.id) : []), nl = V ? D.listas.filter(l => !lv.has(l.id)) : [], t = Date.now(), poe = (k, n, d) => { this.q('DELETE FROM ativ WHERE u = ? AND n = ?', u, n); this.q('INSERT INTO ativ (u, t, n, d, em) VALUES (?, ?, ?, ?, ?)', u, k, n, JSON.stringify(d), t) }
    if (nv.length > 12) poe('muitos', '#muitos', { q: nv.length }); else for (const [k, g] of nv) poe(k, ch(g), { n: g.n, c: g.c, ...(g.t !== undefined ? { t: g.t } : {}), ...(g.p ? { p: g.p } : {}) }); for (const l of nl.slice(0, 5)) poe('lista', '#' + l.id, { id: l.id, nome: l.nome, tipo: l.tipo, q: l.itens.length, c: [...new Set([...Object.values(l.pr || {}), ...l.itens].map(i => i.c).filter(Boolean))].slice(0, 4) })
    // O que a pessoa tirou, mudou ou deixou privado some também das novidades.
    const jg = new Map(D.jogos.map(g => [ch(g), g])), li = new Set(D.listas.map(l => '#' + l.id)); for (const x of this.q('SELECT id, t, n FROM ativ WHERE u = ?', u)) { const g = jg.get(x.n); if (x.t === 'muitos' ? false : x.t === 'lista' ? !li.has(x.n) : !g || (x.t === 'nota' ? g.t === undefined : g.e !== x.t)) this.q('DELETE FROM ativ WHERE id = ?', x.id) }
    this.q('DELETE FROM ativ WHERE u = ? AND id NOT IN (SELECT id FROM ativ WHERE u = ? ORDER BY id DESC LIMIT 80)', u, u)
  }
  social(u, a, ip, f, x) {
    const k = this.cEntra(u, a, ip); if (k.erro) return k; const eu = this.q('SELECT u, nome, aprova, em FROM perfil WHERE u = ?', u)[0], q = x.u || ''
    if (f === 'eu') { const l = (s, c) => this.q(s, u).map(r => ({ ...this.cartao(r[c]), ok: r.ok })); return { perfil: eu ? { nome: eu.nome, aprova: eu.aprova, em: eu.em } : null, fora: !!this.q('SELECT 1 FROM fora WHERE dono = ?', 'u/' + u)[0], sigo: l('SELECT para, ok FROM segue WHERE de = ? ORDER BY em DESC LIMIT 1000', 'para'), seg: l('SELECT de, ok FROM segue WHERE para = ? ORDER BY ok, em DESC LIMIT 1000', 'de'), bloq: l('SELECT quem FROM bloq WHERE u = ? LIMIT 1000', 'quem') } }
    if (f === 'poe') { if (this.q('SELECT 1 FROM fora WHERE dono = ?', 'u/' + u)[0]) return { erro: 'bloqueada' }; if (!this.cabe('p' + u, 400)) return { erro: 'limite' }; const D = x.d, v = this.q('SELECT dados FROM perfil WHERE u = ?', u)[0], V = v ? JSON.parse(v.dados) : null
      // Um aparelho pode não ter a capa que o outro tinha: a que já estava no ar fica.
      if (V) { const c = new Map([...V.jogos, ...V.listas.flatMap(daLista)].filter(g => g.c).map(g => [g.n, g.c])); for (const g of [...D.jogos, ...D.listas.flatMap(daLista)]) if (!g.c && c.has(g.n)) g.c = c.get(g.n) }
      const t = JSON.stringify(D); if (t.length > MAX) return { erro: 'grande' }; if (this.ctx.storage.sql.databaseSize > 4e9) return { erro: 'cheio' }
      this.ctx.storage.transactionSync(() => { this.novidades(u, V, D); this.q('INSERT OR REPLACE INTO perfil VALUES (?, ?, ?, ?, ?, ?, ?, ?)', u, D.nome, slug(D.nome), D.foto, D.cor, x.aprova ? 1 : 0, t, Date.now()); if (eu && eu.aprova && !x.aprova) this.q('UPDATE segue SET ok = 1 WHERE para = ?', u) }); return { ok: true } }
    if (f === 'tira') { this.q('DELETE FROM perfil WHERE u = ?', u); this.q('DELETE FROM ativ WHERE u = ?', u); return { ok: true } }
    // Lista só com o link: não precisa de perfil público.
    if (f === 'lpoe') { const v = this.q('SELECT u, dados FROM avulsa WHERE k = ?', x.k)[0]; if (v && v.u !== u) return { erro: 'nao' }; if (this.q('SELECT 1 FROM fora WHERE dono = ? OR dono = ?', 'u/' + u, 'l/' + x.k)[0]) return { erro: 'bloqueada' }; if (!this.cabe('l' + u, 1000) || !v && this.q('SELECT COUNT(*) n FROM avulsa WHERE u = ?', u)[0].n >= 100) return { erro: 'limite' }
      if (v) { const c = new Map(JSON.parse(v.dados).listas.flatMap(daLista).filter(g => g.c).map(g => [g.n, g.c])); for (const g of x.d.listas.flatMap(daLista)) if (!g.c && c.has(g.n)) g.c = c.get(g.n) } const t = JSON.stringify(x.d); if (t.length > 4e5) return { erro: 'grande' }; if (this.ctx.storage.sql.databaseSize > 4e9) return { erro: 'cheio' }; this.q('INSERT OR REPLACE INTO avulsa VALUES (?, ?, ?, ?)', x.k, u, t, Date.now()); return { ok: true } }
    if (f === 'ltira') { this.q('DELETE FROM avulsa WHERE k = ? AND u = ?', x.k, u); return { ok: true } }
    if (f === 'aceita') { this.q('UPDATE segue SET ok = 1 WHERE de = ? AND para = ?', q, u); return { ok: true } }
    if (f === 'remove') { this.q('DELETE FROM segue WHERE de = ? AND para = ?', q, u); return { ok: true } }
    if (f === 'deixa') { this.q('DELETE FROM segue WHERE de = ? AND para = ?', u, q); return { ok: true } }
    if (f === 'bloqueia') { if (q === u || !this.cabe('q' + u, 200)) return { erro: 'limite' }; this.q('INSERT OR IGNORE INTO bloq VALUES (?, ?)', u, q); this.q('DELETE FROM segue WHERE (de = ? AND para = ?) OR (de = ? AND para = ?)', u, q, q, u); return { ok: true } }
    if (f === 'solta') { this.q('DELETE FROM bloq WHERE u = ? AND quem = ?', u, q); return { ok: true } }
    if (f === 'denuncia') { if (!this.q('SELECT 1 FROM perfil WHERE u = ?', q)[0]) return { erro: 'nao' }; if (!this.cabe('d' + ip, 5)) return { erro: 'limite' }; this.q('INSERT INTO den (slug, motivo, em) VALUES (?, ?, ?)', 'u/' + q, x.motivo, Date.now()); return { ok: true } }
    if (!eu) return { erro: 'perfil' } // daqui em diante, só quem também tem perfil público
    if (f === 'segue') { const p = this.q('SELECT aprova FROM perfil WHERE u = ?', q)[0]; if (!p || q === u || this.bloqueados(u, q)) return { erro: 'nao' }; if (!this.cabe('f' + u, 200)) return { erro: 'limite' }; this.q('INSERT OR IGNORE INTO segue VALUES (?, ?, ?, ?)', u, q, p.aprova ? 0 : 1, Date.now()); return { ok: true, pediu: p.aprova } }
    if (f === 'busca') { if (!this.cabe('b' + u, 600)) return { erro: 'limite' }; const s = slug(x.q); if (s.length < 2) return { l: [] }; return { l: this.q("SELECT u FROM perfil WHERE (u >= ? AND u < ?) OR (busca >= ? AND busca < ?) ORDER BY u = ? DESC, u LIMIT 40", s, s + '~', s, s + '~', s).map(r => r.u).filter(r => r !== u && !this.bloqueados(u, r)).slice(0, 15).map(r => this.cartao(r)) } }
    if (f === 'p') return this.sPerfil(q, u)
    if (f === 'feed') return { l: this.q('SELECT a.u, a.t, a.d, a.em, p.nome, p.foto, p.cor FROM segue s JOIN ativ a ON a.u = s.para JOIN perfil p ON p.u = s.para WHERE s.de = ? AND s.ok = 1 ORDER BY a.id DESC LIMIT 80', u).map(r => ({ ...r, d: JSON.parse(r.d) })) }
    return { erro: 'nao' }
  }
}

const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
function H(corpo, s, nonce, guarda = s === 200) {
  return new Response(corpo, { status: s, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': guarda ? 'public, max-age=30' : 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow', 'content-security-policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: ${IMGS}; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` } })
}
async function corpo(req, max) { if (+req.headers.get('content-length') > max) return null; const b = await req.arrayBuffer(); if (b.byteLength > max) return null; try { return JSON.parse(new TextDecoder().decode(b)) } catch { return null } }

const HEX = /^[a-f0-9]{64}$/, ST = { senha: 401, limite: 429, mudou: 409, existe: 409.1 }
const RC = r => J(r, r.erro === 'existe' ? 400 : r.erro ? Math.floor(ST[r.erro] || 400) : 200)
// A mesma conta vale no Quick Save, que mora em outro endereço. Pode ser aberto a qualquer origem: não há cookie, e sem o nome e a prova da senha nada responde.
const deFora = r => { r = new Response(r.body, r); for (const [k, v] of [['access-control-allow-origin', '*'], ['access-control-allow-methods', 'GET, POST, PUT, DELETE, OPTIONS'], ['access-control-allow-headers', 'authorization, content-type, x-rev'], ['access-control-expose-headers', 'x-rev'], ['access-control-max-age', '86400']]) r.headers.set(k, v); return r }
// Partes: b e w são do Player's Vault; q é do Quick Save. Um nunca mexe na parte do outro.
async function conta(req, p, url, ip, db, env, ctx) {
  if (p === '/api/conta/recupera' && req.method === 'GET') return J({ liga: ligado(env) })
  if (/^\/api\/conta\/(recupera|email)(\/|$)/.test(p) && ['POST', 'PUT'].includes(req.method) && !ligado(env)) return J({ erro: 'envio' }, 503)
  if (/^\/api\/conta\/recupera(\/(ve|troca))?$/.test(p)) { if (req.method !== 'POST') return J({ erro: 'nao' }, 405); const b = await corpo(req, 2000), e = email(b && b.e), c = limpaC(b && b.c); if (!e) return J({ erro: 'email' }, 400)
    if (p.endsWith('/recupera')) { const r = await db.rPede(e, ip); if (r.erro) return RC(r); if (r.c) ctx.waitUntil(manda(env, e, r.c, r.l).catch(() => {})); return J({ ok: true }) }
    if (c.length !== 8) return J({ erro: 'codigo' }, 400); if (p.endsWith('/ve')) return RC(await db.rVe(e, c, ip))
    return slugBom(slug(b.u)) && slug(b.u) === b.u && HEX.test(b.a) && typeof b.kw === 'string' && b.kw.length <= 200 ? RC(await db.rTroca(e, c, b.u, await sha(b.a), b.kw, ip)) : J({ erro: 'dados' }, 400) }
  if (p === '/api/conta/cria' || p === '/api/conta/entra') { if (req.method !== 'POST') return J({ erro: 'nao' }, 405); const b = await corpo(req, 2000), nome = b && slug(b.u); if (!b || !slugBom(nome) || nome !== b.u) return J({ erro: 'nome' }, 400); if (!HEX.test(b.a)) return J({ erro: 'senha' }, 400); const a = await sha(b.a); if (p.endsWith('entra')) return RC(await db.cEntra(nome, a, ip)); if (typeof b.kw !== 'string' || b.kw.length > 200) return J({ erro: 'dados' }, 400); return RC(await db.cCria(nome, a, b.kw, ip)) }
  const k = /^Perfil ([a-z0-9-]{3,30}):([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!k) return J({ erro: 'senha' }, 401); const nome = k[1], a = await sha(k[2]), d = /^\/api\/conta\/dados\/([bwq])$/.exec(p)
  if (d && req.method === 'GET') { const r = await db.cLe(nome, a, d[1], +url.searchParams.get('rev') || 0, ip); return r.b ? new Response(new Blob(r.b), { headers: { 'content-type': 'application/octet-stream', 'x-rev': String(r.rev), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : RC(r) }
  if (d && req.method === 'PUT') { if (+req.headers.get('content-length') > MAXC) return J({ erro: 'grande' }, 413); const b = await req.arrayBuffer(); if (!b.byteLength) return J({ erro: 'dados' }, 400); if (b.byteLength > MAXC) return J({ erro: 'grande' }, 413); return RC(await db.cPoe(nome, a, d[1], Number(req.headers.get('x-rev')) || 0, b, ip)) }
  if (d && req.method === 'DELETE') return RC(await db.cTira(nome, a, d[1], ip))
  if (p === '/api/conta/senha' && req.method === 'POST') { const b = await corpo(req, 2000); return b && HEX.test(b.a) && typeof b.kw === 'string' && b.kw.length <= 200 ? RC(await db.cSenha(nome, a, await sha(b.a), b.kw, ip)) : J({ erro: 'dados' }, 400) }
  if (p === '/api/conta/email' && req.method === 'GET') return RC(await db.eVe(nome, a, ip))
  if (p === '/api/conta/email' && req.method === 'DELETE') return RC(await db.eTira(nome, a, ip))
  if (p === '/api/conta/email' && req.method === 'POST') { const b = await corpo(req, 2000), e = email(b && b.e); if (!e) return J({ erro: 'email' }, 400); const r = await db.ePede(nome, a, e, ip); if (r.erro) return RC(r); return await manda(env, e, r.c).catch(() => false) ? J({ ok: true }) : J({ erro: 'envio' }, 503) }
  if (p === '/api/conta/email/ok' && req.method === 'POST') { const b = await corpo(req, 2000), c = limpaC(b && b.c); return c.length !== 8 ? J({ erro: 'codigo' }, 400) : /^[A-Za-z0-9+/]{43}=$/.test(b.dk) ? RC(await db.eConfirma(nome, a, c, b.dk, ip)) : J({ erro: 'dados' }, 400) }
  if (p === '/api/conta' && req.method === 'DELETE') return RC(await db.cApaga(nome, a, ip)); return J({ erro: 'nao' }, 404)
}
// Página comum ("ana") ou perfil de conta ("u/ana").
const nomeP = s => /^l\/[a-z0-9]{24}$/.test(String(s)) ? String(s) : /^u\//.test(String(s)) ? 'u/' + slug(String(s).slice(2)) : slug(s)
const POST = new Set(['segue', 'deixa', 'aceita', 'remove', 'bloqueia', 'solta', 'denuncia']), GET = new Set(['eu', 'feed', 'busca', 'p'])
async function social(req, f, url, ip, db) {
  const k = /^Perfil ([a-z0-9-]{3,30}):([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!k) return J({ erro: 'senha' }, 401); const a = await sha(k[2]), R = r => r.dados ? new Response('{"p":' + JSON.stringify({ ...r, dados: undefined }) + ',"d":' + r.dados + '}', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } }) : J(f === 'p' && !r.erro ? { p: r } : r, r.erro === 'senha' ? 401 : r.erro === 'limite' ? 429 : r.erro ? 400 : 200)
  if (GET.has(f) && req.method === 'GET') return R(await db.social(k[1], a, ip, f, { u: slug(url.searchParams.get('u')), q: (url.searchParams.get('q') || '').slice(0, 60) }))
  if (f === 'perfil' && req.method === 'DELETE') return R(await db.social(k[1], a, ip, 'tira', {}))
  if (f === 'perfil' && req.method === 'PUT') { const b = await corpo(req, MAX), d = perfil(b); return d ? R(await db.social(k[1], a, ip, 'poe', { d, aprova: b.aprova === true })) : J({ erro: 'dados' }, 400) }
  if (f === 'lista' && req.method === 'PUT') { const b = await corpo(req, 1e6), d = avulsa(b); return d && CHAVEL.test(b.k) ? R(await db.social(k[1], a, ip, 'lpoe', { k: b.k, d })) : J({ erro: 'dados' }, 400) }
  if (f === 'lista' && req.method === 'DELETE') { const c = url.searchParams.get('k') || ''; return CHAVEL.test(c) ? R(await db.social(k[1], a, ip, 'ltira', { k: c })) : J({ erro: 'dados' }, 400) }
  if (POST.has(f) && req.method === 'POST') { const b = await corpo(req, 4000), q = slug(b && b.u), m = String((b && b.motivo) || '').slice(0, 500).trim(); return !slugBom(q) || f === 'denuncia' && !m ? J({ erro: 'dados' }, 400) : R(await db.social(k[1], a, ip, f, { u: q, motivo: m })) }
  return J({ erro: 'nao' }, 404)
}
// Procura por nome, para pôr numa lista ou no backlog um jogo que a pessoa não tem. 
// As mesmas fontes do programa (PlayStation, Nintendo e Wikipédia); só a da Steam é outra, para já trazer a capa em pé.
Fora._FONTES.steam = async n => { const q = await (await fetch('https://store.steampowered.com/api/storesearch/?l=english&cc=BR&term=' + encodeURIComponent(n), { signal: AbortSignal.timeout(8000) })).json(), ids = (q.items || []).filter(i => i.type === 'app').slice(0, 12).map(i => ({ appid: i.id })); if (ids.length) { const a = await (await fetch('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids, context: { language: 'english', country_code: 'BR' }, data_request: { include_assets: true, include_release: true } })), { signal: AbortSignal.timeout(8000) })).json(); return ((a.response || {}).store_items || []).filter(s => s.name && s.type === 0).map(s => { const t = s.assets || {}, ano = s.release && s.release.steam_release_date ? new Date(s.release.steam_release_date * 1000).getUTCFullYear() : undefined; return { n: s.name, ano, c: ['PC'], img: t.library_capsule && t.asset_url_format ? 'https://shared.cloudflare.steamstatic.com/store_item_assets/' + t.asset_url_format.replace('${FILENAME}', t.library_capsule) : undefined } }) }; return [] }
async function procura(url, ip, db) {
  const tp = url.searchParams.get('t'), n = (url.searchParams.get('n') || '').trim().slice(0, tp === '2' ? 120 : 80); if (lisa(n).length < 2) return J({ l: [], p: [] }); const T = tp === '1', aP = tp === '2' ? +url.searchParams.get('a') || 0 : 0, chave = new Request('https://jogo.interno/' + (tp === '2' ? 'plats/' + aP + '/' : T ? 'todos2/' : 'busca/') + encodeURIComponent(lisa(n))), c = globalThis.caches && caches.default, g = c && await c.match(chave); if (g) return g; if (!await db.cabe('j' + ip, 400)) return J({ erro: 'limite' }, 429)
  const { l, falhou, outro, p } = await (tp === '2' ? Fora.plats(n, aP) : T ? Fora.todos(n) : Fora.procura(n))
  const z = new Response(JSON.stringify({ l, falhou, outro, p }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (falhou ? 3600 : 604800), 'x-content-type-options': 'nosniff' } }); if (c) await c.put(chave, z.clone()); return z
}
// Uma capa de loja, para a tela montar a tier list em imagem. Só os endereços das lojas que a página pública já aceita, só imagem, e só para o próprio site.
// Só a capa boa fica guardada: uma recusa passageira da loja guardada valeria por dias. O pedido diz quem é, porque a Wikipédia recusa quem não se apresenta.
async function capaDeFora(req, url, ip, db) {
  const nada = s => new Response('', { status: s, headers: { 'cache-control': 'no-store' } }), u = img(url.searchParams.get('u') || ''); if (!u || req.headers.get('sec-fetch-site') !== 'same-origin') return nada(403); const c = globalThis.caches && caches.default, chave = new Request('https://jogo.interno/img/' + encodeURIComponent(u)), g = c && await c.match(chave); if (g) return g; if (!await db.cabe('i' + ip, 1500)) return nada(429)
  try { const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(9000), headers: { accept: 'image/*', 'user-agent': 'PlayersVault/1.0 (+https://playersvault.sagasrj.workers.dev)' } }), t = (r.headers.get('content-type') || '').split(';')[0]; if (r.status !== 200 || !/^image\/(?:jpeg|png|webp|avif|gif)$/.test(t) || +r.headers.get('content-length') > 6e6) return nada(404); const b = await r.arrayBuffer(); if (b.byteLength > 6e6) return nada(404)
    const z = new Response(b, { headers: { 'content-type': t, 'cache-control': 'public, max-age=604800', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'" } }); if (c) await c.put(chave, z.clone()); return z } catch { return nada(404) }
}
// Os mais conhecidos de um ano, da tabela semanal do repositório público.
async function doAno(url) {
  const a = +(url.searchParams.get('a') || 0), H = s => ({ headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + s, 'x-content-type-options': 'nosniff' } }); if (!(a > 1949 && a < 2100)) return J({ l: [] })
  try { const r = await fetch('https://raw.githubusercontent.com/SagasRJ/PlayersVault/main/tempos/premios.txt', { signal: AbortSignal.timeout(8000), cf: { cacheTtl: 86400, cacheEverything: true } }); if (!r.ok) throw 0; const l = []; for (const li of (await r.text()).split('\n')) if (li.startsWith(a + '|')) { const p = li.split('|'); if (/^[a-z0-9_]{3,40}$/i.test(p[1])) l.push({ n: p.slice(3).join('|'), c: p[2], ano: a, img: 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/' + p[1] + '.jpg' }) } return new Response(JSON.stringify({ l }), H(86400)) } catch { return new Response('{"l":[]}', H(60)) }
}
// Número e capa na Steam de um jogo escrito à mão no site. Só vale nome igual. A resposta fica guardada na borda por um mês.
const lisa = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[™®©]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
// Ano original e capa em pé pela tabela semanal do repositório público. Nome de mais de um jogo só vale com o número da Steam.
async function daTabela(n, id) {
  const r = await fetch('https://raw.githubusercontent.com/SagasRJ/PlayersVault/main/tempos/anos.txt?v=3', { signal: AbortSignal.timeout(8000), cf: { cacheTtl: 86400, cacheEverything: true } }); if (!r.ok) return null
  const t = await r.text(), k = '\n' + Fora.chave(n) + '|', l = []; for (let i = t.indexOf(k); i >= 0; i = t.indexOf(k, i + 1)) l.push(t.slice(i + 1, t.indexOf('\n', i + 1)).split('|'))
  const x = id && l.find(p => p[2].split(',').includes(String(id))) || (new Set(l.map(p => p[1])).size === 1 ? l.find(p => p[3]) || l[0] : null); return x && { ano: +x[1], pc: /^([a-z]\d?){1,12}$/.test(x[5] || '') ? x[5] : '', u: /^[a-z0-9_]{3,40}$/i.test(x[3] || '') ? 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/' + x[3] + '.jpg' : '' }
}
async function jogo(url, ip, db) {
  const n = (url.searchParams.get('n') || '').trim().slice(0, 120); if (lisa(n).length < 2) return J({}); const chave = new Request('https://jogo.interno/4' + (url.searchParams.get('x') === '1' ? 'x' : '') + '/' + encodeURIComponent(lisa(n))), c = globalThis.caches && caches.default, g = c && await c.match(chave); if (g) return g; if (!await db.cabe('j' + ip, 400)) return J({ erro: 'limite' }, 429)
  let r = {}, falhou = false; try { const q = await (await fetch('https://store.steampowered.com/api/storesearch/?l=english&cc=BR&term=' + encodeURIComponent(n), { signal: AbortSignal.timeout(8000) })).json(), x = (q.items || []).find(i => i.type === 'app' && lisa(i.name) === lisa(n)); if (x) { const a = await (await fetch('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids: [{ appid: x.id }], context: { language: 'english', country_code: 'BR' }, data_request: { include_assets: true } })), { signal: AbortSignal.timeout(8000) })).json(), s = ((a.response || {}).store_items || [])[0] || {}, t = s.assets || {}, v = t.library_capsule && t.asset_url_format ? 'https://shared.cloudflare.steamstatic.com/store_item_assets/' + t.asset_url_format.replace('${FILENAME}', t.library_capsule) : ''; r = { id: x.id, u: v } } } catch { falhou = true }
  try { const y = await daTabela(n, r.id); if (y) r = { ...r, ano: y.ano, ...(y.pc ? { pc: y.pc } : {}), u: r.u || y.u } } catch { falhou = true }
  // Sem capa, ou com a que tinha fora do ar (x=1): as das outras lojas e da Wikipédia, só de quem tem exatamente o mesmo nome.
  if (!r.u || url.searchParams.get('x') === '1') try { const t = await Fora.todos(n), us = [...new Set(t.l.filter(y => y.img && Fora.chave(y.n) === Fora.chave(n) && !(r.ano && y.ano && y.f === 'w' && Math.abs(y.ano - r.ano) > 2)).sort((a, b) => 'swnp'.indexOf(a.f) - 'swnp'.indexOf(b.f)).map(y => y.img))].slice(0, 6); if (us.length) r = { ...r, u: r.u || us[0], us }; if (t.falhou) falhou = true } catch { falhou = true }
  const z = new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + (!r.u || falhou ? 21600 : 2592000), 'x-content-type-options': 'nosniff' } }); if (c) await c.put(chave, z.clone()); return z
}

export default {
  async scheduled(ev, env) { await acorda(env).catch(() => 0) },
  async fetch(req, env, ctx) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', db = env.BANCO.get(env.BANCO.idFromName('unico')), nonce = crypto.randomUUID().replace(/-/g, '')
    const ip = (await sha(new Date().toISOString().slice(0, 10) + '|' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 24)
    try {
      if (p.startsWith('/api/')) {
        if (p === '/api/denuncia' && req.method === 'POST') { if (req.headers.get('sec-fetch-site') !== 'same-origin') return J({ erro: 'nao' }, 403); const b = await corpo(req, 5000), m = String((b && b.motivo) || '').slice(0, 500).trim(); return b && m ? J(await db.denuncia(nomeP(b.slug), m, ip)) : J({ erro: 'dados' }, 400) }
        if (p === '/api/jogo' && req.method === 'GET') return await jogo(u, ip, db)
        if (p === '/api/img' && req.method === 'GET') return await capaDeFora(req, u, ip, db)
        if (p === '/api/ano' && req.method === 'GET') return await doAno(u)
        if (p === '/api/busca' && req.method === 'GET') return await procura(u, ip, db)
        if (p === '/api/conta' || p.startsWith('/api/conta/')) return deFora(req.method === 'OPTIONS' ? new Response(null, { status: 204 }) : await conta(req, p, u, ip, db, env, ctx))
        if (p.startsWith('/api/social/')) return await social(req, p.slice(12), u, ip, db)
        // O resto é só do programa: a chave secreta fica no PC da pessoa e aqui só existe o resumo dela.
        const k = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization') || ''); if (!k) return J({ erro: 'chave' }, 401); const dono = await sha(k[1])
        if (p === '/api/pagina' && req.method === 'PUT') { const b = await corpo(req, MAX), d = pagina(b), s = slug(b && b.slug); if (!d) return J({ erro: 'dados' }, 400); if (!slugBom(s)) return J({ erro: 'nome' }, 400); const t = JSON.stringify(d); if (t.length > MAX) return J({ erro: 'grande' }, 413); return J(await db.salvar(dono, s, t, ip)) }
        if (p === '/api/pagina' && req.method === 'DELETE') return J(await db.apagar(dono))
        if (p === '/api/livre' && req.method === 'GET') { const s = slug(u.searchParams.get('slug')); return J({ slug: s, livre: slugBom(s) && await db.livre(s, dono) }) }
        if (p === '/api/painel' && req.method === 'GET') return J(await db.painel(dono))
        if (p === '/api/painel' && req.method === 'POST') { const b = await corpo(req, 1000); return J(b ? await db.resolver(dono, nomeP(b.slug), b.tirar === true) : { erro: 'dados' }) }
        return J({ erro: 'nao' }, 404)
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405 })
      if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n')
      if (p === '/favicon.ico') return new Response(null, { status: 204 })
      if (p === '/') return H(simples(nonce, "Player's Vault", 'Todos os seus jogos num lugar só. Use aqui no navegador, também no celular, ou baixe o programa para Windows, que lê as suas lojas sozinho.', true), 200, nonce)
      if (p === '/baixar') return H(baixar(nonce), 200, nonce)
      if (p === '/privacidade') return H(privacidade(nonce), 200, nonce)
      if (p.startsWith('/u/')) { const s = decodeURIComponent(p.slice(3)).toLowerCase(), r = slugBom(s) ? await db.sPerfil(s, '') : { erro: 1 }; return r.dados ? H(html(nonce, 'u/' + s, r.dados, r.em), 200, nonce) : H(simples(nonce, r.fechado ? 'Perfil só para seguidores' : 'Esta página não está no ar', r.fechado ? 'Esta pessoa escolheu quem pode ver. Peça para seguir pelo Player\'s Vault.' : 'O endereço pode estar errado, ou a pessoa parou de compartilhar.'), r.fechado ? 403 : 404, nonce) }
      if (p.startsWith('/l/')) { const k = p.slice(3), r = CHAVEL.test(k) ? await db.verL(k) : null; return r ? H(html(nonce, 'l/' + k, r.dados, r.em), 200, nonce, false) : H(simples(nonce, 'Esta lista não está no ar', 'O link pode estar errado, ou a pessoa parou de compartilhar.'), 404, nonce) }
      const s = decodeURIComponent(p.slice(1)).toLowerCase(), r = slugBom(s) ? await db.ver(s) : null
      return r ? H(html(nonce, s, r.dados, r.em), 200, nonce) : H(simples(nonce, 'Esta página não está no ar', 'O endereço pode estar errado, ou a pessoa parou de compartilhar.'), 404, nonce)
    } catch { return p.startsWith('/api/') ? J({ erro: 'servidor' }, 500) : H(simples(nonce, 'Algo falhou', 'Tente de novo daqui a pouco.'), 500, nonce) }
  }
}
