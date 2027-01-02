// Tier list como imagem, para mandar ou postar. O desenho é feito aqui mesmo, com as cores e as letras do visual em uso.
// Cada capa é pega de novo de um jeito que deixa salvar o desenho; a que não vier vira um quadro com o nome do jogo.
// No site há dois caminhos: pelo nosso servidor e direto da loja (algumas deixam). Uma loja que recusa um costuma aceitar o outro.
const umaImg = (src, ms = 12000) => new Promise(ok => { const m = new Image(), t = setTimeout(() => ok(null), ms); m.crossOrigin = 'anonymous'; m.onload = () => { clearTimeout(t); ok(m.naturalWidth ? m : null) }; m.onerror = () => { clearTimeout(t); ok(null) }; m.src = src })
const caminhosImg = src => { if (!/^https:/.test(src)) return src ? [src] : []; const s = '/api/img?u=' + encodeURIComponent(src); return [s, src, s + '&d=1'] }
async function pegaImg(src) { for (const c of caminhosImg(src)) { const m = await umaImg(c); if (m) return m } return null }
async function capaImg(i, k) {
  const naTela = () => { const m = document.querySelector('#log .tiJ[data-k="' + k + '"] img'); return m ? m.src : '' }, daqui = () => { const m = capaI(i).querySelector('img'); return m ? m.src : '' }
  for (const src of new Set([naTela(), daqui()])) { const m = await pegaImg(src); if (m) return m } return null
}
// Quebra o texto em linhas que cabem na largura; o que passar do limite termina em reticências.
function linhasC(x, t, larg, max) {
  const P = String(t).split(/\s+/).flatMap(p => { const r = []; while (p.length > 1 && x.measureText(p).width > larg) { let n = p.length - 1; while (n > 1 && x.measureText(p.slice(0, n)).width > larg) n--; r.push(p.slice(0, n)); p = p.slice(n) } return [...r, p] }), L = []; for (const p of P) { const u = L[L.length - 1]; if (u && x.measureText(u + ' ' + p).width <= larg) L[L.length - 1] = u + ' ' + p; else L.push(p) }
  if (L.length > max) { L.length = max; let u = L[max - 1]; while (u && x.measureText(u + '…').width > larg) u = u.slice(0, -1); L[max - 1] = u.trimEnd() + '…' } return L
}
// Desfoque sem "filter", que o Safari antigo não tem: a arte encolhe aos poucos e volta a crescer.
function borraC(m, R) {
  let f = m, fw = m.naturalWidth, fh = m.naturalHeight, sx = 0, sy = 0; if (fw / fh > R) { const w = fh * R; sx = (fw - w) / 2; fw = w } else { const h = fw / R; sy = (fh - h) / 2; fh = h }
  for (const w of [64, 32, 16, 8, 32]) { const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w / R); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(f, sx, sy, fw, fh, 0, 0, c.width, c.height); f = c; sx = sy = 0; fw = c.width; fh = c.height } return f
}
const logoC = () => { const s = document.querySelector('.logo svg'); if (!s) return Promise.resolve(null); const c = s.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 128); c.setAttribute('height', 128)
  // As cores do logo vêm do visual: vão junto, senão ele sairia preto.
  const de = s.querySelectorAll('*'); c.querySelectorAll('*').forEach((e, k) => { if (e.closest('mask,clipPath,defs')) return; const q = getComputedStyle(de[k]); for (const p of ['fill', 'stroke']) if (q[p] && !/^url/.test(q[p])) e.setAttribute(p, q[p]) })
  return pegaImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c))) }
