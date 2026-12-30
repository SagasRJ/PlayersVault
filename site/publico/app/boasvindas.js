// Primeira abertura: aparelhos, visual e perfil, nesta ordem; no fim abre a busca. Dá para refazer em Configurações.
const ORDEML = ['refugio', 'cinema', ...Object.keys(LAYOUTS).filter(k => k !== 'refugio' && k !== 'cinema')]
function boasVindas(refaz) {
  const d = $('#tem'), sel = new Set(B.cfg.tem || []), p = { ...(refaz ? copia(Pf()) : {}) }; let passo = 0, rolou = 0
  if (!refaz && !B.cfg.perfil) { p.foto = 'g:mascara'; p.capa = 'g:ermo' }
  const mini = s => { const k = Skin.cheia(s).cores, w = el('span', { class: 'sw' }, el('i', {}), el('i', {}), el('i', {}), el('i', {})); [k.topo, k.fundo, k.painel, k.destaque].forEach((x, i) => { w.children[i].style.background = x }); return w }
  // Quem já usou o app antes (outro PC, ou antes de formatar) pode voltar com tudo que tinha feito.
  const qts = (n, x) => n.toLocaleString('pt-BR') + ' ' + x + (n === 1 ? '' : 's')
  const jaUsei = () => {
    const cx = el('div', { class: 'bvS' }), usa = a => async () => { const r = await window.estante.save(a); if (r.erro) avisar(r.erro) }
    const abre = el('button', { id: 'bvAbre', onclick: usa('abrir') }, 'Abrir o meu save…')
    cx.append(el('span', {}, 'Já usou o app antes? Traga de volta seus jogos, estrelas e zerados.'), el('span', { class: 'junto2' }, haConta() ? el('button', { class: 'forte', id: 'bvConta', onclick: () => telaConta() }, 'Entrar na minha conta') : '', abre))
    window.estante.save('procura').then(r => { const s = r.ok; if (!s || !s.jogos || !cx.isConnected) return; cx.classList.add('tem')
      cx.replaceChildren(el('span', {}, el('b', {}, 'Encontrei o seu save' + (s.nome ? ', ' + s.nome : '') + '. '), qts(s.jogos, 'jogo') + ', ' + qts(s.zerados, 'zerado') + ' e ' + qts(s.notas, 'nota') + ', de ' + new Date(s.quando).toLocaleDateString('pt-BR') + '.'), el('span', { class: 'junto2' }, el('button', { class: 'forte', id: 'bvUsa', onclick: usa('achado') }, 'Restaurar'), abre)) }); return cx
  }
  const aparelhos = (c, pode) => { if (!refaz) c.append(jaUsei()); c.append(el('p', {}, 'Marque os aparelhos em que você joga. O app mostra só as bibliotecas deles.'), caixasTem(sel, () => pode(sel.size > 0))); pode(sel.size > 0) }
  const visual = (c, pode, foco) => {
    const l = Skin.layout(), at = Skin.atual(), usa = (f, q) => () => { f(); c.replaceChildren(); visual(c, pode, q) }
    const paletas = el('div', { class: 'skins', role: 'group', 'aria-label': 'Paleta de cores' }, ...[['', 'Cores do layout', null], ...Skin.todas().map(s => [s.id, s.nome, s])].map(([id, t, s]) => el('button', { class: 'sk', 'data-sk': id, 'aria-pressed': String((at ? at.id : '') === id), onclick: usa(() => Skin.usa(id), '[data-sk="' + CSS.escape(id) + '"]') }, mini(s), t)))
    const lays = el('div', { class: 'lays bv', role: 'group', 'aria-label': 'Layout' }, ...ORDEML.map(k => { const i = el('img', { alt: '', draggable: false }); i.src = 'arte/mini-' + k + '.jpg'; return el('button', { 'data-lay': k, 'aria-pressed': String(k === l), onclick: usa(() => { B.cfg.layout = k; window.estante.salvar(B); Skin.aplica() }, '[data-lay=' + k + ']') }, i, LAYOUTS[k]) }))
    c.append(el('p', {}, 'Escolha a cara do programa. Ela muda na hora, e dá para trocar quando quiser.'), el('h3', {}, 'Layout'), lays, el('h3', {}, 'Paleta de cores'), paletas)
    lays.scrollTop = rolou; lays.addEventListener('scroll', () => { rolou = lays.scrollTop })
    limpaTexto(c); pode(true); if (foco) c.querySelector(foco)?.focus({ preventScroll: true })
  }
  const perfil = (c, pode) => {
    const cp = el('div', { class: 'pCapa' }), cx = el('div', {}), nm = el('b', {}), ve = () => { const i = el('img', { alt: '', draggable: false, onerror: () => i.remove() }); if (p.capa) { i.src = imgPerfil(p.capa, 'capa'); cp.replaceChildren(i) } else cp.replaceChildren(); cx.replaceChildren(avatar(p)); nm.textContent = p.nick || 'Seu nome'; for (const g of c.querySelectorAll('.gal')) g.marca() }
    const doPc = k => async () => { const r = await window.estante.perfil(k); if (r.erro) return avisar(r.erro); if (r.ok) { p[k] = r.ok; ve() } }
    c.append(el('div', { class: 'cartaoP bvP' }, cp, el('div', { class: 'pTopo' }, cx, nm)), el('label', {}, 'Seu nome ou apelido', el('input', { id: 'bvNick', maxLength: 30, value: p.nick || '', placeholder: 'Como você quer aparecer', oninput: e => { p.nick = e.target.value; ve() } })),
      el('div', { class: 'galT' }, el('h3', {}, 'Avatar'), el('button', { onclick: doPc('foto') }, 'Usar uma foto minha…')), galeria(p, 'foto', () => ve()), el('div', { class: 'galT' }, el('h3', {}, 'Capa'), el('button', { onclick: doPc('capa') }, 'Usar uma imagem minha…')), galeria(p, 'capa', () => ve()))
    ve(); pode(true)
  }
  const P = [['O que você tem?', aparelhos], ['Escolha o visual', visual], ['Crie o seu perfil', perfil]]
  const fim = async () => { p.nick = (p.nick || '').trim(); B.cfg.perfil = p; B.cfg.tem = APAR.filter(k => sel.has(k)); d.close(); d.classList.remove('bvD'); await gravar(); window.estante.perfil('limpar', [p.foto, p.capa].filter(Boolean)); pintaBotaoPerfil(); topo(); if (!B.jogos.length) telaBusca() }
  const vai = n => {
    passo = n; const c = el('div', { class: 'bvC' }), ok = el('button', { class: 'forte', id: 'bTem', onclick: () => passo < P.length - 1 ? vai(passo + 1) : fim() }, passo < P.length - 1 ? 'Continuar' : 'Concluir')
    d.replaceChildren(...(passo ? [] : [el('img', { class: 'capaPV', src: 'arte/capa.svg', alt: "Player's Vault: todos os seus jogos num lugar só", draggable: false })]), el('div', { class: 'bvT' }, el('h2', {}, P[n][0]), el('span', {}, 'Passo ' + (n + 1) + ' de ' + P.length)), c,
      el('div', { class: 'pe fixo' }, ...(refaz ? [el('button', { class: 'esq', onclick: () => d.close() }, 'Fechar')] : []), ...(n ? [el('button', { id: 'bvVolta', onclick: () => vai(n - 1) }, 'Voltar')] : []), ok))
    P[n][1](c, x => { ok.disabled = !x }); limpaTexto(d); d.scrollTop = 0; if (n === 2) $('#bvNick').focus()
  }
  d.classList.add('bvD'); vai(0); if (!d.open) d.showModal()
}
