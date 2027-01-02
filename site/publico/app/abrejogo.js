// Jogo pedido de fora (botão do Quick Save): abre a página dele na biblioteca. Só procura e mostra; nunca muda nada.
let pediuJ = '' // pedido que ainda não deu para atender
const achaPedido = n => { const k = N.chave(n), E = B.jogos.filter(g => N.chave(g.nome) === k); return E.length ? E : B.jogos.filter(g => nomesDe(g).some(t => N.chave(t) === k)) }
// fim = a lista já está completa: o que não achou, não existe aqui.
function tentaPedido(fim) {
  if (!pediuJ || !B) return; const n = pediuJ, L = achaPedido(n); if (!L.length && !fim) return
  // Sem nenhum jogo ainda: o pedido fica esperando a pessoa entrar. O aviso sai depois da janela de abertura, por cima dela.
  if (!L.length && !B.jogos.length) return setTimeout(() => { if (pediuJ === n && !B.jogos.length) avisar(haConta() && Conta.quem() ? 'Esta conta ainda está sem jogos, então não dá para abrir “' + n + '”' : 'Para abrir “' + n + '”, entre na sua conta') }, 900)
  // Com uma janela aberta, espera: a pessoa pode estar no meio de uma anotação.
  if ([...document.querySelectorAll('dialog[open]')].some(x => x.id !== 'contaD')) return avisar('Feche esta janela para ver “' + n + '”')
  pediuJ = ''; if (L.length === 1) { const era = indo; indo = true; if (aba !== 'bib') mudaAba('bib'); indo = era; return abrirPagina(L[0].id) }
  mudaAba('bib'); $('#q').value = v.q = n; topo(); avisar(L.length ? 'Você tem mais de um jogo com esse nome. Escolha qual abrir.' : 'Não achei “' + n + '” na sua biblioteca')
}
// Responde se o pedido foi atendido, para a abertura não pôr outra janela na frente.
async function recebePedido() {
  const n = await window.estante.pedido().catch(() => ''); if (!n) return false; pediuJ = n; tentaPedido(false)
  if (pediuJ && haConta() && Conta.quem()) { avisar('Procurando “' + n + '”…'); await Promise.race([Conta.roda(true), new Promise(r => setTimeout(r, 8000))]) }
  tentaPedido(true); return !pediuJ
}
window.estante.aoPedido(() => { if (B) recebePedido() })
addEventListener('close', () => setTimeout(() => { if (pediuJ && B && B.jogos.length) tentaPedido(true) }), true)
if (haConta()) Conta.aoMudar(() => { if (pediuJ && B && B.jogos.length && !Conta.st().indo) tentaPedido(true) })
