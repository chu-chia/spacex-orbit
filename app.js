const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, secs = $$('section');
// ---------- 時間軸 ----------
const orbit = Q['10'], Y0 = 1957, Y1 = 2026.97;
const evP = n => Q['09'].find(r => r.designator == n), S24 = Q['05'].find(r => r.year == 2024);
const EV = [ // [時間, 標題, 說明]
  [1957.76, '史普尼克一號升空', '10 月 4 日，蘇聯把一顆直徑 58 公分的金屬球送上軌道。它約 96 分鐘繞地球一圈，是人類第一顆人造衛星，太空競賽從這天開始。'],
  [1969.55, '人類登上月球', '7 月 20 日，阿波羅 11 號的阿姆斯壯與艾德林踏上月球。離第一顆衛星升空只過了十二年，太空仍是美蘇兩國的舞台。'],
  [1990.31, '哈伯太空望遠鏡升空', '4 月，發現號太空梭把哈伯送到約 600 公里高。少了大氣干擾，它能看到地面望遠鏡看不清的遙遠星系。'],
  [2007.03, '風雲一號 C 被擊毀', `1 月 11 日，中國用飛彈擊毀自己的氣象衛星，高度約 850 公里。留下 ${fmt(evP('1999-025').pieces)} 片可追蹤的碎片，至今還有 ${fmt(evP('1999-025').remaining)} 片在軌道上。`],
  [2009.11, '兩顆衛星在軌道上相撞', '2 月 10 日，美國的銥衛星 33 號與報廢的俄羅斯 Cosmos 2251 在約 790 公里高相撞。這是第一次有兩顆完整的衛星高速相撞。'],
  [2015.97, '火箭第一次飛回來', '12 月，獵鷹九號送 11 顆衛星上軌道後，第一節飛回卡納維爾角直立降落。火箭從此可以重複使用。'],
  [2019.39, '第一批星鏈升空', '5 月，一枚獵鷹九號一次送上 60 顆星鏈衛星。從這裡開始，衛星數量的曲線明顯往上彎。'],
  [2024.97, 'SpaceX 超過全球其他總和', `這一年全球有 ${S24.total} 次軌道級發射，SpaceX 占 ${S24.spacex} 次。一家公司的發射次數，比其他所有國家與公司加起來還多。`]];
const at = y => { const i = orbit.findIndex(o => o.year + 1 > y); if (i < 0) return orbit.at(-1).in_orbit; const b = orbit[i].in_orbit, a = i ? orbit[i - 1].in_orbit : 0, end = i == orbit.length - 1 ? Y1 - 2026 : 1; return a + (b - a) * Math.min(1, (y - orbit[i].year) / end); };
let now = Y0, playing = false, X = null, evI = -2;
const speed = y => y < 2006 ? 7 : y < 2018 ? 7 - (y - 2006) / 12 * 5.7 : 1.3;      // 越接近現在播得越慢，速度連續變化
function drawTL() { svg('.track', ({ W, H, T, line }) => { const B = H - 28, Yv = v => B - v / 20561 * (B - 6); X = y => (y - Y0) / (Y1 - Y0) * W;
  let d = `M0 ${B}`; for (let y = Y0; y <= Y1; y += .25) d += `L${X(y).toFixed(1)} ${Yv(at(y)).toFixed(1)}`; d += `L${W} ${Yv(at(Y1))}`;
  return `<defs><clipPath id="cp"><rect id="clip" x="0" y="-10" width="0" height="${H}"/></clipPath></defs>` + line(0, B, W, B, '#ffffff40') + `<path d="${d}" fill="none" stroke="#ffffff38" stroke-width="2"/><g clip-path="url(#cp)"><path d="${d}L${W} ${B}Z" fill="${BLUE}" fill-opacity=".22"/><path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2.5"/></g><line id="cur" y1="-6" y2="${B}" stroke="#fff" stroke-width="1.5"/>` +
    (narrow() ? [1957, 1990, 2020] : [1957, 1970, 1980, 1990, 2000, 2010, 2020, 2026]).map(y => T(X(y), H - 4, y, { s: 16, a: y == 1957 ? 'start' : y == 2026 ? 'end' : 'middle' })).join('') + `<rect width="${W}" height="${H}" fill="transparent"/>` + EV.map(([y, t], i) => `<g class="ev" data-ev="${i}" transform="translate(${X(y).toFixed(1)} ${Yv(at(y)).toFixed(1)})"><circle r="17" fill="transparent"/><circle class="d" r="5.5"/></g>`).join(''); }); evI = -2; paint(); }
