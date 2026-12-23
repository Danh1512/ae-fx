/* Hai phan doc lap, chay song song duoc: khong co tham so 2 = moi kieu loop; co thu muc AE = doi chieu ten tham so.
   node tools/test.js <thu muc acorn> [thu muc Support Files cua AE] : ES3 + chay thu tren AE gia lap + doi chieu ten tham so */
const fs = require('fs'), path = require('path'), vm = require('vm'), acorn = require(process.argv[2]), B = require('./build.js');
let bad = 0; const err = (...a) => { bad++; console.log('LOI', ...a); };
for (const k in B.out) try { acorn.parse(B.out[k].replace(/^\ufeff/, ''), { ecmaVersion: 3 }); } catch (e) { err(k, e.message); }
/* ExtendScript hieu a ? b : c ? d : e la (a ? b : c) ? d : e, nen phai co ngoac o ve sau */
const chain = (n, s, w) => { if (!n || typeof n !== 'object') return; if (n.type === 'ConditionalExpression' && n.alternate.type === 'ConditionalExpression' && !/\(\s*$/.test(s.slice(n.consequent.end, n.alternate.start))) err(w, '?: long nhau thieu ngoac', s.slice(n.start, n.end).slice(0, 90)); for (const k in n) if (k !== 'type') chain(n[k], s, w); };
for (const k in B.out) { const s = B.out[k].replace(/^\ufeff/, ''); chain(acorn.parse(s, { ecmaVersion: 3 }), s, k); }
const used = {}, exprs = new Set();
function evalExpr(s, w) {
  exprs.add(s);
  const r = (...a) => { const f = (lo, hi) => (lo + hi) / 2; return a.length === 0 ? .5 : a.length === 1 ? a[0] / 2 : f(a[0], a[1]); };
  for (const time of [0, .5, 1.93]) {
    let v; try { v = vm.runInNewContext(s, { time, startTime: 0, value: [1, 1], seedRandom() {}, textIndex: 2, textTotal: 5, thisComp: { layer: () => ({ sourceRectAtTime: () => ({ left: 0, top: 0, width: 100, height: 50 }), transform: { opacity: 100 } }) }, random: r, posterizeTime() {}, ease: (t, a, b, c, d) => t <= a ? c : t >= b ? d : c + (d - c) * (t - a) / (b - a), linear: (t, a, b, c, d) => t <= a ? c : t >= b ? d : c + (d - c) * (t - a) / (b - a), clamp: (v, a, b) => Math.min(b, Math.max(a, v)), radiansToDegrees: x => x * 180 / Math.PI, loopOut: () => 1 }); } catch (e) { return err(w, 'expression', s, e.message); }
    if (typeof v !== 'string' && ![].concat(v).every(Number.isFinite)) return err(w, 'expression ra', v, s);
  }
}
function run(name, src, more, after, sel) {
  let warn = null;
  const chk = v => { if ([].concat(v).some(n => typeof n === 'number' && !Number.isFinite(n))) err(name, 'gia tri', v); };
  const prop = (n, own) => { const o = { name: n, hasMax: false, value: Object.assign([100, 100], { resetCharStyle() {} }), _k: {},
    property(k) { if (typeof k === 'undefined') err(name, 'property undefined'); if (own) (used[own] = used[own] || new Set()).add(k); return o._k[k] = o._k[k] || prop(String(k)); },
    addProperty(k) { const e = prop(k, n === 'ADBE Effect Parade' ? k : null); if (n === 'ADBE Effect Parade') used[k] = used[k] || new Set(); return e; }, canAddProperty: () => true,
    moveTo() {}, setValue(v) { if (v === undefined) err(name, n, 'setValue undefined'); chk(v); }, setValuesAtTimes(a, b) { if (a.length !== b.length) err(name, 'keys'); chk(a); }, set expression(s) { evalExpr(s, name + '>' + n); } }; return o; };
  function CompItem() {}
  const mkc = (n, w, h, d, f) => { if (![w, h, d, f].every(Number.isFinite)) err(name, 'comp', n); const c = Object.assign(new CompItem(), { name: n, width: w, height: h, duration: d, frameRate: f, openInViewer() {}, L: [], layer(i) { return c.L[c.L.length - i]; } }); Object.defineProperty(c, 'numLayers', { get: () => c.L.length });
    const L = nm => { const l = prop(nm); l.name = nm; Object.defineProperty(l, 'index', { get: () => c.L.length - c.L.indexOf(l) }); l.moveToEnd = l.moveBefore = l.moveAfter = () => {}; l.sourceRectAtTime = () => ({ left: 0, top: 0, width: 100, height: 50 }); c.L.push(l); return l; };
    c.layers = { addSolid(col, nm, w, h) { chk(col); if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 30000) err(name, 'solid', w, h); return L(nm); }, addShape: () => L('shape'), addLight: nm => L(nm), addText: L, add: c2 => { if (!c2) err(name, 'layers.add rong'); return L(c2.name); } }; return c; };
  const io = { bytes: 0, files: [] };
  const proj = { activeItem: mkc('Main', 1920, 1080, 10, 30), items: { addComp: (n, w, h, p, d, f) => mkc(n, w, h, d, f), addFolder: () => ({}) }, importFile: q => { io.files.push(q.f); return { name: 'hinh.png', width: 400, height: 300 }; } };
  if (sel) proj.activeItem.selectedLayers = [Object.assign(prop('anh'), { name: 'anh', inPoint: 0, startTime: 0, sourceRectAtTime: () => ({ left: 0, top: 0, width: 300, height: 200 }), copyToComp(c) { c.layers.addText('anh'); } })];
  function File(p) { this.p = p; this.exists = false; this.length = 0; this.open = () => true; this.close = this.remove = () => {}; this.write = s => { this.data = (this.data || '') + s; return true; }; } File.openDialog = () => { const f = new File('x'); f.name = 'x.png'; return f; };
  function Folder(p) { this.fsName = p; this.exists = true; } Folder.myDocuments = { fsName: 'docs' }; function ImportOptions(f) { this.f = f; }
  const G = { File, Folder, ImportOptions, decodeURI, app: { project: proj, preferences: { getPrefAsLong: () => 1 }, beginUndoGroup() {}, endUndoGroup() {} }, CompItem, BlendingMode: { ADD: 1, SCREEN: 2, NORMAL: 3, MULTIPLY: 4 }, MaskMode: { SUBTRACT: 1 }, LightType: { POINT: 1 }, ParagraphJustification: {}, Shape: function () {}, alert: m => warn = m, ...more };
  /* AE bao 'invalid numeric result' khi noi chuoi voi mang: phai join truoc */
  try { vm.runInNewContext("Array.prototype.toString=function(){throw new Error('noi chuoi voi mang')};" + src.replace(/^\ufeff/, ''), G); if (after) after(); } catch (e) { err(name, e.message); } if (warn) err(name, warn);
  return io;
}
let n = 0; for (const k in B.out) if (k !== 'AE_FX_Library') { run(k, B.out[k]); n++; }
{ /* panel: ScriptUI gia, bam moi nut */
  const btn = [], lists = [], W = (type, txt, items) => { const o = { type, text: txt || '', items: (items || []).map((t, index) => ({ index, text: t })), preferredSize: {}, layout: { layout() {}, resize() {} }, center() {}, show() {}, removeAll() { o.items = []; },
    add(t, a, b) { if (type === 'listbox') { o.items.push({ index: o.items.length, text: a }); return; } const c = W(t, b, Array.isArray(b) ? b : 0); if (t === 'button') btn.push(c); if (t === 'listbox') lists.push(c); return c; },
    get selection() { return o._s; }, set selection(i) { o._s = typeof i === 'number' ? o.items[i] : i; } }; return o; };
  run('panel', B.out.AE_FX_Library, { Panel: function () {}, Window: function () { return W('window'); }, $: { colorPicker: () => 255 } }, () => {
    const l = lists[0]; if (l.items.length !== B.FXS.length) err('panel', 'so muc', l.items.length); l._s = l.items.slice(0); btn.forEach(b => { if (b.onClick && !/Loop|Kh\u1eed/.test(b.text)) b.onClick(); }); }); n++; }
