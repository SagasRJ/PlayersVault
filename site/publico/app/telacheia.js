// Tela cheia das listas, para transmissão ao vivo: só o título e os jogos, sem nada do app. Continua dando para arrastar.
// O tamanho das capas é o maior que mostra a lista inteira sem rolar; lista grande demais fica num tamanho bom de ver e rola.
let soEm = '', soY = 0, soQuieto = 0, soQuadro = 0
const cheiaOn = () => !!soEm
const btCheia = l => el('button', { id: 'liCheia', title: 'Só a lista na tela, para transmitir ou gravar', onclick: () => entraCheia(l.id) }, 'Tela cheia')
function entraCheia(id) {
  soEm = id; soY = scrollY; document.body.classList.add('soLista'); let b = $('#soSai'); if (!b) { b = el('button', { id: 'soSai', onclick: saiCheia }, 'Sair da tela cheia'); document.body.append(b) } b.hidden = false; scrollTo(0, 0); cabeCheia(); mexeuCheia()
  // Sem tela cheia no aparelho (iPhone), a lista ocupa a janela do mesmo jeito.
  const d = document.documentElement; if (d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(() => navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(['Escape'])).catch(() => {})
}
function saiCheia() {
  if (!soEm) return; soEm = ''; clearTimeout(soQuieto); document.body.classList.remove('soLista', 'soParado'); document.body.style.removeProperty('--sj'); const b = $('#soSai'); if (b) b.hidden = true
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); scrollTo(0, soY); const f = $('#liCheia'); if (f) f.focus({ preventScroll: true })
}
function cabeCheia() {
  const L = $('#log'), s = document.body.style, tier = !!L.querySelector('.ti'), [de, ate, sobra] = tier ? innerWidth < 560 ? [150, 34, 50] : [150, 46, 62] : [300, innerWidth < 560 ? 80 : 96, innerWidth < 560 ? 104 : 150]; if (!soEm || L.querySelector('.liI.lin')) return
  for (let n = de; n >= ate; n -= 2) { s.setProperty('--sj', n + 'px'); if (L.scrollHeight <= innerHeight) return } s.setProperty('--sj', sobra + 'px')
}
// Parado por um instante, somem o botão de sair e o ponteiro.
function mexeuCheia() { if (!soEm) return; document.body.classList.remove('soParado'); clearTimeout(soQuieto); soQuieto = setTimeout(() => { if (soEm && !document.querySelector('dialog[open]')) document.body.classList.add('soParado') }, 2500) }
for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, mexeuCheia, { passive: true })
addEventListener('resize', () => { if (soEm) { cancelAnimationFrame(soQuadro); soQuadro = requestAnimationFrame(cabeCheia) } })
addEventListener('keydown', e => { if (e.key !== 'Escape' || !soEm || e.defaultPrevented || !livre()) return; e.preventDefault(); saiCheia() })
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) saiCheia() })
// Cada mudança na lista refaz a tela: mede de novo. Se a pessoa foi para outro lugar, sai.
new MutationObserver(() => { if (!soEm) return; if (aba !== 'lis' || lgS.l !== soEm) return saiCheia(); cabeCheia() }).observe($('#log'), { childList: true })
new MutationObserver(() => { if (soEm && $('#log').hidden) saiCheia() }).observe($('#log'), { attributes: true, attributeFilter: ['hidden'] })
