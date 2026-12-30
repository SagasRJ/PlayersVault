// Comparação de nomes para achar capas: primeiro o nome igual, depois o mesmo jogo com ou sem subtítulo.
(function (raiz) {
  const APELIDO = { 'indiana jones e o grande circulo': 'Indiana Jones and the Great Circle', 'guardioes da galaxia da marvel': "Marvel's Guardians of the Galaxy", 'space marine 40k': 'Warhammer 40,000: Space Marine - Master Crafted Edition', 'arena de cacadores: lendas': "Hunter's Arena: Legends", 'bob esponja calca quadrada: the cosmic shake': 'SpongeBob SquarePants: The Cosmic Shake', 'conhecimento e poder': 'Knowledge is Power', 'kung fu panda: confronto de lendas': 'Kung Fu Panda: Showdown of Legendary Legends', 'harry potter: campeoes do quadribol': 'Harry Potter: Quidditch Champions', 'the last of us parte ii': 'The Last of Us Part II', 'the last of us parte i': 'The Last of Us Part I', 'the last of us left behind remastered': 'The Last of Us: Left Behind', 'o escudeiro valente': 'The Plucky Squire', 'pathologic 3: quarentena': 'Pathologic 3: Quarantine', 'sackboy: uma grande aventura': 'Sackboy: A Big Adventure', "tom clancy's rainbow six siege x": "Tom Clancy's Rainbow Six Siege", 'cuphead & the delicious last course': 'Cuphead', 'skul': 'Skul: The Hero Slayer', 'fahrenheit': 'Indigo Prophecy', 'esquadrao suicida: mate a liga da justica': 'Suicide Squad: Kill the Justice League', 'call of duty modern warfare 3': 'Call of Duty: Modern Warfare III' }
  const plano = t => String(t).replace(/[™®©]/g, '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/’/g, "'").replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim()
  const apelido = t => APELIDO[plano(t)]
  // Nome sem a parte de edição, para a busca das lojas não vir vazia.
  const ED = '(standard|deluxe|digital( deluxe)?|definitive|definitiva|ultimate|complete|gold|premium|challenger|enhanced( plus)?|legacy|history|anniversary|game of the year|goty|special|windows|pc|ce|platinum|turbocharged|director\'?s cut|remastered)'
  // "Super Deluxe Edition", "Digital Gold Edition": as palavras de edição vêm em fila, e a fila inteira sai.
  const ANTESED = '(?:super|mega|digital|standard|deluxe|gold|ultimate|complete|premium|special|launch|day one|legendary|royal|collector\'?s|founder\'?s|definitive|enhanced)'
  const semEd = t => String(t).replace(/[™®©]/g, '').replace(/\s*[([][^)\]]*[)\]]\s*$/, '').replace(new RegExp('\\s*[-–—:]?\\s*(the )?(' + ANTESED + '\\s+)*' + ED + '( edition| edição)?\\s*$', 'i'), '').replace(/\s*[-–—:]\s*edição( \w+)?\s*$/i, '').trim() || String(t)
  const ROM = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9' }
  const VAZIA = /^(the|a|an|edition|definitive|enhanced|complete|deluxe|digital|standard|ultimate|gold|goty|remastered|reloaded|history|legacy|platinum|challenger|campaign|vr|ps4|ps5|tom|clancy's|clancys|advanced|super|and|e)$/
  const partes = t => plano(semEd(t)).replace(/'/g, '').replace(/&/g, ' and ').replace(/([:!]| - )/g, ' \u0001 ').replace(/[^\p{L}\p{N}\u0001]+/gu, ' ').trim().split(/\s+/).map(w => ROM[w] || w).filter(w => w && !VAZIA.test(w))
  const pal = t => partes(t).filter(w => w !== '\u0001')
  const igual = (a, b) => { const x = pal(a).join(''), y = pal(b).join(''); return x.length > 1 && x === y }
  const num = w => /\d/.test(w)
  // Um nome é o começo do outro, e o que sobra é subtítulo (vem depois de : - !) ou poucas palavras sem número.
  function parte(a, b) {
    const x = partes(a), y = partes(b), X = x.filter(w => w !== '\u0001'), Y = y.filter(w => w !== '\u0001'), [c, l, lp] = X.length <= Y.length ? [X, Y, y] : [Y, X, x]
    if (!c.length || c.length === l.length || !c.every((w, i) => w === l[i])) return false
    const resto = l.slice(c.length); let k = 0, i = 0; while (k < c.length) if (lp[i++] !== '\u0001') k++; const sep = lp[i] === '\u0001'
    if (resto.some(num) && !/^(chapter|episode|season|capitulo|episodio) \d+$/.test(resto.join(' '))) return false
    if (c.length === 1) return sep && c[0].length >= 5
    return sep || resto.length <= 2 || c.some(num)
  }
  // "Larry 1 - In the Land..." e "Larry in the Land...": a loja pôs o número da série, e o nome oficial não tem. Só vale com subtítulo comprido, que já diz qual jogo é.
  const semNum = t => { const m = /^(.{3,}?)\s+\d{1,2}\s*[-–—:]\s*(.{8,})$/.exec(semEd(t)); return m && m[2].trim().split(/\s+/).length > 1 ? m[1] + ': ' + m[2] : '' }
  // Nomes compridos em que quase todas as palavras são as mesmas. Números diferentes nunca são o mesmo jogo.
  function quase(a, b) {
    const w = t => plano(t).replace(/'/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map(x => ROM[x] || x).filter(x => x && !VAZIA.test(x)), X = w(a), Y = w(b), nx = X.filter(num).join(), ny = Y.filter(num).join(); if (nx && ny && nx !== ny) return false
    const A = new Set(X.filter(x => !num(x))), B = new Set(Y.filter(x => !num(x))); const c = [...A].filter(x => B.has(x)).length, menor = Math.min(A.size, B.size); if (menor < 6 && !(menor === 5 && c === 5)) return false; return c / (A.size + B.size - c) >= .8
  }
  const LIXO = /soundtrack|\bost\b|artbook|\bdemo\b|\bdlc\b|upgrade|\bpack\b|\bpass\b|costume|\bskins?\b|palette|wallpaper|playtest|\bkit\b|missions|expansion|\bbeta\b/i
  const NAOEJOGO = /games? (series|franchise)|series and|expansion set|franchise$|developer$|publisher|company|character|gamer|\bplayer\b|film|television|soundtrack|award|topics|genre|creator|designer|list of|comic|novel|song|album/i
  // Páginas da Wikipédia: [{ title, description, thumbnail: { source, width, height } }] na ordem da busca.
  function wiki(nomes, paginas, largo) {
    const s = t => t.replace(/\s*\([^)]*\)$/, ''), ok = paginas.filter(p => p.thumbnail && !/\((?!\d{4} )(?!video game\))[^)]*game\)$/i.test(p.title) && /game|expansion/i.test(p.description || '') && !NAOEJOGO.test(p.description)); let l = ok.filter(p => nomes.some(n => igual(n, s(p.title)) || igual(n, p.title.replace(/[()]/g, ' '))))
    if (!l.length && largo) l = ok.filter(p => nomes.some(n => pal(n).length > 1 && (parte(n, s(p.title)) || quase(n, p.title)))); if (!l.length) return null
    const ano = (nomes.join(' ').match(/\((19|20)\d\d\)/) || [''])[0].slice(1, 5); if (ano) l = l.filter(p => (p.title + p.description).includes(ano)).concat(l)
    const alta = l.find(p => p.thumbnail.height >= p.thumbnail.width * .95); return (ano ? l[0] : alta || l[0])
  }
  const largo = (nomes, lista, nome) => lista.find(x => !LIXO.test(nome(x)) && nomes.some(n => igual(n, nome(x)))) || lista.find(x => !LIXO.test(nome(x)) && nomes.some(n => parte(n, nome(x)) || quase(n, nome(x)))) || null
  const api = { apelido, semEd, semNum, quase, igual, parte, wiki, largo, LIXO }
  if (typeof module !== 'undefined') module.exports = api; else raiz.Achar = api
})(this)
