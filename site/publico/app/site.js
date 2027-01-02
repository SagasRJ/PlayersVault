// O que muda na tela quando ela roda no site: some o que depende do Windows e entra "Trazer meus jogos".
document.body.classList.add('web')
const BAIXAR = '/baixar'
const semBotoes = (c, textos) => { for (const b of c.querySelectorAll('button')) if (textos.some(t => t.test(b.textContent))) b.remove() }
async function importaDoPrograma() { const r = await window.estante.save('abrir'); if (r.erro) avisar(r.erro) }
telaBusca = function () {
  const d = $('#busca'), op = (tit, txt, bot, f, forte) => el('div', { class: 'caixa trz' }, el('div', {}, el('b', {}, tit), el('p', {}, txt)), el('button', { class: forte ? 'forte' : '', onclick: f }, bot)), vai = f => () => { d.close(); f() }
  d.replaceChildren(el('h2', {}, 'Trazer meus jogos'),
    Conta.quem() ? op('Conectado como ' + Conta.quem(), 'Os jogos vêm do programa, no computador: entre lá com esta mesma conta. Se já entrou, sincronize.', 'Abrir a conta', vai(() => telaConta()), true) : typeof telaConta === 'function' ? op('Entrar ou criar conta', 'O jeito mais fácil: o programa lê as lojas no seu computador e a lista aparece aqui sozinha.', 'Entrar ou criar', vai(() => telaConta()), true) : '',
    op('Importar do programa', 'No programa, abra Configurações, Geral, Seu save e clique em "Salvar uma cópia…". Depois escolha aqui esse arquivo.', 'Escolher arquivo', importaDoPrograma),
    op('Colar ou importar uma lista', 'De um texto, planilha ou de sites como HowLongToBeat e Backloggd.', 'Colar lista', vai(() => { mudaAba('log', true); telaCola() })),
    op('Adicionar um por um', 'Escreva o nome e a loja. A capa aparece sozinha quando a Steam tem o jogo.', 'Adicionar jogo', vai(() => ficha())),
    el('p', { class: 'dicaT' }, 'As lojas não deixam um site ler os seus jogos. Por isso a leitura da Steam, PlayStation, Epic e outras acontece no ', el('a', { href: BAIXAR }, 'programa para Windows'), ', que é gratuito.'),
    el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Fechar'))); if (!d.open) d.showModal()
}
blocoAtu = () => el('div', { class: 'caixa', id: 'cAtu' }, el('p', {}, el('b', {}, 'Você está no site. '), 'O programa para Windows lê as suas lojas e abre os jogos.'), el('div', { class: 'cons' }, el('a', { class: 'botA', href: BAIXAR }, 'Baixar o programa')))
pintaFaixa = () => {}; blocoNav = () => '' // Já está no navegador.
blocoSave = () => el('div', { class: 'grupoS' }, el('h3', {}, 'Seus dados neste navegador'), el('div', { class: 'caixa', id: 'cSave' }, el('p', {}, 'A sua lista fica guardada neste navegador. Se você limpar os dados dele, ela some daqui.'), el('div', { class: 'cons' }, el('button', { onclick: () => window.estante.save('exportar') }, 'Salvar uma cópia…'), el('button', { id: 'svAbre', onclick: importaDoPrograma }, 'Importar do programa…'))))
{ const antes = confGeral; confGeral = c => { antes(c); let some = false; for (const e of [...c.children]) { if (e.tagName === 'H3') some = /^(Horas do Playnite|Lojas e logins|Backlog automático|Horas )/.test(e.textContent); if (some) e.remove() } semBotoes(c, [/^Abrir pasta dos dados/, /^Tentar de novo as que faltam/]) } }
$('#bBusca').textContent = 'Trazer jogos'
// Toque longo abre o menu do jogo no iPhone, que não avisa o clique direito.
if (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) { let t = 0, p; const para = () => clearTimeout(t); addEventListener('touchstart', e => { para(); if (e.touches.length > 1) return; const o = e.touches[0], alvo = e.target; p = [o.clientX, o.clientY]; t = setTimeout(() => alvo.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: p[0], clientY: p[1] })), 550) }, { passive: true }); addEventListener('touchmove', e => { const o = e.touches[0]; if (p && Math.hypot(o.clientX - p[0], o.clientY - p[1]) > 10) para() }, { passive: true }); addEventListener('touchend', para); addEventListener('touchcancel', para) }
window.estante.aoReceber(x => { CP = x.capas; D = x.d; pintar(); if (x.ass) chegouAss(x.ass) })
// Capa que não abriu: volta a mostrar o nome do jogo no lugar da imagem quebrada.
const ruins = new Set(); addEventListener('error', e => { const i = e.target; if (!(i instanceof HTMLImageElement)) return; const c = i.closest('.capa[data-id]'), id = c && c.dataset.id; if (id && CP[id] && i.src === new URL(CP[id], location.href).href) { ruins.add(CP[id]); delete CP[id]; clearTimeout(tRuim); tRuim = setTimeout(() => B && $('dialog[open]') === null && pintar(), 400) } else i.style.visibility = 'hidden' }, true); let tRuim = 0
// Chave para o Quick Save. Só no site, por enquanto.
{ const c = el('div', { class: 'chavePQ', role: 'navigation', 'aria-label': 'Trocar de aplicativo' }, el('span', { 'aria-current': 'page' }, document.querySelector('.logo>svg').cloneNode(true), "Player's Vault"), el('a', { href: 'https://quick-save.pages.dev/', title: 'Ir para o Quick Save' }, el('img', { src: '/app/arte/quicksave.png', alt: '' }), 'Quick Save')); document.querySelector('header').prepend(c) }
// Celular: "Trazer jogos" e "Adicionar jogo" são da biblioteca. Ficam no começo dela e rolam junto; a engrenagem sobe para o lado do perfil.
{ const m = matchMedia('(max-width:700px)'), ac = el('div', { class: 'linha acoesB' }), li = document.querySelector('header .linha'), b = [$('#bBusca'), $('#bNovo')], poe = () => { if (m.matches) { ac.append(...b); $('#bPerfil').before($('#bMais')) } else li.append(...b, $('#bMais')) }; document.querySelector('header').after(ac); m.addEventListener('change', poe); poe() }