function paint() { $('#yr').textContent = Math.min(2026, Math.floor(now)); $('#cnt').textContent = fmt(at(now)); const n = EV.filter(e => e[0] <= now + 1e-6).length - 1;
  if (n != evI) { evI = n; const e = EV[n]; $('#ev').innerHTML = e ? `<b>${Math.floor(e[0])}　${e[1]}</b>${e[2]}` : ''; $('#ev').classList.remove('in'); void $('#ev').offsetWidth; $('#ev').classList.add('in'); $$('.ev').forEach((g, i) => { g.classList.toggle('past', i <= n); g.classList.toggle('cur', i == n); }); }
  if ($('#clip')) { $('#clip').setAttribute('width', X(now)); $('#cur').setAttribute('x1', X(now)); $('#cur').setAttribute('x2', X(now)); } if (id() == 'timeline') GLOBE.year = now; }
const toEv = i => { playing = false; now = EV[i][0]; GLOBE.win = 1.5; hideTip(); paint(); };
$('.track').addEventListener('pointermove', e => { const g = e.target.closest('.ev'); if (g && !e.buttons) { const v = EV[g.dataset.ev]; showTip(`${Math.floor(v[0])}　${v[1]}`, e.clientX, e.clientY); } else if (id() == 'timeline') hideTip(); });
$('.track').addEventListener('pointerleave', () => hideTip());
const drag = e => { const g = e.type == 'pointerdown' && e.target.closest('.ev'); if (g) { toEv(+g.dataset.ev); return; } if (e.type == 'pointerdown') $('.track').setPointerCapture(e.pointerId); else if (!e.buttons) return; playing = false; const r = $('.track').getBoundingClientRect(); now = Y0 + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (Y1 - Y0); GLOBE.win = 1.5; paint(); };
$('.track').addEventListener('pointerdown', drag); $('.track').addEventListener('pointermove', drag); $('.track').addEventListener('pointerup', () => GLOBE.win = .001);
// ---------- 國家競賽（累計） ----------
const RC = (() => { const ys = Q['01'], tot = {}, snap = []; ys.forEach(r => { r.owners.forEach(o => tot[o.owner] = (tot[o.owner] || 0) + o.count); snap.push({ year: r.year, t: { ...tot } }); }); return snap; })();
let rt = 0, racing = false, goal = null, settle = 0; const pos = {};
function drawRace(dt = 0) { const i = Math.min(RC.length - 1, Math.floor(rt)), f = rt - i, a = RC[i].t, b = (RC[i + 1] || RC[i]).t, v = Object.keys(b).map(k => [k, (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * f]).sort((x, y) => y[1] - x[1]), M = Math.max(20, v[0][1]);
  svg('#raceC', ({ W, H, T, fs }) => { const L = fs * 8.4, n = 8, h = H / n; return v.slice(0, n + 2).map(([k, val], r) => { pos[k] = pos[k] == null || !dt ? r : pos[k] + (r - pos[k]) * Math.min(1, dt * 7); const y = pos[k] * h + h * .14, bh = h * .66, w = val / M * (W - L - fs * 5); return pos[k] > n - .4 ? '' : T(L - 14, y + bh / 2 + fs * .35, k, { a: 'end', f: k.startsWith('SpaceX') ? '#fff' : INK, w: k.startsWith('SpaceX') ? 600 : 500 }) + hbar(L, y, Math.max(2, w), bh, k.startsWith('SpaceX') ? BLUE : '#8b9097', 1) + T(L + w + 12, y + bh / 2 + fs * .4, fmt(val), { f: '#fff', w: 600 }); }).join('') + T(W, H - 6, RC[i].year, { a: 'end', s: fs * 5, f: '#ffffffd9', w: 600 }); }); paintRY(); GLOBE.year = RC[0].year + rt + 1; GLOBE.win = 1.5; }
// 年份軸：點或拖曳切換年份，左邊的鈕播放／暫停
const RN = RC.length - 1, RL = [1957, 1970, 1980, 1990, 2000, 2010, 2020, 2026];
$('#raceY').innerHTML = `<button id="raceP" aria-label="播放或暫停"><svg viewBox="0 0 20 20"><path/></svg></button><div class="ry"><i class="bar"></i><i class="fill"></i><i class="knob"></i>${RL.map(y => `<span data-y="${y}" style="left:${(y - 1957) / RN * 100}%">${y}</span>`).join('')}</div>`;
function paintRY() { const x = rt / RN * 100 + '%'; $('.ry .fill').style.width = x; $('.ry .knob').style.left = x; const y = Math.round(RC[0].year + rt); $$('.ry span').forEach(s => s.classList.toggle('cur', +s.dataset.y == y)); $('#raceP path').setAttribute('d', racing ? 'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z' : 'M5 2.5 17 10 5 17.5z'); }
const toYear = (i, snap) => { racing = false; goal = Math.max(0, Math.min(RN, Math.round(i))); if (snap) rt = goal; settle = 1.2; };
const ryDrag = e => { const b = $('.ry'), r = b.getBoundingClientRect(), y = e.type == 'pointerdown' && e.target.dataset.y; if (e.type == 'pointerdown') b.setPointerCapture(e.pointerId); else if (!e.buttons) return; toYear(y ? y - 1957 : (e.clientX - r.left) / r.width * RN, e.type == 'pointermove'); };
$('.ry').addEventListener('pointerdown', ryDrag); $('.ry').addEventListener('pointermove', ryDrag);
$('#raceP').onclick = () => { if (racing) toYear(rt, true); else { if (rt >= RN) rt = 0; goal = null; racing = true; } $('#raceP').blur(); paintRY(); };
GLOBE.onframe = dt => {
  if (playing) { const s = speed(now); GLOBE.win = s * 1.5; now = Math.min(Y1, now + dt * s); paint(); if (now >= Y1) { playing = false; GLOBE.win = .001; } }      // 關鍵事件不停頓，要細看可點圓點
  if (id() == 'race' && (racing || settle > 0)) { if (racing) { rt = Math.min(RN, rt + dt * (rt < 58 ? 6 : 1.6)); if (rt >= RN) { racing = false; settle = 1.2; } } else { settle -= dt; if (goal != null) { rt += (goal - rt) * Math.min(1, dt * 6); if (Math.abs(goal - rt) < .01) rt = goal; else settle = 1.2; } } drawRace(dt); } };
// ---------- 文字（數字全部由查詢結果帶入） ----------
const Q6 = Q['06'][0], types = Object.fromEntries(Q6.by_type.map(t => [t._id, t.count])), star = Q6.payload[0].starlink, pct = x => Math.round(x * 100) + '%', L2 = Q['02'], last = L2.at(-1), T4 = Q['04'], S5 = Q['05'], y25 = S5.find(r => r.year == 2025), y24 = S5.find(r => r.year == 2024), Q8 = Q['08'], left = Object.fromEntries(Q['13'].map(r => [r._id, r.count]));
const sumB = k => Q['11'].reduce((a, r) => a + r[k], 0), row = (t, v, c) => `<li>${c ? `<i style="background:${c}"></i>` : ''}${t}<b>${v}</b></li>`;
$('#total').textContent = fmt(D.total); $('#legend').innerHTML = row('星鏈衛星', fmt(star), BLUE) + row('其他衛星', fmt(types.payload - star), WHT) + row('碎片與火箭殘骸', fmt(D.total - types.payload), ORG);
$('#shown').textContent = `圖中畫出其中 ${fmt(D.shown)} 個已取得軌道參數的物體。位置依 ${D.date} 的軌道參數推算，移動速度加快 60 倍。`;
$('#raceT').textContent = '累計送上太空的衛星數。前六十年是國家之間的競賽，最後七年是星鏈。';
$('#landT').innerHTML = `2015 年，${L2.find(r => r.year == 2015).attempts} 次嘗試只成功 ${L2.find(r => r.year == 2015).success} 次。到了 ${last.year} 年，${last.attempts} 次嘗試成功 <b>${last.success} 次</b>。`;
{ const w = Q['03'], n = w.reduce((a, b) => a + b.flights, 0), fail = w.flatMap(b => b.history).filter(f => f.landing == 'fail').length; $('#wallT').innerHTML = `一直排是一枚獵鷹助推器，依首飛時間排列。${w.length} 枚助推器飛了 <b>${fmt(n)} 次</b>，其中 ${w.filter(b => b.flights >= 20).length} 枚飛超過 20 次（含 20 次）。`; }
$('#turnT').innerHTML = `同一枚助推器兩次飛行的間隔天數（中位數）。從 ${Math.round(T4[0].median)} 天縮短到 <b>約 ${Math.round(T4.at(-1).median)} 天</b>，最快紀錄是 ${Math.min(...T4.map(r => r.fastest))} 天。`;
{ const a = Q['12'].filter(r => r.day.startsWith('2025')).reduce((s, r) => s + r.count, 0); $('#daysT').innerHTML = `一條線是一個發射日，較亮的是同一天發射兩次以上。2025 年平均 <b>${(365 / a).toFixed(1)} 天</b>就發射一次。`; }
$('#shareT').innerHTML = `2025 年全球 ${y25.total} 次軌道級發射，SpaceX 占 <b>${y25.spacex} 次</b>。2026 年統計到 12 月 17 日。<br>這裡不算次軌道試飛，所以次數和發射日曆略有出入。`;
$('#starN').textContent = pct(Q6.active[0].starlink / Q6.active[0].total);
$('#starL').innerHTML = row('累計送上', fmt(Q['01'].reduce((a, r) => a + (r.owners.find(o => o.owner == 'SpaceX 星鏈')?.count || 0), 0))) + row('目前還在軌道上', fmt(star)) + row('平均每次發射', Math.round(sumB('satellites') / sumB('launches')) + ' 顆');
{ const p = Q['07'], a = p.find(r => r.alt == 450), hi = p.filter(r => r.alt >= 700 && r.alt < 900); $('#crowdT').innerHTML = `衛星擠在 450–500 公里，其中 ${pct(a.starlink / (a.starlink + a.satellite))} 是星鏈。碎片卻集中在 <b>700–900 公里</b>，共 ${fmt(hi.reduce((s, r) => s + r.debris, 0))} 片。`; }
$('#junkT').innerHTML = `還在軌道上的碎片與火箭殘骸。前三名是${Q8.slice(0, 3).map(r => r.owner).join('、')}，合計占全部的 <b>${pct(Q8.slice(0, 3).reduce((s, r) => s + r.total, 0) / (types.debris + types.rocket_body))}</b>。`;
{ const e = Object.fromEntries(Q['09'].map(r => [r.designator, r])), f = e['1999-025'], c = e['1982-092']; $('#evT').innerHTML = `風雲一號 C 的碎片過了近 20 年還剩 <b>${pct(f.remaining / f.pieces)}</b>。Cosmos 1408 位置低，空氣阻力大，五年就只剩 ${c.remaining} 片。`; }
// ---------- 五個問題與答案、資料規模、清洗、品質 ----------
const SR = D.src, A450 = Q['07'].find(r => r.alt == 450), J3 = Q8.slice(0, 3).reduce((s, r) => s + r.total, 0) / (types.debris + types.rocket_body);
const raceN = Q['01'].reduce((a, r) => a + (r.owners.find(o => o.owner == 'SpaceX 星鏈')?.count || 0), 0), over = RC.find(r => r.t['SpaceX 星鏈'] > Math.max(...Object.entries(r.t).filter(([k]) => k != 'SpaceX 星鏈').map(([, v]) => v))).year;
const ASK = [ // [問題, 用什麼資料回答, 答案, 數字, 數字說明]
  ['太空競賽的主角，如何換人？', '1957 年至今，各國累計送上太空的衛星數', `前六十年是美國與前蘇聯，${over} 年起星鏈的累計數量超過任何一個國家。`, fmt(raceN), '顆星鏈累計升空'],
  ['回收火箭，真的改變了太空產業嗎？', '降落成功率、重複使用次數、再次起飛間隔', `改變了。同一枚助推器再次起飛，從 ${Math.round(T4[0].median)} 天縮短到約 ${Math.round(T4.at(-1).median)} 天。`, pct(last.rate), `${last.year} 年降落成功率`],
  ['軌道，快被一家公司佔滿了嗎？', 'SpaceX 的全球發射占比、星鏈占運作中衛星的比例', `已經過半。2025 年全球發射有 ${pct(y25.share)} 來自 SpaceX。`, pct(Q6.active[0].starlink / Q6.active[0].total), '運作中的衛星是星鏈'],
  ['太空到底有多擠，哪個高度最密集？', '每 50 公里一層，各有多少衛星與碎片', `450–500 公里最擠，其中 ${pct(A450.starlink / (A450.starlink + A450.satellite))} 是星鏈。`, fmt(A450.starlink + A450.satellite), '顆衛星在這一層'],
  ['太空垃圾，是誰造成的？', '在軌碎片與火箭殘骸的所屬國家、重大碎裂事件', `主要是俄羅斯／前蘇聯、美國、中國。SpaceX 歷次發射只留下 ${left.debris} 片碎片。`, pct(J3), '的垃圾來自這三國']];
$('#askL').innerHTML = ASK.map(([q, how], i) => `<li><i>Q${i + 1}</i><p><b>${q}</b>${how}</p></li>`).join('');
$('#endL').innerHTML = ASK.map(([q, , a, n, u], i) => `<li><i>Q${i + 1}</i><p><small>${q}</small><b>${a}</b></p><span><b>${n}</b>${u}</span></li>`).join('');
$$('.qp').forEach((s, i) => s.innerHTML = `<div class="qbox"><i>Q${i + 1}</i><h2>${ASK[i][0].replace('，', '，<br>')}</h2>${i == 1 ? '<p class="lead"><b>過去的火箭飛一次就丟。2015 年底，SpaceX 第一次讓它飛回來。</b></p>' : ''}<p class="lead">看什麼：${ASK[i][1]}</p><div class="prog">${ASK.map((_, j) => `<b class="${j <= i ? 'on' : ''}"></b>`).join('')}</div></div>`);
const rawN = SR.launches[0] + SR.objects[0] + SR.elements[0] + SR.world[0], docN = SR.launches[1] + SR.objects[1] + SR.world[1];
$('#scaleH').textContent = `${(rawN / 1e4).toFixed(1)} 萬筆紀錄，整理成 ${+(docN / 1e4).toFixed(1)} 萬份文件`;
$('#scaleT').innerHTML = `${D.st ? '四' : '三'}個公開來源，${SR.files} 個檔案，共 ${SR.mb} MB。原始紀錄 ${fmt(rawN)} 筆，清洗後存成三個集合、<b>${fmt(docN)} 份文件</b>。`;
$('#rawT').innerHTML = `這一次發射的原始紀錄有 ${fmt(SR.sample.raw_fields)} 個值、${Math.round(SR.sample.raw_bytes / 1e3)} KB，清洗後只留 <b>${(SR.sample.doc_bytes / 1e3).toFixed(1)} KB</b>。`;
$('#rawJ').innerHTML = `{
  "launch_designator": <span class="s">"2026-196"</span>,
  "net": <span class="s">"2026-08-25T09:33:38Z"</span>,       <span class="c">// 日期是文字</span>
  "launch_service_provider": {          <span class="c">// 每筆都重複</span>
    "name": <span class="s">"SpaceX"</span>,
    "description": <span class="s">"Space Exploration Techn…"</span>,
    "administrator": <span class="s">"CEO: Elon Musk"</span>,
    "total_launch_count": 757, …
  },
  "rocket": { …, "launcher_stage": [{
    "launcher": { "serial_number": <span class="s">"B1067"</span>, … },
    "launcher_flight_number": 37,
    "turn_around_time": <span class="s">"P47DT7M55S"</span>,    <span class="c">// 期間是文字</span>
    "landing": { "success": true, "type": { …,
      "abbrev": <span class="s">"ASDS"</span>,
      "description": <span class="s">"An autonomous spaceport…"</span> } }
  }] },
  "pad": {
    "latitude": 28.56194122,            <span class="c">// 座標分成兩欄</span>
    "longitude": -80.57735736, …
  }, …
}`;
$('#qualT').innerHTML = '<tr><th>檢查</th><th>結果</th><th>怎麼處理</th></tr>' + [
  ['同一個物體重複出現', `${fmt(SR.objects[0] - SR.objects[1])} 筆`, '七萬多個物體的編號都不重複'],
  ['發射紀錄對得到太空物體', `${SR.matched} / ${SR.launches[1]} 次`, `${SR.no_id} 次沒有國際編號、${SR.unmatched} 次對不到。發射次數照算，只是不列入跨集合比對`],
  ['在軌物體缺軌道參數', `${fmt(SR.no_elements)} / ${fmt(SR.in_orbit)} 個`, '不畫在地球上，但計入所有統計'],
  ['在軌物體缺高度', `${fmt(SR.no_alt)} 個`, '不列入高度分布圖，其他統計照算'],
  ['碎片的日期是母體發射日', '目錄的記法', '時間軸把 2007、2009、2021 年三起事件改用實際碎裂日期']].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
const ATLAS_URL = '';   // Atlas Charts 公開分享連結，填入後截圖可點開，並顯示提示
if (ATLAS_URL) { Object.assign($('#atlasA'), { href: ATLAS_URL, target: '_blank', rel: 'noopener' }); $('#atlasU').textContent = '點圖可開啟互動儀表板'; }
$('#endT').innerHTML = '代價不是垃圾，而是集中：上萬顆衛星擠在同一層，風險也集中在同一層。好消息是這一層夠低，壞掉的衛星幾年內就會掉下來。';
if (!D.st) $('#data h2').textContent = '三份資料，三個集合，回答五個問題'; $('#srcN').innerHTML = `滑過任一方塊，看資料從哪裡來、用在哪一題。每份原始檔都記錄網址、下載時間與 SHA-256。<br>軌道資料出處：CelesTrak；USSPACECOM，經由 www.Space-Track.org。全球發射目錄：Jonathan McDowell，GCAT，planet4589.org/space/gcat。`;
$('#docJ').innerHTML = `{
  <span class="o">name</span>: <span class="s">"Falcon 9 Block 5 | Starlink Group 10-49"</span>,
  <span class="o">designator</span>: <span class="s">"2026-196"</span>,        <span class="c">// 國際編號，對到 objects</span>
  <span class="o">date</span>: ISODate(<span class="s">"2026-08-25T09:33:38Z"</span>),
  <span class="o">rocket</span>: { name: <span class="s">"Falcon 9"</span>, variant: <span class="s">"Block 5"</span> },
  <span class="o">boosters</span>: [{                     <span class="c">// 陣列：一次可能有三枚</span>
    serial: <span class="s">"B1067"</span>,
    flight_number: 37,
    turnaround_days: 47.01,
    landing: {                      <span class="c">// 內嵌：降落結果</span>
      attempt: true, success: true,
      type: <span class="s">"ASDS"</span>,
      place: <span class="s">"A Shortfall of Gravitas"</span>
    }
  }],
  <span class="o">mission</span>: { orbit: <span class="s">"LEO"</span>, starlink: true },
  <span class="o">pad</span>: {
    name: <span class="s">"Space Launch Complex 40"</span>,
    location: {                     <span class="c">// GeoJSON 座標</span>
      type: <span class="s">"Point"</span>,
      coordinates: [-80.577, 28.562]
    }
  }
}`;
$('#idxT').textContent = '同一個查詢各跑 15 次取中位數。翻閱的文件少了九成以上，但資料都在記憶體裡，所以時間只省下約三到四成。資料量變大時，差距預期會拉開。';
// ---------- 自由探索 ----------
// 篩選在瀏覽器內進行；這裡把同一組條件寫成 MQL，貼到 mongosh 執行會得到相同筆數
function exploreMQL(k, o, A, y) { const q = v => JSON.stringify(v), c = [], t = [k[0] && k[1] && 'payload', k[2] && 'rocket_body', k[3] && 'debris', k[3] && 'unknown'].filter(Boolean), inT = `{ $in: [${t.map(q).join(', ')}] }`, one = k[0] != k[1];
  if (!k.every(Boolean)) c.push(!one ? `type: ${inT}` : !t.length ? (k[0] ? 'starlink: true' : 'type: "payload", starlink: false') : `$or: [\n      ${k[0] ? '{ starlink: true }' : '{ type: "payload", starlink: false }'},\n      { type: { $in: [${t.map(q).join(', ')}] } }]`);
  if (o >= 0) c.push(o < D.owners.length - 1 ? `"owner.name": ${q(D.owners[o])}` : `"owner.name": { $nin: [\n      ${D.owners.slice(0, -1).map((n, i) => q(n) + (i == D.owners.length - 2 ? '' : i % 3 == 2 ? ',\n      ' : ', ')).join('')}] }`);
  if (A < 1e8) c.push(`"orbit.mean_alt_km": { $lte: ${A} }`); if (y < 2026) c.push(`launch_year: { $lte: ${y} }`);
  return ['db.objects.aggregate([', '  { $match: {', '    in_orbit: true,', '    elements: { $exists: true }' + (c.length ? ',' : ''), ...c.map((x, i) => `\u0001    ${x}${i < c.length - 1 ? ',' : ''}\u0002`), '  } },', '  { $facet: {', '    total: [{ $count: "n" }],', '    altitude: [{ $group: { _id: { $floor: {', '      $divide: ["$orbit.mean_alt_km", 100] } },', '      n: { $sum: 1 } } }],', '    year: [{ $sortByCount: "$launch_year" }]', '  } }', '])'].join('\n'); }
const W = GLOBE.W, KN = ['星鏈衛星', '其他衛星', '火箭殘骸', '碎片'], KC = [BLUE, WHT, ORG, ORG], alt = D.alt, ly = D.ly;      // 高度與發射年份直接用資料庫的欄位，篩選結果才會和 MQL 一致
$('#fk').innerHTML = KN.map((n, i) => `<label><i style="background:${KC[i]}"></i>${n}<input type="checkbox" value="${i}" checked></label>`).join('');
$('#fo').innerHTML = '<option value="-1">全部</option>' + D.owners.map((o, i) => `<option value="${i}">${o}</option>`).join('');
const maxAlt = () => +$('#fa').value >= 100 ? 1e9 : Math.round(200 * Math.pow(200, $('#fa').value / 100) / 50) * 50;      // 對數刻度：200 到約 40,000 公里
function explore() { const k = $$('#fk input').map(c => c.checked), o = +$('#fo').value, A = maxAlt(), y = +$('#fy').value; let n = 0; const ha = Array(18).fill(0), hy = {};
  $('#fao').textContent = A > 1e8 ? '不限' : fmt(A) + ' 公里'; $('#fyo').textContent = $('#fy').value;
  $('#xq').innerHTML = exploreMQL(k, o, A, y).replace(/</g, '&lt;').replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>');
  GLOBE.mask(i => { const j = i * W, ok = k[D.el[j + 7]] && (o < 0 || D.el[j + 9] == o) && (A > 1e8 || alt[i] != null && alt[i] <= A) && ly[i] <= y; if (ok) { n++; const b = alt[i] == null ? -1 : Math.floor((alt[i] - 200) / 100); if (b >= 0 && b < 18) ha[b]++; const yy = ly[i]; hy[yy] = (hy[yy] || 0) + 1; } return ok; });
  $('#xn').textContent = fmt(n); $('#xs').textContent = `占圖中 ${fmt(D.shown)} 個物體的 ${(n / D.shown * 100).toFixed(1)}%`;
  const bars = (sel, d, lab, t) => svg(sel, ({ W, H, T, hit }) => { const M = Math.max(1, ...d.map(x => x[1])), w = W / d.length, B = H - 20; return d.map(([a, v], i) => `<rect x="${i * w + .5}" y="${B - v / M * Math.max(0, B - 18)}" width="${Math.max(1, w - 1.5)}" height="${Math.max(0, v / M * (B - 18))}" fill="${BLUE}"/>` + (lab.includes(a) ? T(i * w + (i ? w / 2 : 0), H - 3, a, { s: 13, a: i ? 'middle' : 'start' }) : '') + hit(i * w, 0, w, H, t(a, v))).join('') + T(W, 11, '最高 ' + fmt(M), { s: 13, a: 'end' }); });
  bars('#xa', ha.map((v, i) => [200 + i * 100, v]), [200, 600, 1000, 1400, 1800], (a, v) => `${a}–${a + 100} 公里<br>${fmt(v)} 個`); bars('#xy', Array.from({ length: 70 }, (_, i) => [1957 + i, hy[1957 + i] || 0]), [1957, 1980, 2000, 2020], (a, v) => `${a} 年<br>${fmt(v)} 個`); }
$$('#explore input,#explore select').forEach(e => e.addEventListener('input', explore));
$('#fr').onclick = () => { $$('#fk input').forEach(c => c.checked = true); $('#fo').value = -1; $('#fa').value = 100; $('#fy').value = 2026; explore(); };
let pickT = 0; addEventListener('pointermove', e => { if (id() != 'explore' || e.buttons || e.target.closest('.panel,button')) return; const t = performance.now(); if (t - pickT < 70) return; pickT = t; const i = GLOBE.pick(e.clientX, e.clientY); i < 0 ? hideTip() : showTip(`<b>${D.names[i]}</b><br>${KN[D.el[i * W + 7]]}，${D.owners[D.el[i * W + 9]]}<br>平均高度 ${alt[i] == null ? '未知' : fmt(alt[i]) + ' 公里'}<br>${ly[i]} 年發射`, e.clientX, e.clientY); });
// ---------- 章節與鏡頭 ----------
const ALL = [1, 1, 1, 1], sideL = { dist: 5.2, x: -.36, y: 0 }, sideBig = { dist: 4.4, x: -.2, y: 0 }, corner = { dist: 4.2, x: .34, y: .62 }, small = { dist: 9, x: 0, y: .24 };
const S = { // [鏡頭, 光點飛入, 各類亮度, 地球亮度, 進場動作]
  cover: [{ dist: 3.7, x: 0, y: -.36 }, false, ALL, 1], timeline: [{ dist: 5.2, x: 0, y: 0 }, true, ALL, 1, () => { now = reduce ? Y1 : Y0; playing = !reduce; GLOBE.instant = true; GLOBE.win = reduce ? .001 : 10; paint(); }],
  now: [sideBig, true, ALL, 1], ask: [{ dist: 4.2, x: .36, y: .3 }, true, [.3, .3, .3, .3], .6], scale: [corner, true, [.15, .15, .15, .15], .35, CH.scaleC],
  race: [{ dist: 5.2, x: .36, y: 0 }, true, ALL, .8, () => { rt = reduce ? RC.length - 1 : 0; goal = null; settle = 0; for (const k in pos) delete pos[k]; racing = !reduce; drawRace(); }],
  landing: [sideL, true, [.3, .3, .3, .3], 1, CH.landC], wall: [corner, true, [.15, .15, .15, .15], .35, CH.wallC], turn: [sideL, true, [.3, .3, .3, .3], 1, CH.turnC], days: [corner, true, [.15, .15, .15, .15], .35, CH.daysC],
  share: [sideL, true, [.6, .3, .2, .2], 1, CH.shareC], starlink: [{ dist: 3.9, x: -.2, y: 0 }, true, [1, .05, 0, 0], .75], crowd: [{ dist: 4.2, x: -.4, y: 0 }, true, ALL, .6, CH.crowdC], junk: [{ dist: 4.6, x: -.38, y: 0 }, true, [.04, .04, 1, 1], .6, CH.junkC], events: [{ dist: 4.2, x: -.4, y: 0 }, true, [0, 0, 1, 1], .5, CH.evC],
  end: [corner, true, [.25, .15, .15, .15], .4], data: [corner, true, [.1, .1, .1, .1], .2, CH.flowC], raw: [corner, true, [.1, .1, .1, .1], .2], quality: [corner, true, [.15, .15, .15, .15], .3], doc: [corner, true, [.1, .1, .1, .1], .2], index: [sideL, true, [.3, .3, .3, .3], .8, CH.idxC], atlas: [corner, true, [.1, .1, .1, .1], .2], explore: [{ dist: 4.8, x: -.02, y: 0 }, true, ALL, .85, () => explore()] };
for (let i = 1; i < 6; i++) S['q' + i] = [{ dist: 3.3, x: .34, y: -.1 }, true, [.6, .6, .6, .6], .7];
let idx = -1; function id() { return secs[idx]?.id; }
function enter(i) { if (i == idx) return; const prev = id(); idx = i; secs.forEach((s, j) => s.classList.toggle('on', j == i)); [...$('#dots').children].forEach((b, j) => b.classList.toggle('on', j == i)); history.replaceState(null, '', '#' + id()); hideTip(); $('#pg').innerHTML = `<b>${i + 1}</b> / ${secs.length}`;
  const [v, fly, show, lum, fn] = S[id()]; playing = racing = false; GLOBE.instant = false; GLOBE.year = 3000; GLOBE.win = .001; GLOBE.in = fly; GLOBE.show = show; GLOBE.lum = lum; GLOBE.sky = id(); GLOBE.view(narrow() ? (id() == 'cover' ? { dist: 6, x: 0, y: -.2 } : small) : v); if (prev == 'explore') GLOBE.mask(() => true); fn?.();
  const n = secs[i].dataset.q; $('#qtag').classList.toggle('on', !!n); $('#qtag').style.left = id() == 'race' ? '6vw' : ''; if (n) $('#qtag').innerHTML = `<b>Q${n}</b>${ASK[n - 1][0]}`;
  const q = secs[i].dataset.mql; $('#mqlB').classList.toggle('on', !!q || id() == 'explore'); $('#mqlB').firstChild.data = '看 MQL　'; $('.pm').classList.remove('on'); $('.pm').inert = true; if (q) { const [t, ...b] = D.mql[q].split('\n'); $('#mqlT').textContent = t.replace(/^\/\/\s*/, ''); $('#mqlC').innerHTML = b.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/(\/\/[^\n]*)|("[^"\n]*")|(\$[a-zA-Z]+)(?=:)/g, (m, c, s, o) => c ? `<span class="c">${c}</span>` : s ? `<span class="s">${s}</span>` : `<span class="o">${o}</span>`); } else panel(false); }
const goto = i => { i = Math.max(0, Math.min(secs.length - 1, i)); secs[i].scrollIntoView({ behavior: 'instant' }); enter(i); };
// 自由探索頁的 MQL 在篩選面板旁展開，不用右側的大面板，才不會蓋住結果
function exPanel(on = !$('.pm').classList.contains('on')) { $('.pm').classList.toggle('on', on); $('.pm').inert = !on; $('#mqlB').firstChild.data = on ? '收起 MQL　' : '看 MQL　'; if (!narrow()) GLOBE.view(on ? { dist: 6.6, x: .115, y: 0 } : S.explore[0]); }
function panel(on) { if (id() == 'explore' && on !== false) return exPanel(); on ??= !$('#mql').classList.contains('on'); if (on && !secs[idx].dataset.mql) return; $('#mql').classList.toggle('on', on); $('#mql').inert = !on; }
$('#mqlB').onclick = () => panel(); $('#mqlX').onclick = () => panel(false);
secs.forEach((s, i) => { const b = document.createElement('button'); if (s.className == 'qp') b.className = 'q'; b.innerHTML = `<i></i><span>${s.dataset.name}</span>`; b.setAttribute('aria-label', s.dataset.name); b.onclick = () => goto(i); $('#dots').append(b); });
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && enter(secs.indexOf(e.target))), { threshold: .6 });
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input,select')) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && e.target.tagName != 'BUTTON') { e.preventDefault(); if (playing) { playing = false; now = Y1; GLOBE.win = .001; paint(); } else if (racing) { rt = RC.length - 1.01; } else goto(idx + 1); }      // 動畫播放中先跳到結尾，再按一次才換段
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goto(idx - 1); } else if (e.key == 'Home') goto(0); else if (e.key == 'End') goto(secs.length - 1);
  else if (e.key.toLowerCase() == 'm') panel(); else if (e.key == 'Escape') id() == 'explore' ? exPanel(false) : panel(false); else if (e.key.toLowerCase() == 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); });
addEventListener('resize', () => { drawTL(); const f = S[id()][4]; if (id() == 'race') drawRace(); else if (id() != 'timeline') f?.(); secs[idx].scrollIntoView({ behavior: 'instant' }); });
drawTL(); goto(Math.max(0, secs.findIndex(s => '#' + s.id == location.hash))); secs.forEach(s => io.observe(s));