if (!process.argv[3]) B.FXS.forEach(f => ['none', 'pingpong', 'cross'].concat('echo', f.nat ? 'native' : [], f.need === 'Saber' ? 'saber' : []).forEach(loop => ['unmult', 'add'].forEach(black => { n++; run(f.id + '/' + loop, B.Exporter.job(f.n, [{ fx: f, s: B.defs(f, { loop, sp: .3, sc: 2.3, am: 1.7, sd: 9 }) }], { w: 1080, h: 1920, fps: 24, black, insert: false }, 1.5)); })));
/* thay chữ, thay hình: chữ dài, hình gói sẵn, layer đang chọn, chưa có hình */
{ const raw = Buffer.from([...Array(9001).keys()].map(i => i * 7 & 255)), img = { id: 1, name: 'hình thử', ext: 'png', w: 400, h: 300, data: raw.toString('base64') };
  B.FXS.filter(f => f.txt).forEach(f => [['text', { text: 'BIG WIN 1000000' }], ['img', { src: 'img', img }], ['layer', { src: 'img' }, 1], ['hoi', { src: 'img' }]].forEach(([k, o, sel]) => { n++;
    const io = run(f.id + '/' + k, B.Exporter.job(f.n, [{ fx: f, s: B.defs(f, { src: 'text', loop: 'cross', ...o }) }], { w: 1080, h: 1920, fps: 15, black: 'unmult', insert: true }, 1), null, null, sel);
    if (k === 'img' && !f.noimg && (io.files.length !== 1 || !Buffer.from(io.files[0].data, 'latin1').equals(raw))) err(f.id, 'giai ma hinh sai');
    if (k !== 'img' && io.files.length !== (k === 'hoi' && !f.noimg ? 1 : 0)) err(f.id, k, 'so file import', io.files.length); })); }
