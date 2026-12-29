// Language: English in the HTML, Korean in data-ko.
const btn = document.querySelector('.lang'), items = [...document.querySelectorAll('[data-ko]')];
items.forEach(e => e.dataset.en = e.innerHTML);
function setLang(l) {
  document.documentElement.lang = l;
  items.forEach(e => e.innerHTML = e.dataset[l]);
  btn.textContent = l === 'ko' ? 'English' : '한국어'; btn.lang = l === 'ko' ? 'en' : 'ko';
}
let saved; try { saved = localStorage.lang } catch {}
setLang(saved === 'ko' || saved === 'en' ? saved : navigator.language.startsWith('ko') ? 'ko' : 'en');
btn.onclick = () => { const l = document.documentElement.lang === 'ko' ? 'en' : 'ko'; setLang(l); try { localStorage.lang = l } catch {} };

// Glass wall: draws the pack's own connected textures.
const cv = document.querySelector('.wall');
if (cv) {
  const live = !cv.classList.contains('still'), g = cv.getContext('2d'), T = 64, ROWS = 6;
  const cols = innerWidth < 720 ? 8 : 16, colours = window.GLASS_COLOURS, look = window.GLASS_LOOKUP;
  cv.width = cols * T; cv.height = ROWS * T;
  const start = cols === 16
    ? ['................', '.aaaa..mmm..hhh.', '.aaaa..mmm..hhh.', '.aaaaaa.mm..hh..', '.aaaaaa.mm.ggg..', '................']
    : ['........', '.aaa.mm.', '.aaa.mm.', '.aaaa.h.', '.aaaa.h.', '........'];
  const cells = start.map(r => [...r].map(c => c === '.' ? -1 : c.charCodeAt() - 97));
  let pick = 0, cur = null;
  const at = (r, c) => cells[r]?.[c] ?? -1;
  const img = new Image(); img.onload = draw; img.src = cv.dataset.tiles;
  function scene() {
    const P = 8, W = cv.width / P, H = cv.height / P;
    for (let x = 0; x < W; x++) {
      const far = Math.round(H * .58 + Math.sin(x / 13) * 4 + Math.sin(x / 5) * 1.5), near = Math.round(H * .76 + Math.sin(x / 17 + 2) * 4);
      for (let y = 0; y < H; y++) {
        g.fillStyle = y >= near ? (y === near ? '#83b56a' : '#6fa25a') : y >= far ? '#9dc3a4' : y > H * .4 ? '#d3e8f3' : '#bcdcef';
        g.fillRect(x * P, y * P, P, P);
      }
    }
    g.fillStyle = '#fff';
    for (const [x, y, w] of [[.08, 6, 13], [.44, 4, 16], [.8, 9, 12]]) { g.fillRect(Math.round(x * W) * P, y * P, w * P, 2 * P); g.fillRect((Math.round(x * W) + 3) * P, (y - 2) * P, (w - 6) * P, 2 * P); }
  }
  function draw() {
    scene();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < cols; c++) {
      const k = at(r, c); if (k < 0) continue;
      const s = (dr, dc) => at(r + dr, c + dc) === k;
      const n = [s(-1, 0), s(0, 1), s(1, 0), s(0, -1)], d = [s(-1, 1), s(1, 1), s(1, -1), s(-1, -1)];
      const key = [...n.map(v => +!v), ...d.map((v, i) => +(n[i] && n[(i + 1) % 4] && !v))].join('');
      g.drawImage(img, look[key] * T, k * T, T, T, c * T, r * T, T, T);
    }
    if (cur && document.activeElement === cv) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(cur[1] * T + 8, cur[0] * T + 8, T - 16, T - 16); }
  }
  if (live) {
    const pos = e => { const b = cv.getBoundingClientRect(); return [Math.floor((e.clientY - b.top) / b.height * ROWS), Math.floor((e.clientX - b.left) / b.width * cols)]; };
    let paint = null;
    const put = ([r, c]) => { if (r >= 0 && r < ROWS && c >= 0 && c < cols && cells[r][c] !== paint) { cells[r][c] = paint; draw(); } };
    cv.onpointerdown = e => { const p = pos(e); paint = at(...p) === pick ? -1 : pick; cur = null; put(p); };
    cv.onpointermove = e => { if (paint !== null && e.buttons) put(pos(e)); };
    addEventListener('pointerup', () => paint = null); addEventListener('pointercancel', () => paint = null);
    cv.onfocus = () => { if (cv.matches(':focus-visible')) cur ??= [0, 0]; draw(); }; cv.onblur = draw;
    cv.onkeydown = e => {
      const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (!m && e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault(); cur ??= [0, 0];
      if (m) cur = [Math.min(ROWS - 1, Math.max(0, cur[0] + m[0])), Math.min(cols - 1, Math.max(0, cur[1] + m[1]))];
      else cells[cur[0]][cur[1]] = at(...cur) === pick ? -1 : pick;
      draw();
    };
    const css = ['#eef6fa', '#fff', '#9d9d97', '#474f52', '#1d1d21', '#835432', '#b02e26', '#f9801d', '#fed83d', '#80c71f', '#5e7c16', '#169c9c', '#3ab3da', '#3c44aa', '#8932b8', '#c74ebd', '#f38baa'];
    const box = document.querySelector('.tools');
    colours.forEach((n, i) => {
      const b = document.createElement('button'); b.className = 'swatch'; b.style.background = css[i];
      b.setAttribute('aria-label', n === 'glass' ? 'clear glass' : n.replace('_', ' ') + ' glass'); b.setAttribute('aria-pressed', i === 0);
      b.onclick = () => { pick = i; box.querySelectorAll('.swatch').forEach((x, j) => x.setAttribute('aria-pressed', i === j)); };
      box.insertBefore(b, box.querySelector('.clear'));
    });
    box.querySelector('.clear').onclick = () => { cells.forEach(r => r.fill(-1)); draw(); };
  }
}
