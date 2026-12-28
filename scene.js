// 3D 모형. 설계 좌표(mm): x 옆, y 뒤로 +, z 위로 +. 축은 (0,0,110)
const Scene3D = (() => {
  if (typeof THREE === 'undefined') return null;
  const T = THREE, box = document.getElementById('view'), cv = document.getElementById('cv');
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; }
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 10, 12000);
  S.add(new T.HemisphereLight(0xffffff, 0x9a9a9a, .85));
  const sun = new T.DirectionalLight(0xffffff, .75); sun.position.set(700, 1400, 1100); S.add(sun);
  const G = new T.Group(); G.rotation.x = -Math.PI / 2; S.add(G);
  const swing = new T.Group(); swing.position.z = 110; G.add(swing);
  const fix = new T.Group(); G.add(fix);
  const parts = {};           // 이름 → 메시 목록
  const C = { wood: 0xe9e4d8, wood2: 0xd6cfbf, print: 0xf07a2c, body: 0x2459e8, foam: 0xf2c230, metal: 0x9aa0a6, black: 0x636973, felt: 0xb3261e, white: 0xf4f4f4, bag: 0x7b8088, towel: 0xdfe6f5, red: 0xd62828 };
  function add(id, geo, color, parent) {
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: .75, metalness: color === C.metal ? .35 : 0 }));
    m.userData.id = id; (parent || fix).add(m); (parts[id] = parts[id] || []).push(m); return m;
  }
  const bx = (id, x0, y0, z0, x1, y1, z1, c, p) => { const m = add(id, new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), c, p); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; };
  const cyY = (id, x, z, d, y0, y1, c, p, seg = 32) => { const m = add(id, new T.CylinderGeometry(d / 2, d / 2, y1 - y0, seg), c, p); m.position.set(x, (y0 + y1) / 2, z); return m; };
  const cyZ = (id, x, y, d, z0, z1, c, p) => { const m = add(id, new T.CylinderGeometry(d / 2, d / 2, z1 - z0, 32), c, p); m.rotation.x = Math.PI / 2; m.position.set(x, y, (z0 + z1) / 2); return m; };
  const rod = (id, a, b, d, c, p) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), m = add(id, new T.CylinderGeometry(d / 2, d / 2, A.distanceTo(B), 12), c, p); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; };
  const geoCache = {};
  function stl(id, key, X, Y, Z, at, p) {
    if (!geoCache[key]) {
      const buf = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(buf(MODELS[key][0])), v => v / 50), 3));
      g.setIndex(new T.BufferAttribute(new Uint16Array(buf(MODELS[key][1])), 1));
      const f = g.toNonIndexed(); f.computeVertexNormals(); geoCache[key] = f;
    }
    const m = add(id, geoCache[key], C.print, p), M = new T.Matrix4().makeBasis(new T.Vector3(...X), new T.Vector3(...Y), new T.Vector3(...Z)); M.setPosition(...at);
    m.matrixAutoUpdate = false; m.matrix.copy(M); return m;
  }
  const x = [1, 0, 0], y = [0, 1, 0], z = [0, 0, 1], nx = [-1, 0, 0], ny = [0, -1, 0], nz = [0, 0, -1];

  // 받침
  bx('base', -150, -78, 10, 150, 122, 22, 0xd9b27c);
  bx('post', -92.5, -18, 22, 92.5, 0, 212, 0xd9b27c);
  for (const s of [-1, 1]) {
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(120, 0); sh.lineTo(0, 120);
    const m = add('gusset', new T.ExtrudeGeometry(sh, { depth: 18, bevelEnabled: false }), C.wood2);
    const M = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0)); M.setPosition(s > 0 ? 77 : -95, 0, 22); m.matrixAutoUpdate = false; m.matrix.copy(M);
    bx('weight', s > 0 ? 98 : -148, 10, 22, s > 0 ? 148 : -98, 118, 135, C.bag);
    bx('towel', s > 0 ? 280 : -420, -117, 0, s > 0 ? 420 : -280, 20, 80, C.towel);
  }
  stl('p03', 'p03', x, z, ny, [0, 2.5, 110]);
  stl('p01', 'p01', z, x, y, [0, 0, 120.5]);
  bx('servo', -10, 44, 100, 10, 81, 140.5, C.black); bx('servo', -10, 50, 93, 10, 53, 147.5, C.black);
  stl('p13', 'p13', x, y, z, [0, -9, 212]);
  // 도는 부분 (축 기준 좌표)
  bx('rotor', -45, -49, -60, 45, -31, 110,  0xd9b27c, swing);
  stl('p04', 'p04', x, nz, ny, [0, -49, 0], swing);
  cyY('m8', 0, 0, 15, -57, -51.5, C.metal, swing, 6); cyY('m8', 0, 0, 8, -52, 25, C.metal, swing);
  cyY('m8', 0, 0, 16, 2.5, 4.1, C.metal, swing); cyY('m8', 0, 0, 15, 4.1, 10.6, C.metal, swing, 6); cyY('m8', 0, 0, 15, 10.6, 17.1, C.metal, swing, 6);
  stl('p02', 'p02', x, z, ny, [0, 37, 0], swing); cyY('horn', 0, 0, 20, 37, 42, C.white, swing);
  for (const a of [-33, 33]) for (const b of [60, -36]) { stl('p05', 'p05', z, x, y, [a, -31, b], swing); bx('felt', a - 11, -21, b - 15, a + 11, -18, b + 15, C.felt, swing); }
  for (let i = 0; i < 4; i++) cyY('foam', 0, 60, 60, -89 + i * 10 + .3, -79 + i * 10 - .3, C.foam, swing);
  stl('p07', 'p07', x, nz, ny, [0, -51, -42], swing); stl('p07', 'p08', x, nz, ny, [0, -49, -42], swing);
  bx('back', -25, -107, -60, 25, -89, 440, C.wood, swing);
  for (const b of [60, -42]) { stl('p06', 'p06', x, nz, ny, [0, -107, b], swing); cyY('m6', 0, b, 6, -110, -21, C.metal, swing); cyY('m6', 0, b, 11, -31, -23.4, C.metal, swing, 6); }
  stl('p13', 'p13', x, nz, y, [0, -89, 200], swing);
  const half = [[72, 40], [90, 252.2], [146, 320], [134, 446.9], [112, 481.9], [32, 503.8], [41, 555.2]], sh = new T.Shape();
  sh.moveTo(21, 40); half.forEach(p => sh.lineTo(...p)); sh.absarc(0, 559, 41, -.09, Math.PI + .09, false); half.slice().reverse().forEach(p => sh.lineTo(-p[0], p[1])); sh.lineTo(-21, 40); sh.lineTo(-21, 62); sh.absarc(0, 62, 21, Math.PI, 0, true); sh.lineTo(21, 40);
  for (const h of [120, 165, 250, 425]) for (const a of [-27, 27]) { const q = new T.Path(); q.moveTo(a - 1.25, h - 3); q.lineTo(a + 1.25, h - 3); q.lineTo(a + 1.25, h + 3); q.lineTo(a - 1.25, h + 3); q.closePath(); sh.holes.push(q); }
  for (let i = 0; i < 2; i++) { const m = add('body', new T.ExtrudeGeometry(sh, { depth: 4.7, bevelEnabled: false, curveSegments: 32 }), i ? C.body : C.white, swing); m.rotation.x = Math.PI / 2; m.position.y = i ? -112 : -107; }
  for (const [h, b] of [[120, -89], [165, -89], [250, -89], [425, -89]]) { bx('tie', -29, -118.2, h - 2.4, 29, -117, h + 2.4, C.black, swing); bx('tie', -29, b, h - 2.4, 29, b + 1.2, h + 2.4, C.black, swing); for (const s of [-1, 1]) bx('tie', s * 28 - 1, -118, h - 2.4, s * 28 + 1, b + 1, h + 2.4, C.black, swing); }
  // 전자 부품
  bx('board', -30, 232, 0, 135, 287, 9, C.white); bx('esp', -112, 234, 0, -60, 262, 9, C.black);
  const wire = (pts, c) => add('wire', new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, 1.6, 6), c);
  wire([[-3, 81, 104], [-3, 140, 60], [25, 185, 26], [30, 196, 26]], C.red); wire([[0, 81, 104], [2, 140, 60], [64, 185, 26], [68, 196, 26]], 0x5a3a22); wire([[3, 81, 104], [5, 140, 58], [8, 215, 26], [0, 245, 10]], 0xf28c28);
  cyZ('joint', 30, 194, 13, 22, 30, C.red); cyZ('joint', 68, 194, 13, 22, 30, C.black);
  // 고무줄 (움직일 때 다시 그린다)
  const band = add('band', new T.BufferGeometry(), 0xc9882b), band0 = new T.Vector3(0, -9, 230);
  function drawBand() { const e = new T.Vector3(0, -71, 200).applyEuler(swing.rotation); e.z += 110; const d = e.clone().sub(band0), s = new T.Vector3(0, 0, 1).cross(d).normalize().multiplyScalar(4), L = []; for (const k of [1, -1]) L.push(new T.CatmullRomCurve3([band0.clone().addScaledVector(s, k), e.clone().addScaledVector(s, k)])); band.geometry.dispose(); const a = new T.TubeGeometry(L[0], 2, 1.8, 6), b = new T.TubeGeometry(L[1], 2, 1.8, 6), g = new T.BufferGeometry(), pa = a.attributes.position.array, pb = b.attributes.position.array, na = a.attributes.normal.array, nb = b.attributes.normal.array, P = new Float32Array(pa.length + pb.length), N = new Float32Array(P.length); P.set(pa); P.set(pb, pa.length); N.set(na); N.set(nb, na.length); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + pa.length / 3)]); band.geometry = g; }
  // 골대와 공
  const gl = -112, gb = 13;
  for (const s of [-615, 615]) { rod('goal', [s, gl, 0], [s, gl, 900], gb * 2, C.white); rod('goal', [s, gl, 12], [s, gl + 500, 12], gb * 2, C.white); rod('goal', [s, gl, 895], [s, gl + 500, 12], gb * 2, C.white); }
  rod('goal', [-615, gl, 895], [615, gl, 895], gb * 2, C.white); rod('goal', [-615, gl + 500, 12], [615, gl + 500, 12], gb * 2, C.white);
  const ball = add('ball', new T.SphereGeometry(85, 32, 24), 0xff3d8b); ball.position.set(250, -700, 85);

  const ctl = new T.OrbitControls(cam, cv); ctl.enableDamping = true; ctl.minDistance = 200; ctl.maxDistance = 6000; ctl.maxPolarAngle = Math.PI * .56;
  // 휴대폰: 한 손가락으로 위아래로 쓸면 화면이 내려가게 한다
  for (const n of ['touchstart', 'touchmove']) box.addEventListener(n, e => { if (e.touches.length === 1 && innerWidth < 900) e.preventDefault = () => { }; }, { capture: true, passive: true });
  const V = { iso: [-900, 620, 1500], front: [0, 330, 2000], back: [650, 620, -1500], top: [0, 2100, 60] };
  let goal = false, dirty = true, angle = 0, focus = null;
  function view(k) { const s = goal ? 1.55 : 1, asp = Math.max(1, 1.02 / cam.aspect); ctl.target.set(0, goal ? 400 : 330, goal ? 0 : 20); cam.position.set(...V[k]).multiplyScalar(s * asp * (innerWidth < 900 ? 1.2 : 1)).add(new T.Vector3(0, k === 'top' ? 0 : 140, 0)); dirty = true; }
  function setAngle(a) { angle = a; swing.rotation.y = a * Math.PI / 180; drawBand(); dirty = true; }
  function show() {
    for (const id in parts) for (const m of parts[id]) {
      m.visible = (id === 'goal' || id === 'ball') ? goal : true;
      const off = focus && !focus.includes(id); m.material.transparent = !!off; m.material.opacity = off ? .1 : 1; m.material.depthWrite = !off;
    } dirty = true;
  }
  ctl.addEventListener('change', () => dirty = true);
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); const a = w / h; if (Math.abs(a - cam.aspect) > .01) { cam.aspect = a; cam.updateProjectionMatrix(); } if (innerWidth < 900) cam.setViewOffset(w, h, 0, 12, w, h); else cam.clearViewOffset(); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(box); size();
  // 누른 부품 찾기
  let down = null; const ray = new T.Raycaster();
  cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  cv.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObjects(Object.values(parts).flat().filter(m => m.visible && m.material.opacity > .5))[0]; api.onpick && api.onpick(h ? h.object.userData.id : null); });
  // 공 굴리기 (움직임을 보여 주는 그림이고, 막는다는 보장이 아니다)
  let run = null; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function roll(side) { const was = goal; goal = true; focus = null; show(); if (!was) view('iso'); const to = side * 330; run = { t: 0, to, a: side * 70 }; if (calm) { setAngle(run.a); api.onangle && api.onangle(angle); ball.position.set(to, -205, 85); run = null; } }
  let last = 0;
  (function loop(t) {
    requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; ctl.update();
    if (run) { run.t += dt; const u = run.t, go = 1.4, k = Math.min(1, u / go); if (u < go) { ball.position.set(run.to * k, -2400 + (2400 - 205) * k, 85); } else { const b = Math.min(1, (u - go) / .8); ball.position.set(run.to * (1 + .12 * b), -205 - 500 * b * (2 - b), 85); } ball.rotation.x = u * 6; let s = u < .75 ? 0 : u < 1.25 ? (u - .75) / .5 : u < 2.1 ? 1 : Math.max(0, 1 - (u - 2.1) / 1); s = s * s * (3 - 2 * s); setAngle(run.a * s); api.onangle && api.onangle(angle); if (u > 3.2) run = null; }
    if (dirty) { R.render(S, cam); dirty = false; }
  })(0);
  const api = { view, setAngle: a => { run = null; setAngle(a); }, roll, focus: l => { focus = l && l.length ? l : null; const g = focus ? focus.some(i => i === 'goal' || i === 'ball') : goal, turn = g !== goal; goal = g; show(); if (turn) view('iso'); }, goal: v => { goal = v; run = null; show(); view('iso'); }, isGoal: () => goal, onpick: null, onangle: null, ids: Object.keys(parts) };
  setAngle(0); show(); view('iso'); return api;
})();