B.FXS.forEach(f => { const m = Math.max(0, ...[...f.g.matchAll(/ST\((\d+)/g)].map(a => +a[1])); if (m > f.st.length) err(f.id, 'ST', m, '>', f.st.length); f.tags.forEach(t => B.TAGS.some(q => q[0] === t) || err(f.id, t)); });
/* link toi hieu ung da xoa */
{ const has = i => B.FXS.some(f => f.id === i), S = ['app', 'plugins'].map(k => fs.readFileSync(path.join(__dirname, '../src/js', k + '.js'), 'utf8')).join('\n');
  B.FXS.forEach(f => { if (f.alt && !has(f.alt)) err(f.id, 'alt', f.alt); });
  for (const m of S.matchAll(/#\/fx\/([a-z]+)|byId\.([a-z]+)/g)) if (!has(m[1] || m[2])) err('link toi hieu ung khong co:', m[0]);
  for (const m of S.matchAll(/ids: \[([^\]]*)\]/g)) (m[1].match(/[a-z]+/g) || []).forEach(i => has(i) || err('plugins ids', i));
  for (const m of (S.split('VCWAYS = [')[1] || '').split('];')[0].matchAll(/\['([a-z]+)'/g)) if (!has(m[1])) err('VCWAYS', m[1]); }
console.log(n + ' lan chay gia lap, ' + exprs.size + ' expression, ' + Object.keys(used).length + ' effect');
if (process.argv[3]) {
  const files = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? w(p) : /\.aex$/i.test(e.name) && files.push(p); } })(process.argv[3]);
  const txt = files.map(f => [path.basename(f), fs.readFileSync(f).toString('latin1')]), wide = s => [...s].join('\0');
  for (const m in used) { const h = txt.filter(t => t[1].includes(m + '\0') || t[1].includes(wide(m))); if (!h.length) { console.log('? khong thay effect', m); continue; }
    const miss = [...used[m]].filter(p => !h.some(t => t[1].includes(p) || t[1].includes(wide(p)))); if (miss.length) console.log('? ' + m + ' [' + h.map(t => t[0]) + '] thieu:', miss.join(' | ')); }
}
console.log(bad ? bad + ' loi' : 'Tat ca dat'); process.exit(bad ? 1 : 0);
