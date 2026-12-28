{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const steps = {}; TABS.forEach(t => (t.groups || []).forEach(g => (g.s || []).forEach(s => steps[s[0]] = s)));
  const st = { checks: {}, vals: {}, memo: '' }; let db = null, store = '기기';
  const KEY = 'gk-bench-1';
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  if (!st.dirty) st.move = { checks: 1, vals: 1, notes: 1 }; st.dirty = st.dirty || {}; st.move = st.move || {};   // 아직 서버에 못 올린 것
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  // ── 그림
  const FIG = {
    body() {
      const L = [[72, 0, '아래 모서리'], [90, 212, '허리'], [146, 280, '팔 아래'], [134, 407, '팔 위'], [112, 442, '어깨'], [32, 464, '목'], [41, 515, '머리 시작']];
      const X = x => 190 + x, Y = y => 590 - y, pts = L.map(p => `${X(p[0])},${Y(p[1])}`).join(' L'), lft = L.slice().reverse().map(p => `${X(-p[0])},${Y(p[1])}`).join(' L');
      const ly = [0, 212, 280, 398, 440, 480, 520];
      return `<figure><svg viewBox="0 0 470 640" role="img" aria-label="골키퍼 몸판 치수 그림"><path d="M${X(21)},${Y(0)} L${pts} A41.16 41.16 0 1 0 ${lft} L${X(-21)},${Y(0)} L${X(-21)},${Y(22)} A21 21 0 0 1 ${X(21)},${Y(22)} Z" class="cut"/><line x1="190" y1="22" x2="190" y2="600" class="mid"/>
      ${[80, 125, 210, 385].map(h => `<rect x="${X(-28.5)}" y="${Y(h) - 3}" width="3" height="6" class="slit"/><rect x="${X(25.5)}" y="${Y(h) - 3}" width="3" height="6" class="slit"/><text x="${X(-36)}" y="${Y(h) + 4}" text-anchor="end" class="s">${h}</text>`).join('')}
      ${L.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.5" class="dot"/><path d="M${X(p[0]) + 5} ${Y(p[1])} L345 ${Y(ly[i])}" class="lead"/><text x="350" y="${Y(ly[i]) - 1}">${p[2]}</text><text x="350" y="${Y(ly[i]) + 14}" class="n">옆 ${p[0]} · 위 ${p[1]}</text>`).join('')}
      <text x="190" y="18" text-anchor="middle" class="n">꼭대기 560</text><text x="190" y="${Y(12)}" text-anchor="middle" class="s">폭 42</text><text x="190" y="622" text-anchor="middle" class="n">아래 폭 144</text><path d="M44 ${Y(280)} V632 M336 ${Y(280)} V632" class="lead"/><text x="60" y="636" class="n">전체 폭 292</text></svg><figcaption>“옆”은 가운데 선에서, “위”는 아래 끝에서 잰 값이에요. 왼쪽도 똑같이 찍어요. 머리는 반지름 41mm 원이고 원의 가운데는 아래 끝에서 519mm예요. U자 홈은 높이 43mm까지예요.</figcaption></figure>`;
    },
    wire() {
      const rows = [[10, '신호 들어옴', 70], [15, '신호 나감', 130], [20, 'GND', 200], [40, '+5V', 290], [42, '콘덴서 −', 350]], col = { a: 330, b: 362, c: 394, d: 426, e: 458 };
      const h = (r, c) => [col[c], rows.find(x => x[0] === r)[2]];
      const w = (cls, d, t) => `<path d="${d}" class="w ${cls}"><title>${t}</title></path>`;
      return `<figure class="wide"><div class="scroll"><svg viewBox="0 0 640 520" role="img" aria-label="배선 그림. 글로 된 표가 아래에 있어요">
      <rect x="300" y="36" width="190" height="345" rx="8" class="bb"/>${'abcde'.split('').map(c => `<text x="${col[c]}" y="54" text-anchor="middle" class="s">${c}</text>`).join('')}
      ${rows.map(r => `<rect x="318" y="${r[2] - 11}" width="152" height="22" rx="11" class="row"/>${Object.values(col).map(x => `<circle cx="${x}" cy="${r[2]}" r="4.5" class="hole"/>`).join('')}<text x="498" y="${r[2] + 5}"><tspan class="n">${r[0]}</tspan> ${r[1]}</text>`).join('')}
      <rect x="24" y="44" width="120" height="190" rx="8" class="esp"/><text x="84" y="66" text-anchor="middle" class="inv">ESP32</text><text x="84" y="226" text-anchor="middle" class="inv s">맥북 USB로 켜짐</text>
      ${[['D18', 80], ['GND ①', 118], ['GND ②', 156], ['VIN 비움', 186]].map(p => `<text x="134" y="${p[1] + 4}" text-anchor="end" class="inv s">${p[0]}</text>`).join('')}
      ${w('sig', `M144 80 C230 80 250 70 ${h(10, 'a').join(' ')}`, 'D18 → 10a')}${w('gnd', `M144 118 C240 118 230 200 ${h(20, 'a').join(' ')}`, 'GND ① → 20a')}
      ${w('gnd', 'M144 156 C200 160 176 330 186 420', 'GND ② → − 이음')}
      ${w('gnd', 'M394 200 C394 222 384 224 360 224 H300 C240 224 200 300 200 420', '20c → − 이음')}
      ${w('pos', 'M330 290 C312 290 308 300 308 320 V380 C308 400 330 400 330 420', '40a → + 이음')}
      ${w('gnd', 'M330 350 C300 350 296 340 296 320 V262 C296 246 304 242 320 242 H405 C420 242 426 236 426 200', '42a → 20d')}
      <path d="M394 70 V130" class="lead"/><rect x="386" y="84" width="16" height="32" rx="4" class="res"/><text x="380" y="105" text-anchor="end" class="s">1kΩ</text>
      <path d="M458 70 C482 90 482 112 474 132 C470 142 458 142 458 150 V200" class="lead"/><rect x="450" y="146" width="16" height="32" rx="4" class="res"/><text x="444" y="167" text-anchor="end" class="s">10kΩ</text>
      <path d="M458 290 V350" class="lead"/><rect x="444" y="302" width="28" height="36" rx="4" class="cap"/><rect x="444" y="329" width="28" height="9" class="capw"/><text x="438" y="324" text-anchor="end" class="s">콘덴서</text>
      <circle cx="192" cy="432" r="17" class="jm"/><text x="192" y="438" text-anchor="middle" class="inv n">−</text><circle cx="330" cy="432" r="17" class="jp"/><text x="330" y="438" text-anchor="middle" class="inv n">+</text>
      ${w('gnd', 'M192 449 C192 500 120 488 104 488', '충전기 검정 → − 이음')}${w('pos', 'M330 449 C330 508 140 502 104 500', '충전기 빨강 → + 이음')}
      <rect x="14" y="470" width="90" height="42" rx="6" class="esp"/><text x="59" y="496" text-anchor="middle" class="inv s">충전기 5V 3A</text>
      <rect x="524" y="420" width="96" height="80" rx="6" class="esp"/><text x="572" y="466" text-anchor="middle" class="inv s">서보 MG996R</text>
      ${w('pos', 'M347 432 C420 432 460 446 524 446', '+ 이음 → 서보 빨강')}${w('brn', 'M209 432 C260 500 400 474 524 474', '− 이음 → 서보 갈색')}${w('org', 'M330 130 C290 130 262 140 262 175 V360 C262 392 280 398 320 398 H500 C545 398 566 402 566 420', '15a → 서보 주황')}
      </svg></div><figcaption>빨강 +5V, 검정(어두운 화면과 3D에서는 회색) GND, 갈색 서보 GND, 파랑 D18 신호, 주황 서보 신호. 같은 번호의 a~e는 브레드보드 안에서 이어져 있어요. 10kΩ은 10e와 20e에만 꽂고 15e는 비워 둬요. 전압을 잴 때는 40b와 20b를 써요.</figcaption></figure>
      <div class="scroll"><table><thead><tr><th>줄</th><th>a</th><th>c</th><th>d</th><th>e</th></tr></thead><tbody><tr><th>10</th><td>ESP32 D18</td><td>1kΩ</td><td></td><td>10kΩ</td></tr><tr><th>15</th><td>서보 주황</td><td>1kΩ</td><td></td><td></td></tr><tr><th>20</th><td>GND ①</td><td>− 이음</td><td>42a에서</td><td>10kΩ</td></tr><tr><th>40</th><td>+ 이음</td><td></td><td></td><td>콘덴서 긴 다리</td></tr><tr><th>42</th><td>20d로</td><td></td><td></td><td>콘덴서 흰 줄</td></tr></tbody></table></div>`;
    },
    have() {
      const B = (x, y, w, h, t, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="cut"/><text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" class="n">${t}</text>${n ? `<text x="${x + w / 2}" y="${y + h / 2 + 17}" text-anchor="middle" class="s">${n}</text>` : ''}`;
      const k = .5, s2 = (x, y, w, h, t, n) => B(10 + x * k, 10 + y * k, w * k, h * k, t, n), one = [0, 1, 2], dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="dot"/>`;
       return `<figure><svg viewBox="0 0 470 320" role="img" aria-label="가진 폼보드 자르기"><rect x="10" y="10" width="450" height="300" class="sheet"/>${B(10, 10, 146, 280, '몸', '292×560')}${B(156, 10, 146, 280, '몸', '292×560')}<rect x="302" y="10" width="146" height="280" class="sheet"/><text x="375" y="146" text-anchor="middle" class="n">남겨 두기</text><text x="375" y="163" text-anchor="middle" class="s">자르지 않아요</text></svg></figure>`;
    },
    plan() {
      const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="var(--ink)" stroke-width="2"/>`, t = (x, y, s, c = 'n', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`, ar = (x, y) => `<path d="M${x} ${y} h34 m-9 -7 l9 7 l-9 7" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      const W = 'color-mix(in srgb,var(--blue) 60%,var(--bg))', O = 'color-mix(in srgb,var(--blue) 22%,var(--bg))', G = 'color-mix(in srgb,var(--sub) 45%,var(--bg))';
      return `<figure><svg viewBox="0 0 370 560" role="img" aria-label="나무판이 어디에 쓰이는지">
      ${t(10, 20, '두꺼운 판', 'n', 'start')}${r(10, 30, 130, 100, 'none')}${r(10, 44, 86, 86, W)}${r(98, 52, 42, 78, O)}${ar(158, 88)}${r(212, 44, 78, 86, W)}${r(316, 52, 42, 78, O)}${t(251, 150, '벽')}${t(337, 150, '도는 판')}
      ${t(10, 188, '얇은 판', 'n', 'start')}${r(10, 198, 130, 84, G)}${ar(158, 240)}${r(222, 198, 130, 84, G)}${t(287, 302, '바닥 (그대로)')}
      <path d="M10 326 H360" class="lead"/>${t(10, 350, '다 만들면 (옆에서 본 모습)', 'n', 'start')}
      ${r(120, 520, 160, 12, G)}${r(168, 406, 15, 114, W)}${r(143, 424, 15, 86, O)}<path d="M183 446 V520 H255 Z" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><path d="M136 472 H196" stroke="var(--red)" stroke-width="5"/>
      <rect x="96" y="362" width="8" height="140" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/>
      ${t(88, 400, '골키퍼', 's', 'end')}${t(88, 470, '도는 판', 'n', 'end')}<path d="M90 466 H142" class="lead"/><path d="M184 412 H214" class="lead"/>${t(218, 416, '벽', 'n', 'start')}${t(230, 466, '폼보드 삼각형', 's', 'start')}${t(290, 531, '바닥', 'n', 'start')}${t(60, 552, '← 공이 오는 쪽', 's', 'start')}</svg><figcaption>빨간 선은 볼트예요. 도는 판이 이 볼트를 축으로 좌우로 돌고, 골키퍼는 도는 판 앞에 붙어요. 점선은 나무가 아닌 부분이에요.</figcaption></figure>`;
    },
    board18() {
      const X = x => 20 + x, Y = y => 250 - y;
      const R = (y, t) => `<path d="M${X(278)} ${Y(y)} H${X(288)}" class="lead"/><text x="${X(291)}" y="${Y(y) + 5}" class="s">${t}</text>`, B = (x, t) => `<path d="M${X(x)} ${Y(0)} V${Y(-12)}" class="lead"/><text x="${X(x)}" y="${Y(-27)}" text-anchor="middle" class="s">${t}</text>`;
      return `<figure><svg viewBox="0 0 370 310" role="img" aria-label="18mm 판에 그리는 선과 구멍 자리"><rect x="20" y="30" width="280" height="220" class="sheet"/><rect x="${X(0)}" y="${Y(190)}" width="185" height="190" class="cut"/><rect x="${X(188)}" y="${Y(170)}" width="90" height="170" class="cut"/>
      <text x="${X(92)}" y="${Y(158)}" text-anchor="middle" class="n">벽</text><text x="${X(92)}" y="${Y(141)}" text-anchor="middle" class="s">185×190</text><text x="${X(233)}" y="${Y(152)}" text-anchor="middle" class="n">도는 판</text><text x="${X(233)}" y="${Y(137)}" text-anchor="middle" class="s">90×170</text>
      <circle cx="${X(92.5)}" cy="${Y(88)}" r="7" class="dot"/><text x="${X(92.5)}" y="${Y(62)}" text-anchor="middle" class="n">지름 12</text><text x="${X(92.5)}" y="${Y(46)}" text-anchor="middle" class="s">아래에서 88</text>
      ${[[18, '6.6'], [60, '8.5'], [120, '6.6']].map(h => `<circle cx="${X(233)}" cy="${Y(h[0])}" r="${h[1] / 2 + 1}" class="dot"/><text x="${X(226)}" y="${Y(h[0]) + 5}" text-anchor="end" class="n">${h[1]}</text>${R(h[0], h[0])}`).join('')}
      ${B(92.5, '92.5')}${B(185, '185')}${B(233, '233')}${B(278, '278')}<text x="20" y="300" class="s">왼쪽 끝과 아래 끝에서 잰 값</text></svg><figcaption>아래쪽 숫자는 왼쪽 끝에서, 오른쪽 숫자는 아래 끝에서 잰 mm예요. 두 네모 사이 3mm는 톱이 지나가는 틈이에요. 점선 쪽은 남는 나무예요.</figcaption></figure>`;
    },
    board10() {
      return `<figure><svg viewBox="0 0 390 270" role="img" aria-label="바닥판 구멍 자리"><rect x="20" y="30" width="300" height="200" class="cut"/><text x="170" y="22" text-anchor="middle" class="n">앞</text><path d="M20 99 H320" class="mid"/>
      ${[85, 150, 215].map(x => `<circle cx="${20 + x}" cy="99" r="4" class="dot"/><path d="M${20 + x} 230 V240" class="lead"/><text x="${20 + x}" y="256" text-anchor="middle" class="s">${x}</text>`).join('')}<path d="M330 30 V99 M325 30 H335 M325 99 H335" class="lead"/><text x="340" y="69" class="n">69</text><text x="170" y="150" text-anchor="middle" class="n">지름 4.5 세 곳</text><text x="170" y="168" text-anchor="middle" class="s">300×200 그대로</text></svg><figcaption>아래 숫자는 왼쪽 끝에서 잰 값이에요.</figcaption></figure>`;
    },
    spare() {
      const B = (x, y, w, h, t, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="cut"/><text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" class="n">${t}</text><text x="${x + w / 2}" y="${y + h / 2 + 17}" text-anchor="middle" class="s">${n}</text>`;
      return `<figure><svg viewBox="0 0 300 470" role="img" aria-label="남겨 둔 폼보드 자르기"><rect x="10" y="10" width="234" height="448" class="sheet"/>${[0, 1, 2].map(i => B(10 + i * 40, 10, 40, 400, '띠', '')).join('')}${[0, 1, 2, 3].map(i => B(130, 10 + i * 96, 96, 96, '네모', '120×120')).join('')}</svg><figcaption>남겨 둔 칸 292×560. 띠는 50×500 세 장, 숫자는 mm예요.</figcaption></figure>`;
    },
    wood: () => `<figure class="wide"><a class="zoom" href="wood.png" data-zoom><img src="wood.png" alt="나무 도면. 자르는 크기와 구멍 자리" loading="lazy"></a><figcaption>누르면 크게 보여요. <a href="wood.pdf">인쇄용 PDF</a></figcaption></figure>`
  };

  // ── 화면 만들기
  const num = {}; TABS.forEach(t => { let n = 0; if (t.no) t.groups.forEach(g => (g.s || []).forEach(s => num[s[0]] = t.no + ++n)); });
  const li = s => `<li class="step" data-id="${s[0]}"><button class="ck" role="checkbox" aria-checked="false" aria-labelledby="n-${s[0]}"></button><div class="tx"><div class="tt" id="n-${s[0]}">${num[s[0]] ? `<span class="who">${num[s[0]]}</span>` : ''}${s[1]}</div>${s[2] ? `<p>${s[2]}</p>` : ''}</div>${s[3] ? '<button class="see">3D</button>' : ''}</li>`;
  const send = (x, t) => x ? `<button class="btn send" data-send="${t}">보낼 글 복사</button>` : '';
  $('#tabs').innerHTML = TABS.map(t => `<a role="tab" href="#${t.id}" data-t="${t.id}">${t.name}</a>`).join('');
  $('#pages').innerHTML = TABS.map(t => `<section id="p-${t.id}" hidden><div class="hd"><h1>${t.name}</h1>${t.groups && t.groups.some(g => g.s) ? '<span class="cnt"></span>' : ''}</div><p class="lead">${t.lead}${t.hours ? ` <b>${t.hours}</b>` : ''}</p>${send(t.send, t.id)}${t.warn ? `<p class="warn">${t.warn}</p>` : ''}
    ${(t.groups || []).map(g => `<h2>${g.h}</h2>${g.send ? send(g.send, Object.keys(SEND).find(k => SEND[k] === g.send)) : ''}${g.note ? `<ul class="note">${g.note.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}${g.s ? `<ol class="steps">${g.s.map(li).join('')}</ol>` : ''}${(g.fig || []).map(f => FIG[f]()).join('')}${g.keys ? `<dl class="keys">${g.keys.map(k => `<div><dt>${k[0]}</dt><dd>${k[1]}</dd></div>`).join('')}</dl>` : ''}`).join('')}
    ${t.faq ? t.faq.map(f => `<details><summary>${f[0]}</summary><ol>${f[1].map(x => `<li>${x}</li>`).join('')}</ol></details>`).join('') : ''}
    ${t.log ? `<div class="vals">${t.log.map(v => `<label for="v-${v[0]}"><span>${v[1]}${v[5] ? `<small>${v[5]}</small>` : ''}</span><span class="in"><input id="v-${v[0]}" data-v="${v[0]}" inputmode="decimal" autocomplete="off"><i>${v[2]}</i></span><em></em></label>`).join('')}</div><h2>메모</h2><textarea id="memo" rows="5" placeholder="안 되는 것, 궁금한 것"></textarea><button class="btn" id="copy">진행 상황 복사</button><p class="lead" id="saved"></p><p class="lead">복사한 글을 Claude 대화에 붙여 넣으면 어디까지 했는지 바로 알 수 있어요.</p>` : ''}</section>`).join('');

  // ── 3D
  const D = Scene3D, sel = $('#sel'), rng = $('#ang'), out = $('#angv');
  const angText = a => { a = Math.round(a); return a ? `${a < 0 ? '왼쪽' : '오른쪽'} ${Math.abs(a)}도` : '가운데'; };
  function pick(ids, title) {
    if (!D) return; D.focus(ids); $('#goal').setAttribute('aria-pressed', D.isGoal()); $$('.step.on').forEach(e => e.classList.remove('on'));
    sel.hidden = !ids; if (!ids) return;
    sel.innerHTML = `<b></b><p></p><button aria-label="전체 보기">전체 보기</button>`;
    const one = ids.length === 1 && PART[ids[0]]; $('b', sel).textContent = title || (one ? one[0] : ''); $('p', sel).textContent = one && !title ? one[1] : ids.map(i => PART[i][0]).join(', ');
    sel.classList.toggle('many', !one || !!title); $('button', sel).onclick = () => pick(null);
  }
  if (D) {
    D.onpick = id => pick(id ? [id] : null); D.onangle = a => { rng.value = a; out.textContent = angText(a); };
    rng.oninput = () => { D.setAngle(+rng.value); out.textContent = angText(rng.value); };
    $$('[data-v3]').forEach(b => b.onclick = () => D.view(b.dataset.v3));
    $$('[data-roll]').forEach(b => b.onclick = () => { pick(null); D.roll(+b.dataset.roll); $('#goal').setAttribute('aria-pressed', 'true'); });
    $('#goal').onclick = e => { const v = !D.isGoal(); pick(null); D.goal(v); e.currentTarget.setAttribute('aria-pressed', v); };
  } else { $('#view').classList.add('no3d'); }

  // ── 저장
  function paint() {
    $$('.step').forEach(e => { const v = !!st.checks[e.dataset.id]; e.classList.toggle('done', v); $('.ck', e).setAttribute('aria-checked', v); });
    TABS.forEach(t => { const ids = (t.groups || []).flatMap(g => (g.s || []).map(s => s[0])); if (!ids.length) return; const n = ids.filter(i => st.checks[i]).length; $(`#p-${t.id} .cnt`).textContent = `${n} / ${ids.length}`; $(`[data-t="${t.id}"]`).classList.toggle('full', n === ids.length); });
    const put = (e, v) => { if (e.value !== v) e.value = v; };
    $$('[data-v]').forEach(i => { put(i, st.vals[i.dataset.v] ?? ''); judge(i); });
    put($('#memo'), st.memo || '');
    $('#saved').textContent = store === '기기' ? '지금은 이 기기에만 저장돼요.' : Object.keys(st.dirty).length ? '올리는 중이에요. 이 기기에는 저장됐어요.' : store === '서버' && ready.size < 3 ? '서버와 잇는 중이에요. 이 기기에는 저장됐어요.' : Object.keys(st.move).length ? '이 기기에는 저장됐어요. 새로고침해야 나머지가 올라가요.' : store === '끊김' ? '올렸어요. 다른 기기에서 고친 것은 새로고침해야 보여요.' : '저장됐어요. 다른 기기에서 열어도 보여요.';
  }
  function judge(i) { const v = TABS.find(t => t.log).log.find(x => x[0] === i.dataset.v), e = $('em', i.closest('label')), n = parseFloat(String(i.value).replace(',', '.')); if (!i.value.trim()) { e.textContent = `${v[3] ? v[3] + '~' : ''}${v[4]}${v[3] ? '' : ' 이하'}`; e.className = ''; return; } const ok = n >= v[3] && n <= v[4]; e.textContent = isNaN(n) ? '숫자로 적어요' : ok ? '좋아요' : '범위 밖'; e.className = ok ? 'ok' : 'no'; }
  const seen = new Map(), busy = new Set(), timer = new Map(), ready = new Set(); // 문서마다 한 번에 하나씩 쓰고, 실패하면 다시 올린다
  const save = (path, data) => { st.dirty[path] = data; local(); paint(); pump(path); };
  const again = (path, ms) => { clearTimeout(timer.get(path)); timer.set(path, setTimeout(() => pump(path), ms)); };
  async function pump(path) {
    if (!db || !ready.has(path.split('/')[0]) || busy.has(path) || !(path in st.dirty)) return;
    clearTimeout(timer.get(path)); busy.add(path); const d = JSON.stringify(st.dirty[path]); let ok = true;
    try { await db.doc(path).set(JSON.parse(d)); } catch (e) { ok = false; }
    busy.delete(path); if (ok && JSON.stringify(st.dirty[path]) === d) { delete st.dirty[path]; const n = seen.get(path); if (n && n.at > (JSON.parse(d).at || 0)) n.put(); }
    local(); paint(); if (path in st.dirty) again(path, ok ? 0 : 5000);
  }
  const flush = () => Object.keys(st.dirty).forEach(pump);
  $('#pages').addEventListener('click', e => {
    const s = e.target.closest('.step'), z = e.target.closest('[data-zoom]');
    if (z) { e.preventDefault(); $('#zoom img').src = z.getAttribute('href'); $('#zoom').showModal(); return; }
    if (!s || e.target.closest('a')) return; const id = s.dataset.id;
    if (e.target.closest('.ck')) { st.checks[id] = !st.checks[id]; paint(); save('checks/' + id, { on: st.checks[id], at: Date.now() }); return; }
    if (steps[id][3]) { const t = document.createElement('i'); t.innerHTML = steps[id][1]; pick(steps[id][3], t.textContent); s.classList.add('on'); if (e.target.closest('.see') && innerWidth < 900) { const b = document.createElement('button'); b.textContent = '하던 곳으로'; b.onclick = () => s.scrollIntoView({ block: 'center' }); sel.append(b); $('#view').scrollIntoView({ block: 'start' }); } }
  });
  $('#zoom').onclick = () => $('#zoom').close();
  let tm; $('#pages').addEventListener('input', e => {
    const i = e.target, k = i.dataset.v;
    if (k) { st.vals[k] = i.value; st.dirty['vals/' + k] = { v: i.value, at: Date.now() }; }
    else if (i.id === 'memo') { st.memo = i.value; st.dirty['notes/memo'] = { text: i.value, at: Date.now() }; }
    else return;
    local(); paint(); clearTimeout(tm); tm = setTimeout(flush, 600);
  });
  async function copyText(b, text) {
    b.dataset.t = b.dataset.t || b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = '복사했어요'; }
    catch (e) { let t = b.nextElementSibling; if (!t || !t.classList.contains('copytext')) { t = document.createElement('textarea'); t.className = 'copytext'; t.rows = 8; t.readOnly = true; t.setAttribute('aria-label', '복사할 글'); b.after(t); } t.value = text; t.select(); b.textContent = '아래 글을 직접 복사하세요'; }
    setTimeout(() => b.textContent = b.dataset.t, 2500);
  }
  $$('[data-send]').forEach(b => b.onclick = () => copyText(b, SEND[b.dataset.send]));
  $('#copy').onclick = async () => {
    const L = ['[골키퍼 진행 상황]']; TABS.forEach(t => { const all = (t.groups || []).flatMap(g => g.s || []); if (!all.length) return; const n = all.filter(s => st.checks[s[0]]).length, next = all.find(s => !st.checks[s[0]]); L.push(`${t.name}: ${n}/${all.length}${next && n ? ` (다음: ${num[next[0]] || ''} ${next[1].replace(/<[^>]+>/g, '')})` : ''}`); });
    TABS.find(t => t.log).log.forEach(v => st.vals[v[0]] && L.push(`${v[1]}: ${st.vals[v[0]]}${v[2]}`)); if (st.memo) L.push('메모: ' + st.memo);
    copyText($('#copy'), L.join('\n'));
  };
  (async () => {
    const c = window.claude && claude.use ? await claude.use('db').catch(() => null) : null; if (!c) return;
    db = c; store = '서버';
    const real = s => !(s.metadata && s.metadata.fromCache);
    // 처음 이을 때, 서버의 체크가 더 새것이면 여기 밀린 체크를 버린다. 글은 버리지 않는다
    const take = (p, d) => { const m = st.dirty[p]; if (m && p.startsWith('checks/') && !ready.has('checks') && (d.at || 0) > (m.at || 0)) delete st.dirty[p]; return !(p in st.dirty); };
    const note = (p, d, put) => seen.set(p, { at: d.at || 0, put });
    const open = k => { if (ready.has(k)) return false; ready.add(k); return true; };
    const fail = k => () => { store = '끊김'; open(k); flush(); paint(); };
    const list = (k, put, mine) => c.collection(k).onSnapshot(s => {
      s.docs.forEach(d => { note(k + '/' + d.id, d.data(), () => put(d.id, d.data())); if (take(k + '/' + d.id, d.data())) put(d.id, d.data()); });
      if (real(s) && open(k)) { if (st.move[k]) { delete st.move[k]; mine(new Set(s.docs.map(d => d.id))); } flush(); }
      local(); paint();
    }, fail(k));
    list('checks', (i, d) => st.checks[i] = !!d.on, has => Object.keys(st.checks).forEach(i => { if (st.checks[i] && !has.has(i)) save('checks/' + i, { on: true, at: Date.now() }); }));
    list('vals', (i, d) => st.vals[i] = d.v, has => Object.keys(st.vals).forEach(i => { if (st.vals[i] && !has.has(i)) save('vals/' + i, { v: st.vals[i], at: Date.now() }); }));
    c.doc('notes/memo').onSnapshot(s => {
      if (s.exists) note('notes/memo', s.data(), () => st.memo = s.data().text || '');
      if (s.exists && take('notes/memo', s.data())) st.memo = s.data().text || '';
      if (real(s) && open('notes')) { const mv = st.move.notes; delete st.move.notes; if (mv && !s.exists && st.memo) save('notes/memo', { text: st.memo, at: Date.now() }); flush(); }
      local(); paint();
    }, fail('notes'));
    paint();
  })();
  // 같은 기기에서 탭을 두 개 열었을 때
  let ot; addEventListener('storage', e => { if (e.key === KEY && e.newValue) { Object.assign(st, JSON.parse(e.newValue)); paint(); clearTimeout(ot); ot = setTimeout(flush, 2000); } });

  // ── 탭
  function go() { const id = TABS.some(t => t.id === location.hash.slice(1)) ? location.hash.slice(1) : TABS[0].id; TABS.forEach(t => { $('#p-' + t.id).hidden = t.id !== id; const a = $(`[data-t="${t.id}"]`); a.setAttribute('aria-selected', t.id === id); if (t.id === id) a.scrollIntoView({ block: 'nearest', inline: 'center' }); }); const t = TABS.find(t => t.id === id); pick(t.show || null, t.show ? t.name : ''); $('#panel').scrollTop = 0; }
  addEventListener('hashchange', () => { go(); if (innerWidth < 900) $('#panel').scrollIntoView(); });
  $('#tabs').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const a = $$('#tabs a'), n = a[(a.indexOf(document.activeElement) + d + a.length) % a.length]; e.preventDefault(); n.focus(); location.hash = n.dataset.t; });
  paint(); go();
}
