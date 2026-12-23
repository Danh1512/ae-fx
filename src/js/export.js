/* Sinh mã .jsx. Chạy được cả trong trình duyệt lẫn Node (tools/build.js). */
var Exporter = (function () {
  function str(s) { return JSON.stringify(String(s)).replace(/[\u007f-\uffff]/g, function (c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
  function def(fx) { return '{\n  id: ' + str(fx.id) + ', name: ' + str(fx.n) + ', alpha: ' + !!fx.alpha + ', full: ' + !!fx.full + ', art: ' + !!fx.art + ', txt: ' + !!fx.txt + ', noimg: ' + !!fx.noimg + (fx.say ? ', say: ' + str(fx.say) : '') + ', pre: ' + (fx.pre || 0) + ',\n  make: ' + fx.ae.toString() + '\n}'; }
  function num(v) { return String(Math.round(v * 1e4) / 1e4); }
  function opt(s, x, f, pic) {
    /* D làm tròn xuống: dư một chút là time % D rơi vào sau frame cuối, chớp trống một frame */
    var D = String(Math.floor(s.D * 1e6 + .5e-3) / 1e6), k = !f || !f.txt || f.noimg ? '' : s.src === 'img' ? (s.img ? 'img' : 'layer') : s.src === 'text' && !(f.art && !f.mau && (s.text || 'AE FX') === (f.say || 'AE FX')) ? 'text' : '';
    return '{ w: ' + x.w + ', h: ' + x.h + ', fps: ' + num(x.fps) + ', D: ' + D + ', loop: ' + str(s.loop) + ', sp: ' + num(s.sp) + ', sc: ' + num(s.sc) + ', am: ' + num(s.am) +
      ', seed: ' + num(s.sd) + ', c1: ' + str(s.c1) + ', c2: ' + str(s.c2) + ', text: ' + str(s.text || 'AE FX') + (k ? ', src: ' + str(k) : '') + (k === 'img' ? ', img: ' + pic(s.img) : '') + ' }';
  }
  function head(t) { return '\ufeff/* ' + t.replace(/\*\//g, '') + '\n   Chạy: After Effects > File > Scripts > Run Script File...\n   Mở sẵn một comp trước khi chạy thì hiệu ứng được chèn thẳng vào comp đó. */\n'; }
  function chunks(d) { for (var a = [], i = 0; i < d.length; i += 4000) a.push('"' + d.slice(i, i + 4000) + '"'); return a.join(',\n'); }
  /* items: [{fx,s,blend,op,scale,rot,x,y}], x: {w,h,fps,black,insert} */
  function job(name, items, x, D) {
    var seen = {}, defs = '', pics = {}, list = items.map(function (it) {
      if (!seen[it.fx.id]) { seen[it.fx.id] = 1; defs += 'var DEF_' + it.fx.id + ' = ' + def(it.fx) + ';\n\n'; }
      var s = Object.assign({}, it.s, { D: D });
      return '    { def: DEF_' + it.fx.id + ', blend: ' + str(it.blend || 'ADD') + ', op: ' + num(it.op == null ? 100 : it.op) + ', scale: ' + num(it.scale || 100) + ', rot: ' + num(it.rot || 0) + ', x: ' + num(it.x || 0) + ', y: ' + num(it.y || 0) + ',\n      o: ' + opt(s, x, it.fx, pic) + ' }';
    });
    function pic(m) {
      if (!pics[m.id]) { pics[m.id] = 1; defs += 'var IMG_' + m.id + ' = { name: ' + str(m.name) + ', ext: ' + str(m.ext) + ', data: [\n' + chunks(m.data) + '\n] };\n\n'; }
      return 'IMG_' + m.id;
    }
    var allFull = items.length === 1 && items[0].fx.full, o = opt(Object.assign({}, items[0].s, { D: D, loop: items.every(function (i) { return i.s.loop === 'none'; }) ? 'none' : 'native' }), x);
    return head(name) + '(function () {\n' + AE_LIB + '\n' + defs + 'FX.run({\n  name: ' + str(name) + ',\n  black: ' + str(allFull ? 'none' : x.black) + ',\n  insert: ' + !!x.insert + ',\n  o: ' + o + ',\n  items: [\n' + list.join(',\n') + '\n  ]\n});\n})();\n';
  }
  function panel() {
    var defs = FXS.map(function (f) {
      return '{ tags: ' + str(',' + f.tags.join(',') + ',') + ', D: ' + f.D + ', nat: ' + !!f.nat + ', saber: ' + (f.need === 'Saber') + ', c1: ' + str(f.c[0]) + ', c2: ' + str(f.c[1]) + ', def: ' + def(f) + ' }';
    }).join(',\n');
    var tags = TAGS.map(function (t) { return '[' + str(t[0]) + ', ' + str(t[1]) + ']'; }).join(', ');
    return '\ufeff/* AE FX Library: panel chứa toàn bộ hiệu ứng.\n   Chép vào ...\\Support Files\\Scripts\\ScriptUI Panels rồi mở ở menu Window, hoặc chạy thử bằng File > Scripts > Run Script File. */\n(function (thisObj) {\n' +
      AE_LIB + '\nvar LIB = [\n' + defs + '\n];\nvar TAGS = [' + tags + '];\n(' + PANEL_MAIN.toString() + ')(thisObj, FX, LIB, TAGS);\n})(this);\n';
  }
  function file(n) { return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'FX'; }
  return { job: job, panel: panel, file: file };
})();
