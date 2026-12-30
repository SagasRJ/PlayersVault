// Aparência: layouts e skins. Uma skin é um arquivo .json com cores, letras, cantos e, se quiser, uma imagem de fundo (o mesmo formato do Menor Preço).
const LAYOUTS = { original: 'Original', lateral: 'Menu lateral', compacta: 'Compacto', blocos: 'Blocos', locadora: 'Locadora anos 90', cinema: 'Cinema', painel: 'Painel', mesa: 'Mesa de som', revista: 'Revista', cyberpunk: 'Cyberpunk', medieval: 'Medieval', terminal: 'Terminal verde', fliperama: 'Fliperama', cordel: 'Cordel', cartaz: 'Cartaz de mercado', refugio: 'Refúgio atômico' }
const CORES = { fundo: 'Fundo', painel: 'Painéis', painel2: 'Botões e campos', texto: 'Texto', suave: 'Texto secundário', destaque: 'Destaque', sobreDestaque: 'Texto no destaque', linha: 'Linhas', topo: 'Cabeçalho', sobreTopo: 'Texto do cabeçalho', bom: 'Bom (você tem)', ruim: 'Cuidado (apagar)', aviso: 'A conferir', pc: 'PC', playstation: 'PlayStation', xbox: 'Xbox', switch: 'Nintendo' }
const LETRAS = ['Segoe UI', 'Sora', 'Instrument Sans', 'Outfit', 'Rubik', 'Bowlby One', 'Figtree', 'Big Shoulders Display', 'Archivo', 'Barlow', 'Share Tech Mono', 'Permanent Marker', 'Bricolage Grotesque', 'Chakra Petch', 'IM Fell English', 'Pirata One', 'VT323', 'Pixelify Sans', 'Press Start 2P', 'Zilla Slab', 'Alfa Slab One', 'Nunito', 'Lilita One', 'Saira Stencil One', 'Bahnschrift', 'Georgia', 'Consolas', 'Trebuchet MS', 'Verdana', 'Impact']
const HEXC = /^#[0-9a-f]{6}$/i, rgbDe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lumi = h => { const [r, g, b] = rgbDe(h).map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
const contraste = (a, b) => { const x = lumi(a), y = lumi(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) }, letraEm = f => contraste(f, '#ffffff') >= 3.6 ? '#ffffff' : contraste(f, '#111111') > contraste(f, '#ffffff') ? '#111111' : '#ffffff'
const mk = (fundo, painel, painel2, texto, suave, destaque, sobreDestaque, linha, topo, sobreTopo, bom, ruim, mais) => ({ fundo, painel, painel2, texto, suave, destaque, sobreDestaque, linha, topo, sobreTopo, bom, ruim, pc: '#6a3fc0', playstation: '#0a5ad4', xbox: '#107c10', switch: '#d8121f', ...mais })
const BASE = {
  original: { fonte: 'Segoe UI', titulo: 'Segoe UI', cantos: 8, cores: mk('#f4f1ea', '#ffffff', '#ffffff', '#171a21', '#5c616d', '#0b57d0', '#ffffff', '#d9d4c8', '#1d2433', '#ffffff', '#0b6b3a', '#b3261e') },
  lateral: { fonte: 'Sora', titulo: 'Sora', cantos: 12, cores: mk('#15171c', '#1d2027', '#2b2f39', '#f1f2f4', '#a9aeba', '#c8f25a', '#15171c', '#343945', '#1d2027', '#f1f2f4', '#7be0a6', '#ff8f7d') },
  compacta: { fonte: 'Instrument Sans', titulo: 'Instrument Sans', cantos: 5, cores: mk('#ffffff', '#ffffff', '#f0f1f4', '#111214', '#5c5f66', '#c4262e', '#ffffff', '#d5d8de', '#ffffff', '#111214', '#0b6b45', '#c4262e') },
  blocos: { fonte: 'Outfit', titulo: 'Outfit', cantos: 16, cores: mk('#ffffff', '#f3f4f7', '#e6e8ee', '#14181f', '#555b68', '#14181f', '#ffffff', '#d8dbe2', '#ffffff', '#14181f', '#0b6b45', '#b3202c') },
  locadora: { fonte: 'Rubik', titulo: 'Bowlby One', cantos: 0, cores: mk('#ffd02e', '#ffffff', '#ffffff', '#1a1a1a', '#4a4a45', '#d9202c', '#ffffff', '#1a1a1a', '#d9202c', '#ffffff', '#0b6b45', '#b3121d') },
  cinema: { fonte: 'Figtree', titulo: 'Big Shoulders Display', cantos: 4, cores: mk('#140d1c', '#1f1529', '#2e2039', '#f6f1f7', '#c9bfd0', '#ffd36b', '#140d1c', '#3f2d4e', '#140d1c', '#f6f1f7', '#8fe3a8', '#ff9a8c', { playstation: '#2f6bff', xbox: '#1f9a35', switch: '#e63444', pc: '#8f6be0' }) },
  painel: { fonte: 'Archivo', titulo: 'Archivo', cantos: 13, cores: mk('#d9e3ef', '#ffffff', '#f3f6fb', '#101b30', '#4c5a70', '#1f35c7', '#ffffff', '#c3cfde', '#d9e3ef', '#101b30', '#0b6b45', '#b3202c', { pc: '#4a5668', playstation: '#1746c7', switch: '#c81e2b' }) },
  mesa: { fonte: 'Barlow', titulo: 'Barlow', cantos: 6, cores: mk('#1b1d20', '#2f3338', '#3a3f45', '#f4f2ea', '#c9ced5', '#ffb04a', '#17181a', '#4a4f56', '#1b1d20', '#f4f2ea', '#7dff9a', '#ff9a8c', { pc: '#7a6bd0', playstation: '#2f62e0', switch: '#d32636', xbox: '#189028' }) },
  revista: { fonte: 'Instrument Sans', titulo: 'Bricolage Grotesque', cantos: 0, cores: mk('#f3f5f6', '#ffffff', '#ffffff', '#111111', '#4d5054', '#ff5a26', '#111111', '#c9ccd0', '#f3f5f6', '#111111', '#0b6b45', '#b3202c') },
  cyberpunk: { fonte: 'Chakra Petch', titulo: 'Chakra Petch', cantos: 0, cores: mk('#0c0420', '#150a30', '#23124e', '#f2ecff', '#c6b8ea', '#ff4b9a', '#16031f', '#3f2680', '#0c0420', '#f2ecff', '#3ddc84', '#ff8f9b', { pc: '#9fd8ff', playstation: '#6b98ff', switch: '#ff6b7a', xbox: '#3ddc6a' }) },
  medieval: { fonte: 'IM Fell English', titulo: 'Pirata One', cantos: 2, cores: mk('#efdfba', '#f8efd9', '#fbf5e4', '#2a1a0c', '#573c1c', '#a01d17', '#ffffff', '#c9ac70', '#38220f', '#f3e6c8', '#1f5f3a', '#a01d17', { pc: '#4a5668', playstation: '#23467f', switch: '#a01d17', xbox: '#1f5f3a' }) },
  terminal: { fonte: 'VT323', titulo: 'VT323', cantos: 0, cores: mk('#031208', '#06190d', '#0a2413', '#5dff84', '#45d36c', '#5dff84', '#031208', '#1d7a37', '#031208', '#5dff84', '#b6ffc8', '#d9ff66', { aviso: '#eaffea', pc: '#5dff84', playstation: '#3fc862', xbox: '#2a9a4c', switch: '#b6ffc8' }) },
  fliperama: { fonte: 'Pixelify Sans', titulo: 'Press Start 2P', cantos: 0, cores: mk('#ff9a8b', '#ffffff', '#fff6e8', '#1b1433', '#3a2a55', '#c81e38', '#ffffff', '#1b1433', '#ff9a8b', '#1b1433', '#0f5f3c', '#a3142a', { aviso: '#6e3a00', pc: '#4a5568', playstation: '#1746c7', switch: '#c81e2b' }) },
  cordel: { fonte: 'Zilla Slab', titulo: 'Alfa Slab One', cantos: 0, cores: mk('#f4efe4', '#fffcf5', '#ffffff', '#17130f', '#54483b', '#c4320f', '#ffffff', '#17130f', '#f4efe4', '#17130f', '#1f5f3a', '#a8240a', { pc: '#ffd23f', playstation: '#f7a6b8', switch: '#8fd0e8', xbox: '#b7dd8b' }) },
  refugio: { fonte: 'Barlow', titulo: 'Saira Stencil One', cantos: 6, cores: mk('#2a332f', '#38433e', '#4a5751', '#f6ecd2', '#cfd0ba', '#f2b632', '#1b1405', '#66756d', '#1b2320', '#f6ecd2', '#a5e88f', '#ffb09c', { pc: '#7b6fc4', playstation: '#2f62c8', xbox: '#2b8a3e', switch: '#c8372b' }) },
  cartaz: { fonte: 'Nunito', titulo: 'Lilita One', cantos: 0, cores: mk('#cfe6ee', '#ffffff', '#ffffff', '#14140f', '#3b4a52', '#0b3fb3', '#ffffff', '#8fb4c4', '#cfe6ee', '#14140f', '#0b6b3a', '#b3121d', { pc: '#ffe600', playstation: '#ffffff', switch: '#ff9ec4', xbox: '#9df07f' }) }
}
const PRONTAS = [
  { id: 'p:claro', nome: 'Original claro', so: 'original', esquema: 'light', cores: { ...BASE.original.cores } }, { id: 'p:escuro', nome: 'Original escuro', so: 'original', esquema: 'dark', cores: mk('#10141c', '#1a202c', '#1a202c', '#eef0f4', '#a2a9b8', '#8ab4ff', '#0b1220', '#2d3546', '#0a0d13', '#ffffff', '#7fdca6', '#ffb4ab') },
  { id: 'p:refugio', nome: 'Ermo dourado', imagem: IMG_REFUGIO, veu: 77, letras: { fonte: 'Barlow', titulo: 'Big Shoulders Display', cantos: 6 }, cores: mk('#10232f', '#18323f', '#254958', '#f8eecf', '#c3cdbd', '#ffd23f', '#10232f', '#3d6270', '#0f3f6e', '#fff3c4', '#93e58a', '#ffa58c', { pc: '#6f7d3a', playstation: '#2a68c8', xbox: '#2b8a3e', switch: '#c8452b' }) },
  { id: 'p:oceano', nome: 'Oceano', cores: mk('#07222e', '#0d3140', '#184659', '#eef8fa', '#a5c5ce', '#ff9f68', '#2a1105', '#245266', '#041720', '#eef8fa', '#79e2b4', '#ff9a8c') },
  { id: 'p:vinho', nome: 'Vinho', cores: mk('#2a0f1a', '#3a1726', '#542439', '#fbeef2', '#d3aab8', '#ffc2d1', '#3a0f20', '#64304a', '#1d0911', '#fbeef2', '#9be3b0', '#ffb199') },
  { id: 'p:floresta', nome: 'Floresta', cores: mk('#eaf1e6', '#ffffff', '#d5e2cf', '#16261a', '#49604e', '#1f6b3a', '#ffffff', '#c0d1b9', '#1c4a2a', '#f3faf0', '#1f6b3a', '#a8321f') },
  { id: 'p:madeira', nome: 'Estante de madeira', cores: mk('#3b2618', '#4d3322', '#64442e', '#fbf0e2', '#dcc0a2', '#f2b84b', '#2b1a0e', '#76533a', '#27170d', '#fbf0e2', '#a5e0a0', '#ffb09c', { pc: '#8a5bd6' }) },
  { id: 'p:fliperama', nome: 'Neon', cores: mk('#120a24', '#1d1238', '#301d59', '#f6f0ff', '#b9a8e0', '#ff4fa3', '#1a0512', '#3f2a72', '#0a0517', '#f6f0ff', '#5cf2d6', '#ff9a7a', { pc: '#8b3ff0', playstation: '#1f6bff', xbox: '#0f8f3c', switch: '#e6194b' }) },
  { id: 'p:portatil', nome: 'Portátil antigo', cores: mk('#c9d3a5', '#dbe3bd', '#b4c08b', '#1b2a12', '#3f5030', '#2f5d2a', '#f3f7e2', '#96a56d', '#8f8b84', '#17170f', '#1f5a22', '#8c1f2b', { pc: '#4b3b8f', playstation: '#24478f', xbox: '#1f6b2a', switch: '#8c1f3f' }) },
  { id: 'p:dia', nome: 'Dia claro', cores: mk('#f2f4f8', '#ffffff', '#e2e6ef', '#151a26', '#555d70', '#2447d8', '#ffffff', '#d2d8e4', '#ffffff', '#151a26', '#0b6b45', '#b3202c') },
  { id: 'p:contraste', nome: 'Alto contraste', cores: mk('#000000', '#000000', '#262626', '#ffffff', '#e0e0e0', '#ffe600', '#000000', '#8c8c8c', '#000000', '#ffffff', '#5dff9b', '#ff9c8f') }
]
// Só entra o que o app conhece; o resto do arquivo é ignorado.
function limpaSkin(o) {
  if (!o || typeof o !== 'object' || !o.cores || typeof o.cores !== 'object') return null
  const c = {}; for (const n in CORES) if (HEXC.test(o.cores[n])) c[n] = o.cores[n].toLowerCase(); if (!Object.keys(c).length) return null
  const s = { nome: String(o.nome || 'Sem nome').slice(0, 40), cores: c }; for (const f of ['fonte', 'titulo']) if (/^[\p{L}\p{N} _-]{1,40}$/u.test(o[f] || '')) s[f] = o[f]
  if (Number.isFinite(o.cantos)) s.cantos = Math.max(0, Math.min(30, o.cantos)); if (LAYOUTS[o.layout]) s.layout = o.layout
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(o.imagem || '')) { s.imagem = o.imagem; s.veu = Number.isFinite(o.veu) ? Math.max(0, Math.min(95, o.veu)) : 75 } return s
}
const NOMES_CSS = { fundo: 'fundo', painel: 'papel', painel2: 'campo', texto: 'tinta', suave: 'fraca', destaque: 'acao', sobreDestaque: 'acaot', linha: 'risco', topo: 'topo', sobreTopo: 'topot', bom: 'bom', ruim: 'ruim', aviso: 'conf', pc: 'pc', playstation: 'ps', xbox: 'xb', switch: 'sw' }
// Texto secundário, avisos e cabeçalho: se a cor da paleta não se lê em algum fundo onde aparece, ela anda na direção do texto até dar. Vale também para as skins criadas pela pessoa; o arquivo da skin não muda.
const mistura = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('')
const firme = (x, fundos, ponta, alvo = 4.8) => { for (let p = 0; p < 1; p += .06) { const y = mistura(ponta, x, p); if (fundos.every(f => contraste(y, f) >= alvo)) return y } return ponta }
function legivel(c) {
  const F = [c.fundo, c.painel, c.painel2], o = { ...c }; for (const n of ['suave', 'bom', 'ruim']) o[n] = firme(c[n], F, c.texto); o.aviso = firme(c.aviso, F, c.texto, 5.6)
  for (const n of ['pc', 'playstation', 'xbox', 'switch']) if (letraEm(c[n]) === '#ffffff') o[n] = firme(c[n], ['#ffffff'], '#000000', 4.6) // letra branca na cor da plataforma
  let p = .13; while (p > .03 && contraste(c.sobreTopo, mistura(c.sobreTopo, c.topo, p)) < 4.8) p -= .02; o.topob = mistura(c.sobreTopo, c.topo, p); return o
}
const pedeSkin = async (a, x) => { const r = await window.estante.skins(a, x); if (r.erro) throw Error(r.erro); return r.ok }
const Skin = {
  minhas: [], ed: null, postas: [],
  layout: () => LAYOUTS[B.cfg.layout] ? B.cfg.layout : 'original',
  todas: () => [...PRONTAS.filter(s => !s.so || s.so === Skin.layout()), ...Skin.minhas],
  atual: () => Skin.todas().find(s => s.id === (B.cfg.skins || {})[Skin.layout()]) || null,
  cheia(s, l = Skin.layout()) {
    const b = BASE[l], c = { ...b.cores, ...((s && s.cores) || {}) }
    if (s && s.cores) { if (!s.cores.topo) c.topo = s.cores.painel || c.painel; if (!s.cores.sobreTopo) c.sobreTopo = contraste(c.topo, c.texto) >= 4.5 ? c.texto : letraEm(c.topo) } if (s && s.cores && !s.cores.aviso) delete c.aviso // o aviso do layout não serve nas cores de outra paleta
    if (!c.aviso) c.aviso = lumi(c.painel) > .3 ? (contraste('#8a4b00', c.painel2) >= 4.5 ? '#8a4b00' : '#5a3000') : '#ffc46b'
    return { nome: 'Original', fonte: b.fonte, titulo: b.titulo, cantos: b.cantos, ...(s || {}), ...(s && s.letras && ['original', 'lateral', 'compacta', 'blocos'].includes(l) ? s.letras : {}), cores: c }
  },
  // Problemas de leitura que valem um aviso: não impedem salvar.
  avisos(c) { return [['texto', 'fundo', 'Texto no fundo'], ['texto', 'painel', 'Texto nos painéis'], ['texto', 'painel2', 'Texto nos botões'], ['suave', 'fundo', 'Texto secundário no fundo'], ['sobreDestaque', 'destaque', 'Texto no destaque'], ['sobreTopo', 'topo', 'Texto do cabeçalho']].filter(([a, b]) => contraste(c[a], c[b]) < 4.5).map(x => x[2]) },
  aplica(s = Skin.ed || Skin.atual()) {
    const l = Skin.layout(), r = document.documentElement.style; for (const n of Skin.postas) r.removeProperty(n); Skin.postas = []; document.body.dataset.layout = l
    const poe = (n, x) => { r.setProperty(n, x); Skin.postas.push(n) }, ori = l === 'original' && (!s || (s.esquema && !Skin.ed))
    if (ori) { if (s) poe('color-scheme', s.esquema) } else {
      const f = Skin.cheia(s), c = legivel(f.cores), q = x => (x === 'Segoe UI' ? '"Segoe UI Variable Text",' : '') + '"' + x + '","Segoe UI",system-ui,sans-serif', k = f.cantos; for (const n in NOMES_CSS) poe('--' + NOMES_CSS[n], c[n])
      poe('color-scheme', lumi(c.fundo) > .3 ? 'light' : 'dark'); poe('--conff', `color-mix(in srgb,${c.aviso} 16%,${c.painel})`); poe('--ouro', contraste('#ffc14a', c.topo) >= 4.5 ? '#ffc14a' : c.sobreTopo); poe('--topob', c.topob); poe('--topof', firme(mistura(c.sobreTopo, c.topo, .74), [c.topo, c.topob], c.sobreTopo)); poe('--borrao', lumi(c.painel) > .3 ? '.2' : '.38')
      const m = contraste(c.destaque, c.topo) >= 1.8 ? [c.destaque, c.sobreDestaque] : [c.sobreTopo, c.topo]; poe('--marca', m[0]); poe('--marcat', m[1]); poe('--busca', c.painel === c.topo ? c.painel2 : c.painel); poe('--buscat', c.texto)
      for (const [n, x] of [['pc', c.pc], ['ps', c.playstation], ['xb', c.xbox], ['sw', c.switch]]) poe('--' + n + 't', letraEm(x))
      for (const [n, x] of [['--r0', k * .7], ['--r1', k], ['--r2', k * 1.2], ['--r3', k * 1.5]]) poe(n, Math.round(x) + 'px'); poe('--rp', k ? '99px' : '0px'); poe('--fonte', q(f.fonte)); poe('--titulo', q(f.titulo))
      if (f.imagem) poe('--imgtam', 'cover'), poe('--imagem', `linear-gradient(color-mix(in srgb,${c.fundo} ${f.veu}%,transparent) 0 100%),url("${f.imagem}")`)
    }
    moldaLayout(); medir(); setTimeout(Skin.barra, 60)
  },
  barra() { const c = getComputedStyle($(document.body.dataset.layout === 'lateral' ? 'body' : 'header')).color.match(/[\d.]+/g); if (c) pedeSkin('barra', '#' + c.slice(0, 3).map(x => Math.round(+x).toString(16).padStart(2, '0')).join('')).catch(() => {}) },
  async le() { Skin.minhas = (await pedeSkin('lista')).map(x => { const s = limpaSkin(x.skin); return s && { ...s, id: 'm:' + x.arquivo, arquivo: x.arquivo } }).filter(Boolean) },
  async inicia() { Skin.aplica(); try { await Skin.le(); if (Skin.minhas.length) Skin.aplica() } catch {} },
  usa(id) { B.cfg.skins = { ...B.cfg.skins, [Skin.layout()]: id }; window.estante.salvar(B); Skin.aplica() },
  sai() { $('#conf').classList.remove('doca'); if (Skin.ed) { Skin.ed = null; Skin.aplica() } }
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(Skin.barra, 100)); $('#conf').addEventListener('close', () => Skin.sai())

