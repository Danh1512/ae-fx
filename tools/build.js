/* node tools/build.js : gộp src/ thành index.html và xuất toàn bộ jsx/ */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..'), S = path.join(R, 'src');
const rd = f => fs.readFileSync(path.join(S, f), 'utf8');
let html = rd('index.html').replace(/<link rel="stylesheet" href="(css\/[^"]+)">/, (_, f) => '<style>\n' + rd(f) + '</style>')
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => '<script>\n' + rd(f) + '</script>');
fs.writeFileSync(path.join(R, 'index.html'), html);
const ctx = vm.createContext({ console });
vm.runInContext(['ae-lib', 'effects-1', 'effects-2', 'effects-3', 'effects-4', 'effects-5', 'effects-6', 'effects-7', 'panel', 'export'].map(f => rd('js/' + f + '.js')).join('\n') + '\nthis.API={FXS,TAGS,Exporter};', ctx);
const { FXS, TAGS, Exporter } = ctx.API, J = path.join(R, 'jsx');
const x = { w: 1920, h: 1080, fps: 15, black: 'unmult', insert: true };
const defs = (f, o) => Object.assign({ D: Math.round(f.D * x.fps) / x.fps, loop: f.nat ? 'native' : f.need === 'Saber' ? 'saber' : 'cross', sp: 1, sc: 1, am: 1, sd: 1, c1: f.c[0], c2: f.c[1], text: f.say || 'AE FX', src: f.mau ? '' : 'text' }, o);
const out = {}, names = FXS.map(f => Exporter.file(f.n)), dup = names.filter((n, i) => names.indexOf(n) !== i);
if (dup.length) { throw new Error('Trung ten file: ' + dup.join(', ')); }
FXS.forEach(f => out[Exporter.file(f.n)] = Exporter.job(f.n, [{ fx: f, s: defs(f) }], x, defs(f).D));
out.AE_FX_Library = Exporter.panel();
fs.mkdirSync(J, { recursive: true });
for (const k in out) fs.writeFileSync(path.join(J, k + '.jsx'), out[k]);
console.log(Object.keys(out).length + ' file jsx, index.html ' + (html.length / 1024 | 0) + ' KB');
module.exports = { FXS, TAGS, Exporter, defs, out };