async function desenhaTier(l, avisa = () => {}) {
  const T = temaP(), N1 = nvDe(l).map(x => ({ x, J: noNv(l, x.id) })), todos = N1.flatMap(n => n.J), fila = [...todos], F = new Map(); let feito = 0
  const [logo] = await Promise.all([logoC(), document.fonts.ready, ...Array.from({ length: 8 }, async () => { for (let j; (j = fila.shift());) { F.set(j.k, await capaImg(j.i, j.k)); avisa(++feito, todos.length) } })])
  // Poucos jogos, capas grandes; muitos, capas menores, para a imagem não virar uma tira sem fim.
  const W = 1600, M = 40, ROT = 190, V = 10, larg = W - 2 * M - ROT - V, alt = w => N1.reduce((a, n) => a + Math.max(1, Math.ceil(n.J.length / Math.floor(larg / (w + V)))) * (Math.round(w * 1.5) + V) + V + 8, 0), cw = [150, 126, 108, 94, 82].find(w => alt(w) <= 2100) || 82, ch = Math.round(cw * 1.5), por = Math.floor(larg / (cw + V))
  const c = document.createElement('canvas'), x = c.getContext('2d'), letra = (p, t, f = T.lb) => { x.font = p + ' ' + t + 'px "' + f + '", sans-serif' }; letra(700, 54, T.lt); const tit = linhasC(x, l.nome, W - 2 * M, 2), topo = M + tit.length * 62 + 22, H = topo + alt(cw) + 92
  c.width = W; c.height = H; x.fillStyle = T.fundo; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; x.fillStyle = T.tinta; letra(700, 54, T.lt); tit.forEach((t, k) => x.fillText(t, M, M + 31 + k * 62))
  const caixa = (a, b, w, h, r, cor) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = cor; x.fill() }; let y = topo; const rr = Math.min(14, T.r)
  for (const { x: n, J } of N1) {
    const h = Math.max(1, Math.ceil(J.length / por)) * (ch + V) + V; caixa(M, y, W - 2 * M, h, rr, T.papel); caixa(M, y, ROT, h, rr ? [rr, 0, 0, rr] : 0, corT(n.c))
    x.fillStyle = tintaT(n.c); x.textAlign = 'center'; const q = [...n.n].length, tm = q < 3 ? 72 : q > 14 ? 24 : 32; letra(800, tm); const R = linhasC(x, n.n, ROT - 24, Math.max(1, Math.floor((h - 16) / (tm * 1.15)))); R.forEach((t, k) => x.fillText(t, M + ROT / 2, y + h / 2 + (k - (R.length - 1) / 2) * tm * 1.15)); x.textAlign = 'left'
    J.forEach((j, k) => { const a = M + ROT + V + (k % por) * (cw + V), b = y + V + Math.floor(k / por) * (ch + V), m = F.get(j.k); x.save(); x.beginPath(); x.roundRect(a, b, cw, ch, 6); x.clip()
      // Como na tela: a capa deitada ou quadrada aparece inteira, com a própria arte desfocada no espaço que sobra.
      if (m) { const mw = m.naturalWidth, mh = m.naturalHeight, poe = e => x.drawImage(m, a + (cw - mw * e) / 2, b + (ch - mh * e) / 2, mw * e, mh * e), cheia = Math.max(cw / mw, ch / mh); if (cabe(mw / mh, cw / ch)) poe(cheia); else { x.drawImage(borraC(m, cw / ch), a - 6, b - 6, cw + 12, ch + 12); x.fillStyle = '#00000073'; x.fillRect(a, b, cw, ch); poe(Math.min(cw / mw, ch / mh)) } }
      else { x.fillStyle = T.campo; x.fillRect(a, b, cw, ch); x.strokeStyle = T.risco; x.lineWidth = 3; x.beginPath(); x.roundRect(a + 1.5, b + 1.5, cw - 3, ch - 3, 5); x.stroke(); x.fillStyle = T.tinta; const t = Math.round(cw / 7.5); letra(600, t); x.textAlign = 'center'; const L = linhasC(x, j.i.n, cw - 12, Math.floor((ch - 12) / (t * 1.2))); L.forEach((s, i) => x.fillText(s, a + cw / 2, b + ch / 2 + (i - (L.length - 1) / 2) * t * 1.2)) } x.restore() })
    y += h + 8
  }
  const py = H - 48; if (logo) { const q = document.createElement('canvas').getContext('2d'); q.drawImage(logo, 0, 0, 32, 32); const d = q.getImageData(0, 0, 32, 32).data; let s = 0, n = 0; for (let k = 32 * 20 * 4; k < d.length; k += 4) if (d[k + 3] > 200) { s += d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; n++ } caixa(M, py - 30, 60, 60, 12, n && s / n < 110 ? '#ffffff' : '#1c2333'); x.drawImage(logo, M + 5, py - 25, 50, 50) } x.fillStyle = T.tinta; letra(800, 30, T.lt); x.fillText("Player's Vault", M + (logo ? 74 : 0), py); x.fillStyle = T.fraca; letra(500, 24); x.textAlign = 'right'; x.fillText('playersvault.sagasrj.workers.dev', W - M, py)
  return { url: c.toDataURL('image/jpeg', .92), w: W, h: H, sem: [...F.values()].filter(m => !m).length, n: todos.length }
}
// Mostra como ficou antes de salvar.
async function telaImagem(id) {
  const l = LS()[id], d = $('#liD'); if (!l) return; const nome = (l.nome.replace(/[^\p{L}\p{N} _-]+/gu, ' ').replace(/\s+/g, ' ').trim() || 'tier list').slice(0, 60) + '.jpg', rot = el('p', { class: 'dicaT', role: 'status' }, 'Preparando a imagem…'), cx = el('div', { class: 'imT' }), bts = el('div', { class: 'junto2 imB' }), fora = noNv(l, '').length, volta = el('button', { onclick: () => telaPartilha(id) }, 'Voltar')
  d.replaceChildren(el('h2', {}, 'Salvar como imagem'), rot, cx, bts, el('div', { class: 'pe' }, volta, el('button', { onclick: () => d.close() }, 'Fechar'))); limpaTexto(d); if (!d.open) d.showModal(); d.scrollTop = 0
  let r; try { r = await desenhaTier(l, (n, t) => { if (rot.isConnected) rot.textContent = 'Preparando a imagem… ' + n + ' de ' + t + ' capas' }) } catch { if (rot.isConnected) rot.textContent = 'Não consegui montar a imagem. Tente de novo.'; return } if (!cx.isConnected) return
  rot.textContent = [fora && txt(fora, 'jogo sem nível ficou', 'jogos sem nível ficaram') + ' de fora.', r.sem && (r.sem === 1 ? 'Uma capa não carregou: no lugar dela vai o nome do jogo.' : r.sem + ' capas não carregaram: no lugar delas vai o nome do jogo.')].filter(Boolean).join(' '); rot.hidden = !rot.textContent
  cx.replaceChildren(el('img', { src: r.url, alt: 'A sua tier list "' + l.nome + '" em imagem' })); const faz = (a, ok) => async e => { const b = e.currentTarget; b.disabled = true; const x = await window.estante.perfil(a, { nome, url: r.url }); b.disabled = false; if (x.erro) avisar(x.erro); else if (x.ok) avisar(ok) }, arq = () => { const b = atob(r.url.split(',')[1]); return new File([Uint8Array.from(b, c => c.charCodeAt(0))], nome, { type: 'image/jpeg' }) }
  let envia = false; try { envia = matchMedia('(pointer:coarse)').matches && !!navigator.canShare && navigator.canShare({ files: [arq()] }) } catch {}
  bts.replaceChildren(el('button', { class: 'forte', id: 'imS', onclick: faz('guardaImg', 'Imagem salva') }, 'Salvar imagem'), envia ? el('button', { id: 'imE', onclick: () => navigator.share({ files: [arq()], title: l.nome }).catch(() => {}) }, 'Enviar para alguém') : el('button', { id: 'imC', onclick: faz('copiaImg', 'Imagem copiada. Cole onde quiser') }, 'Copiar imagem')); $('#imS').focus({ preventScroll: true })
}
