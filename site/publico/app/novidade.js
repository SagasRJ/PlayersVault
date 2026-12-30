// Aviso de versão nova: o símbolo ao lado dos botões da janela, a tela "Nova versão" e a parte de atualizações em Configurações.
let ATU = null
const bAtu = el('button', { id: 'bAtu', hidden: true, 'data-dica': 'Tem uma versão nova', 'aria-label': 'Tem uma versão nova. Ver e atualizar', onclick: () => telaAtu() })
{ const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M12 4v11m0 0 5-5m-5 5-5-5M5 20h14'); s.append(p); bAtu.append(s) } document.body.append(bAtu)
function chegouAtu(x) { ATU = x; const tem = !!(x && x.nova); bAtu.hidden = !tem; document.body.classList.toggle('temAtu', tem); return x }
async function procuraAtu(mao) { const r = await window.estante.atualiza(mao ? 'procurar' : 'auto?'); if (r.erro) { if (mao) throw Error(r.erro); return ATU } return chegouAtu(r.ok) }
const notasV = t => el('div', { class: 'notas', tabindex: 0 }, ...t.split(/\r?\n/).map(t => t.replace(/^#+\s*/, '').replace(/^\s*[-*]\s+/, '• ').replace(/\*\*|`/g, '').trim()).filter(Boolean).map(t => el('p', {}, t)))
// Primeira abertura depois de atualizar: diz que deu certo e o que mudou.
window.estante.atualiza('chegou').then(async r => { if (!r.ok) return; await telaPronta; const { v, notas } = r.ok, d = $('#nova'), ok = el('button', { class: 'forte', id: 'atOk', onclick: () => d.close() }, 'Entendi')
  if (document.querySelector('dialog[open]')) return avisar('Atualizado para a versão ' + v); d.replaceChildren(el('h2', {}, 'Atualizado para a versão ' + v), el('p', {}, 'Deu tudo certo. Sua lista, estrelas, logins e save continuam como estavam.'), ...(notas.trim() ? [el('h3', {}, 'O que mudou'), notasV(notas)] : []), el('div', { class: 'pe fixo' }, ok)); d.showModal(); ok.focus() })
function telaAtu() {
  if (!ATU || !ATU.nova) return; const d = $('#nova'), n = ATU.nova, est = el('p', { class: 'dicaT', role: 'status' }), barra = el('progress', { max: 100, value: 0, hidden: true, 'aria-label': 'Baixando' })
  const vai = el('button', { class: 'forte', id: 'atVai', onclick: async () => {
    if (n.completo) { window.estante.atualiza('pagina'); return }
    vai.disabled = dep.disabled = true; barra.hidden = false; est.textContent = 'Baixando…'; const r = await window.estante.atualiza('instalar')
    if (r.erro) { vai.disabled = dep.disabled = false; barra.hidden = true; vai.textContent = 'Tentar de novo'; est.textContent = 'Não atualizou: ' + r.erro + '.' }
    else if (r.ok === 'pagina') { vai.disabled = dep.disabled = false; barra.hidden = true; est.textContent = 'Esta versão precisa do instalador completo. Abri a página para você baixar.' } else est.textContent = 'Pronto. Reabrindo o app…' } }, n.completo ? 'Abrir a página' : 'Atualizar agora'), dep = el('button', { onclick: () => d.close() }, 'Depois')
  d.replaceChildren(el('h2', {}, 'Nova versão ' + n.v), el('p', {}, 'Você usa a ' + ATU.atual + '. ' + (n.completo ? 'Esta atualização é feita pelo instalador completo.' : 'O download é pequeno (' + n.mb.toFixed(1).replace('.', ',') + ' MB) e o app reabre sozinho. ') + 'Sua lista, estrelas, logins e save ficam como estão.'),
    ...(n.notas.trim() ? [el('h3', {}, 'O que mudou'), notasV(n.notas)] : []), barra, est, el('div', { class: 'pe fixo' }, dep, vai))
  telaAtu.anda = x => { if (x.total) barra.value = Math.min(100, x.n / x.total * 100); est.textContent = x.instala ? 'Instalando…' : 'Baixando… ' + Math.round(barra.value) + '%' }
  if (!d.open) d.showModal(); vai.focus()
}
window.estante.aoAtualizar(x => { if (telaAtu.anda) telaAtu.anda(x) })
$('#nova').addEventListener('cancel', e => { if ($('#atVai') && $('#atVai').disabled) e.preventDefault() })
function blocoAtu() {
  const cx = el('div', { class: 'caixa', id: 'cAtu' }), pinta = (msg, ruim) => { const x = ATU || {}
    cx.replaceChildren(el('p', {}, el('b', {}, 'Versão instalada: '), x.atual || ''), msg ? el('p', { class: ruim ? 'erroA' : '', role: 'status' }, msg) : x.nova ? el('p', {}, 'Tem uma versão nova: ' + x.nova.v + '.') : x.quando ? el('p', { class: 'dicaT' }, 'Última procura: ' + new Date(x.quando).toLocaleString('pt-BR')) : '',
      el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'atAuto', checked: x.auto !== false, onchange: async e => { const r = await window.estante.atualiza(e.target.checked ? 'liga' : 'desliga'); if (r.ok) ATU = r.ok } }), 'Avisar quando abrir o app e houver versão nova'),
      el('div', { class: 'cons' }, x.nova && el('button', { class: 'forte', onclick: () => { $('#conf').close(); telaAtu() } }, 'Ver a versão nova'), el('button', { id: 'atProcura', onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Procurando…'; try { const y = await procuraAtu(true); pinta(y.nova ? '' : 'Você já está na versão mais nova.') } catch (er) { pinta('Não consegui procurar: ' + er.message + '.', true) } $('#atProcura') && $('#atProcura').focus() } }, 'Procurar atualização'))); limpaTexto(cx) }
  if (ATU) pinta(); else window.estante.atualiza('info').then(r => { if (r.ok) ATU = r.ok; pinta() }); return el('div', { class: 'grupoS' }, el('h3', {}, 'Atualizações'), cx)
}
// Ao abrir, a versão nova já aparece na frente. "Depois" deixa para a próxima vez que o app abrir; o símbolo de cima continua ali.
setTimeout(async () => { const x = await procuraAtu(false).catch(() => null); if (!x || !x.nova || x.auto === false) return; await telaPronta; for (let i = 0; i < 600 && document.querySelector('dialog[open]'); i++) await new Promise(r => setTimeout(r, 1000)); if (ATU && ATU.nova && !document.querySelector('dialog[open]')) telaAtu() }, 1500); setInterval(() => procuraAtu(false), 6 * 36e5)

// Login pelo navegador da pessoa: uma tela por passo, com um desenho do que copiar. O app percebe sozinho quando ela copia.
let passoNav = null
const teclaNav = t => el('kbd', {}, t)
// Desenho do navegador: mostra onde está o que precisa ser copiado.
function desenhoNav(f) {
  const barra = el('div', { class: 'nvBarra' }, el('i'), el('i'), el('i'), el('span', { class: 'nvEnd' + (f.copia === 'endereco' ? ' alvo' : '') }, f.copia === 'endereco' ? f.ex : ''))
  return el('div', { class: 'nvJan', 'aria-hidden': 'true' }, barra, f.copia === 'endereco' ? el('b', { class: 'nvSeta' }, '↑ É isto que você copia') : null, el('div', { class: 'nvPag' }, f.copia === 'endereco' ? el('small', {}, '(a página em si não importa)') : f.copia === 'pagina' ? el('span', { class: 'alvo' }, f.ex) : el('span', {}, 'Chave: ', el('span', { class: 'alvo' }, f.ex))))
}
// Desenho do formulário da Steam, já preenchido como deve ficar.
const formNav = () => el('div', { class: 'nvJan', 'aria-hidden': 'true' }, el('div', { class: 'nvBarra' }, el('i'), el('i'), el('i'), el('span', { class: 'nvEnd' }, 'steamcommunity.com/dev/apikey')), el('div', { class: 'nvPag nvForm' }, el('span', {}, 'Nome do domínio: ', el('span', { class: 'nvCampo' }, 'localhost')), el('span', {}, '☑ Concordo com os termos'), el('span', { class: 'nvBt' }, 'Registrar')))
const formItch = () => el('div', { class: 'nvJan', 'aria-hidden': 'true' }, el('div', { class: 'nvBarra' }, el('i'), el('i'), el('i'), el('span', { class: 'nvEnd' }, 'itch.io/user/settings/api-keys')), el('div', { class: 'nvPag nvForm' }, el('b', {}, 'API keys'), el('span', { class: 'nvBt' }, 'Generate new API key')))
// Desenho do botão da Nintendo com o menu do botão direito aberto.
const linkNav = () => el('div', { class: 'nvJan', 'aria-hidden': 'true' }, el('div', { class: 'nvBarra' }, el('i'), el('i'), el('i'), el('span', { class: 'nvEnd' }, 'accounts.nintendo.com')), el('div', { class: 'nvPag nvLk' }, el('span', { class: 'nvVerm' }, 'Selecionar esta conta'), el('div', { class: 'nvMenu' }, el('span', {}, 'Abrir link em uma nova guia'), el('span', { class: 'alvo' }, 'Copiar endereço do link'))))
const comoNav = f => f.copia === 'link' ? [['Clique no botão vermelho com o ', el('b', {}, 'botão direito'), ' do mouse. Não use o esquerdo.'], ['No menu que abrir, clique em ', el('b', {}, 'Copiar endereço do link'), '. No Firefox é ', el('b', {}, 'Copiar link'), '.'], ['Volte para cá. Esta tela fecha sozinha.']] : f.copia === 'endereco' ? [['Clique uma vez no endereço, lá no alto do navegador. Ele fica marcado de azul.'], ['Segure a tecla ', teclaNav('Ctrl'), ' e aperte ', teclaNav('C'), '. Pronto, copiou.'], ['Volte para cá. Esta tela fecha sozinha.']]
  : f.copia === 'pagina' ? [['Clique em qualquer lugar vazio dessa página.'], ['Segure ', teclaNav('Ctrl'), ' e aperte ', teclaNav('A'), '. O texto todo fica marcado de azul.'], ['Ainda segurando ', teclaNav('Ctrl'), ', aperte ', teclaNav('C'), '. Pronto, copiou.'], ['Volte para cá. Esta tela fecha sozinha.']]
    : [['Clique duas vezes em cima da chave. Ela fica marcada de azul.'], ['Segure a tecla ', teclaNav('Ctrl'), ' e aperte ', teclaNav('C'), '. Pronto, copiou.'], ['Volte para cá. Esta tela fecha sozinha.']]
function pintaNav() {
  const d = $('#gog'), { x, n } = passoNav, da = { GOG: 'na GOG', Epic: 'na Epic', Steam: 'na Steam', Amazon: 'na Amazon', PlayStation: 'na PlayStation', Nintendo: 'na Nintendo', 'itch.io': 'no itch.io' }[x.loja] || 'em ' + x.loja, vai = k => { passoNav.n = k; pintaNav() }
  const er = el('p', { class: 'erroA', id: 'gEr', role: 'alert', hidden: true }), mostraEr = (r, a) => { er.hidden = !r.erro; er.textContent = r.erro ? a + r.erro + '.' : '' }, st = el('p', { class: 'nvSt', id: 'gSt', role: 'status', hidden: true })
  const pe = (...b) => el('div', { class: 'pe fixo' }, el('button', { id: 'gPula', class: 'esq', onclick: () => window.estante.gog('pular') }, 'Agora não'), ...b); d.setAttribute('aria-label', 'Entrar ' + da)
  const f = x.fases[n], ultimo = n === x.fases.length - 1, ante = n > 0 ? el('button', { id: 'gAnte', onclick: () => vai(n - 1) }, 'Voltar um passo') : null
  const abre = async k => { const r = await window.estante.gog('abrir', k); mostraEr(r, 'Não consegui abrir o navegador: '); if (r.erro) return; if (f.espera || f.ja) { st.hidden = false; st.textContent = f.reserva ? 'Abri no seu navegador. Clique no botão vermelho e aceite abrir o Player\'s Vault…' : f.espera ? 'Abri no seu navegador. Esperando você confirmar lá…' : 'Abri no seu navegador. Quando terminar lá, volte e clique em "' + f.ja + '".'; const j = $('#gJa'); if (j) j.classList.add('forte') } else if (passoNav && passoNav.n === n && !ultimo) vai(n + 1) }
  const botJan = t => el('button', { id: 'gJan', onclick: () => window.estante.gog('janela') }, t)
  const cola = el('input', { id: 'gCola', placeholder: x.cola, 'aria-label': 'Cole aqui' })
  d.replaceChildren(el('p', { class: 'nvN' }, f.extra ? 'Outro jeito' : (t => t === 1 ? 'Um passo só' : 'Passo ' + (n + 1) + ' de ' + t)(x.fases.filter(y => !y.extra).length)), el('h2', {}, f.tit), el('p', {}, f.txt), ...(f.copia ? [f.copia === 'link' ? linkNav() : desenhoNav(f), el('ol', { class: 'gPassos' }, ...comoNav(f).map(l => el('li', {}, ...l)))] : []),
    f.desenho ? (f.desenho === 'itch' ? formItch() : formNav()) : '', f.lista ? el(f.solta ? 'ul' : 'ol', { class: 'gPassos' }, ...f.lista.map(t => el('li', {}, t))) : '',
    f.abre !== undefined || f.ja ? el('div', { class: 'cons' }, f.abre !== undefined ? el('button', { class: 'forte', id: 'gAbre', onclick: () => abre(f.abre) }, f.rot) : null, f.ja ? el('button', { id: 'gJa', class: f.abre === undefined ? 'forte' : '', onclick: () => vai(n + 1) }, f.ja) : null, f.reserva ? el('button', { id: 'gRes', onclick: () => vai(n + 1) }, f.reserva) : null) : '', x.janela && !n && f.abre === 0 && x.loja !== 'Nintendo' ? el('div', { class: 'nvOu' }, el('p', {}, el('b', {}, 'Prefere não copiar nada? '), 'Entre por uma janela do app: você digita a senha e ela fecha sozinha. A senha salva no seu navegador não aparece lá.'), botJan('Entrar sem copiar nada')) : '', st, f.cuida ? el('p', { class: 'dicaT' }, f.cuida) : '', f.segredo ? el('div', { class: 'nvSeg', role: 'note' }, el('b', {}, 'Guarde só para você'), el('span', {}, f.segredo)) : '', er,
    f.copia ? el('details', {}, el('summary', {}, 'Copiei e nada aconteceu'), el('p', { class: 'dicaT' }, 'Clique no campo, segure Ctrl, aperte V e depois clique em Usar.'), el('div', { class: 'junta' }, cola, el('button', { id: 'gUsa', onclick: async () => mostraEr(await window.estante.gog('colar', cola.value), 'Não deu: ') }, 'Usar'))) : f.abre === 0 ? el('p', { class: 'dicaT' }, 'O app não vê a sua senha.') : '',
    pe(ante, x.janela && (n || f.abre !== 0 || x.loja === 'Nintendo') ? botJan('Entrar por uma janela do app') : null))
  if (f.copia) { st.hidden = false; st.textContent = 'Esperando você copiar…' }
  for (const e of [d, ...d.querySelectorAll('.pe,.cons')]) limpaTexto(e); d.scrollTop = 0; const b = d.querySelector('#gAbre,#gJa'); if (b) b.focus()
}
window.estante.aoGog(x => {
  const d = $('#gog'); if (!x) { passoNav = null; if (d.open) d.close(); return }
  if (x.fases) { passoNav = { x, n: 0 }; pintaNav(); if (!d.open) d.showModal(); const b = d.querySelector('#gAbre,#gJa'); if (b) b.focus(); return } if (!passoNav) return
  const f = passoNav.x.fases[passoNav.n]; if (x.chegou) { if (f && f.espera === x.chegou) { passoNav.n++; pintaNav() } return }
  const s = $('#gSt'); if (!s) return; if (x.aviso) { s.hidden = false; s.textContent = x.aviso } else if (x.outra && f && f.copia) { s.hidden = false; s.classList.add('ruim'); s.textContent = 'Você copiou outra coisa. O app precisa ' + (/^o /.test(f.deve) ? 'd' + f.deve : /^a /.test(f.deve) ? 'd' + f.deve : 'de ' + f.deve) + '. Tente de novo.' }
})
$('#gog').addEventListener('cancel', e => { e.preventDefault(); window.estante.gog('pular') })
