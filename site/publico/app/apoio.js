// Apoio ao projeto por Pix. O QR Code só abre quando a pessoa clica. O convite (convidaPix) aparece uma vez na vida, nunca na primeira abertura. Não libera nada e não usa a internet: o código e o QR Code (arte/pix.svg, feito por ferramentas/pix.py) ficam no programa.
const PIX = '00020126580014BR.GOV.BCB.PIX0136c85061a0-874b-4ab5-a942-88098b4f4afd5204000053039865802BR5913PLAYERS VAULT6009SAO PAULO62140510tTXjrvblum6304B77F'
const coracao = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z'); s.append(p); return s }
// Confere o que ficou na área de transferência: só diz "copiado" se for o código inteiro.
async function copiaPix() { try { await navigator.clipboard.writeText(PIX); const r = await window.estante.textoCopiado(); return !!r && r.ok === PIX } catch { return false } }
function quadroPix() {
  const st = el('p', { class: 'pixS', role: 'status' }), dentro = el('div', { class: 'pixD', hidden: true }, el('img', { src: 'arte/pix.svg', width: 228, height: 228, alt: 'QR Code do Pix para apoiar o Player\'s Vault', draggable: false }),
    el('div', {}, el('p', {}, 'Leia o QR Code com o app do seu banco ou copie o código.'),
      el('button', { class: 'pixB pixC', onclick: async () => { st.textContent = ''; st.textContent = await copiaPix() ? 'Código copiado. Agora cole no app do seu banco.' : 'Não consegui copiar. Use o QR Code ao lado.' } }, 'Copiar código Pix'), st))
  const b = el('button', { class: 'pixB pixA', 'aria-expanded': 'false', onclick: () => abre(dentro.hidden) }, coracao(), 'Apoiar com Pix'), abre = s => { dentro.hidden = !s; b.setAttribute('aria-expanded', String(s)); if (!s) st.textContent = '' }
  const q = el('section', { class: 'pixQ', 'aria-label': 'Apoiar o projeto' }, el('p', {}, 'O Player\'s Vault é gratuito e continua assim. Se ele é útil para você, dá para apoiar com um Pix, no valor que quiser. A doação não libera nada a mais.'), b, dentro); q.abre = abre; return q
}
// Botão do topo das Configurações: mostra só o quadro, já aberto, no lugar da aba. Rolar até o fim da aba Geral não serve: os blocos de cima carregam depois e empurram o quadro.
const botaoApoiar = (tabs, corpo) => el('button', { class: 'pixB pixT', onclick: () => { Skin.sai(); for (const b of tabs.children) b.setAttribute('aria-selected', 'false'); const q = quadroPix(); q.abre(true); corpo.replaceChildren(q); $('#conf').scrollTop = 0 } }, coracao(), 'Apoiar')
document.querySelector('#apoio').append(quadroPix())

// Convite: uma única vez, com o programa já em uso. Se outra janela estiver aberta, uma busca correndo ou a pessoa digitando, fica para a próxima vez que ela abrir o programa.
function convidaPix() {
  if (!B || B.cfg.pixVisto || document.querySelector('dialog[open]') || buscando || $('#q').value) return false
  const d = $('#pixJ'); B.cfg.pixVisto = true; window.estante.salvar(B)
  d.replaceChildren(el('h2', {}, 'Está gostando do Player\'s Vault?'), quadroPix(), el('p', { class: 'dicaT' }, 'Esta janela aparece só esta vez. Se mudar de ideia, o botão "Apoiar" fica no topo das Configurações.'), el('div', { class: 'pe' }, el('button', { id: 'pixN', autofocus: true, onclick: () => d.close() }, 'Agora não')))
  d.showModal(); return true
}
async function agendaPix() { if (!B.cfg.tem || !B.jogos.length || B.cfg.pixVisto) return; const s = await window.estante.save('info').catch(() => null); if (s && s.ok && s.ok.teste) return; setTimeout(convidaPix, 5000) }
