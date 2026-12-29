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
      ${w('gnd', 'M192 449 C192 500 120 488 104 488', '충전기 − → − 이음')}${w('pos', 'M330 449 C330 508 140 502 104 500', '충전기 빨강 → + 이음')}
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
    idea() {
      const b = (x, y, w, h, t, u) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="esp"/><text x="${x + w / 2}" y="${y + h / 2 + (u ? -2 : 5)}" text-anchor="middle" class="inv n">${t}</text>${u ? `<text x="${x + w / 2}" y="${y + h / 2 + 15}" text-anchor="middle" class="inv s">${u}</text>` : ''}`;
      return `<figure><svg viewBox="0 0 370 220" role="img" aria-label="서보 선 세 개가 가는 곳">${b(8, 20, 104, 74, '충전기', '5V 3A')}${b(8, 134, 104, 74, 'ESP32', '맥북 USB')}${b(258, 62, 104, 96, '서보')}
      <path d="M112 42 C180 42 190 82 258 82" class="w pos"/><path d="M112 74 C180 74 190 110 258 110" class="w brn"/><path d="M112 150 C150 150 170 100 190 97" class="w brn"/><path d="M112 184 C190 184 190 138 258 138" class="w org"/><circle cx="190" cy="96" r="5" class="jm"/>
      <text x="186" y="50" text-anchor="middle" class="n">빨강 +</text><text x="222" y="126" text-anchor="middle" class="s">갈색 −</text><text x="196" y="190" class="n">주황 신호</text></svg><figcaption>−는 충전기, 서보, ESP32 셋이 모두 이어져야 해요. 신호는 저항을 거쳐 가요.</figcaption></figure>`;
    },
    cable() {
      const L = [['빨강', 'pos', '+ 로 써요', 1], ['맨선 (또는 검정)', 'brn', '− 로 써요. 재 보고!', 1], ['하양', 'off', '테이프', 0], ['초록', 'off', '테이프', 0]];
      return `<figure><svg viewBox="0 0 370 250" role="img" aria-label="케이블 자르기와 선 색깔"><rect x="8" y="22" width="34" height="24" rx="3" class="esp"/><path d="M42 34 H232" class="w brn"/><path d="M262 34 H322" class="w off"/><rect x="322" y="26" width="26" height="16" rx="8" class="capw"/><text x="247" y="41" text-anchor="middle" font-size="22">✂</text><text x="25" y="64" text-anchor="middle" class="n">A쪽</text><text x="138" y="64" text-anchor="middle" class="n">50~80cm 남기기</text><text x="320" y="64" text-anchor="middle" class="s">C쪽은 안 써요</text>
      <path d="M8 160 H70" stroke="var(--ink)" stroke-width="14"/>${L.map((l, i) => `<path d="M70 160 C90 160 84 ${100 + i * 30} 110 ${100 + i * 30} H${l[3] ? 170 : 146}" class="w ${l[1]}"/>${l[3] ? `<path d="M170 ${100 + i * 30} h22" stroke="#c98a3c" stroke-width="4"/>` : `<rect x="142" y="${93 + i * 30}" width="24" height="14" rx="3" fill="var(--ink)"/>`}<text x="204" y="${105 + i * 30}"><tspan class="n">${l[0]}</tspan></text><text x="${l[3] && i ? 204 : 250}" y="${105 + i * 30 + (l[3] && i ? 14 : 0)}" class="s">${l[2]}</text>`).join('')}</svg><figcaption>검은 네모는 테이프예요. 색은 케이블마다 달라서 재 보고 정해요.</figcaption></figure>`;
    },
    jump() {
      const pin = (x, y, d) => `<path d="M${x} ${y} h${d * 14}" stroke="var(--ink)" stroke-width="3"/>`, fem = (x, y) => `<rect x="${x}" y="${y - 7}" width="18" height="14" rx="2" class="esp"/>`, cut = (x, y) => `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">✂</text>`, ln = (a, b, y) => `<path d="M${a} ${y} H${b}" class="w sig"/>`, t = (x, y, s, c = 'n', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`;
      return `<figure><svg viewBox="0 0 370 270" role="img" aria-label="점퍼선 자르는 곳">
      ${t(8, 18, '수-수 1개: 한가운데')}${pin(24, 42, -1)}${ln(24, 160, 42)}${cut(178, 42)}${ln(196, 332, 42)}${pin(332, 42, 1)}${t(90, 64, '㉮ 서보 빨강', 's', 'middle')}${t(265, 64, '㉯ 서보 갈색', 's', 'middle')}
      ${t(8, 98, '수-수 2개: 한쪽 핀만')}${pin(24, 122, -1)}${ln(24, 300, 122)}${cut(318, 122)}${t(160, 112, '㉰ 40a에 꽂을 선', 's', 'middle')}${pin(24, 154, -1)}${ln(24, 300, 154)}${cut(318, 154)}${t(160, 144, '㉱ 20c에 꽂을 선', 's', 'middle')}
      ${t(8, 196, '암-수 1개: 핀 쪽만')}${fem(8, 220)}${ln(26, 300, 220)}${cut(318, 220)}${t(160, 210, '㉲ VIN 옆 GND에 꽂을 선', 's', 'middle')}
      ${t(8, 256, '나머지 점퍼선은 자르지 않아요.', 's')}</svg></figure>`;
    },
    step(n) {
      const X = { a: 190, b: 222, c: 254, d: 286, e: 318 }, R = { 10: 80, 15: 130, 20: 190, 40: 260, 42: 310 };
      const low = n > 2, P = (k, d, c) => k > n ? '' : `<path d="${d}" class="w ${c}" ${k < n ? 'opacity=".2"' : ''}/>`, G = (k, x) => k > n ? '' : `<g ${k < n ? 'opacity=".3"' : ''}>${x}</g>`;
      const on = { 1: ['10c', '15c', '10e', '20e', '40e', '42e'], 2: ['10a', '20a', '42a', '20d'], 3: ['15a'], 4: ['40a'], 5: ['20c'] }[n];
      const tip = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" class="n" style="paint-order:stroke;stroke:var(--soft);stroke-width:4px">${s}</text>`;
      return `<figure><svg viewBox="0 0 370 ${low ? 530 : 350}" role="img" aria-label="배선 ${n}번째 그림"><rect x="166" y="38" width="176" height="296" rx="8" class="bb"/>${Object.keys(X).map(c => `<text x="${X[c]}" y="57" text-anchor="middle" class="s">${c}</text>`).join('')}
      ${Object.keys(R).map(r => `<rect x="178" y="${R[r] - 11}" width="152" height="22" rx="11" class="row"/>${Object.keys(X).map(c => `<circle cx="${X[c]}" cy="${R[r]}" r="4.5" class="hole"/>`).join('')}<text x="347" y="${R[r] + 5}" class="n">${r}</text>`).join('')}
      ${n > 1 ? `<g ${n === 3 || n === 4 ? 'opacity=".35"' : ''}><rect x="6" y="50" width="86" height="196" rx="8" class="esp"/><text x="46" y="240" text-anchor="middle" class="inv n">ESP32</text>${[['D18', 80], ['GND', 145], ['(D15 옆)', 160], ['GND', 192], ['(VIN 옆)', 207]].map(p => `<text x="86" y="${p[1] + 4}" text-anchor="end" class="inv s">${p[0]}</text>`).join('')}</g>` : ''}
      ${G(1, `<path d="M254 80 V130 M318 80 C338 100 338 170 318 190 M318 260 V310" class="lead"/><rect x="246" y="90" width="16" height="30" rx="4" class="res"/><rect x="325" y="120" width="16" height="30" rx="4" class="res"/><rect x="304" y="270" width="28" height="32" rx="4" class="cap"/><rect x="304" y="294" width="28" height="8" class="capw"/>${n === 1 ? tip(240, 110, '1kΩ', 'end') + tip(316, 160, '10kΩ', 'end') + tip(296, 284, '콘덴서', 'end') + tip(296, 300, '긴 다리가 40', 'end') : ''}`)}
      ${P(2, 'M92 80 H190', 'sig')}${P(2, 'M92 150 C140 150 140 190 190 190', 'gnd')}${P(2, 'M190 310 C205 285 270 240 286 190', 'gnd')}
      ${low ? `<rect x="8" y="472" width="104" height="48" rx="6" class="esp" ${n === 3 ? 'opacity=".3"' : ''}/><text x="60" y="501" text-anchor="middle" class="inv n">충전기</text><rect x="250" y="472" width="112" height="48" rx="6" class="esp"/><text x="306" y="501" text-anchor="middle" class="inv n">서보</text>` : ''}
      ${P(3, 'M190 130 C120 130 132 360 170 420 C200 462 345 420 345 472', 'org')}
      ${P(4, 'M190 260 C138 262 150 370 250 390', 'pos')}${P(4, 'M112 484 C190 484 230 440 250 390', 'pos')}${P(4, 'M306 472 C306 430 280 400 250 390', 'pos')}
      ${P(5, 'M254 190 C240 235 140 225 122 330 C118 360 112 375 110 390', 'gnd')}${P(5, 'M92 196 C120 205 96 330 110 390', 'gnd')}${P(5, 'M50 472 C50 430 80 410 110 390', 'gnd')}${P(5, 'M268 472 C240 440 150 440 110 390', 'brn')}
      ${G(4, '<circle cx="250" cy="390" r="17" class="jp"/><text x="250" y="396" text-anchor="middle" class="inv n">+</text>')}${G(5, '<circle cx="110" cy="390" r="17" class="jm"/><text x="110" y="396" text-anchor="middle" class="inv n">−</text>')}
      ${on.map(h => { const x = X[h.slice(-1)], y = R[h.slice(0, -1)]; return `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="var(--red)" stroke-width="2.5"/>`; }).join('')}
      ${n === 2 ? tip(100, 72, '파랑') : ''}${n === 3 ? tip(180, 420, '주황') : ''}${n === 4 ? tip(160, 350, '㉰') + tip(130, 478, '충전기 빨강') + tip(308, 440, '㉮') : ''}${n === 5 ? tip(146, 260, '㉱') + tip(80, 300, '㉲', 'end') + tip(10, 440, '충전기 −') + tip(196, 462, '㉯') : ''}</svg><figcaption>빨간 동그라미가 이번에 꽂는 구멍이에요.${n === 1 ? ' 10kΩ은 15줄을 건너뛰어요. 15e에는 아무것도 안 꽂아요.' : ''}${n > 1 ? ' 흐린 것은 앞에서 이미 한 거예요.' : ''}</figcaption></figure>`;
    },
    w1: () => FIG.step(1), w2: () => FIG.step(2), w3: () => FIG.step(3), w4: () => FIG.step(4), w5: () => FIG.step(5),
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
    helpA() {
      const t = (x, y, s, c = 's', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`, b = 325, X = 248, f = .5;
      const P = [[72, 0], [90, 212], [146, 280], [134, 407], [112, 442], [32, 464], [41, 515]], q = (m, a) => a.map(p => `${X + m * p[0] * f},${b - p[1] * f}`);
      return `<figure><svg viewBox="0 0 370 372" role="img" aria-label="긴 막대, 삼각형, 인형의 구멍 자리">${t(40, 20, '1. 긴 막대', 'n')}<rect x="27" y="${b - 250}" width="25" height="250" class="cut"/>${[[18, '1.8cm'], [120, '12cm']].map(h => `<rect x="37.5" y="${b - h[0] * f - 5}" width="4" height="10" class="dot"/>${t(58, b - h[0] * f + 4, h[1], 's', 'start')}`).join('')}${t(40, b + 20, '4장 겹치기')}
      ${t(140, 20, '2. 삼각형 2개', 'n')}<rect x="110" y="75" width="60" height="60" class="cut"/><path d="M110 75 L170 135" class="cut"/>${t(140, 152, '네모를 반으로')}<path d="M110 200 V260 H170 Z" class="cut"/>${t(140, 278, '4장씩 겹치기')}
      ${t(X, 20, '3. 인형', 'n')}<polygon points="${q(-1, P).concat(q(1, [...P].reverse())).join(' ')}" class="cut"/><circle cx="${X}" cy="${b - 519 * f}" r="20.5" class="cut"/>${[[80, '8cm'], [125, '12.5cm'], [210, '21cm'], [385, '38.5cm']].map(h => `${[-1, 1].map(m => `<rect x="${X + m * 13.5 - 1.5}" y="${b - h[0] * f - 3}" width="3" height="6" class="dot"/>`).join('')}${t(X, b - h[0] * f + 4, '·')}<path d="M${X + 18} ${b - h[0] * f} H324" class="lead"/>${t(327, b - h[0] * f + 4, h[1], 's', 'start')}`).join('')}${t(X, b + 20, '구멍 8개')}${t(X, b + 38, '한가운데에서 양옆 2.7cm')}</svg><figcaption>파란 표시가 뚫을 곳이에요. 숫자는 아래 끝에서 잰 높이예요.</figcaption></figure>`;
    },
    helpB() { return FIG.pieces().replace('벽 185×190', '큰 나무').replace('도는 판 90×170', '길쭉한 나무').replace(/아래에서 88/, '아래에서 8.8cm').replace('왼쪽에서 92.5', '왼쪽에서 9.25cm').replace('왼쪽에서 45', '왼쪽에서 4.5cm').replace('>120<', '>12cm<').replace('>60<', '>6cm<').replace('>18<', '>1.8cm<').replace(/<figcaption>.*?<\/figcaption>/, '<figcaption>파란 점을 뚫어요. 점 옆 굵은 숫자는 구멍 지름(mm)이에요.</figcaption>'); },
    helpB2() {
      const t = (x, y, s, c = 's', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
      return `<figure><svg viewBox="0 0 370 420" role="img" aria-label="얇은 나무 구멍 자리와 세운 모습">${t(170, 20, '얇은 나무 (위에서 본 모습)', 'n')}<rect x="35" y="35" width="270" height="180" class="cut"/><path d="M35 97 H305" class="lead"/>${[[85, '8.5cm'], [150, '15cm'], [215, '21.5cm']].map(h => `<circle cx="${35 + h[0] * .9}" cy="97" r="4" class="dot"/>${t(35 + h[0] * .9, 118, h[1])}`).join('')}<path d="M312 35 V97" class="lead"/>${t(318, 70, '6.9cm', 's', 'start')}${t(170, 160, '구멍 지름 4.5mm', 'n')}
      ${t(170, 255, '다 세운 모습 (옆에서 본 모습)', 'n')}<rect x="80" y="385" width="180" height="11" class="cut"/><rect x="134" y="270" width="16" height="115" class="cut"/><circle cx="142" cy="332" r="4" class="dot"/><path d="M142 396 V365" stroke="currentColor" stroke-width="2"/>${t(158, 320, '큰 나무', 'n', 'start')}${t(158, 338, '구멍이 바닥에 가까운 쪽', 's', 'start')}${t(268, 395, '얇은 나무', 'n', 'start')}${t(142, 414, '밑에서 나사 3개')}</svg></figure>`;
    },
    pieces() {
      const d = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="dot"/>`, t = (x, y, s, c = 'n', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`, b = 250;
      return `<figure><svg viewBox="0 0 370 300" role="img" aria-label="두 나무 조각의 구멍 자리">${t(100, 22, '벽 185×190')}<rect x="8" y="${b - 190}" width="185" height="190" class="cut"/>${d(100.5, b - 88, 7)}${t(100, b - 106, '지름 12')}${t(100, b - 60, '아래에서 88', 's')}<path d="M100.5 ${b} v10" class="lead"/>${t(100, b + 26, '왼쪽에서 92.5', 's')}
      ${t(265, 22, '도는 판 90×170')}<rect x="220" y="${b - 170}" width="90" height="170" class="cut"/>${[[18, '6.6', 4.3], [60, '8.5', 5.3], [120, '6.6', 4.3]].map(h => `${d(265, b - h[0], h[2])}${t(256, b - h[0] + 5, h[1], 'n', 'end')}<path d="M310 ${b - h[0]} h8" class="lead"/>${t(322, b - h[0] + 5, h[0], 's', 'start')}`).join('')}<path d="M265 ${b} v10" class="lead"/>${t(265, b + 26, '왼쪽에서 45', 's')}</svg><figcaption>점 옆 굵은 숫자는 드릴 굵기예요. 오른쪽 숫자는 아래 끝에서 잰 높이(mm)예요.</figcaption></figure>`;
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
