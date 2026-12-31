// Colar uma lista do que já zerou: uma linha por jogo. O app acha cada um na biblioteca, mostra o que vai fazer e só grava com o aval da pessoa.
// Linha: Nome do jogo | data | onde jogou. "Jogo + Expansão" registra a expansão. "2025" ou "Janeiro - Jogo" vale para as linhas de baixo.
const MESC = Object.fromEntries(MES.flatMap((m, i) => [[m, i + 1], [m.slice(0, 3), i + 1]])), planoC = t => String(t || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}+]+/gu, ' ').trim()
for (const k of ['marco']) MESC[k] = 3
const ONDEC = { pc: ['PC'], windows: ['PC'], steam: ['PC', 'Steam'], epic: ['PC', 'Epic'], 'epic games': ['PC', 'Epic'], gog: ['PC', 'GOG'], ubisoft: ['PC', 'Ubisoft'], ea: ['PC', 'EA'], 'battle net': ['PC', 'Battle.net'], 'game pass': ['PC', '', 'Game Pass'], ps3: ['PS3'], 'playstation 3': ['PS3'], ps4: ['PS4'], 'playstation 4': ['PS4'], ps5: ['PS5'], 'playstation 5': ['PS5'], playstation: ['PS5'], switch: ['Switch'], 'nintendo switch': ['Switch'], 'switch 2': ['Switch 2'], xbox: ['Xbox'], 'xbox one': ['Xbox'], 'xbox series': ['Xbox Series'], emulador: ['PC', '', 'Em emulador'], emulacao: ['PC', '', 'Em emulador'], outro: ['PC', '', 'Outro jeito'], 'outro jeito': ['PC', '', 'Outro jeito'] }
const AVISOC = { vira: 'Entra como zerado', novo: 'Não está na biblioteca: entra como jogo de fora', data: 'Muda a data', exp: 'Registra a expansão', vez: 'Registra que jogou de novo', ja: 'Já está certo', entra: 'Entra no backlog', falta: 'Preenche o que falta' }
// "2025", "12/2025", "25/12/2025", "2025-12-25", "dezembro de 2025"
function dataC(t) {
  const s = planoC(t); let m; if (m = /^(\d{4})(?: (\d\d?))?(?: (\d\d?))?$/.exec(s)) return fechaC(m[1], m[2], m[3]); if (m = /^(?:(\d\d?) )?(\d\d?) (\d{4})$/.exec(s)) return fechaC(m[3], m[2], m[1])
  if (m = /^(?:(\d\d?) (?:de )?)?([a-z]+) (?:de )?(\d{4})$/.exec(s)) return MESC[m[2]] ? fechaC(m[3], MESC[m[2]], m[1]) : ''; return ''
}
const fechaC = (a, m, d) => +a < 1970 || +a > new Date().getFullYear() + 1 || m && (+m < 1 || +m > 12) || d && (+d < 1 || +d > new Date(+a, +m, 0).getDate()) ? '' : [a, m && String(+m).padStart(2, '0'), m && d && String(+d).padStart(2, '0')].filter(Boolean).join('-')
function leLinhas(txt, ano) {
  const r = []; let a = ano || '', mes = 0
  for (let l of String(txt).split(/\r?\n/)) {
    l = l.replace(/^[\s•*–-]+/, '').trim(); if (!l) continue; const so = planoC(l); if (/^(?:19|20)\d\d$/.test(so)) { a = so; mes = 0; continue } if (so === 'sem data') { a = ''; mes = 0; continue }
    let m = /^([\p{L}]+)\s*(?:[-–—:]\s*(.*))?$/u.exec(l); if (m && MESC[planoC(m[1])] && planoC(m[1]).length > 3 || m && m[2] === undefined && MESC[so]) { mes = MESC[planoC(m[1])]; if (!m[2]) continue; l = m[2].trim() }
    const p = l.split('|').map(x => x.trim()), x = { linha: l, n: p[0], d: '', certa: false, con: '', loja: '', como: '', vez: false }; for (const q of p.slice(1)) { const s = planoC(q), d = dataC(q); if (d) { x.d = d; x.certa = true } else if (ONDEC[s]) [x.con, x.loja = '', x.como = ''] = ONDEC[s]; else if (/^de novo$|^outra vez$/.test(s)) x.vez = true; else if (q) x.estranho = q }
    if (!x.d && a) x.d = fechaC(a, mes || '') || a; const k = /^(.+?)\s+\+\s+(.+)$/.exec(x.n); if (k) { x.n = k[1]; x.exp = k[2] } if (x.n) r.push(x)
  }
  return r
}
const ROMC = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', xi: '11', xii: '12', xiii: '13', xiv: '14', xv: '15', xvi: '16' }, romC = t => planoC(String(t).replace(/['’.]/g, '')).split(' ').filter(w => !/^(?:the|a|o|of|and|e|edition|remake)$/.test(w)).map(w => ROMC[w] || w)
const difL = (a, b) => { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w } return v[b.length] }
// Primeiro o nome igual, depois o mesmo nome sem a edição ou com número romano. Parecido não basta: vira uma pergunta.
function achaC(ix, x) {
  const a = A.procura(ix.ix, [x.n]); if (a) return { g: a.g, igual: true }; const w = romC(x.n), k = w.join(''); if (!k) return {}; const r = ix.l.filter(e => e.k === k); if (r.length) return { g: r[0].g, igual: true }
  const ws = w.filter(q => q.length > 1 || /\d/.test(q)), nums = l => l.filter(q => /^\d+$/.test(q)).join()
  // Uma letra trocada ou a mais: "Thrsaaee Houses" é "Three Houses". Só em nomes longos, e a pessoa vê o que escreveu.
  const torto = k.length < 9 ? [] : ix.l.filter(e => Math.abs(e.k.length - k.length) <= 4 && e.k.slice(0, 4) === k.slice(0, 4) && (e.k.match(/\d+/g) || []).join() === (k.match(/\d+/g) || []).join() && difL(e.k, k) <= Math.min(4, Math.floor(k.length / 5)))
  if (torto.length) { const u = [...new Map(torto.sort((p, q) => difL(p.k, k) - difL(q.k, k)).map(e => [e.g.id, e.g])).values()]; return { perto: u.slice(0, 5) } }
  const perto = ix.l.map(e => ({ g: e.g, n: ws.filter(q => e.w.includes(q)).length, w: e.w })).filter(e => ws.length && e.n === ws.length && nums(e.w) === nums(w)).sort((p, q) => p.w.length - q.w.length)
  if (!perto.length) { const p = palavras(x.n); perto.push(...ix.l.filter(e => acha(p, e.t)).sort((p, q) => p.w.length - q.w.length)) } // sigla ou nome junto: "GTA 5", "dragonball"
  return { perto: [...new Map(perto.map(e => [e.g.id, e.g])).values()].slice(0, 5) }
}
const indiceC = js => ({ ix: A.indice(js), l: js.flatMap(g => [...new Set(nomesDe(g))].map(t => { const w = romC(t); return { g, t, w, k: w.join('') } })) })
function planoLista(txt, ano) {
  const l = [...jogosLog(), ...B.jogos.filter(naEstante)], js = [...new Map(l.map(g => [g.id, g])).values()].sort((a, b) => (estado(b) !== 'nao') - (estado(a) !== 'nao')), ix = indiceC(js)
  return (Array.isArray(txt) ? txt : leLinhas(txt, ano)).map(x => ({ x, ...achaC(ix, x) }))
}
function fazC(p) {
  if (p.x.imp) return fazI(p); const { x, g } = p; if (!g) return x.exp || x.vez ? '' : 'novo'; if (x.exp) { const e = exps(g).find(e => chExp(e.n) === chExp(x.exp)); return e && e.est === 'zerado' && (!x.certa || e.fim === x.d) ? 'ja' : 'exp' }
  if (x.vez) return (X(g).vz || []).some(v => v.f === x.d) ? 'ja' : 'vez'; if (!FIM.includes(estado(g))) return 'vira'; const f = X(g).fim || ''; return !x.d || f === x.d || f.startsWith(x.d) ? 'ja' : 'data'
}
// A lista no caminho contrário: tudo que zerou, em texto. Completa, ela pode ser colada de volta aqui ou em outro PC.
function textoLista(ano, modo) {
  const l = [...soJogo(noDiarioTudo()).filter(g => FIM.includes(estado(g))).map(g => ({ g, n: g.nome, f: X(g).fim || '' })), ...jogosLog().flatMap(g => expsZ(g).map(e => ({ g, n: g.nome + ' + ' + e.n, f: e.fim || '' })))], an = f => parteData(f).a || 0, me = f => parteData(f).a ? parteData(f).m || 0 : 0
  const v = l.filter(q => !ano || (ano === 'sem' ? !an(q.f) : an(q.f) === +ano)).sort((p, q) => (an(q.f) || -1) - (an(p.f) || -1) || (me(p.f) || 13) - (me(q.f) || 13) || p.f.localeCompare(q.f) || p.n.localeCompare(q.n, 'pt-BR')), r = []; let a0 = null, m0 = null
  const cd = f => { const { a, m, d } = parteData(f); return !a ? '' : [d && m ? String(d).padStart(2, '0') : '', m ? String(m).padStart(2, '0') : '', a].filter(Boolean).join('/') }
  for (const q of v) { const a = an(q.f), m = me(q.f); if (a !== a0) { if (r.length) r.push(''); r.push(a ? String(a) : 'Sem data'); a0 = a; m0 = null } if (modo === 'mes' && a && m !== m0) { r.push('', m ? maiusc(MES[m - 1]) : 'Sem o mês'); m0 = m } r.push(modo === 'tudo' ? [q.n, cd(q.f), !q.n.includes(' + ') && ondeJ(q.g) && ondeJ(q.g) !== '?' ? nomeCon(ondeJ(q.g)) : ''].filter(Boolean).join(' | ') : q.n) }
  return { t: r.join('\n'), n: v.length, e: v.filter(q => q.n.includes(' + ')).length }
}
const noDiarioTudo = () => jogosLog().filter(g => FECHADO.includes(X(g).est))
function telaCopia() {
  const d = $('#colaD'), anos = [...new Set([...noDiarioTudo(), ...expDiarioTudo()].map(g => parteData(X(g).fim).a || 0))].sort((a, b) => b - a), ta = el('textarea', { id: 'clR', rows: 14, readOnly: true, spellcheck: false, 'aria-label': 'A sua lista' }), rot = el('p', { class: 'dicaT', role: 'status' })
  const ano = el('select', { id: 'clRa', onchange: () => ve() }, el('option', { value: '' }, 'Todos os anos'), ...anos.map(a => el('option', { value: a || 'sem' }, a ? String(a) : 'Sem data'))), modo = el('select', { id: 'clRm', onchange: () => ve() }, el('option', { value: 'mes' }, 'Nomes, separados por mês'), el('option', { value: 'so' }, 'Só os nomes'), el('option', { value: 'tudo' }, 'Com data e plataforma'))
  const ve = () => { const r = textoLista(ano.value, modo.value); ta.value = r.t; rot.textContent = [r.n - r.e && txt(r.n - r.e, 'jogo zerado', 'jogos zerados'), r.e && txtExp(r.e)].filter(Boolean).join(' e ') + (modo.value === 'tudo' ? '. Esta versão pode ser colada de volta no app.' : '.') }
  d.replaceChildren(abasC('copia'), el('p', {}, 'O que você zerou, em texto, para colar onde quiser.'), el('div', { class: 'clAno' }, ano, modo), ta, rot, el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Fechar'), el('button', { id: 'clRs', onclick: async () => { const r = await window.estante.exportar({ lista: ta.value }); if (r) avisar('Lista salva') } }, 'Salvar em arquivo'), el('button', { class: 'forte', id: 'clRc', onclick: async () => { try { await navigator.clipboard.writeText(ta.value) } catch { ta.focus(); ta.select(); document.execCommand('copy') } avisar('Lista copiada') } }, 'Copiar')))
  limpaTexto(d); ve(); if (!d.open) d.showModal(); d.scrollTop = 0
}
const expDiarioTudo = () => jogosLog().flatMap(g => expsZ(g).map(e => ({ x: { fim: e.fim || '' } })))
const abasC = k => el('div', { class: 'topoE' }, el('h2', {}, k === 'site' ? 'Importar de outro site ou app' : 'Lista do que zerei'), el('div', { class: 'segs', role: 'group', 'aria-label': 'O que fazer' }, el('button', { id: 'clCola', 'aria-pressed': String(k === 'cola'), onclick: () => telaCola() }, 'Colar uma lista'), el('button', { id: 'clCopia', 'aria-pressed': String(k === 'copia'), onclick: () => telaCopia() }, 'Copiar a minha'), el('button', { id: 'clSite', 'aria-pressed': String(k === 'site'), onclick: () => telaSites() }, 'Importar de outro site')))
// Trazer de outro site ou app: como pegar o arquivo em cada um, e um botão só para todos.
function telaSites() {
  const d = $('#colaD'), abre = async () => { const r = await window.estante.abreTexto(); if (r.erro) avisar(r.erro); else if (r.ok) recebeI(r.ok) }
  d.replaceChildren(abasC('site'), el('p', {}, 'Traga o que você já registrou em outro site ou app. Baixe o arquivo de lá e abra aqui: o app reconhece de onde ele veio. Você confere tudo antes de gravar, e o arquivo não sai deste PC.'), el('button', { class: 'forte', id: 'siAbre', onclick: abre }, 'Abrir o arquivo'), el('p', { class: 'dicaT' }, 'Também dá para arrastar o arquivo para esta janela.'), el('h3', {}, 'Como pegar o arquivo'),
    ...SITESI.map(([n, t, ps, u], i) => el('details', { class: 'caixa siS', name: 'sites' }, el('summary', {}, n), el('p', {}, t), el('ol', {}, ...ps.map(p => el('li', {}, p))), u ? el('button', { onclick: () => window.estante.site(i) }, 'Abrir o site') : '')), el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Fechar')))
  limpaTexto(d); if (!d.open) d.showModal(); d.scrollTop = 0
}
function recebeI(t) { let o = null; try { o = deOutro(t) } catch (e) { console.log(e) } if (!o) return avisar('Não achei uma coluna com o nome dos jogos nesse arquivo'); if (!o.l.length) return avisar('Não achei jogos com estado nesse arquivo'); telaCola('', o) }
const arqTexto = async f => { if (f.size > 1e7) { avisar('Esse arquivo é grande demais'); return '' } if (!/\.(txt|csv|tsv|md|json)$/i.test(f.name)) { avisar(/\.xlsx?$/i.test(f.name) ? 'Abra a planilha e salve como CSV primeiro' : 'Só abro arquivos CSV, JSON ou de texto'); return '' } const b = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { t = new TextDecoder('windows-1252').decode(b) } return t.replace(/^\ufeff/, '') }
$('#colaD').addEventListener('dragover', e => e.preventDefault()); $('#colaD').addEventListener('drop', async e => { const f = e.dataTransfer.files[0]; if (!f || e.defaultPrevented) return; e.preventDefault(); const t = await arqTexto(f); if (!t) return; if ($('#siAbre') || deOutro(t)) recebeI(t); else telaCola(t) })
function telaCola(texto = '', o = null) {
  const d = $('#colaD'), ta = el('textarea', { id: 'clT', rows: 9, value: texto, spellcheck: false, 'aria-label': 'A sua lista', placeholder: 'A lista aparece aqui' }), cx = el('div', { 'aria-live': 'polite' }), vai = el('button', { class: 'forte', id: 'clOk', hidden: true }), ano = el('select', { id: 'clA' }, el('option', { value: '' }, 'O ano já está escrito na lista'), ...Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i)).map(a => el('option', { value: a }, a))); let pl = []
  const conta = () => { const n = pl.filter(p => p.on).length, falta = pl.some(p => p.on && fazC(p) === 'novo' && !p.x.con); vai.hidden = !pl.length; vai.disabled = !n || falta; vai.textContent = falta ? 'Escolha a plataforma dos que faltam' : n ? 'Pôr ' + txt(n, 'no backlog', 'no backlog') : 'Nada marcado' }
  const linha = p => {
    const { x } = p, li = el('li', { class: 'clL' }), pinta = () => {
      const f = fazC(p), ja = f === 'ja', im = x.imp && (f === 'falta' ? 'Preenche: ' + faltaI(p.g, x).join(', ') : f === 'entra' ? 'Entra como ' + EST[estX(x)].toLowerCase() : f === 'novo' ? 'Não está na biblioteca: entra como jogo de fora, ' + EST[estX(x)].toLowerCase() + (x.con ? ' · ' + nomeCon(x.con) : '') : ''), ck = el('input', { type: 'checkbox', checked: p.on, disabled: ja || !f, onchange: e => { p.on = e.target.checked; conta() } }), g = p.g, de = g && f === 'data' ? 'de ' + txtData(X(g).fim) + ' para ' + txtData(x.d) : x.d ? txtData(x.d) : 'sem data'
      const qual = p.perto && p.perto.length ? el('select', { 'aria-label': 'Qual é ' + x.n, onchange: e => { p.g = p.perto.find(q => q.id === e.target.value) || null; p.on = fazC(p) !== 'ja' && !!fazC(p); pinta(); conta() } }, el('option', { value: '' }, 'É outro jogo, que não está na lista'), ...p.perto.map(q => el('option', { value: q.id }, 'É ' + q.nome))) : null; if (qual) qual.value = g ? g.id : ''
      const onde = f === 'novo' && !(x.imp && x.con && !x.pos) ? el('select', { class: x.con ? '' : 'falta', 'aria-label': 'Onde jogou ' + x.n, onchange: e => { x.con = e.target.value; x.pos = 1; conta() } }, el('option', { value: '' }, 'Onde jogou?'), ...[...new Set([...CONS, x.con].filter(Boolean))].map(c => el('option', { value: c }, nomeCon(c)))) : null; if (onde) onde.value = x.con
      li.replaceChildren(el('label', {}, ck, g && CP[g.id] ? el('img', { src: '' + CP[g.id], alt: '', loading: 'lazy' }) : f === 'novo' && pl.length <= 200 ? (p.cp = p.cp || el('span', { class: 'clCp' }, capaCq({ t: x.n }))) : el('span', { class: 'cqS' }), el('span', { class: 'cqT' }, el('b', {}, x.exp ? x.exp : g ? g.nome : x.n), el('small', {}, x.exp ? 'Expansão de ' + (g ? g.nome : x.n) : g && N.chave(g.nome) !== N.chave(x.n) ? 'Você escreveu: ' + x.n : ''), el('small', { class: 'cl-' + (f || 'nao') }, (im || (f ? AVISOC[f] : 'Não achei o jogo na biblioteca')) + (ja || f === 'falta' || im && !x.d ? '' : ' · ' + de)), x.estranho ? el('small', {}, 'Não entendi "' + x.estranho + '"') : null)))
      if (qual || onde) li.append(el('div', { class: 'clS' }, ...[qual, onde].filter(Boolean))); li.classList.toggle('ja', ja); for (const e of li.querySelectorAll('.cqT')) limpaTexto(e)
    }; pinta(); return li
  }
  const olha = () => {
    if (!o) { const q = deOutro(ta.value); if (q && q.l.length) return telaCola('', q) } if (o) { pl = planoLista(o.l.filter(x => x.est !== 'desejo' || o.desejo)); for (const p of pl) p.on = duvidaI(p) ? false : !['ja', 'data'].includes(fazC(p)) } else pl = planoLista(ta.value, ano.value); if (!o) for (const p of pl) { if (!p.g && p.perto && p.perto.length === 1) p.g = p.perto[0]; const f = fazC(p); p.on = !!f && f !== 'ja' && (f !== 'data' || p.x.certa) }
    const duvida = p => (p.perto && p.perto.length ? 1 : 0) + (fazC(p) === 'novo' && !p.x.con ? 2 : 0); pl.sort((p, q) => duvida(q) - duvida(p)); const gr = (t, l, aberto, dica) => l.length ? el('details', { class: 'cqG', open: aberto }, el('summary', {}, t + ' (' + l.length + ')'), dica ? el('p', { class: 'dicaT' }, dica) : '', el('ul', { class: 'cqL clU' }, ...l.map(linha))) : '', de = (...f) => pl.filter(p => f.includes(fazC(p)))
    if (o) o.mostra(); cx.replaceChildren(pl.length ? '' : el('p', { class: 'vazioA' }, 'Cole a lista acima, com um jogo por linha.'), o ? gr('É o mesmo jogo? Escolha ou deixe de fora', pl.filter(duvidaI), true) : '', gr('Entram no backlog', de('vira', 'novo', 'exp', 'vez', 'entra').filter(p => !o || !duvidaI(p)), true), gr('Já estão, com algo a preencher', de('falta'), true), gr('Já estão, com outra data', de('data'), true, 'Marcado: a data daqui troca pela da lista. Desmarcado: fica a que você já tem. Nota, review e o resto não mudam.'), gr('Não achei', de(''), true), gr('Já estão certos', de('ja'), false, 'Já estão no seu backlog. Nada muda neles.')); limpaTexto(cx); conta(); if (pl.length && !o) cx.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  vai.onclick = async () => { const l = pl.filter(p => p.on && fazC(p)); if (!l.length) return; d.close(); for (const p of l) { const u = fazC(p) === 'novo' && capaAch.get(N.chave(p.x.n)); if (u) await window.estante.fora('capa', { t: p.x.n, img: u.replace(/^https:.*\/steam\/apps\/(\d+)\/.*$/, 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/$1/library_600x900.jpg') }) } await mudar(() => aplicaLista(l), txt(l.length, 'item da lista entrou no backlog', 'itens da lista entraram no backlog')); window.estante.capas('faltantes'); if (aba === 'log') pintaLog() }
  const pega = t => { ta.value = t; ta.focus(); olha() }, colar = async () => { const r = await window.estante.textoCopiado(); if (r.erro || !r.ok) { avisar(r.erro || 'Não há texto copiado. Copie a sua lista e clique de novo'); return ta.focus() } pega(r.ok) }, arquivo = async () => { const r = await window.estante.abreTexto(); if (r.erro) avisar(r.erro); else if (r.ok) pega(r.ok) }
  // Copiou ou arrastou o arquivo em vez do texto: lê o que está dentro dele.
  const deArquivo = (e, l) => { const f = [...((l && l.files) || [])][0]; if (!f) return; e.preventDefault(); if (!/\.(txt|csv|tsv|md|json)$/i.test(f.name)) return avisar('Só abro arquivos de texto'); arqTexto(f).then(t => t && pega(t)) }
  ta.addEventListener('paste', e => deArquivo(e, e.clipboardData)); ta.addEventListener('dragover', e => e.preventDefault()); ta.addEventListener('drop', e => deArquivo(e, e.dataTransfer))
  const ex = (a, b) => el('li', {}, el('code', {}, a), el('span', {}, b))
  if (o) return cabI(d, o, () => pl, cx, vai, olha)
  d.replaceChildren(abasC('cola'), el('p', {}, 'Copie a sua lista de onde ela estiver, com um jogo por linha, e clique em Colar. Você confere tudo antes de gravar.'), el('div', { class: 'junto2' }, el('button', { class: 'forte', id: 'clCo', onclick: colar }, 'Colar o que copiei'), el('button', { id: 'clAr', onclick: arquivo }, 'Abrir um arquivo de texto')), ta, el('label', { class: 'clAno' }, 'De que ano são estes jogos?', ano),
    el('details', { class: 'caixa clAj' }, el('summary', {}, 'Como pôr data, plataforma e expansão (opcional)'), el('p', {}, 'Só o nome do jogo já basta. Se quiser dar mais detalhes, escreva assim:'), el('ul', {}, ex('Hades', 'Só o nome do jogo.'), ex('Hades | 12/2025', 'Zerei em dezembro de 2025. Pode ser também 25/12/2025 ou só 2025.'), ex('Hades | 12/2025 | Switch', 'Zerei em dezembro de 2025, no Nintendo Switch.'), ex('The Witcher 3 + Blood and Wine', 'Zerei a expansão Blood and Wine, do The Witcher 3.'), ex('2025', 'O ano sozinho em uma linha vale para todos os jogos que vierem embaixo.'))), el('button', { id: 'clV', onclick: olha }, 'Ver o que vai entrar'), cx, el('div', { class: 'pe fixo' }, el('button', { onclick: () => d.close() }, 'Fechar'), vai))
  limpaTexto(d); if (!d.open) d.showModal(); ta.focus(); if (texto) olha()
}
function aplicaLista(l) {
  aplicaI(l.filter(p => p.x.imp)); for (const p of l) { if (p.x.imp) continue
    const { x } = p, f = fazC(p); let j = p.g && achaJ(p.g.id); if (!j) { const { novo: _, img: __, arte: ___, ...n } = novoFora({ n: x.n, con: x.con, como: x.como }); j = n; B.fora = [...(B.fora || []), j] }
    if (f === 'exp') { const e = (Array.isArray(X(j).exp) ? X(j).exp : []).map(q => ({ ...q })), a = e.find(q => chExp(q.n) === chExp(x.exp)); if (a) { a.est = 'zerado'; if (x.d) a.fim = x.d } else e.push({ n: x.exp, est: 'zerado', fim: x.d }); poe(j, 'exp', e); continue }
    if (f === 'vez') { poe(j, 'vz', [...(X(j).vz || []), { i: '', f: x.d }]); continue }
    if (!FIM.includes(estado(j))) { poe(j, 'est', 'zerado'); poe(j, 'mot', '') } if (x.d) { if (X(j).ini && trocada(X(j).ini, x.d)) poe(j, 'ini', ''); poe(j, 'fim', x.d) }
    if (x.con && !j.fora && !X(j).onde && !X(j).loja) { const o = x.loja && origens(j).find(q => q.s === x.loja && q.p === famJ(x.con)); if (o) poeOrigem(j, { ...o, con: x.con }); else poe(j, 'onde', x.con); if (x.como && !X(j).como) poe(j, 'como', x.como) }
  }
}
