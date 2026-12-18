// 圖表工具：全部用 SVG 畫，資料來自 MQL 結果
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], fmt = n => Math.round(n).toLocaleString('en-US');
const BLUE = '#3987e5', ORG = '#d95926', WHT = '#dfe5ec', INK = '#c3cbd6', GRID = '#ffffff22', narrow = () => innerWidth < 760;
const FS = () => Math.max(12, Math.min(22, innerWidth / 112));
const tip = $('#tip');
const showTip = (h, x, y) => { tip.innerHTML = h; tip.style.opacity = 1; tip.style.left = Math.min(innerWidth - tip.offsetWidth - 12, x + 16) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px'; }, hideTip = () => tip.style.opacity = 0;
function svg(sel, fn) { const el = typeof sel == 'string' ? $(sel) : sel, W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; const tips = [];
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || FS()}" fill="${o.f || INK}" text-anchor="${o.a || 'start'}" ${o.w ? `style="font-weight:${o.w}"` : ''}>${t}</text>`;
  const hit = (x, y, w, h, t) => { tips.push(t); return `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="transparent" data-t="${tips.length - 1}"/>`; };
  const line = (x1, y1, x2, y2, c = GRID, w = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${fn({ W, H, T, hit, line, fs: FS() })}</svg>`;
  el.firstChild.onpointermove = e => { const t = e.target.dataset?.t; t != null ? showTip(tips[t], e.clientX, e.clientY) : hideTip(); }; el.firstChild.onpointerleave = hideTip; }
const rbar = (x, y, w, h, c, o = 1) => h <= 0 ? '' : `<path d="M${x} ${y + h}v${-Math.max(0, h - 3)}q0 ${-Math.min(3, h)} 3 ${-Math.min(3, h)}h${Math.max(0, w - 6)}q3 0 3 ${Math.min(3, h)}v${Math.max(0, h - 3)}z" fill="${c}" opacity="${o}"/>`;
const hbar = (x, y, w, h, c, o = 1) => w <= 0 ? '' : `<path d="M${x} ${y}h${Math.max(0, w - 3)}q${Math.min(3, w)} 0 ${Math.min(3, w)} 3v${Math.max(0, h - 6)}q0 3 ${-Math.min(3, w)} 3h${-Math.max(0, w - 3)}z" fill="${c}" opacity="${o}"/>`;
const key = (T, x, y, items, fs) => items.map(([c, t]) => { const s = `<circle cx="${x + 5}" cy="${y - fs * .35}" r="5" fill="${c}"/>` + T(x + 18, y, t); x += 18 + t.length * fs * .95 + 22; return s; }).join('');
const Q = D.r;

const CH = {
  landC() { const d = Q['02'].filter(r => r.year >= 2014); svg('#landC', ({ W, H, T, hit, line, fs }) => { const L = fs * 3.4, B = H - fs * 2, P = fs * 2, X = i => L + fs + (W - L - fs * 3) * i / (d.length - 1), Y = v => B - (B - P) * v;
    return [0, .5, 1].map(v => line(L, Y(v), W, Y(v)) + T(L - 10, Y(v) + fs * .35, v * 100 + '%', { a: 'end' })).join('') + `<path class="draw" pathLength="1" d="${d.map((r, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(r.rate)).join('')}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-linejoin="round"/>` +
      d.map((r, i) => `<circle cx="${X(i)}" cy="${Y(r.rate)}" r="6.5" fill="${BLUE}" stroke="#000" stroke-width="2"/>` + (narrow() && i % 4 ? '' : T(X(i), H - 2, r.year, { a: 'middle' })) + ([1, 2, 4, d.length - 1].includes(i) ? T(X(i) + (i < 3 ? fs * .9 : 0), Y(r.rate) + (i < 3 ? fs * .5 : fs * 2), Math.round(r.rate * 100) + '%', { a: i < 3 ? 'start' : 'middle', f: '#fff', w: 600, s: fs * 1.25 }) : '') + hit(X(i) - W / d.length / 2, 0, W / d.length, H, `${r.year} 年<br>嘗試 ${r.attempts} 次，成功 ${r.success} 次`)).join(''); }); },

  wallC() { const d = Q['03'], M = Math.max(...d.map(b => b.flights)); svg('#wallC', ({ W, H, T, hit, line, fs }) => { const L = fs * 2.2, B = H - fs * 2.4, P = fs * 2.2, w = (W - L) / d.length, h = (B - P) / M;
    const col = { success: BLUE, fail: ORG, none: '#5c6774' }, label = { success: '降落成功', fail: '降落失敗', none: '沒有嘗試回收' };
    let lx = -99, s = [10, 20, 30].map(v => line(L, B - v * h, W, B - v * h) + T(L - 8, B - v * h + fs * .35, v, { a: 'end' })).join(''), yr = 0;
    d.forEach((b, i) => { const x = L + i * w, y = new Date(b.first.$date || b.first).getFullYear();
      if (y != yr) { yr = y; if (x - lx > fs * 3) lx = x, s += T(x, H - 2, y, { s: fs * .85 }) + line(x, B, x, B + 6, '#ffffff80'); }
      b.history.forEach((f, j) => { s += `<rect class="cell" style="animation-delay:${i * 9 + j * 22}ms" x="${(x + 1).toFixed(1)}" y="${(B - (j + 1) * h + 1).toFixed(1)}" width="${Math.max(1, w - 2).toFixed(1)}" height="${Math.max(1, h - 2).toFixed(1)}" rx="1.5" fill="${col[f.landing]}"/>`; });
      s += hit(x, P, w, B - P, `<b>${b.serial}</b>　飛行 ${b.flights} 次<br>首飛 ${(b.first.$date || b.first).slice(0, 10)}<br>最近一次：${b.history.at(-1).mission || '未公布'}，${label[b.history.at(-1).landing]}`); });
    const top = d.findIndex(b => b.flights == M); s += T(L + top * w + w / 2, P - fs * .5, `${d[top].serial}，${M} 次`, { a: top > d.length * .8 ? 'end' : 'middle', f: '#fff', w: 600 });
    return s + key(T, L + 8, fs, [[BLUE, '降落成功'], [ORG, '降落失敗'], ['#5c6774', '沒有嘗試回收']], fs); }); },

  turnC() { const d = Q['04']; svg('#turnC', ({ W, H, T, hit, line, fs }) => { const L = fs * 3, B = H - fs * 2, P = fs * 2, w = (W - L) / d.length, Y = v => B - (B - P) * v / 200;
    return [0, 100, 200].map(v => line(L, Y(v), W, Y(v)) + T(L - 10, Y(v) + fs * .35, v, { a: 'end' })).join('') + d.map((r, i) => { const x = L + i * w, bw = Math.min(w * .56, 70), c = x + w / 2; return rbar(c - bw / 2, Y(r.median), bw, B - Y(r.median), BLUE) + T(c, Y(r.median) - 10, Math.round(r.median), { a: 'middle', f: '#fff', w: 600 }) + (narrow() && i % 3 ? '' : T(c, H - 2, r.year, { a: 'middle' })) + hit(x, 0, w, H, `${r.year} 年，重複使用 ${r.reflights} 次<br>間隔中位數 ${r.median} 天<br>最快 ${r.fastest} 天`); }).join(''); }); },

  daysC() { const by = {}; Q['12'].forEach(r => (by[r.day.slice(0, 4)] ||= []).push(r)); const ys = Array.from({ length: 21 }, (_, i) => 2006 + i); svg('#daysC', ({ W, H, T, hit, line, fs }) => { const L = fs * 3.4, RR = fs * 3.6, B = H - fs * 1.8, h = B / ys.length, X = d => L + (W - L - RR) * d / 366, fsS = Math.min(fs, h * .72);
    let s = ''; ys.forEach((y, i) => { const y0 = i * h, a = by[y] || [], n = a.reduce((t, r) => t + r.count, 0); s += line(L, y0 + h / 2, W - RR, y0 + h / 2, '#ffffff14') + T(L - 12, y0 + h / 2 + fsS * .36, y, { a: 'end', s: fsS }) + T(W, y0 + h / 2 + fsS * .36, n, { a: 'end', s: fsS, f: '#fff', w: 600 });
      a.forEach(r => { const doy = (Date.UTC(y, r.day.slice(5, 7) - 1, r.day.slice(8)) - Date.UTC(y, 0, 1)) / 864e5; s += `<rect class="cell" style="animation-delay:${i * 60 + doy * 2}ms" x="${(X(doy) - 1).toFixed(1)}" y="${y0 + h * .12}" width="${(Math.max(2, (W - L - RR) / 366 - 1)).toFixed(1)}" height="${h * .76}" fill="${r.count > 1 ? '#a9cdfa' : BLUE}"/>` + hit(X(doy) - 2, y0, 5, h, `${r.day}<br>發射 ${r.count} 次`); }); });
    return s + [0, 91, 182, 274].map((d, i) => T(X(d), H - 2, ['1 月', '4 月', '7 月', '10 月'][i])).join('') + T(W, H - 2, '全年次數', { a: 'end' }); }); },

  shareC() { const d = Q['05'].filter(r => r.year >= 2006), M = 330; svg('#shareC', ({ W, H, T, hit, line, fs }) => { const L = fs * 2.8, B = H - fs * 2, P = fs * 2.4, w = (W - L) / d.length, Y = v => B - (B - P) * v / M;
    return [0, 100, 200, 300].map(v => line(L, Y(v), W, Y(v)) + T(L - 10, Y(v) + fs * .35, v, { a: 'end' })).join('') + d.map((r, i) => { const x = L + i * w + 2, bw = w - 5; return `<rect x="${x}" y="${Y(r.spacex)}" width="${bw}" height="${B - Y(r.spacex)}" fill="${BLUE}"/>` + rbar(x, Y(r.total), bw, Y(r.spacex) - Y(r.total) - 2, WHT, .62) + (r.year >= 2022 && !narrow() ? T(x + bw / 2, Y(r.total) - 9, Math.round(r.share * 100) + '%', { a: 'middle', f: '#fff', w: 600 }) : '') + (i % (narrow() ? 8 : 4) ? '' : T(x + bw / 2, H - 2, r.year, { a: 'middle' })) + hit(x, 0, w, H, `${r.year} 年，全球 ${r.total} 次<br>SpaceX ${r.spacex} 次（${Math.round(r.share * 100)}%）<br>其他 ${r.others} 次`); }).join('') + key(T, L + 8, fs, [[BLUE, 'SpaceX'], [WHT, '其他所有國家與公司']], fs); }); },

  crowdC() { const d = Q['07'].filter(r => r.alt < 1600); svg('#crowdC', ({ W, H, T, hit, line, fs }) => { const L = fs * 4, G = fs * 2.4, P = fs * 3.6, B = H - fs * .6, pw = (W - L - G) / 2, h = (B - P) / d.length, n = d.length;
    const Yb = a => B - (a - 200) / 50 * h; let s = [200, 500, 800, 1100, 1400].map(a => line(L, Yb(a), W, Yb(a)) + T(L - 10, Yb(a) + fs * .1, a, { a: 'end' })).join('') + T(L - 10, P - fs * .9, '公里', { a: 'end', s: fs * .85 });
    const A = 10000, J = 1500, x2 = L + pw + G;
    s += T(L, fs, '衛星', { f: '#fff', w: 600, s: fs * 1.15 }) + T(x2, fs, '碎片與火箭殘骸', { f: '#fff', w: 600, s: fs * 1.15 }) + key(T, L, fs * 2.5, [[BLUE, '星鏈'], [WHT, '其他衛星']], fs * .9) + T(x2, fs * 2.5, '為了看清楚，長度放大約七倍', { s: fs * .9 });
    d.forEach((r, i) => { const y = B - (i + 1) * h + 1, bh = h - 2, a = r.starlink / A * pw, b = r.satellite / A * pw, j = r.debris + r.rocket; s += `<rect x="${L}" y="${y}" width="${a}" height="${bh}" fill="${BLUE}"/>` + `<rect x="${L + a + (a > 2 ? 2 : 0)}" y="${y}" width="${b}" height="${bh}" fill="${WHT}"/>` + `<rect x="${x2}" y="${y}" width="${j / J * pw}" height="${bh}" fill="${ORG}"/>`;
      if (r.alt == 450) s += T(L + a - 8, y - 7, `450–500 公里：${fmt(r.starlink + r.satellite)} 顆`, { a: 'end', f: '#fff', w: 600 }); if (r.alt == 800) s += T(x2 + 10, y + bh - 2 - h * 3.1, '', {}) ;
      s += hit(L, y, W - L, h, `${r.alt}–${r.alt + 50} 公里<br>星鏈 ${fmt(r.starlink)}<br>其他衛星 ${fmt(r.satellite)}<br>碎片 ${fmt(r.debris)}、火箭殘骸 ${fmt(r.rocket)}`); });
    return s; }); },

  junkC() { const d = Q['08'].slice(0, 6), M = 5000; svg('#junkC', ({ W, H, T, hit, fs }) => { const L = fs * 8, P = fs * 2.6, h = (H - P) / d.length, X = v => v / M * (W - L - fs * 4);
    return key(T, L, fs, [[ORG, '碎片'], ['#f0b39a', '火箭殘骸']], fs) + d.map((r, i) => { const y = P + i * h + h * .2, b = h * .56; return T(L - 14, y + b / 2 + fs * .35, r.owner, { a: 'end', f: '#fff' }) + `<rect x="${L}" y="${y}" width="${X(r.debris)}" height="${b}" fill="${ORG}"/>` + hbar(L + X(r.debris) + 2, y, X(r.rocket), b, '#f0b39a') + T(L + X(r.total) + 14, y + b / 2 + fs * .4, fmt(r.total), { f: '#fff', w: 600, s: fs * 1.15 }) + hit(0, y, W, b, `${r.owner}<br>碎片 ${fmt(r.debris)}<br>火箭殘骸 ${fmt(r.rocket)}`); }).join(''); }); },

  evC() { const info = { '1999-025': ['風雲一號 C', '2007 年，中國反衛星試驗，約 850 公里'], '1982-092': ['Cosmos 1408', '2021 年，俄羅斯反衛星試驗，約 480 公里'], '1993-036': ['Cosmos 2251', '2009 年，與銥衛星相撞，約 790 公里'], '2022-151': ['長征六號甲', '2022 年，火箭末節解體，約 850 公里'], '2024-140': ['長征六號甲', '2024 年，火箭末節解體，約 800 公里'] };
    const d = Q['09'].filter(r => info[r.designator]), M = d[0].pieces; svg('#evC', ({ W, H, T, hit, fs }) => { const P = fs * 2.4, h = (H - P) / d.length, X = v => v / M * (W - fs * 5);
      return key(T, 0, fs, [[ORG, '還在軌道上'], ['#6b4a3d', '已經墜落燒毀']], fs) + d.map((r, i) => { const y = P + i * h, b = Math.min(h * .4, 46), yy = y + fs * 1.9, [n, t] = info[r.designator]; return T(0, y + fs * 1.15, n, { f: '#fff', w: 600, s: fs * 1.1 }) + T(n.length * fs * (/[a-z]/.test(n) ? .68 : 1.2) + fs, y + fs * 1.15, t) + hbar(0, yy, X(r.pieces), b, '#6b4a3d') + `<rect x="0" y="${yy}" width="${X(r.remaining)}" height="${b}" fill="${ORG}"/>` + T(X(r.pieces) + 12, yy + b / 2 + fs * .35, `剩 ${fmt(r.remaining)}`, { f: '#fff', w: 600 }) + hit(0, y, W, h, `${n}<br>記錄到的碎片 ${fmt(r.pieces)}<br>還在軌道上 ${fmt(r.remaining)}`); }).join(''); }); },

  idxC() { const d = D.index || []; svg('#idxC', ({ W, H, T, hit, fs }) => { const n = d.length, h = H / n; return d.map((r, i) => { const y = i * h, M = r.before.docs, X = v => Math.max(3, v / M * (W - fs * 14)), b = Math.min(h * .2, 34), a = y + fs * 2; return T(0, y + fs * 1.1, r.name, { f: '#fff', w: 600, s: fs * 1.1 }) + [[r.before, '#7d8896', '沒有索引', a], [r.after, BLUE, '使用索引', a + b + 8]].map(([v, c, t, yy]) => hbar(0, yy, X(v.docs), b, c) + T(X(v.docs) + 12, yy + b / 2 + fs * .35, `${t}　翻 ${fmt(v.docs)} 份，${v.ms} 毫秒`)).join(''); }).join(''); }); },
};
