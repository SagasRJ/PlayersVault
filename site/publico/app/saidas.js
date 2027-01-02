// Jogos que vão sair do Game Pass e da PS Plus, resumidos na parte da conta que o Quick Save lê (cfg.sai), para ele mostrar a data ao lado do preço.
// Só o programa grava: o site recebe as assinaturas dele, uma vez por dia. Os do mês (PS Plus Essential) ficam de fora: lá a data é a de resgatar, e o jogo continua da pessoa.
// { v, q: dia da leitura, l: [{ n: nome no catálogo, en: nome em inglês, b: nomes na biblioteca de quem só joga pela assinatura, s: [{ s: 'ps' | 'gp', ate: 'AAAA-MM-DD' ou '', c: aparelhos }] }] }
const hojeS = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) }
function saidas(a, jogos, ix, hoje) {
  const m = new Map(); for (const j of a.jogos) { const S = new Map(); for (const x of j.p) { const s = servDe(x.s); if (!x.sai || x.vem || x.s === 'ps-ess' || !['ps', 'gp'].includes(s) || x.ate && x.ate < hoje) continue
    const y = S.get(s) || S.set(s, { s, ate: '', c: [] }).get(s); if (x.ate && (!y.ate || x.ate < y.ate)) y.ate = x.ate; for (const c of x.c || []) if (!y.c.includes(c)) y.c.push(c) } if (S.size) m.set(j, { n: j.n, ...(j.en && { en: j.en }), b: [], s: [...S.values()] }) }
  if (m.size) for (const g of jogos) if (!g.l.some(licMinha)) { const j = A.naAss(ix, [g.nome, ...g.l.map(l => l.t)]), x = j && m.get(j); if (x && !x.b.includes(g.nome)) x.b.push(g.nome) }
  return [...m.values()].sort((a, b) => a.n < b.n ? -1 : a.n > b.n ? 1 : 0).slice(0, 300)
}
function guardaSai() {
  if (NAWEB() || !B.cfg.tem || !ixA) return; const f = ['ps', 'gp'].map(k => (AS.fontes || {})[k]).filter(x => x && x.n && x.quando); if (!f.length) return
  const q = f.map(x => String(x.quando).slice(0, 10)).sort()[0], era = B.cfg.sai, l = saidas(AS, B.jogos, ixA, hojeS()); if (era && era.q > q) return // outro computador leu depois
  // O dia da leitura sozinho não faz a conta subir de novo todo dia.
  if (era && JSON.stringify(era.l) === JSON.stringify(l) && new Date(q) - new Date(era.q) < 3 * 864e5) return
  B.cfg.sai = { v: 1, q, l }; window.estante.salvar(B).catch(() => {})
}
