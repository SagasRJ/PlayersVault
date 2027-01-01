// E-mail para recuperar a conta. Opcional: sem ele, tudo fica fechado com a senha e ninguém devolve. Só aparece quando o site consegue mandar e-mails.
const campoC = (t, a) => { const i = el('input', { autocapitalize: 'none', spellcheck: false, ...a }); return [i, el('label', {}, t, i)] }
const campoCod = () => campoC('Código de 8 números', { id: 'cmC', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 11, placeholder: '0000 0000' })
const AVISOM = 'O e-mail só serve para devolver a sua conta; não aparece para ninguém. Com ele, o site guarda uma chave reserva, e por isso quem cuida do site teria como abrir os seus dados.'
// Um passo de cada vez: o botão mostra o que está fazendo, e o erro fica logo acima dele.
function passoC(tit, corpo, rot, fazendo, faz, sair = 'Cancelar', extra = '') {
  const d = $('#contaD'), er = el('p', { class: 'erroA', role: 'alert' }), b = el('button', { class: 'forte', id: 'cmVai' }, rot)
  b.onclick = async () => { er.textContent = ''; b.disabled = true; b.textContent = fazendo; try { await faz() } catch (e) { er.textContent = e.name === 'OperationError' ? 'Não consegui abrir a conta com esta senha.' : e.message } b.disabled = false; b.textContent = rot }
  d.replaceChildren(el('h2', {}, tit), ...corpo, er, el('div', { class: 'pe' }, extra, el('button', { onclick: () => d.close() }, sair), b)); limpaTexto(d); for (const i of d.querySelectorAll('input')) i.addEventListener('keydown', e => { if (e.key === 'Enter') b.click() }); if (!d.open) d.showModal(); d.scrollTop = 0; d.querySelector('input,select')?.focus()
}
const deNovo = (txt, f) => { const b = el('button', { class: 'esq elo', id: 'cmDeNovo', onclick: async () => { b.disabled = true; try { await f(); avisar('Mandei outro código. O anterior não vale mais.') } catch (e) { avisar(e.message) } setTimeout(() => { b.disabled = false }, 30000) } }, txt); return b }
function telaMail(e, fim = () => telaConta()) { const [c, l] = campoCod(); passoC('Confirme o seu e-mail', [el('p', {}, 'Mandei um código para ', el('b', {}, e), '. Ele vale por 15 minutos.'), el('p', {}, el('b', {}, 'Olhe também no spam: '), 'é comum ele cair lá. Se achar, marque como "Não é spam".'), l], 'Confirmar', 'Conferindo…', async () => { await Conta.mail.ok(c.value); avisar('E-mail confirmado. Agora dá para recuperar a conta por ele.'); fim() }, 'Agora não', deNovo('Mandar outro código', () => Conta.mail.pede(e))) }
function pedeMail(tem) { const [i, l] = campoC(tem ? 'Novo e-mail' : 'Seu e-mail', { id: 'cmE', type: 'email', autocomplete: 'email', maxLength: 120 }); passoC(tem ? 'Trocar o e-mail' : 'E-mail para recuperar a conta', [el('p', {}, 'Se você esquecer o nome ou a senha, mandamos um código para ele e você cria outra senha, sem perder os jogos.'), l, el('p', { class: 'dicaT' }, AVISOM)], 'Mandar código', 'Mandando…', async () => { const e = i.value.trim(); await Conta.mail.pede(e); telaMail(e) }, 'Cancelar') }
// O quadro dentro da conta: mostra o e-mail, ou avisa que falta.
function blocoMail() {
  const cx = el('div', { id: 'cmBl' }); Conta.mail.ve().then(e => { if (e === null || !cx.isConnected) return; cx.replaceChildren(el('h3', {}, 'E-mail para recuperar'), ...(e ? [el('p', {}, e), el('div', { class: 'cons' }, el('button', { onclick: () => pedeMail(true) }, 'Trocar o e-mail'), el('button', { class: 'risco', onclick: async ev => { const b = ev.currentTarget; if (!b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Tirar mesmo?'; return } try { await Conta.mail.tira(); avisar('E-mail tirado. A chave reserva foi apagada do site.'); telaConta() } catch (x) { avisar(x.message) } } }, 'Tirar'))] : [el('p', {}, 'Você ainda não tem. Sem ele, quem esquece a senha perde a conta.'), el('button', { class: 'forte', id: 'cmPoe', onclick: () => pedeMail() }, 'Adicionar e-mail')])) }).catch(() => {}); return cx
}
function telaEsqueci() {
  const [i, l] = campoC('E-mail da conta', { id: 'cmE', type: 'email', autocomplete: 'email', maxLength: 120 })
  passoC('Recuperar a conta', [el('p', {}, 'Digite o e-mail que você cadastrou. Mandamos o nome da sua conta e um código para criar outra senha.'), l, el('details', {}, el('summary', {}, 'Não cadastrei e-mail'), el('p', { class: 'dicaT' }, 'Veja se algum aparelho seu ainda está conectado, no programa ou no site. Nele, abra a conta: o nome aparece em "Conectado como", e em "Trocar a senha" você cria outra sem precisar da antiga. Sem aparelho conectado e sem e-mail, ninguém consegue abrir a conta, nem quem cuida do site.'))], 'Mandar código', 'Mandando…', async () => { const e = i.value.trim(); await Conta.mail.esqueci(e); telaCodigo(e) }, 'Cancelar', el('button', { class: 'esq elo', onclick: () => telaConta() }, 'Voltar'))
}
function telaCodigo(e) { const [c, l] = campoCod(); passoC('Digite o código', [el('p', {}, 'Se houver uma conta com ', el('b', {}, e), ', o código chega em alguns minutos.'), el('p', {}, el('b', {}, 'Olhe também no spam: '), 'é comum ele cair lá.'), l], 'Continuar', 'Conferindo…', async () => telaNova(e, c.value, await Conta.mail.abre(e, c.value)), 'Cancelar', deNovo('Mandar outro código', () => Conta.mail.esqueci(e))) }
function telaNova(e, c, L) {
  const q = L.length > 1 ? el('select', { id: 'cmQ' }, ...L.map(x => el('option', { value: x.u }, x.u))) : null, [s, l] = campoC('Nova senha', { id: 'cmS', type: 'password', autocomplete: 'new-password' }), [s2, l2] = campoC('Repita a senha', { id: 'cmS2', type: 'password', autocomplete: 'new-password' })
  passoC('Crie outra senha', [q ? el('label', {}, 'Qual conta?', q) : el('p', {}, 'O nome da sua conta é ', el('b', {}, L[0].u), '. Anote.'), l, l2, el('p', { class: 'dicaT' }, 'Ela vale no Player\'s Vault e no Quick Save. Nos outros aparelhos, entre de novo com a senha nova.')], 'Salvar e entrar', 'Salvando…', async () => { if (s.value !== s2.value) throw Error('As duas senhas não são iguais.'); const x = L.find(y => y.u === (q ? q.value : L[0].u)); entrou(await Conta.mail.troca(e, c, x, s.value)) })
}
// Avisos da conta: um cartão no pé da tela, que não trava nada.
const cartaoC = (forte, txt, nao, rot, faz) => { if ($('#avMail')) return; const c = el('div', { id: 'avMail', role: 'region', 'aria-label': forte }, el('p', {}, el('b', {}, forte + ' '), txt), el('div', { class: 'junto2' }, el('button', { id: 'avMn', onclick: () => { c.remove(); nao() } }, 'Agora não'), el('button', { class: 'forte', id: 'avMs', onclick: () => { c.remove(); faz() } }, rot))); document.body.append(c) }
// Quem já tinha conta antes do e-mail fica sabendo ao abrir o aplicativo. "Agora não" vale por 30 dias, em todos os aparelhos da conta.
async function avisaMail() {
  if (!Conta.quem() || !B || Date.now() - (B.cfg.mailDepois || 0) < 30 * 864e5) return; const e = await Conta.mail.ve().catch(() => null); if (e !== '') return
  cartaoC('Proteja a sua conta.', 'Adicione um e-mail para recuperar a senha se você esquecer.', () => { B.cfg.mailDepois = Date.now(); window.estante.salvar(B) }, 'Adicionar e-mail', () => pedeMail())
}
// A senha mudou em outro aparelho: sem aviso, a pessoa continuaria mudando a lista aqui e nada chegaria aos outros.
let avisouFora = false
function avisaFora() {
  if (avisouFora || !Conta.quem()) return; avisouFora = true
  cartaoC('Este aparelho parou de sincronizar.', 'A senha da sua conta mudou. Entre de novo para a lista voltar a ser a mesma em todos. Nada daqui se perde.', () => {}, 'Entrar de novo', async () => { const u = Conta.quem(); await Conta.sai(); avisouFora = false; telaConta(); const n = $('#ctN'); if (n && u) { n.value = u; $('#ctS').focus() } })
}
