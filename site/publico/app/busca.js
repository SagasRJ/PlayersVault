// Busca por nome: a mesma no programa e na página pública (site/src/busca.txt é uma cópia deste arquivo; a prova confere).
// Regra geral, sem lista de jogos: siglas pelas iniciais do título ("gta", "botw") e número comum igual ao romano ("16" e "XVI").
const ROMA = Array.from({ length: 40 }, (_, n) => n && 'x'.repeat(n / 10) + ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'][n % 10])
const semAcento = t => String(t).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’.:™®]/g, ''), palavras = q => semAcento(q).split(/\s+/).filter(Boolean)
// "X-COM" = "XCOM" = "X COM", "Spider-Man" = "Spiderman": tira o que separa letras dentro de um nome, no título e no que foi digitado.
const semTraco = t => t.replace(/(?<=[\p{L}\p{N}])[-‐‑–·•/\\_~*](?=[\p{L}\p{N}])/gu, ''), soLetras = p => p.replace(/[^\p{L}\p{N}]+/gu, '')
const outroNum = p => /^\d{1,2}$/.test(p) ? ROMA[+p] || '' : ROMA.indexOf(p) > 0 ? String(ROMA.indexOf(p)) : ''
// O título inteiro e cada parte dele (o que vem depois de ":" ou " - "), em palavras, com e sem o "The" do começo.
const trechos = t => [t, ...String(t).split(/[:–—(]|\s-\s/)].map(s => semAcento(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean)).flatMap(w => /^(?:the|a|o)$/.test(w[0]) ? [w, w.slice(1)] : [w])
const inic = (p, w) => w.length >= p.length && [...p].every((c, i) => w[i][0] === c)
// Sigla seguida do número: "gta5", "ff16", "ffxvi". Com o número junto, duas letras já bastam.
function siglaNum(p, W) {
  const m = /^(\p{L}{2,})(\d{1,2})$/u.exec(p), l = m ? [[m[1], m[2]]] : /^\p{L}{3,}$/u.test(p) ? ROMA.slice(1).filter(r => p.endsWith(r) && p.length - r.length > 1).map(r => [p.slice(0, -r.length), r]) : []
  return l.some(([s, n]) => W.some(w => inic(s, w) && (w[s.length] === n || w[s.length] === outroNum(n))))
}
// "dragonball" = "Dragon Ball": o que foi digitado junto, a partir do começo de uma palavra do título.
const junto = (p, W) => p.length >= 4 && W.some(w => w.some((_, i) => { let s = ''; for (let j = i; j < w.length && s.length < p.length; j++) s += w[j]; return s === p }))
// 2 = tem o que foi digitado; 1 = casou pela sigla ou pelo número; 0 = não é.
function acha(pal, ...ts) {
  ts = ts.filter(Boolean); const t = semAcento(ts.join(' ')), t2 = semTraco(t), e = /[&+]/.test(t); if (!pal.some(soLetras)) return pal.every(p => t.includes(p)) ? 2 : 0
  // Uma letra solta, como o X de "x com", só vale no começo de uma palavra.
  const tem = p => { if (pal.length > 1 && /^\p{L}$/u.test(p)) return new RegExp('(?<![\\p{L}\\p{N}])' + p, 'u').test(t); if (t.includes(p)) return true; const s = soLetras(p); return !s || t2.includes(s) || e && /^(?:and|e|y)$/.test(s) }; if (pal.every(tem)) return 2
  const W = ts.flatMap(trechos), q = []; for (let i = 0; i < pal.length; i++) { if (/^\p{L}{2}$/u.test(pal[i]) && !t.includes(pal[i]) && pal[i + 1] && outroNum(pal[i + 1])) q.push(pal[i] + pal[++i]); else q.push(pal[i]) } // "ff 16" = "ff16"
  return q.every(p => { const o = outroNum(p); return tem(p) || !!o && W.some(w => w.includes(o)) || /^\p{L}{3,}$/u.test(p) && W.some(w => inic(p, w)) || siglaNum(p, W) || junto(soLetras(p), W) }) ? 1 : 0
}
if (typeof module !== 'undefined') module.exports = { acha, palavras, semAcento, semTraco, trechos, inic }
