// Cenas: uma animação por layout para revelar um jogo. Esta pasta é independente e serve igual para o Quick Save e o Player's Vault.
// Uso: el.innerHTML = Cenas.html('refugio', { img, nome, selo }); depois Cenas.abre(el.firstElementChild). Para trocar de jogo: await Cenas.fecha(cena), troca o conteúdo e abre de novo.
const Cenas = {
  // Quantas peças móveis cada cena tem. "nome" escreve o nome do jogo dentro da cena; "tela" é o desenho animado.
  C: { refugio: { n: 3 }, cinema: { n: 4 }, terminal: { n: 1, tela: true }, locadora: { n: 4, nome: true }, vitrine: { n: 3 }, tabela: { n: 1 }, colunas: { n: 4 }, painel: { n: 6 }, mesa: { n: 6 }, revista: { n: 2 }, cyberpunk: { n: 3 }, medieval: { n: 3 }, fliperama: { n: 4 }, cordel: { n: 3 }, cartaz: { n: 2 } },
  t: s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  html(l, { img = '', nome = '', selo = '' } = {}) {
    const k = Cenas.C[l] ? l : 'tabela', c = Cenas.C[k], t = Cenas.t, foto = (img ? `<img src="${t(img)}" alt="" draggable="false">` : '') + (nome ? `<span class="cn-t"><b>${t(nome)}</b></span>` : ''); // sem capa, o nome do jogo ocupa o lugar dela
    return `<div class="cn" data-cena="${k}" aria-hidden="true"><div class="cn-f">${foto}</div>${Array.from({ length: c.n }, (_, i) => `<i class="cn-${i + 1}" data-t="${t(selo)}"></i>`).join('')}${c.nome ? `<div class="cn-m">${foto}</div><b class="cn-n">${t(nome)}</b>` : ''}${c.tela ? '<canvas width="340" height="290"></canvas>' : ''}</div>`;
  },
  calmo: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  espera: ms => new Promise(r => setTimeout(r, ms)),
  // Espera a capa carregar, sem travar se ela demorar, e então abre.
  async abre(e) {
    for (const x of e.querySelectorAll('img')) { x.addEventListener('error', () => { x.remove(); Cenas.cabe(e); }); if (x.complete && !x.naturalWidth) x.remove(); } // capa que não carrega some, em vez de deixar o desenho de imagem quebrada
    const i = e.querySelector('img'); if (i && !i.complete) await Promise.race([i.decode().catch(() => {}), Cenas.espera(1500)]); if (!e.isConnected) return;
    Cenas.cabe(e); if (i?.naturalWidth && i.naturalWidth / i.naturalHeight < 1.1) { e.classList.add('empe'); e.style.setProperty('--capa', `url("${i.src}")`); if (e.dataset.cena === 'terminal') { const c = e.querySelector('canvas'); if (c) { c.width = 240; c.height = 360; } } } // capa em pé ou quadrada aparece inteira
    void e.offsetWidth; e.classList.add('aberta'); const c = e.querySelector('canvas'); if (c && !Cenas.calmo()) Cenas.chuva(c, i); else c?.remove();
  },
  // Quem pede para fechar de novo espera a mesma animação acabar, em vez de passar por cima dela.
  fecha(e) { if (e?.fechando) return e.fechando; if (!e?.classList.contains('aberta')) return Promise.resolve(); e.classList.remove('aberta'); return e.fechando = Cenas.espera(Cenas.calmo() ? 0 : 480); },
  // Diminui a letra até o nome inteiro caber no quadro.
  cabe(e) {
    if (e.querySelector('img')) return; e.classList.add('semcapa');
    for (const q of e.querySelectorAll('.cn-t,.cn-n')) { const b = q.firstElementChild || q, s = getComputedStyle(q), a = q.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), l = q.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); if (!q.clientWidth) continue;
      for (let p = 30; p > 6; p--) { q.style.fontSize = p + 'px'; if (b === q ? q.scrollHeight <= q.clientHeight && q.scrollWidth <= q.clientWidth : b.offsetHeight <= a + 1 && b.scrollWidth <= l + 1) break; } }
  },
  // Terminal: os números descem e a imagem do jogo aparece dentro deles, até ficar inteira.
  chuva(c, img) {
    const x = c.getContext('2d'), L = c.width, A = c.height, P = 10, N = Math.ceil(L / P), y = Array.from({ length: N }, () => -Math.random() * 26), v = y.map(() => .5 + Math.random() * .7), h = document.createElement('canvas'), m = h.getContext('2d'); h.width = L; h.height = A; const foto = img?.naturalWidth > 0;
    x.font = m.font = `${P + 2}px VT323,Consolas,monospace`; let q = 0, ult = 0;
    const passo = t => { if (!c.isConnected || !c.parentElement.classList.contains('aberta')) return; if (t - ult < 33) { requestAnimationFrame(passo); return; } ult = t; q++;
      for (let i = 0; i < N; i++) { const s = String(Math.floor(Math.random() * 10)); m.fillStyle = '#fff'; for (let k = 0; k < 2; k++) m.fillText(s, i * P, (y[i] - k) * P); y[i] += v[i]; if (y[i] * P > A + 60 && q < 60) y[i] = -Math.random() * 14; }
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, L, A); x.fillStyle = '#020b05'; x.fillRect(0, 0, L, A); const p = document.createElement('canvas'), o = p.getContext('2d'); p.width = L; p.height = A; o.drawImage(h, 0, 0); o.globalCompositeOperation = 'source-in'; if (foto) { const e = Math.max(L / img.naturalWidth, A / img.naturalHeight), w = img.naturalWidth * e, z = img.naturalHeight * e; o.drawImage(img, (L - w) / 2, (A - z) * .3, w, z); } else { o.fillStyle = '#3f9'; o.fillRect(0, 0, L, A); }
      x.drawImage(p, 0, 0); x.fillStyle = '#d8ffe4'; for (let i = 0; i < N; i++) x.fillText(String(Math.floor(Math.random() * 10)), i * P, y[i] * P); c.style.opacity = q < 52 ? 1 : Math.max(0, 1 - (q - 52) / 22); if (q < 76) requestAnimationFrame(passo); else c.remove(); };
    requestAnimationFrame(passo);
  }
};
if (typeof module !== 'undefined') module.exports = Cenas;