function confVisual(c) {
  const pinta = foco => { c.replaceChildren(); confVisual(c); if (foco) c.querySelector(foco)?.focus() }, tenta = f => async () => { try { await f() } catch (e) { avisar(/JSON/.test(e.message) ? 'Esse arquivo não é uma skin' : e.message) } }, at = Skin.atual(), l = Skin.layout()
  const mini = s => { const k = Skin.cheia(s).cores, w = el('span', { class: 'sw' }, el('i', {}), el('i', {}), el('i', {}), el('i', {})); [k.topo, k.fundo, k.painel, k.destaque].forEach((x, i) => { w.children[i].style.background = x }); return w }
  const chip = (id, nome, s) => el('button', { class: 'sk', 'data-sk': id, 'aria-pressed': String((at ? at.id : '') === id), onclick: () => { Skin.usa(id); pinta('[data-sk="' + CSS.escape(id) + '"]') } }, mini(s), nome)
  c.append(el('h3', {}, 'Layout'), el('div', { class: 'lays', role: 'group', 'aria-label': 'Layout' }, ...ORDEML.map(k => [k, LAYOUTS[k]]).map(([k, t]) => el('button', { 'data-lay': k, 'aria-pressed': String(k === l), onclick: () => { B.cfg.layout = k; window.estante.salvar(B); Skin.aplica(); pinta('[data-lay=' + k + ']') } }, (() => { const i = el('img', { alt: '', draggable: false, loading: 'lazy' }); i.src = 'arte/mini-' + k + '.jpg'; return i })(), t))), !temDest(l) ? '' : el('label', { class: 'marca' }, el('input', { type: 'checkbox', id: 'mDest', checked: !B.cfg.semDestaque, onchange: e => { B.cfg.semDestaque = !e.target.checked; window.estante.salvar(B); pintaDest() } }), 'Mostrar um jogo em destaque no topo'),
    el('h3', {}, 'Skin'), el('p', {}, 'Cada layout lembra a skin que você escolheu para ele.'), el('div', { class: 'skins', role: 'group', 'aria-label': 'Skin' }, chip('', l === 'original' ? 'Original (segue o Windows)' : 'Original', null), ...Skin.todas().map(s => chip(s.id, s.nome, s))),
    el('h3', {}, 'As suas skins'), el('p', {}, 'Crie do zero ou a partir da que está em uso. Uma skin é um arquivo: mande para alguém ou importe uma que recebeu. As do Menor Preço também servem.'),
    el('div', { class: 'cons' }, el('button', { class: 'forte', id: 'skCria', onclick: () => editaSkin(c, null) }, 'Criar skin'), at && at.arquivo && el('button', { id: 'skEd', onclick: () => editaSkin(c, at) }, 'Editar "' + at.nome + '"'),
      el('button', { onclick: tenta(async () => { const r = await pedeSkin('importar'); if (!r.length) return; let ult = ''; for (const x of r) { const s = limpaSkin(x.skin); if (s) ult = await pedeSkin('salvar', { skin: { ...s, nome: s.nome === 'Sem nome' ? x.nome : s.nome } }) } if (!ult) throw Error('Esse arquivo não é uma skin'); await Skin.le(); const s = Skin.minhas.find(x => x.arquivo === ult); if (s && s.layout) B.cfg.layout = s.layout; Skin.usa('m:' + ult); pinta(); avisar('Skin importada e aplicada') }) }, 'Importar'),
      el('button', { onclick: tenta(async () => { const s = Skin.cheia(at); if (await pedeSkin('exportar', { ...limpaSkin({ ...s, nome: at ? at.nome : 'Original ' + LAYOUTS[l], layout: l }) })) avisar('Skin salva em arquivo') }) }, 'Exportar'), el('button', { onclick: tenta(() => pedeSkin('pasta')) }, 'Abrir a pasta'),
      at && at.arquivo && el('button', { class: 'risco', onclick: tenta(async () => { await pedeSkin('apagar', at.arquivo); await Skin.le(); Skin.usa(''); pinta(); avisar('Skin apagada; ela está na Lixeira do Windows') }) }, 'Apagar')))
  limpaTexto(c)
}
// Editor: a janela encosta na direita para você ver o app mudando.
function editaSkin(c, de) {
  const s = Skin.cheia(Skin.atual()), e = Skin.ed = { ...s, id: undefined, esquema: undefined, so: undefined, arquivo: de ? de.arquivo : undefined, cores: { ...s.cores }, nome: de ? de.nome : 'Minha skin' }; $('#conf').classList.add('doca'); Skin.aplica()
  const al = el('p', { class: 'alerta', role: 'status' }), muda = () => { Skin.aplica(); const a = Skin.avisos(e.cores); al.textContent = a.length ? 'Difícil de ler: ' + a.join(', ') + '. Aumente a diferença entre as cores.' : '' }
  const nome = el('input', { value: e.nome, maxLength: 40, id: 'skNome', oninput: x => { e.nome = x.target.value } }), sel = (k, t) => { const x = el('select', { 'data-letra': k, onchange: y => { e[k] = y.target.value; muda() } }, ...[...new Set([e[k], ...LETRAS])].map(f => el('option', { value: f }, f))); x.value = e[k]; return el('label', {}, t, x) }
  const veu = el('label', { hidden: !e.imagem }, 'Quanto a cor de fundo cobre a imagem', el('input', { type: 'range', min: 0, max: 95, value: e.veu ?? 75, oninput: x => { e.veu = +x.target.value; muda() } })), semI = el('button', { hidden: !e.imagem, onclick: () => { delete e.imagem; veu.hidden = semI.hidden = true; muda() } }, 'Tirar a imagem')
  const volta = () => { Skin.sai(); c.replaceChildren(); confVisual(c); c.querySelector('#skCria').focus() }
  c.replaceChildren(el('h2', {}, de ? 'Editar skin' : 'Criar skin'), el('p', {}, 'Mexa nas cores e veja o app mudar ao lado.'), el('label', {}, 'Nome', nome), al,
    el('h3', {}, 'Cores'), el('div', { class: 'cores' }, ...Object.entries(CORES).map(([k, t]) => el('label', {}, el('input', { type: 'color', 'data-cor': k, value: e.cores[k], oninput: x => { e.cores[k] = x.target.value; muda() } }), t))),
    el('h3', {}, 'Letras e cantos'), el('div', { class: 'duas' }, sel('fonte', 'Letra do texto'), sel('titulo', 'Letra dos títulos')), el('label', {}, 'Cantos arredondados', el('input', { type: 'range', id: 'skCantos', min: 0, max: 30, value: e.cantos, oninput: x => { e.cantos = +x.target.value; muda() } })),
    el('h3', {}, 'Imagem de fundo'), el('div', { class: 'cons' }, el('button', { onclick: async () => { try { const i = await pedeSkin('imagem'); if (!i) return; e.imagem = i; e.veu = e.veu ?? 75; veu.hidden = semI.hidden = false; muda() } catch (x) { avisar(x.message) } } }, 'Escolher imagem…'), semI), veu,
    el('div', { class: 'pe fixo' }, el('button', { onclick: volta }, 'Cancelar'), el('button', { class: 'forte', id: 'skSalva', onclick: async () => { try { const x = limpaSkin({ ...e, nome: e.nome.trim() || 'Minha skin', layout: Skin.layout() }), f = await pedeSkin('salvar', { arquivo: e.arquivo, skin: x }); await Skin.le(); Skin.ed = null; Skin.usa('m:' + f); volta(); avisar('Skin salva') } catch (x) { avisar(x.message) } } }, 'Salvar skin')))
  limpaTexto(c); muda(); nome.focus(); nome.select()
}
