// Conta: a mesma biblioteca no programa e no site. Este arquivo roda igual nos dois; só o jeito de falar com o servidor muda (window.estante.conta).
// A senha nunca sai daqui. Dela nascem duas chaves: uma prova quem é a pessoa, a outra abre o cadeado dos dados. O servidor só guarda dados fechados.
const Conta = (() => {
  const T = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), b64c = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }, deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0))
  const nomeC = s => String(s || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30)
  async function chaves(u, senha) { const k = await crypto.subtle.importKey('raw', T.encode(senha.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: T.encode('players-vault|1|' + u), iterations: 600000 }, k, 512); return { prova: hex(b.slice(0, 32)), cad: b.slice(32) } }
  const aes = k => crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt'])
  async function fecha(k, dado) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(k), dado)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r }
  const abre = async (k, r) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.subarray(0, 12) }, await aes(k), r.subarray(12)))
  const aperta = async o => new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()), solta = async b => JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
  const DIZ = { existe: 'Esse nome já é de outra pessoa. Tente outro.', nome: 'Use de 3 a 30 letras ou números no nome.', senha: 'Nome ou senha não conferem.', limite: 'Muitas tentativas. Espere um pouco e tente de novo.', grande: 'A sua biblioteca passou do tamanho que cabe na conta.', cheio: 'O site está sem espaço agora.', nao: 'Este perfil não está no ar.', perfil: 'Ligue o seu perfil público primeiro.', bloqueada: 'O seu perfil foi tirado do ar por causa de uma denúncia.', servidor: 'O site falhou agora. Tente daqui a pouco.', email: 'Confira o e-mail: ele parece incompleto.', codigo: 'O código não confere ou já venceu. Confira os números ou peça outro.', envio: 'Não consegui mandar o e-mail agora. Tente mais tarde.', muitas: 'Este e-mail já está em 5 contas.' }
  const pede = async (rota, o = {}) => { const r = await window.estante.conta('pede', { rota, ...o }); if (r.erro) throw Error(r.erro); if (r.ok.s === 409) throw Object.assign(Error('mudou'), { mudou: true }); if (r.ok.s >= 400) throw Object.assign(Error(DIZ[r.ok.j && r.ok.j.erro] || DIZ.servidor), { s: r.ok.s }); return r.ok }
  let E = null, st = { indo: false, erro: '', em: 0 }, ouve = []; const conta = o => { Object.assign(st, o); ouve.forEach(f => f()) }
  const guarda = () => window.estante.conta('guarda', E), auth = () => ({ authorization: 'Perfil ' + E.u + ':' + E.prova })
  // ---------- Juntar as mudanças dos dois lados
  const J = x => JSON.stringify(x), LOCAIS = new Set(['avSaiu', 'saveId', 'autoQuando', 'pixVisto', 'janela', 'painel', 'avPend'])
  const tres = (u, m, d, vence) => J(m) === J(d) ? m : J(u) === J(m) ? d : J(u) === J(d) ? m : vence === 'm' ? m : d
  function objeto(u = {}, m = {}, d = {}, vence, fora) { const r = {}; for (const k of new Set([...Object.keys(m), ...Object.keys(d)])) { const v = fora && fora.has(k) ? m[k] : tres(u[k], m[k], d[k], vence); if (v !== undefined) r[k] = v } return r }
  const poeMapa = b => new Map([...b.jogos.map(g => [g.id, { q: 'jogos', g }]), ...(b.fora || []).map(g => [g.id, { q: 'fora', g }])])
  // Na primeira vez não há "como estava": perfil e visual ficam com o lado que tem mais jogos, para uma conta recém-criada e vazia não trocar os do computador.
  // u = como estava na última vez em que os dois combinaram; m = aqui; d = na conta. Só um lado mudou: vale ele. Os dois mudaram o mesmo jogo: junta campo por campo.
  function mescla(u, m, d) {
    const U = u ? poeMapa(u) : new Map(), M = poeMapa(m), D = poeMapa(d), r = { ...d, jogos: [], fora: [] }
    for (const id of new Set([...D.keys(), ...M.keys()])) { const a = U.get(id), b = M.get(id), c = D.get(id); let v
      if (!b) v = a && J(a) === J(c) ? null : c; else if (!c) v = a && J(a) === J(b) ? null : b
      else if (J(b) === J(c)) v = b; else if (a && J(a) === J(b)) v = c; else if (a && J(a) === J(c)) v = b
      else { const vence = (b.g.mod || '') > (c.g.mod || '') ? 'm' : 'd', z = objeto(a && a.g, b.g, c.g, vence); z.x = objeto(a && a.g.x, b.g.x, c.g.x, vence); v = { q: tres(a && a.q, b.q, c.q, vence), g: z } }
      if (v) r[v.q].push(v.g) }
    const ord = new Map(m.jogos.map((g, i) => [g.id, i])); r.jogos.sort((a, b) => (ord.get(a.id) ?? 1e9) - (ord.get(b.id) ?? 1e9))
    const iu = new Set((u && u.ignorados) || []), im = new Set(m.ignorados), id = new Set(d.ignorados); r.ignorados = [...new Set([...im, ...id])].filter(x => !(iu.has(x) && (!im.has(x) || !id.has(x))))
    r.cfg = objeto(u?.cfg, m.cfg, d.cfg, u || m.jogos.length > d.jogos.length ? 'm' : 'd', LOCAIS); if (m.cfg.listas || d.cfg.listas) r.cfg.listas = listasJ(u, m, d); r.ultima = {}; for (const k of new Set([...Object.keys(m.ultima || {}), ...Object.keys(d.ultima || {})])) r.ultima[k] = [(m.ultima || {})[k] || '', (d.ultima || {})[k] || ''].sort().pop(); return r
  }
  // Metade da lista sumiu de uma vez: é mais provável um arquivo perdido do que a pessoa ter tirado tudo. Aí nada é apagado, e a lista daqui ganha uma cópia.
  const sumiu = (era, b) => !!era && era.jogos.length > 9 && b.jogos.length < era.jogos.length / 2
  // Listas: cada uma é comparada sozinha, para duas mudadas em aparelhos diferentes não se atropelarem.
  const listasJ = (u, m, d) => { const r = {}, a = (u && u.cfg.listas) || {}, b = m.cfg.listas || {}, c = d.cfg.listas || {}; for (const k of new Set([...Object.keys(b), ...Object.keys(c)])) { const x = tres(a[k], b[k], c[k], ((b[k] || {}).em || 0) >= ((c[k] || {}).em || 0) ? 'm' : 'd'); if (x) r[k] = x } return r }
  const paraMandar = b => ({ ...b, cfg: Object.fromEntries(Object.entries(b.cfg).filter(([k]) => !LOCAIS.has(k))) })
  // ---------- Ida e volta
  const desce = async (parte, rev) => { const r = await pede('/api/conta/dados/' + parte + '?rev=' + (rev || 0), { h: auth() }); return r.b ? { rev: r.rev, o: await solta(await abre(deB64(E.dk), deB64(r.b))) } : { rev: r.rev } }
  const sobe = async (parte, rev, o) => (await pede('/api/conta/dados/' + parte, { m: 'PUT', h: { ...auth(), 'x-rev': String(rev || 0) }, b: b64c(await fecha(deB64(E.dk), await aperta(o))) })).rev
  let ult = null, fila = Promise.resolve(), ultB = '', olhou = 0, mandouW = 0
  // Cópia inteira: se a tela mexesse no mesmo objeto guardado em "ult", a próxima junção acharia que nada mudou.
  const troca = async b => { B = JSON.parse(J(b)); antes = null; if (B.cfg.tem) for (const i of ['#tem', '#busca']) if ($(i).open) { $(i).classList.remove('bvD'); $(i).close() } await window.estante.salvar(B); Skin.aplica(); pintaBotaoPerfil(); pintar(); if (aba === 'ass') pintaAss(true) }
  async function vai(forca) {
    if (!E || !B || st.indo) return; if (buscando || !forca && !livre()) return; conta({ indo: true })
    try { if (!ult) ult = (await window.estante.conta('ult')).ok || null
      for (let n = 0; n < 4; n++) { const r = await desce('b', E.rb); if (r.o) { const x = mescla(sumiu(ult, B) ? null : ult, B, r.o); if (sumiu(B, r.o)) await window.estante.conta('copia'); E.rb = r.rev; ult = r.o; if (J(paraMandar(x)) !== J(paraMandar(B))) await troca(x) }
        const s = J(paraMandar(B)); if (ult && J(ult) === s) break
        try { const o = JSON.parse(s); E.rb = await sobe('b', E.rb, o); ult = o; break } catch (e) { if (!e.mudou || n === 3) throw e } }
      ultB = J(paraMandar(B)); await window.estante.conta('ult', ult)
      // As informações que só o programa sabe (horas, conquistas, capas) vão uma vez por dia, ou quando a pessoa pede. O site só recebe.
      const w = await window.estante.conta('web'); if (w.ok && (forca || Date.now() - (E.qw || 0) > 72e6)) { E.rw = await sobe('w', -1, w.ok); E.qw = Date.now() } else if (!w.ok) { const r = await desce('w', E.rw); if (r.o) { E.rw = r.rev; await window.estante.conta('recebe', r.o) } }
      await guarda(); olhou = Date.now(); conta({ indo: false, erro: '', em: Date.now() }); desejos(forca)
    } catch (e) { if (e.s === 401) avisaFora(); conta({ indo: false, erro: e.s === 401 ? 'A senha desta conta mudou, ou a conta foi apagada. Saia e entre de novo.' : e.message }) }
  }
  // A lista de desejos do Quick Save (parte q da mesma conta): só leitura, fica só na memória e some ao sair. Comprado e bundle não entram.
  let dz = { u: '', rev: 0, em: 0, l: [] }
  async function desejos(ja) {
    if (!E) { dz = { u: '', rev: 0, em: 0, l: [] }; return [] } const eu = E; if (dz.u !== eu.u) dz = { u: eu.u, rev: 0, em: 0, l: [] }; if (Date.now() - dz.em < (ja ? 3e4 : 6e5)) return dz.l; dz.em = Date.now()
    try { const r = await desce('q', dz.rev); if (E !== eu || dz.u !== eu.u) return []; if (r.o || !r.rev) { const l = (r.o && Array.isArray(r.o.des) ? r.o.des : []).filter(w => w && typeof w.name === 'string' && !w.tenho && !w.bun).slice(0, 1000).map(w => ({ n: w.name, al: (Array.isArray(w.nomes) ? w.nomes : []).filter(x => typeof x === 'string').slice(0, 8) })), mudou = J(l) !== J(dz.l); dz.l = l; dz.rev = r.rev || 0; if (mudou) ouveD.forEach(f => f()) } } catch {} return dz.l
  }
  const ouveD = []
  const roda = forca => fila = fila.then(() => vai(forca)).catch(() => {})
  async function liga() { const r = await window.estante.conta('le'); E = r.ok || null; if (E && !E.v) await devolve(); if (E) { roda(true); setTimeout(() => avisaMail(), 4000) } conta({}) }
  // Até a 1.89.1, entrar com uma conta criada no site trocava o perfil e o visual do computador. Pergunta uma vez se a pessoa quer os de antes.
  const VISUAL = ['perfil', 'layout', 'skins', 'tem', 'vista', 'lojaTexto', 'ordemPlat', 'ordemAbas']
  async function devolve() { const a = (await window.estante.conta('antigo', VISUAL.map(k => [k, B.cfg[k]]))).ok; E.v = 2; await guarda(); if (!a) return; const d = $('#contaD'), nome = a.cfg.perfil && a.cfg.perfil.nick
    await new Promise(ok => { d.addEventListener('close', ok, { once: true }); d.replaceChildren(el('h2', {}, 'Quer o seu perfil de antes?'), el('p', {}, 'Ao entrar na conta, o perfil e o visual deste computador podem ter sido trocados pelos do site. Encontrei os de antes' + (nome ? ', com o nome ' : ''), nome ? el('b', {}, nome) : '', '. Os seus jogos não mudam.'), el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Ficar como está'), el('button', { class: 'forte', id: 'ctVolta', onclick: async () => { for (const k of VISUAL) if (k in a.cfg) B.cfg[k] = a.cfg[k]; await window.estante.salvar(B); Skin.aplica(); pintaBotaoPerfil(); topo(); d.close(); avisar('Perfil e visual de volta') } }, 'Usar os de antes'))); d.showModal() }) }
  setInterval(() => { if (!E || !B || document.hidden) return; if (J(paraMandar(B)) !== ultB || Date.now() - olhou > 3e5) roda(false) }, 20000)
  addEventListener('focus', () => { if (E && Date.now() - olhou > 6e4) roda(false) })
  async function cria(nome, senha) { const u = nomeC(nome); if (u.length < 3) throw Error(DIZ.nome); if (senha.length < 8) throw Error('Use pelo menos 8 letras ou números na senha.'); const k = await chaves(u, senha), dk = crypto.getRandomValues(new Uint8Array(32)); await pede('/api/conta/cria', { m: 'POST', j: { u, a: k.prova, kw: b64c(await fecha(k.cad, dk)) } }); E = { u, prova: k.prova, dk: b64c(dk), rb: 0, rw: 0, v: 2 }; ult = null; await window.estante.conta('ult', null); await guarda(); await vai(true); return u }
  // Entra e diz o que há dos dois lados, para a pessoa escolher quando as duas bibliotecas são diferentes.
  async function entra(nome, senha) { const u = nomeC(nome), k = await chaves(u, senha), r = await pede('/api/conta/entra', { m: 'POST', j: { u, a: k.prova } }); const dk = await abre(k.cad, deB64(r.j.kw)); E = { u, prova: k.prova, dk: b64c(dk), rb: 0, rw: 0, v: 2 }; ult = null; const d = await desce('b', 0), aqui = B.jogos.length, la = d.o ? d.o.jogos.length : 0, ids = new Set(d.o ? d.o.jogos.map(g => g.id) : []), iguais = B.jogos.filter(g => ids.has(g.id)).length
    if (aqui && la && iguais < Math.min(aqui, la) / 2) { const x = E; E = null; return { aqui, la, usa: async qual => { E = x; await window.estante.conta('copia'); if (qual === 'conta') { E.rb = d.rev; ult = d.o; await troca({ ...d.o, cfg: { ...d.o.cfg, ...Object.fromEntries([...LOCAIS].filter(k => k in B.cfg).map(k => [k, B.cfg[k]])) } }) } else { E.rb = await sobe('b', d.rev, JSON.parse(J(paraMandar(B)))); ult = JSON.parse(J(paraMandar(B))) } await window.estante.conta('ult', ult); await guarda(); await vai(true) } } }
    await window.estante.conta('ult', null); await guarda(); await window.estante.conta('copia'); await vai(true); return null }
  async function novaSenha(s) { if (s.length < 8) throw Error('Use pelo menos 8 letras ou números na senha.'); const k = await chaves(E.u, s); await pede('/api/conta/senha', { m: 'POST', h: auth(), j: { a: k.prova, kw: b64c(await fecha(k.cad, deB64(E.dk))) } }); E.prova = k.prova; await guarda() }
  // Recuperar por e-mail (telas em contamail.js). Ao confirmar, vai para o site a chave dos dados, que ele guarda lacrada; a senha nunca vai.
  let ligaM; const liga2 = () => ligaM ||= pede('/api/conta/recupera').then(r => r.j.liga === true).catch(() => { ligaM = null; return false }), soN = c => String(c).replace(/\D/g, '')
  const mail = { liga: liga2, ve: async () => E && await liga2() ? (await pede('/api/conta/email', { h: auth() })).j.e : null, pede: e => pede('/api/conta/email', { m: 'POST', h: auth(), j: { e } }), ok: async c => (await pede('/api/conta/email/ok', { m: 'POST', h: auth(), j: { c: soN(c), dk: E.dk } })).j.e, tira: () => pede('/api/conta/email', { m: 'DELETE', h: auth() }),
    esqueci: e => pede('/api/conta/recupera', { m: 'POST', j: { e } }), abre: async (e, c) => { const l = (await pede('/api/conta/recupera/ve', { m: 'POST', j: { e, c: soN(c) } })).j.l; if (!l.length) throw Error(DIZ.codigo); return l },
    troca: async (e, c, x, s) => { if (s.length < 8) throw Error('Use pelo menos 8 letras ou números na senha.'); const k = await chaves(x.u, s); await pede('/api/conta/recupera/troca', { m: 'POST', j: { e, c: soN(c), u: x.u, a: k.prova, kw: b64c(await fecha(k.cad, deB64(x.dk))) } }); return entra(x.u, s) } }
  const sai = async () => { E = null; ult = null; desejos(); ouveD.forEach(f => f()); await window.estante.conta('esquece'); conta({ erro: '', em: 0 }) }, apaga = async () => { await pede('/api/conta', { m: 'DELETE', h: auth() }); await sai() }
  return { pede: async (rota, o = {}) => { if (!E) throw Error('Entre na sua conta.'); return (await pede(rota, { ...o, h: auth() })).j }, liga, cria, entra, sai, apaga, novaSenha, mail, roda, mescla, sumiu, quem: () => E && E.u, desejos, meusDesejos: () => E && dz.u === E.u ? dz.l : [], aoDesejar: f => { ouveD.push(f) }, _desejos: l => { dz = { u: E ? E.u : '', rev: 0, em: Date.now(), l } }, st: () => st, aoMudar: f => { ouve.push(f) }, _nome: nomeC, _chaves: chaves }
})()
const haConta = () => typeof window.estante.conta === 'function'
// Botão que leva à conta: quem já entrou não lê "Entrar".
const CRIAM = 'Os seus jogos vão para o site embaralhados com a sua senha. Os logins das lojas nunca saem do seu computador.'
function botaoConta(a = {}) { const b = el('button', { class: 'forte', ...a, onclick: () => telaConta() }), p = () => { b.textContent = Conta.quem() ? 'Conectado como ' + Conta.quem() : 'Entrar ou criar conta' }; p(); Conta.aoMudar(p); return b }
function blocoConta() {
  const cx = el('div', { class: 'caixa', id: 'cConta' }), pinta = () => { const s = Conta.st(); cx.replaceChildren(...(Conta.quem() ? [el('p', {}, 'Conectado como ', el('b', {}, Conta.quem()), '. A mesma biblioteca aparece no programa e no site.'), el('p', { class: s.erro ? 'erroA' : 'dicaT', role: 'status' }, s.indo ? 'Sincronizando…' : s.erro ? s.erro : s.em ? 'Tudo igual nos dois. Última vez: ' + new Date(s.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : ''), el('div', { class: 'cons' }, el('button', { class: 'forte', disabled: s.indo, onclick: () => Conta.roda(true) }, 'Sincronizar agora'), el('button', { onclick: () => telaConta() }, 'Abrir a conta'))] : [el('p', {}, 'Com uma conta, a sua biblioteca, o backlog e o visual ficam iguais no programa e no site, inclusive no celular.'), el('div', { class: 'cons' }, el('button', { class: 'forte', id: 'ctAbre', onclick: () => telaConta() }, 'Entrar ou criar conta'))])) }
  const fm = el('div', { id: 'cMail' }); let vezM = ''; const veM = () => { const q = Conta.quem(); if (q === vezM) return; vezM = q; fm.replaceChildren(); if (q) Conta.mail.ve().then(e => { if (e === '' && Conta.quem() === q) fm.replaceChildren(el('p', { class: 'dicaT' }, 'Esta conta ainda não tem e-mail para recuperar a senha. ', el('button', { class: 'elo', onclick: () => pedeMail() }, 'Adicionar e-mail'))) }).catch(() => {}) }
  pinta(); veM(); Conta.aoMudar(() => { if (cx.isConnected) { pinta(); veM() } }); return el('div', { class: 'grupoS' }, el('h3', {}, 'Sua conta'), cx, fm)
}
// O aplicativo no navegador. O endereço leva no máximo o nome de uma aba desta lista: nunca a conta, um jogo ou o nome de uma lista.
const PVWEB = 'https://playersvault.sagasrj.workers.dev/app/', ABAWEB = { biblioteca: ['bib'], assinaturas: ['ass'], estatisticas: ['est'], perfil: ['perfil'], listas: ['lis'], 'backlog-diario': ['log', 'diario'], 'backlog-fila': ['log', 'fila'], 'backlog-jogando': ['log', 'jogando'], 'backlog-calendario': ['log', 'cal'], 'backlog-numeros': ['log', 'num'], 'backlog-listas': ['lis'], 'backlog-amigos': ['log', 'amigos'] }
const ondeWeb = () => (Object.entries(ABAWEB).find(([, [a, t]]) => a === aba && (a !== 'log' || t === (lg.t || 'fila'))) || [''])[0]
function blocoNav() {
  const cx = el('div', { class: 'caixa', id: 'cNav' }), pinta = () => cx.replaceChildren(
    el('p', {}, 'Use o Player\'s Vault em qualquer navegador, sem instalar nada. ', Conta.quem() ? 'Entre com esta mesma conta e a sua biblioteca aparece lá.' : 'Você ainda não entrou numa conta: no site, a lista vai estar vazia até você entrar.'),
    el('div', { class: 'cons' }, el('button', { class: Conta.quem() ? 'forte' : '', id: 'navAbre', onclick: async () => { const r = await window.estante.site(ondeWeb()); if (r.erro) avisar('Não consegui abrir o navegador. O endereço é ' + PVWEB) } }, 'Abrir no navegador'), el('button', { id: 'navCopia', onclick: () => copiaTxt(PVWEB, 'Link copiado: ' + PVWEB) }, 'Copiar o link')),
    el('p', { class: 'dicaT' }, 'Este link é para você usar. Para mostrar os seus jogos a um amigo, use "Copiar link" em Backlog, Amigos.'))
  pinta(); Conta.aoMudar(() => cx.isConnected && pinta()); return el('div', { class: 'grupoS' }, el('h3', {}, 'No navegador'), cx)
}
// Faixa fina no pé da janela, em todas as abas. O × esconde até o programa ser aberto de novo. Fora: sem jogos (o site estaria vazio) e em Amigos, onde já há o link do perfil público.
let faixaFora = false
const globo = () => { const s = icone(''); s.setAttribute('viewBox', '0 0 24 24'); s.firstChild.setAttribute('d', 'M3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18'); return s }
function pintaFaixa() {
  const ver = !!B && !faixaFora && B.jogos.length > 0 && !(aba === 'log' && lg.t === 'amigos'); let f = $('#faixaNav')
  if (ver && !f) document.body.append(f = el('div', { id: 'faixaNav', role: 'complementary', 'aria-label': 'Usar no navegador' }, el('button', { class: 'elo', id: 'fxAbre', title: 'Abre no seu navegador', onclick: async () => { const r = await window.estante.site(ondeWeb()); if (r.erro) avisar('Não consegui abrir o navegador. O endereço é ' + PVWEB) } }, globo(), el('span', {}, "Use o Player's Vault no navegador, sem instalar")), el('button', { class: 'dXb', id: 'fxX', 'aria-label': 'Esconder até abrir o programa de novo', title: 'Esconder até abrir o programa de novo', onclick: () => { faixaFora = true; pintaFaixa() } }, '×')))
  if (f) f.hidden = !ver; document.body.classList.toggle('temFaixa', ver)
}
// No site: abre na aba que veio no endereço e limpa o endereço. Nome desconhecido, conta fora ou lista vazia: fica na tela inicial.
function abaDoEndereco() {
  const k = location.hash.slice(1); if (!k) return; history.replaceState(null, '', location.pathname + location.search)
  if (!Object.hasOwn(ABAWEB, k) || !Conta.quem() || !B.jogos.length || aba !== 'bib' || v.pag) return; const [a, t] = ABAWEB[k]; lgS.l = ''; if (t) lg.t = t; mudaAba(a)
}
// Depois de entrar: se as duas listas são diferentes, a pessoa escolhe qual vale.
function entrou(r) {
  const d = $('#contaD'); if (!r) { d.close(); return avisar('Pronto: a sua biblioteca agora acompanha a conta') }
  const usa = q => async e => { e.currentTarget.disabled = true; try { await r.usa(q); d.close(); avisar('Pronto: a sua biblioteca agora acompanha a conta') } catch (x) { avisar(x.message) } }
  d.replaceChildren(el('h2', {}, 'Qual lista vale?'), el('p', {}, 'A lista deste aparelho e a da conta são diferentes. A que não for escolhida fica guardada numa cópia aqui.'), el('div', { class: 'cons' }, el('button', { class: 'forte', id: 'ctConta', onclick: usa('conta') }, 'A da conta (' + r.la.toLocaleString('pt-BR') + ' jogos)'), el('button', { id: 'ctAqui', onclick: usa('aqui') }, 'A deste aparelho (' + r.aqui.toLocaleString('pt-BR') + ' jogos)')), el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Cancelar')))
}
function telaConta(criar) {
  const d = $('#contaD'), er = el('p', { class: 'erroA', role: 'alert' }), campo = (t, a) => { const i = el('input', { autocapitalize: 'none', spellcheck: false, ...a }); return [i, el('label', {}, t, i)] }, tenta = (b, f, txt) => async () => { er.textContent = ''; b.disabled = true; const t = b.textContent; b.textContent = txt; try { await f() } catch (e) { er.textContent = e.name === 'OperationError' ? 'Nome ou senha não conferem.' : e.message } b.disabled = false; b.textContent = t }
  if (Conta.quem()) {
    const [s1, l1] = campo('Nova senha', { type: 'password', autocomplete: 'new-password' }), bs = el('button', {}, 'Trocar senha'); bs.onclick = tenta(bs, async () => { await Conta.novaSenha(s1.value); s1.value = ''; avisar('Senha trocada. Nos outros aparelhos, entre de novo.') }, 'Trocando…')
    const [n1, l2] = campo('Para apagar, escreva o nome da conta', {}), ba = el('button', { class: 'risco' }, 'Apagar a conta'); ba.onclick = tenta(ba, async () => { if (n1.value.trim() !== Conta.quem()) throw Error('O nome não confere.'); await Conta.apaga(); d.close(); avisar('Conta apagada do site. A lista deste aparelho continua aqui.') }, 'Apagando…')
    const es = el('p', { class: 'dicaT', role: 'status' }), sy = el('button', { class: 'forte', id: 'ctSinc', onclick: () => Conta.roda(true) }, 'Sincronizar agora'), pes = () => { if (!Conta.quem()) return; const s = Conta.st(), n = B ? B.jogos.length : 0; sy.disabled = s.indo; es.className = s.erro ? 'erroA' : 'dicaT'; es.textContent = s.indo ? 'Sincronizando…' : s.erro || (n ? txt(n, 'jogo', 'jogos') + ' nesta conta.' : 'A conta ainda está sem jogos. No computador, abra o Player\'s Vault, vá em Configurações, "Sua conta", e entre com este mesmo nome e senha. Depois volte aqui e sincronize.') }; pes(); Conta.aoMudar(() => es.isConnected && pes())
    d.replaceChildren(el('h2', {}, 'Você já está conectado'), el('p', {}, 'Conta: ', el('b', {}, Conta.quem())), es, sy, er, blocoMail(), el('details', { id: 'ctTs' }, el('summary', {}, 'Trocar a senha'), l1, bs), el('h3', {}, 'Sair'), el('p', { class: 'dicaT' }, 'A lista continua neste aparelho, mas para de acompanhar a conta.'), el('button', { onclick: async () => { await Conta.sai(); d.close(); avisar('Você saiu da conta') } }, 'Sair deste aparelho'), el('details', {}, el('summary', {}, 'Apagar a conta'), el('p', { class: 'dicaT' }, 'Tira do site, para sempre, a biblioteca, o perfil público e quem você segue. Se você usa a mesma conta no Quick Save, os dados dele também saem. Não mexe na lista deste aparelho.'), l2, ba), el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Fechar')))
  } else {
    const [n, ln] = campo('Nome da conta', { id: 'ctN', autocomplete: 'username', maxLength: 30 }), [s, ls] = campo('Senha', { id: 'ctS', type: 'password', autocomplete: criar ? 'new-password' : 'current-password' }), [s2, l2] = campo('Repita a senha', { id: 'ctS2', type: 'password', autocomplete: 'new-password' }), [em, le] = campo('E-mail para recuperar a conta (opcional)', { id: 'ctE', type: 'email', autocomplete: 'email', maxLength: 120 }), b = el('button', { class: 'forte', id: 'ctVai' }, criar ? 'Criar conta' : 'Entrar'), cmX = el('div', { id: 'ctM' }, criar ? el('p', { class: 'dicaT' }, 'Guarde bem a senha: ela não pode ser recuperada. Enquanto algum aparelho estiver conectado, dá para trocar por ele.') : '')
    Conta.mail.liga().then(l => { if (l && cmX.isConnected) { cmX.replaceChildren(...(criar ? [le, el('p', { class: 'dicaT' }, 'Sem e-mail, quem esquece a senha perde a conta. ' + AVISOM)] : [el('button', { class: 'elo', id: 'ctEsq', onclick: telaEsqueci }, 'Esqueci o nome ou a senha')])); if (criar) $('#ctP').textContent = CRIAM } })
    b.onclick = tenta(b, async () => { if (criar) { if (s.value !== s2.value) throw Error('As duas senhas não são iguais.'); const m = em.value.trim(); await Conta.cria(n.value, s.value); avisar('Conta criada. Entre com ela no outro aparelho.'); if (!m) return d.close(); try { await Conta.mail.pede(m); return telaMail(m, () => d.close()) } catch (x) { avisar('Conta criada, mas o e-mail não foi: ' + x.message); return telaConta() } }
      entrou(await Conta.entra(n.value, s.value)) }, criar ? 'Criando…' : 'Entrando…')
    for (const i of [n, s, s2, em]) i.addEventListener('keydown', e => { if (e.key === 'Enter') b.click() })
    d.replaceChildren(el('h2', {}, criar ? 'Criar conta' : 'Entrar na conta'), el('p', { id: 'ctP' }, criar ? 'Não precisa de e-mail. Os seus jogos vão para o site embaralhados com a sua senha: nem quem cuida dele consegue ler. Os logins das lojas nunca saem do seu computador.' : 'A mesma conta vale no programa e no site.'), ln, ls, criar ? l2 : '', cmX, er,
      el('div', { class: 'pe' }, el('button', { class: 'esq elo', id: 'ctTroca', onclick: () => telaConta(!criar) }, criar ? 'Já tenho conta' : 'Criar uma conta'), el('button', { onclick: () => d.close() }, 'Cancelar'), b))
  } if (!d.open) d.showModal(); const p = d.querySelector('#ctN'); if (p) p.focus()
}