// As conquistas são lidas só pelo programa. Sem nenhuma leitura guardada, diz isso em vez de não fazer nada.
{ const antes = telaCq; telaCq = async ja => { const i = ((await window.estante.conq('info')).ok || {}).info || {}; if (Object.values(i).some(x => x.quando)) { await antes(ja); const b = $('#cqLer'); if (b) b.hidden = true; return }
  const d = $('#conq'); d.replaceChildren(el('h2', {}, 'Montar o backlog pelas conquistas'), el('p', {}, 'As conquistas são lidas pelo programa, no computador. Lá, abra o Backlog, toque em "Montar pelas conquistas" e entre com esta mesma conta: o resultado aparece aqui sozinho.'), el('p', { class: 'dicaT' }, 'Sem o programa, use "Colar, copiar ou importar lista" ou adicione um jogo por vez.'), el('div', { class: 'pe' }, el('button', { onclick: () => d.close() }, 'Fechar'), el('a', { class: 'botA', href: BAIXAR }, 'Baixar o programa'))); if (!d.open) d.showModal() } }
// Pede ao navegador para não apagar a lista sozinho quando faltar espaço. O Firefox mostraria uma pergunta, então lá não pede.
if (navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) setTimeout(() => { if (B && B.jogos.length) navigator.storage.persist().catch(() => {}) }, 5000)
// O botão (ou gesto) de voltar do celular fecha o que está aberto e anda para trás dentro do aplicativo, em vez de sair do site.
// Um passo guardado no navegador segura a saída; ele só existe quando há para onde voltar.
{ let guarda = !!(history.state && history.state.pv)
  const sobra = () => { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) return d.id === 'folha' ? () => d.close() : d.id === 'tem' && !botaoSair(d) ? null : () => fechaJanela(d); if (!$('#menu').hidden) return () => fechaMenu(); if (painelCel && !$('#painel').hidden) return () => { painelCel = false; painel() }
    if (ladoId && !lado.hidden && !emD()) return () => fechaLado(true); if (aba === 'lis' && !v.pag && (lgS.l || lgS.pl)) return () => { lgS.l = lgS.pl = ''; pintaLog(); scrollTo(0, 0) }; if (hi > 0) return () => irH(-1); if (v.pag) return () => fecharPagina(); return null }
  const arma = () => { if (!guarda && sobra()) { history.pushState({ pv: 1 }, ''); guarda = true } }
  addEventListener('click', () => setTimeout(arma, 80), true)
  addEventListener('popstate', () => { if (N.pedido(location.hash)) return; guarda = false; const f = sobra(); if (!f) return history.back(); f(); setTimeout(arma, 80) }) }
