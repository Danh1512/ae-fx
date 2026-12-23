(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var app = $('#app'), byId = {}, tagBy = {}, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  FXS.forEach(function (f) { byId[f.id] = f; }); TAGS.forEach(function (t) { tagBy[t[0]] = t; });
  var X = { size: '1920x1080', fps: 15, black: 'unmult', insert: true }, lib = { tag: '', q: '' }, states = {}, mix = null;
  var clock = { t: 0, play: !still }, tick = null, views = [];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function best(f) { return f.nat ? 'native' : f.need === 'Saber' ? 'saber' : 'cross'; }
  function can(f, m) { return m === 'native' ? !!f.nat : m === 'saber' ? f.need === 'Saber' : true; }
  function defs(f, over) { return Object.assign({ D: snap(f.D), loop: best(f), sp: 1, sc: 1, am: 1, sd: 1, c1: f.c[0], c2: f.c[1], text: f.say || 'AE FX', src: f.mau ? '' : 'text' }, over || {}); }
  /* D tính bằng giây nhưng luôn tròn frame, giống comp trong AE */
  function snap(d) { return Math.max(5, Math.round(d * X.fps)) / X.fps; }
  function fr(d) { return Math.round(d * X.fps); }
  function sec(d) { return +d.toFixed(2) + 's'; }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toast.k); toast.k = setTimeout(function () { t.className = ''; }, 2200); }
  function save(name, src) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([src], { type: 'text/plain;charset=utf-8' })); a.download = name + '.jsx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); toast('Đã tải ' + name + '.jsx'); }
  function copy(s) {
    function old() { var t = document.createElement('textarea'); t.value = s; document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); toast(ok ? 'Đã chép mã' : 'Trình duyệt chặn chép, hãy tải file'); }
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { toast('Đã chép mã'); }, old); else old();
  }
  function xo() { var a = X.size.split('x'); return { w: +a[0], h: +a[1], fps: +X.fps, black: X.black, insert: X.insert }; }
  function jsx1(f, s) { return Exporter.job(f.n, [{ fx: f, s: s }], xo(), snap(s.D)); }
  function sw(t) { return '<i class="sw" style="--c:' + tagBy[t][2] + '" title="' + tagBy[t][1] + '"></i>'; }
  function sel(id, list, v) { return '<select id="' + id + '">' + list.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
  function fxSel(id, v, all) { return sel(id, FXS.filter(all || function () { return true; }).map(function (f) { return [f.id, f.n]; }), v); }
  function slug(s) { return s.toLowerCase().replace('trapcode ', '').replace(/ /g, '-'); }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  var LOOPS = ['native', 'saber', 'cross', 'echo', 'pingpong', 'none'];
  var LOOPN = { native: ['Loop gốc', 'Cycle Evolution, số vòng nguyên'], saber: ['Loop Saber', 'Mask Evolution tròn vòng, hòa hai đầu phần nhiễu'], cross: ['Crossfade', 'Lấy đoạn dư phủ lên đầu'], echo: ['Loop Echo', 'Sáng dần rồi tắt dần, Echo cộng hai nửa'], pingpong: ['Ping-pong', 'Chạy tới rồi chạy lùi'], none: ['Không loop', 'Chạy một lượt, có vết nối'] };
  var BGS = [['black', 'Đen'], ['checker', 'Caro'], ['scene', 'Cảnh hoàng hôn'], ['white', 'Trắng']];
  var BLS = [['normal', 'Normal (chưa khử)'], ['screen', 'Screen'], ['add', 'Add'], ['unmult', 'Unmult'], ['luma', 'Luma key']];

  /* ---------- vòng vẽ ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._v.on = e.isIntersecting; }); }, { rootMargin: '80px' });
  function view(cv, fn, fx) { var v = { cv: cv, fn: fn, fx: fx || [], on: false, done: false }; cv._v = v; views.push(v); io.observe(cv); return v; }
  /* Đồng hồ đếm giờ thật và vẽ theo từng frame: máy vẽ không kịp thì bỏ frame chứ không chạy chậm lại */
  var last = 0, wet = 0;
  function touch() { wet = performance.now() + 250; }
  ['input', 'change', 'click', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, touch, true); }); addEventListener('pointermove', function (e) { if (e.buttons) touch(); }, true);
  function loop(now) {
    requestAnimationFrame(loop);
    var dt = (now - last) / 1000; last = now; if (clock.play) clock.t += dt > 1 ? 1 / X.fps : dt;
    var k = Math.floor(clock.t * X.fps + 1e-6), t = k / X.fps, n = k + '/' + X.fps;
    views.forEach(function (v) {
      if (!v.on || v.at === n && (v.small || now > wet)) return;
      for (var i = 0; i < v.fx.length; i++) if (!Engine.ready(v.fx[i])) return;
      if (v.small && still && v.done) return; v.fn(t); v.done = true; v.at = n;
    });
    if (tick) tick(t);
  }

  /* ---------- thư viện ---------- */
  function pageLib() {
    app.innerHTML = '<div class="lib"><aside class="side"><div class="in"><input type="search" id="q" placeholder="Tìm: lửa, chữ, khung…" aria-label="Tìm hiệu ứng" value="' + esc(lib.q) + '">' +
      '<button class="tag" data-t=""><i class="sw" style="--c:#e8e9ec"></i>Tất cả<b>' + FXS.length + '</b></button>' + TAGS.map(function (t) { return '<button class="tag" data-t="' + t[0] + '">' + sw(t[0]) + t[1] + '<b>' + FXS.filter(function (f) { return f.tags.indexOf(t[0]) >= 0; }).length + '</b></button>'; }).join('') +
      '</div></aside><div class="content"><div class="bar"><div><h1 id="lt"></h1><p>Bấm vào một hiệu ứng để xem từng lớp dựng, chỉnh thông số và lấy file .jsx.</p></div></div><div class="grid" id="g"></div></div></div>';
    function draw() {
      var q = norm(lib.q.trim()), list = FXS.filter(function (f) { return (!lib.tag || f.tags.indexOf(lib.tag) >= 0) && (!q || norm([f.n, f.id, f.d, f.st.join(' '), f.tags.map(function (t) { return tagBy[t][1]; }).join(' ')].join(' ')).indexOf(q) >= 0); });
      $$('.tag').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === lib.tag); });
      $('#lt').textContent = (lib.tag ? tagBy[lib.tag][1] : 'Tất cả hiệu ứng');
      views.forEach(function (v) { io.unobserve(v.cv); }); views = [];
      $('#g').innerHTML = list.map(function (f) { return '<article class="card"><canvas width="320" height="180" data-id="' + f.id + '" aria-hidden="true"></canvas><div class="row"><a class="go" href="#/fx/' + f.id + '"><h2>' + f.n + '</h2>' + (f.need ? '<small class="need">Cần ' + f.need.replace('Trapcode ', '') + '</small>' : '') + '</a><span class="tg">' + f.tags.map(sw).join('') + '</span><button class="btn sm" data-dl="' + f.id + '" aria-label="Tải JSX ' + f.n + '">.jsx</button></div></article>'; }).join('') || '<p class="empty">Không có hiệu ứng nào khớp. Thử từ khác hoặc chọn "Tất cả".</p>';
      $$('#g canvas').forEach(function (c) { var f = byId[c.dataset.id], s = defs(f); view(c, function (t) { s.t = still ? s.D * (f.matte ? .2 : .4) : t; Engine.render(c, f, s); }, [f]).small = true; });
    }
    $('#q').oninput = function () { lib.q = this.value; draw(); };
    $('.side').onclick = function (e) { var b = e.target.closest('.tag'); if (b) { lib.tag = b.dataset.t; draw(); } };
    $('#g').onclick = function (e) { var b = e.target.closest('[data-dl]'); if (b) { var f = byId[b.dataset.dl]; save(Exporter.file(f.n), jsx1(f, states[f.id] || defs(f))); } };
    draw();
  }

  /* ---------- mảnh giao diện dùng chung ---------- */
  function slider(k, label, v, a, b, st, fmt) { return '<label class="f"><span>' + label + '</span><input type="range" data-k="' + k + '" min="' + a + '" max="' + b + '" step="' + st + '" value="' + v + '"><output>' + (fmt || String)(v) + '</output></label>'; }
  function timeUI(D) {
    return '<div class="f"><span>Thời gian</span><input type="range" id="xd" min="5" max="' + 12 * X.fps + '" step="1" value="' + fr(D) + '" aria-label="Thời gian một vòng, tính bằng frame"><output id="xo"></output></div><div class="f w"><span></span><div class="fps"><input type="number" id="xn" min="5" max="' + 12 * X.fps + '" value="' + fr(D) + '" aria-label="Số frame">frame' + sel('xf', [12, 15, 24, 25, 30, 60].map(function (n) { return [n, n + ' fps']; }), X.fps) + '</div></div>';
  }
  function bindTime(get, set) {
    function paint(no) { var D = get(); $('#xd').max = $('#xn').max = 12 * X.fps; $('#xd').value = fr(D); if (!no) $('#xn').value = fr(D); $('#xo').textContent = sec(D); }
    function put(n, no) { set(Math.max(5, Math.min(12 * X.fps, Math.round(n))) / X.fps); paint(no); }
    $('#xd').oninput = function () { put(+this.value); }; $('#xn').oninput = function () { if (+this.value >= 5) put(+this.value, true); }; $('#xn').onchange = function () { put(+this.value || 15); };
    $('#xf').onchange = function () { X.fps = +this.value; set(snap(get())); paint(); }; paint(); return paint;
  }

  /* Nội dung: chữ hoặc hình của người dùng. Hình chỉ nằm trong bộ nhớ trang, không gửi đi đâu */
  var pics = 0, lastPic = null;
  function loadImg(file, cb) {
    if (!file || !/^image\//.test(file.type)) return toast('File này không phải hình. Hãy chọn PNG, JPG hoặc WebP.');
    var im = new Image(), u = URL.createObjectURL(file);
    im.onerror = function () { URL.revokeObjectURL(u); toast('Không đọc được hình này. Thử lưu lại thành PNG.'); };
    im.onload = function () {
      var W = im.naturalWidth || 1000, H = im.naturalHeight || 1000, k = Math.min(1, 2400 / Math.max(W, H)), a = cvs(Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k))), g = a.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, 0, 0, a.width, a.height); URL.revokeObjectURL(u);
      var d = g.getImageData(0, 0, a.width, a.height).data, x0 = a.width, y0 = a.height, x1 = -1, y1 = -1, solid = true, x, y, p = 3;
      for (y = 0; y < a.height; y++) for (x = 0; x < a.width; x++, p += 4) { if (d[p] < 250) solid = false; if (d[p] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < 0) return toast('Hình này trong suốt hoàn toàn.');
      var w = x1 - x0 + 1, h = y1 - y0 + 1, q = Math.min(1, 1200 / Math.max(w, h)), c = cvs(Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q))); c.getContext('2d').drawImage(a, x0, y0, w, h, 0, 0, c.width, c.height);
      var url = solid ? c.toDataURL('image/jpeg', .92) : c.toDataURL('image/png');
      lastPic = { id: ++pics, name: file.name.replace(/\.[^.]*$/, ''), ext: solid ? 'jpg' : 'png', w: c.width, h: c.height, cv: c, url: url, data: url.slice(url.indexOf(',') + 1) }; cb(lastPic); touch();
      if (solid) toast('Hình không có nền trong suốt nên hiệu ứng chạy theo cả khung chữ nhật.');
    };
    im.src = u;
  }
  function cvs(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function cnUI(f, s) {
    if (!f.txt) return ''; var L = (f.mau ? [['', 'Mẫu']] : []).concat([['text', 'Chữ']], f.noimg ? [] : [['img', 'Hình']]), k = s.src || '', m = s.img;
    return '<div class="f w"><span>Nội dung</span><div class="seg" role="group" aria-label="Nội dung">' + L.map(function (a) { return '<button type="button" data-src="' + a[0] + '" aria-pressed="' + (a[0] === k || f.noimg) + '">' + a[1] + '</button>'; }).join('') + '</div></div>' +
      (k === 'text' || f.noimg ? '<label class="f w"><span>' + (f.gold === 'num' ? 'Số tiền thắng' : 'Thay chữ') + '</span><input type="text" class="ctx" maxlength="24" value="' + esc(s.text) + '"></label>' :
        k === 'img' ? '<div class="f w"><span>Thay hình</span><div class="pic">' + (m ? '<img src="' + m.url + '" alt=""><span title="' + esc(m.name) + '">' + esc(m.name) + '</span><button type="button" class="ib" data-rm aria-label="Bỏ hình" title="Bỏ hình">✕</button>' : '') + '<label class="btn sm">' + (m ? 'Đổi' : 'Chọn hình') + '<input type="file" accept="image/*"></label></div></div><p class="note">' + (m ? 'Hình được gói sẵn trong file .jsx.' : 'PNG nền trong suốt là đẹp nhất. Có thể thả hình thẳng vào khung xem. Chưa chọn hình thì file .jsx lấy layer đang chọn trong AE.') + '</p>' : '') +
      (f.gold === 'num' ? '<p class="note">Tối đa 7 chữ số, dấu phẩy tự chèn. Trong AE sửa số ở Source Text của các lớp chữ trong comp "So tien".</p>' : f.noimg ? '<p class="note">Hiệu ứng này chạy theo nét chữ nên không nhận hình. Muốn viền sáng quanh hình thì dùng <a href="#/fx/vegas">' + byId.vegas.n + '</a> hoặc <a href="#/fx/neon">' + byId.neon.n + '</a>.</p>' : '');
  }
  function bindCn(root, f, s, cb) {
    function re(q) { root.innerHTML = cnUI(f, s); on(); var e = q && $(q, root); if (e) e.focus(); touch(); if (cb) cb(); }
    function on() {
      $$('[data-src]', root).forEach(function (b) { b.onclick = function () { s.src = b.dataset.src; if (s.src === 'img' && !s.img) s.img = lastPic; re('[data-src="' + s.src + '"]'); }; });
      var t = $('.ctx', root), i = $('input[type=file]', root), r = $('[data-rm]', root);
      if (t) t.oninput = function () { s.text = this.value; if (cb) cb(); }; if (i) i.onchange = function () { load(this.files[0]); this.value = ''; }; if (r) r.onclick = function () { s.img = null; re('input[type=file]'); };
    }
    function load(file) { loadImg(file, function (m) { s.img = m; s.src = 'img'; if (root.isConnected) re(); }); }
    if (root) on(); return load;
  }
  function dropImg(el, get) {
    function has(e) { return e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') >= 0; }
    el.ondragover = function (e) { if (has(e)) { e.preventDefault(); el.classList.add('hot'); } }; el.ondragleave = function () { el.classList.remove('hot'); };
    el.ondrop = function (e) { if (!has(e)) return; e.preventDefault(); el.classList.remove('hot'); var go = get(); if (go) go(e.dataTransfer.files[0]); };
  }
  var FM = { op: function (v) { return v + '%'; }, scale: function (v) { return v + '%'; }, rot: function (v) { return v + '°'; } };
  function bind(root, obj, cb) {
    $$('[data-k]', root).forEach(function (i) {
      i.addEventListener('input', function () { var k = i.dataset.k; obj[k] = i.type === 'range' ? +i.value : i.value; if (i.type === 'range') i.nextElementSibling.textContent = (FM[k] || String)(+i.value); if (cb) cb(k); });
    });
  }
  function exportUI(full, matte) {
    return '<section><h2>Xuất ra After Effects</h2><label class="f w"><span>Kích thước</span>' + sel('xs', [['1920x1080', '1920 × 1080'], ['1080x1920', '1080 × 1920 (dọc)'], ['1080x1080', '1080 × 1080'], ['3840x2160', '3840 × 2160']], X.size) + '</label>' +
      (full ? '<p class="note">' + full + '</p>' : '<label class="f w"><span>Nền đen</span>' + sel('xb', [['unmult', 'Khử thành trong suốt'], ['add', 'Để blend Add'], ['screen', 'Để blend Screen'], ['none', 'Giữ nền đen' + (matte ? ' (Luma Matte)' : '')]], X.black) + '</label>') +
      '<label class="chk"><input type="checkbox" id="xi"' + (X.insert ? ' checked' : '') + '>Chèn vào comp đang mở</label><div class="acts"><button class="btn pri" id="dl">Tải file .jsx</button><button class="btn" id="cp">Chép mã</button></div></section>';
  }
  function bindExport(get, name) {
    $('#xs').onchange = function () { X.size = this.value; }; if ($('#xb')) $('#xb').onchange = function () { X.black = this.value; }; $('#xi').onchange = function () { X.insert = this.checked; };
    $('#dl').onclick = function () { var s = get(); if (s) save(Exporter.file(name()), s); }; $('#cp').onclick = function () { var s = get(); if (s) copy(s.replace(/^\ufeff/, '')); };
  }
  function vbar(bg, bl) { return '<div class="vbar"><button class="btn sm" id="pp"></button><span class="time" id="tm"></span><label>Nền ' + sel('bg', BGS, bg) + '</label>' + (bl ? '<label>Cách ghép ' + sel('bl', BLS, bl) + '</label>' : '') + '</div>'; }
  function rd(t, D) { return 'frame ' + (fr(t) + 1) + '/' + fr(D) + ' · ' + t.toFixed(2) + 's'; }
  /* Phím cách = dừng / chạy ở mọi trang, trừ lúc đang gõ chữ. Ai đi bằng phím Tab thì phím cách vẫn bấm nút như thường */
  var playL = null, tabbed = false;
  addEventListener('pointerdown', function () { tabbed = false; }, true);
  function space(e) {
    if (e.key === 'Tab') tabbed = true;
    if (e.code !== 'Space' || e.ctrlKey || e.altKey || e.metaKey) return;
    var t = e.target; if (t.closest && t.closest('textarea,select,[contenteditable],input:not([type=range]):not([type=color]):not([type=radio]):not([type=checkbox])')) return;
    if (tabbed && t.closest && t.closest('button,a,input,label,summary') && t.id !== 'pp') return;
    e.preventDefault(); if (e.type === 'keyup' || e.repeat) return;
    clock.play = !clock.play; if (playL && $('#pp')) playL(); else toast(clock.play ? 'Đang chạy' : 'Đã dừng, bấm phím cách để chạy tiếp');
  }
  addEventListener('keydown', space, true); addEventListener('keyup', space, true);
  function bindPlay() { var b = $('#pp'); b.title = 'Phím cách'; playL = l; function l() { b.innerHTML = (clock.play ? 'Dừng' : 'Chạy') + ' <kbd>Space</kbd>'; } b.onclick = function () { clock.play = !clock.play; l(); }; l(); return l; }

  /* ---------- chi tiết ---------- */
  function pageFx(id) {
    var f = byId[id]; if (!f) return pageLib();
    var s = states[id] = states[id] || defs(f); s.D = snap(s.D); var step = 0, bg = f.alpha ? 'checker' : 'black', bl = 'unmult', col = tagBy[f.tags[0]][2];
    app.innerHTML = '<div class="work"><div class="stage"><div class="head"><h1>' + f.n + '</h1><div class="tags">' + f.tags.map(function (t) { return '<a href="#/" data-t="' + t + '">' + sw(t) + tagBy[t][1] + '</a>'; }).join('') + '</div></div><p>' + f.d + '</p>' + (f.need ? '<p class="need">File .jsx này cần plugin <b>' + f.need + '</b> cài sẵn trong AE. <a href="#/plug/' + slug(f.need) + '">Cách dùng plugin</a>' + (byId[f.alt] ? '. Chưa có plugin thì dùng <a href="#/fx/' + f.alt + '">' + byId[f.alt].n + '</a>, dựng bằng effect có sẵn' : '') + '.</p>' : '') +
      '<div class="view"><canvas id="cv" width="960" height="540" role="img" aria-label="Xem trước ' + f.n + '"></canvas></div>' + vbar(bg, f.alpha || f.full ? '' : bl) +
      '<div class="tlw"><div class="tl"><div class="ruler"><span>Các lớp dựng, bấm để xem từng bước</span><div class="rt" id="rt"></div></div>' + f.st.map(function (r, i) { return '<button class="lay" data-s="' + (i + 1) + '"><span class="nm">' + (i + 1) + '. ' + r[0] + '<small>' + r[1] + '</small></span><span class="bk" style="--c:' + col + '"><span></span></span></button>'; }).join('') +
      '<div class="lay" style="cursor:default"><span class="nm">Loop<small id="ln2"></small></span><span class="bk lp" id="lp"></span></div></div><div class="ph"><i id="ph"></i></div></div><p class="note">' + f.ln + '</p>' +
      '<details style="margin-top:18px"><summary>Xem mã dựng của riêng hiệu ứng này</summary><pre>' + esc(f.ae.toString().replace(/^ {2}/gm, '')) + '</pre></details></div>' +
      '<aside class="ctl"><section id="par"><h2>Thông số</h2>' + slider('sp', 'Tốc độ', s.sp, .25, 3, .05) + slider('sc', 'Cỡ', s.sc, .4, 2.5, .05) + slider('am', 'Cường độ', s.am, .3, 2, .05) + slider('sd', 'Seed', s.sd, 1, 50, 1) + timeUI(s.D) +
      '<div class="f w"><span>Màu</span><div class="cols"><input type="color" data-k="c1" value="' + s.c1 + '" aria-label="Màu chính">' + (f.matte || id === 'speed' ? '' : '<input type="color" data-k="c2" value="' + s.c2 + '" aria-label="Màu sáng">') + '<button class="btn sm" id="rs">Về mặc định</button></div></div>' +
      '<div id="cn">' + cnUI(f, s) + '</div></section>' +
      '<section><h2>Kiểu loop</h2><div class="loops">' + LOOPS.filter(function (m) { return m !== 'saber' || can(f, m); }).map(function (m) { var no = !can(f, m); return '<label' + (no ? ' class="no"' : '') + '><input type="radio" name="lo" value="' + m + '"' + (s.loop === m ? ' checked' : '') + (no ? ' disabled' : '') + '><span>' + LOOPN[m][0] + (m === best(f) ? ' (hợp nhất)' : '') + '<small>' + (no ? 'Hiệu ứng này trôi hoặc sinh hạt nên không dùng được' : LOOPN[m][1]) + '</small></span></label>'; }).join('') + '</div><p class="note" id="sm"></p></section>' +
      exportUI(f.full ? 'Hiệu ứng này phủ kín khung nên không cần khử đen.' : f.alpha ? 'Hiệu ứng này trong suốt sẵn, không cần khử đen.' : '', f.matte) +
      '<section><a class="btn" href="#/mix" id="tm2">Thêm vào bàn trộn</a></section></aside></div>';
    var cv = $('#cv');
    function draw(t) { Engine.render(cv, f, Object.assign({}, s, { t: t, step: step, bg: bg, blend: bl })); }
    view(cv, draw, [f]);
    function meta() {
      var r = '', N = fr(s.D), n = N <= 60 ? 4 : 6; for (var i = 0; i < n; i++) { var q = Math.round(N * i / n); r += '<i style="left:' + q / N * 100 + '%">' + q + 'f</i>'; } $('#rt').innerHTML = r;
      var xp = Math.min(50, 200 / s.D), b = function (l, w, c, t) { return '<span style="left:' + l + '%;width:' + w + '%;background:' + c + '">' + t + '</span>'; };
      $('#lp').innerHTML = s.loop === 'echo' ? b(0, 100, 'linear-gradient(90deg,#4448,' + col + ')', '') + b(0, 100, 'linear-gradient(90deg,#fffc,#fff0)', 'bản echo') : s.loop === 'saber' ? b(0, 100, col, '') + b(0, xp, 'linear-gradient(90deg,#fff,#fff0)', 'nhiễu') : s.loop === 'cross' ? b(0, 100, col, '') + b(0, xp, 'linear-gradient(90deg,#fff,#fff0)', 'đoạn dư') : s.loop === 'pingpong' ? b(0, 50, 'linear-gradient(90deg,#4448,' + col + ')', 'tới') + b(50, 50, 'linear-gradient(270deg,#4448,' + col + ')', 'lùi') : s.loop === 'native' ? b(0, 100, col, 'cycle trọn vòng') : b(0, 98, '#8a8d95', 'một lượt') + b(98, 2, '#ff6a5a', '');
      $('#ln2').textContent = LOOPN[s.loop][0]; clearTimeout(meta.k); meta.k = setTimeout(function () { if ($('#sm') && cv.isConnected) { var m = seam(f, s); $('#sm').textContent = m.t; } }, 250);
    }
    function steps() { $$('button.lay').forEach(function (b) { var n = +b.dataset.s; b.setAttribute('aria-pressed', n === step); b.classList.toggle('off', step > 0 && n > step); }); }
    $$('button.lay').forEach(function (b) { b.onclick = function () { var n = +b.dataset.s; step = n === step || n === f.st.length ? 0 : n; steps(); }; });
    $('.head .tags').onclick = function (e) { var a = e.target.closest('a'); if (a) { lib.tag = a.dataset.t; lib.q = ''; } };
    bind($('#par'), s, meta); bindTime(function () { return s.D; }, function (d) { s.D = d; meta(); }); var pic = bindCn($('#cn'), f, s, meta);
    dropImg($('.view'), function () { if (f.txt && !f.noimg) return pic; toast('Hiệu ứng này không nhận hình.'); }); $('#rs').onclick = function () { delete states[id]; clean(); pageFx(id); };
    $$('[name=lo]').forEach(function (r) { r.onchange = function () { s.loop = r.value; meta(); }; });
    $('#bg').onchange = function () { bg = this.value; }; if ($('#bl')) $('#bl').onchange = function () { bl = this.value; if (bg === 'black') { bg = 'scene'; $('#bg').value = bg; } };
    var pl = bindPlay(), rt = $('#rt'); function scrub(e) { var r = rt.getBoundingClientRect(); clock.t = Math.max(0, Math.min(.9999, (e.clientX - r.left) / r.width)) * s.D; }
    rt.onpointerdown = function (e) { rt.setPointerCapture(e.pointerId); clock.play = false; pl(); scrub(e); }; rt.onpointermove = function (e) { if (e.buttons) scrub(e); };
    tick = function (t) { t = t % s.D; $('#ph').style.left = t / s.D * 100 + '%'; $('#tm').textContent = rd(t, s.D); };
    bindExport(function () { return jsx1(f, s); }, function () { return f.n; });
    $('#tm2').onclick = function () { put(f, Object.assign({}, s)); };
    meta(); steps();
  }

  /* so vết nối với chuyển động bình thường giữa 2 frame */
  function seam(f, s) {
    var d = 1 / X.fps, D = s.D, j = Engine.diff(f, s, D - d, 0), n = 0, m = 0, i, x; for (i = 1; i <= 20; i++) { x = Engine.diff(f, s, D * i / 21, D * i / 21 + d); n += x / 20; m = Math.max(m, x); }
    m = Math.max(m, Engine.diff(f, s, D - 2 * d, D - d), Engine.diff(f, s, 0, d)); // hai bước ngay cạnh điểm nối
    var ok = j <= Math.max(m * 1.4, n * 1.7, .6), r = j / Math.max(n, .05);
    if (f.hit && s.loop === 'native' && !ok) return { ok: true, j: j, n: n, t: 'Cú nổ bắt đầu ngay ở frame đầu của mỗi vòng. Đây là nhịp của hiệu ứng, không phải lỗi loop.' };
    return { ok: ok, j: j, n: n, t: ok ? (s.loop === 'none' ? 'Không có loop. Hiệu ứng này vốn nhấp nháy hoặc chạy nhanh nên cú nhảy khó thấy.' : 'Đo trên preview: điểm nối khít, không giật.') : 'Đo trên preview: điểm nối nhảy mạnh gấp ' + (r > 99 ? 'hơn 99' : r.toFixed(1)) + ' lần chuyển động thường, sẽ thấy giật.' };
  }
  window.__seam = seam; window.__defs = defs;

  /* ---------- trộn ---------- */
  function layer(f, s, o) { return Object.assign({ fx: f, s: s, blend: f.alpha ? 'NORMAL' : 'ADD', op: 100, scale: 100, rot: 0, x: 0, y: 0, off: false }, o || {}); }
  function getMix() { return mix = mix || { name: 'Bản trộn', D: 4, bg: 'black', sel: -1, items: [] }; }
  function put(f, s, at, o) { var m = getMix(); if (!m.items.length) m.D = s.D; if (at === undefined) at = m.items.length; m.items.splice(at, 0, layer(f, s, o)); m.sel = at; }
  /* kéo thả bằng pointer: chuột, bút, tay đều dùng được. kind: 'add' (từ thư viện) hoặc 'move' (đổi thứ tự lớp) */
  function drag(e, el, name, img, over, drop) {
    if (e.button) return; var x0 = e.clientX, y0 = e.clientY, on = false, gh = null;
    function mv(v) {
      if (!on) { if (Math.abs(v.clientX - x0) + Math.abs(v.clientY - y0) < 7) return; on = true; gh = document.createElement('div'); gh.className = 'ghost'; if (img) { var c = document.createElement('canvas'); c.width = 160; c.height = 90; c.getContext('2d').drawImage(img, 0, 0, 160, 90); gh.appendChild(c); } gh.appendChild(document.createTextNode(name)); document.body.appendChild(gh); document.body.classList.add('drg'); }
      gh.style.transform = 'translate(' + (v.clientX + 10) + 'px,' + (v.clientY + 8) + 'px)'; over(v.clientX, v.clientY); v.preventDefault();
    }
    function end(v) {
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); removeEventListener('keydown', esc1); if (!on) return;
      gh.remove(); document.body.classList.remove('drg'); over(-1, -1); drag.t = Date.now(); if (v.type === 'pointerup') drop(v.clientX, v.clientY);
    }
    function esc1(k) { if (k.key === 'Escape') end(k); }
    el.setPointerCapture(e.pointerId); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); addEventListener('keydown', esc1);
  }
  function inside(el, x, y) { var r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  function pageMix() {
    getMix(); mix.D = snap(mix.D); var q = '', tg = '';
    app.innerHTML = '<div class="work mixw"><aside class="mlib"><h2>Thư viện</h2><div class="mf"><input type="search" id="mq" placeholder="Tìm hiệu ứng" aria-label="Tìm hiệu ứng">' + sel('mt0', [['', 'Tất cả']].concat(TAGS.map(function (t) { return [t[0], t[1]]; })), '') + '</div><div class="mi" id="mi"></div></aside>' +
      '<div class="stage"><div class="head"><h1>Trộn nhiều hiệu ứng thành một</h1></div><p>Kéo hiệu ứng từ thư viện thả vào khung hình hoặc danh sách lớp. Bấm vào hiệu ứng cũng thêm được. Kéo trên khung hình để dời lớp đang chọn.</p><div class="view" id="mw"><canvas id="mv" width="960" height="540" role="img" aria-label="Xem trước bản trộn"></canvas><div class="drop" id="me">Thả hiệu ứng vào đây</div></div>' + vbar(mix.bg) +
      '<h2 style="margin-top:32px">Mẹo ghép cho đẹp</h2><ol class="how"><li><b>Chọn một lớp chính.</b> Các lớp còn lại để opacity 30–70% hoặc nhỏ hơn, nếu không hình sẽ cháy trắng.</li><li><b>Mỗi lớp một nhiệm vụ.</b> Ví dụ Big Win: tia xoay làm nền, vòng sáng nổ, xu phun, rồi tới chữ và light sweep trên cùng.</li><li><b>Chung bảng màu.</b> Lớp nền dùng màu tối hơn cùng tông, lớp trên cùng dùng màu sáng.</li><li><b>Chung thời gian loop.</b> Mọi lớp phải lặp trong cùng D giây, bàn trộn tự lo việc này.</li><li><b>Khử đen sau cùng.</b> Khử từng lớp rồi mới ghép sẽ làm quầng sáng bị viền xám.</li></ol></div>' +
      '<aside class="ctl"><section><label class="f w"><span>Tên</span><input type="text" id="mn" maxlength="40"></label>' + timeUI(mix.D) + '</section><section><h2>Các lớp (trên cùng nằm trước)</h2><div class="mxl" id="ml"></div></section>' + exportUI('') + '</aside></div>';
    var cv = $('#mv'), v = view(cv, function (t) { Engine.mix(cv, mix.items, { t: t, D: mix.D, bg: mix.bg }); }), box = $('#ml');
    function lib2() {
      views.filter(function (w) { return w.lib; }).forEach(function (w) { io.unobserve(w.cv); }); views = views.filter(function (w) { return !w.lib; });
      var k = norm(q.trim()), l = FXS.filter(function (f) { return (!tg || f.tags.indexOf(tg) >= 0) && (!k || norm(f.n + ' ' + f.id + ' ' + f.tags.map(function (t) { return tagBy[t][1]; }).join(' ')).indexOf(k) >= 0); });
      $('#mi').innerHTML = l.map(function (f) { return '<button data-id="' + f.id + '" title="Kéo thả hoặc bấm để thêm"><canvas width="160" height="90"></canvas><span>' + f.n + '</span></button>'; }).join('') || '<p class="dim">Không có hiệu ứng nào khớp.</p>';
      $$('#mi canvas').forEach(function (c) { var f = byId[c.parentNode.dataset.id], s = defs(f), w = view(c, function (t) { s.t = still ? s.D * .4 : t; Engine.render(c, f, s); }, [f]); w.small = w.lib = true; });
    }
    function list() {
      v.fx = mix.items.map(function (i) { return i.fx; }); $('#mn').value = mix.name; time(); $('#bg').value = mix.bg; $('#me').hidden = !!mix.items.length;
      box.innerHTML = mix.items.map(function (it, i) {
        var on = i === mix.sel, s = it.s; return '<div class="ml' + (on ? ' sel' : '') + '" data-i="' + i + '"><div class="t"><span class="gr" title="Kéo để đổi thứ tự" aria-hidden="true"></span><button class="n" data-a="sel" aria-expanded="' + on + '">' + it.fx.n + '</button><button class="ib" data-a="eye" aria-pressed="' + !it.off + '" aria-label="Bật tắt lớp" title="Bật tắt lớp">' + (it.off ? '○' : '●') + '</button><button class="ib" data-a="up" aria-label="Đưa lên" title="Đưa lên"' + (i === mix.items.length - 1 ? ' disabled' : '') + '>↑</button><button class="ib" data-a="dn" aria-label="Đưa xuống" title="Đưa xuống"' + (i ? '' : ' disabled') + '>↓</button><button class="ib" data-a="rm" aria-label="Xóa lớp" title="Xóa lớp">✕</button></div>' +
          (on ? '<div class="b"><label class="f w"><span>Blend</span>' + sel('mbl', [['ADD', 'Add'], ['SCREEN', 'Screen'], ['NORMAL', 'Normal'], ['MULTIPLY', 'Multiply']], it.blend) + '</label><label class="f w"><span>Loop</span>' + sel('mlo', LOOPS.filter(function (m) { return can(it.fx, m); }).map(function (m) { return [m, LOOPN[m][0]]; }), s.loop) + '</label><div id="g1">' + slider('op', 'Opacity', it.op, 0, 100, 1, FM.op) + slider('scale', 'Scale', it.scale, 10, 250, 1, FM.scale) + slider('rot', 'Xoay', it.rot, -180, 180, 1, FM.rot) + slider('x', 'X', it.x, -.9, .9, .01) + slider('y', 'Y', it.y, -.5, .5, .01) + '</div><div id="g2">' + slider('sp', 'Tốc độ', s.sp, .25, 3, .05) + slider('sc', 'Cỡ chi tiết', s.sc, .4, 2.5, .05) + slider('am', 'Cường độ', s.am, .3, 2, .05) + slider('sd', 'Seed', s.sd, 1, 50, 1) + '<div class="f w"><span>Màu</span><div class="cols"><input type="color" data-k="c1" value="' + s.c1 + '" aria-label="Màu chính"><input type="color" data-k="c2" value="' + s.c2 + '" aria-label="Màu sáng"></div></div>' + '</div><div id="cn">' + cnUI(it.fx, s) + '</div>' + (it.fx.txt && mix.items.filter(function (k) { return k.fx.txt; }).length > 1 ? '<button class="btn sm" id="ca">Dùng nội dung này cho mọi lớp</button>' : '') + '</div>' : '') + '</div>';
      }).reverse().join('') || '<p class="drop in">Chưa có lớp nào. Kéo hiệu ứng từ thư viện thả vào đây.</p>';
      var it = mix.items[mix.sel]; if (it) { bind($('#g1'), it); bind($('#g2'), it.s); $('#mbl').onchange = function () { it.blend = this.value; }; $('#mlo').onchange = function () { it.s.loop = this.value; }; if (it.fx.txt) bindCn($('#cn'), it.fx, it.s);
        if ($('#ca')) $('#ca').onclick = function () { mix.items.forEach(function (k) { if (k.fx.txt) { k.s.text = it.s.text; k.s.img = it.s.img; if (it.s.src) k.s.src = it.s.src; } }); toast('Đã đổi nội dung mọi lớp'); }; }
      mix.items.forEach(function (k) { k.s.text = k.s.text || 'AE FX'; });
    }
    /* vị trí chèn trong danh sách (hiện ngược: hàng đầu là lớp trên cùng) */
    function slot(x, y) { if (!inside(box, x, y)) return -1; var a = $$('.ml', box), i; for (i = 0; i < a.length; i++) { var r = a[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return a.length - i; } return 0; }
    function hint(x, y, addToo) { var n = slot(x, y), a = $$('.ml', box); a.forEach(function (d) { var i = +d.dataset.i; d.classList.toggle('bt', n === i + 1); d.classList.toggle('bb', n === 0 && i === 0); }); box.classList.toggle('hot', addToo && n >= 0); $('#mw').classList.toggle('hot', addToo && inside(cv, x, y)); }
    function add(id, at, o) { var f = byId[id], s = defs(f); var t = mix.items.filter(function (k) { return k.fx.txt; })[0]; if (t && f.txt) { s.text = t.s.text; s.img = t.s.img; if (!f.mau || t.s.src === 'img') s.src = t.s.src || 'text'; } put(f, s, at, o); list(); toast('Đã thêm ' + f.n); }
    var mi = $('#mi');
    mi.onpointerdown = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      drag(e, b, byId[b.dataset.id].n, $('canvas', b), function (x, y) { hint(x, y, true); }, function (x, y) {
        var n = slot(x, y); if (n >= 0) return add(b.dataset.id, n); if (!inside(cv, x, y)) return;
        var f = byId[b.dataset.id], r = cv.getBoundingClientRect(), h = Math.min(r.height, r.width * 9 / 16), px = (x - r.left - r.width / 2) / h, py = -(y - r.top - r.height / 2) / h, c = f.full || f.id === 'confetti' || f.tags.indexOf('amb') >= 0 || Math.sqrt(px * px + py * py) < .15;
        add(b.dataset.id, undefined, c ? {} : { x: Math.round(Math.max(-.9, Math.min(.9, px)) * 100) / 100, y: Math.round(Math.max(-.5, Math.min(.5, py)) * 100) / 100 });
      });
    };
    mi.onclick = function (e) { var b = e.target.closest('button'); if (b && Date.now() - (drag.t || 0) > 250) add(b.dataset.id); };
    $('#mq').oninput = function () { q = this.value; lib2(); }; $('#mt0').onchange = function () { tg = this.value; lib2(); };
    box.onpointerdown = function (e) {
      if (!e.target.closest('.gr')) return; e.preventDefault(); var i = +e.target.closest('.ml').dataset.i;
      drag(e, e.target, mix.items[i].fx.n, null, function (x, y) { hint(x, y, false); }, function (x, y) { var n = slot(x, y); if (n < 0) return; var it = mix.items.splice(i, 1)[0]; if (n > i) n--; mix.items.splice(n, 0, it); mix.sel = n; list(); });
    };
    box.onclick = function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; var i = +b.closest('.ml').dataset.i, a = b.dataset.a, m = mix.items, t;
      if (a === 'sel') mix.sel = mix.sel === i ? -1 : i; else if (a === 'eye') m[i].off = !m[i].off; else if (a === 'rm') { m.splice(i, 1); mix.sel = Math.min(mix.sel, m.length - 1); } else { var j = a === 'up' ? i + 1 : i - 1; t = m[i]; m[i] = m[j]; m[j] = t; mix.sel = j; } list();
    };
    $('#mn').oninput = function () { mix.name = this.value; }; $('#bg').onchange = function () { mix.bg = this.value; };
    var g = null; cv.onpointerdown = function (e) { var it = mix.items[mix.sel]; if (!it) return; cv.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY, ox: it.x, oy: it.y, it: it }; };
    cv.onpointermove = function (e) { if (!g) return; var h = Math.min(cv.clientHeight, cv.clientWidth * 9 / 16), r = function (n, k) { return Math.round(Math.max(-k, Math.min(k, n)) * 100) / 100; }; g.it.x = r(g.ox + (e.clientX - g.x) / h, .9); g.it.y = r(g.oy - (e.clientY - g.y) / h, .5); ['x', 'y'].forEach(function (k) { var i = $('#g1 [data-k=' + k + ']'); if (i) { i.value = g.it[k]; i.nextElementSibling.textContent = g.it[k]; } }); };
    cv.onpointerup = cv.onpointercancel = function () { g = null; };
    tick = function (t) { $('#tm').textContent = rd(t % mix.D, mix.D); };
    var time = bindTime(function () { return mix.D; }, function (d) { mix.D = d; });
    dropImg($('#mw'), function () { var it = mix.items[mix.sel]; if (it && it.fx.txt && !it.fx.noimg) return function (file) { loadImg(file, function (m) { it.s.img = m; it.s.src = 'img'; if (cv.isConnected) list(); }); }; toast('Chọn một lớp nhận được chữ hoặc hình trước, rồi thả hình vào.'); });
    bindPlay(); bindExport(function () { var a = mix.items.filter(function (i) { return !i.off; }); if (!a.length) { toast('Cần ít nhất một lớp đang bật'); return null; } return Exporter.job(mix.name || 'Ban tron', a, xo(), mix.D); }, function () { return mix.name || 'Ban tron'; });
    list(); lib2();
  }

  /* ---------- cách loop ---------- */
  function pageLoop() {
    var cur = 'fire', M = ['none', 'native', 'cross', 'echo', 'saber', 'pingpong'];
    var T = { none: ['Chưa loop', 'Hết D giây là nhảy về đầu. Frame cuối khác frame đầu nên mắt thấy giật.', ''],
      native: ['Loop gốc', 'Bật Cycle Evolution trong effect, cho Evolution quay đúng số vòng nguyên. Sạch nhất, không tốn thêm layer. Không dùng được khi noise bị trôi hoặc có hạt.', 'Evolution:  time*360*n/D\nCycle Evolution:  On\nCycle (in Revolutions):  n'],
      cross: ['Crossfade', 'Render dư thêm X giây, cắt đoạn dư đặt lên đầu rồi cho mờ dần. Dùng được cho mọi thứ: lửa, khói, hạt, cả footage quay thật.', 'Layer dưới:  0 → D\nLayer trên:  start = -D, 0 → X\nOpacity trên:  100 → 0 trong X giây'],
      echo: ['Loop Echo', 'Dựng dài gấp đôi, cho sáng dần tới giữa rồi tắt dần, sau đó Echo cộng thêm bản cách đúng D giây. Hai nửa luôn bù nhau đủ 100% nên không có chỗ nào thấy vết nối. Rất hợp lửa, khói, hạt bay đều.', 'Comp dài 2D, Opacity:  0 → 100 (tại D) → 0\nEffect > Time > Echo\n  Echo Time:  -D\n  Number Of Echoes:  1\n  Decay:  1\n  Echo Operator:  Add\nĐặt layer bắt đầu ở -D, xuất 0 → D'],
      saber: ['Loop Saber', 'Dành cho Saber chạy theo mask kín. Mask Evolution quay tròn vòng thì đầu nối đuôi. Nhiễu của Saber không có nút Cycle nên phải hòa hai đầu bằng một đoạn dư ngắn.', 'Mask Evolution:  time*360*n/D\n// có Glow hoặc Core Distortion thì thêm:\nbản sao:  start = -D, 0 → X\nOpacity:  100 → 0 trong X giây'],
      pingpong: ['Ping-pong', 'Chạy tới nửa đường rồi chạy lùi. Dễ nhất nhưng lộ khi vật có hướng: lửa sẽ tụt xuống, mưa bay ngược lên.', 't = time % D;\nt < D/2 ? t : D - t\n// hoặc: loopOut("pingpong"),\n// dời key cuối lùi 1 frame rồi kéo dài layer'] };
    var SV = { none: '<rect width="98" height="34" fill="#6b7080"/><rect x="98" width="2" height="34" fill="#ff6a5a"/>', native: '<rect width="100" height="34" fill="#3d7fc4"/><path d="M0 17Q12.5-6 25 17T50 17T75 17T100 17" fill="none" stroke="#cfe5ff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>', cross: '<rect y="18" width="100" height="12" fill="#3d7fc4"/><path d="M0 4H34L0 16Z" fill="#e5a26a"/>', echo: '<path d="M0 34L100 2V34Z" fill="#3d7fc4"/><path d="M0 2L100 34H0Z" fill="#e5a26a" opacity=".75"/>', saber: '<rect y="4" width="100" height="9" fill="#3d7fc4"/><path d="M0 4L100 13" stroke="#cfe5ff" stroke-width="1.5" vector-effect="non-scaling-stroke"/><rect y="20" width="100" height="10" fill="#3d7fc4"/><path d="M0 18H30L0 30Z" fill="#e5a26a"/>', pingpong: '<path d="M0 34L50 2L100 34Z" fill="#3d7fc4"/>' };
    app.innerHTML = '<div class="doc"><h1>Làm một hiệu ứng lặp không thấy vết nối</h1><p>Loop khít khi frame ngay sau frame cuối giống hệt frame đầu. Dưới đây là cùng một hiệu ứng chạy theo từng cách, vết nối được đo ngay trên hình. Riêng ô Loop Saber luôn dùng hiệu ứng Saber.</p><div class="pick"><label>Hiệu ứng ' + fxSel('le', cur) + '</label></div><div class="cmp">' + M.map(function (m) { return '<div data-m="' + m + '"><canvas width="480" height="270"></canvas><div class="track"><svg viewBox="0 0 100 34" preserveAspectRatio="none">' + SV[m] + '</svg><i></i></div><p class="seam"></p><h3>' + T[m][0] + '</h3><p>' + T[m][1] + '</p>' + (T[m][2] ? '<pre>' + T[m][2] + '</pre>' : '') + '</div>'; }).join('') + '</div>' +
      '<h2>Chọn cách nào</h2><div class="scroll"><table><tr><th>Hiệu ứng của bạn</th><th>Dùng</th><th>Lý do</th></tr><tr><td>Noise đổi hình tại chỗ: sương, vân nước, plasma, điện</td><td>Loop gốc</td><td>Evolution có sẵn chu kỳ</td></tr><tr><td>Vật xoay, xu lật, reel cuộn, khung chạy viền</td><td>Loop gốc</td><td>Quay số vòng nguyên hoặc trượt số ô nguyên</td></tr><tr><td>Giật ngẫu nhiên: sét, neon, lấp lánh</td><td>Loop gốc</td><td>Ngẫu nhiên theo <code>time % D</code> thì dãy số tự lặp</td></tr><tr><td>Trôi một hướng: lửa, khói, hào quang</td><td>Echo hoặc Crossfade</td><td>Noise trôi không bao giờ về chỗ cũ. Echo đều hơn, Crossfade giữ nét hơn</td></tr><tr><td>Saber chạy quanh khung, vòng, chữ</td><td>Loop Saber</td><td>Mask Evolution khép tròn vòng, chỉ cần hòa phần nhiễu</td></tr><tr><td>Hạt: tàn lửa, bụi vàng</td><td>Crossfade + chạy đà</td><td>Phải cho hạt sinh ra vài giây trước frame 0</td></tr><tr><td>Footage quay sẵn</td><td>Crossfade</td><td>Panel có nút Loop crossfade và Loop Echo cho layer đang chọn</td></tr></table></div>' +
      '<h2>Expression hay dùng</h2><div class="cmp" style="margin-top:12px"><div><h3>Xoay khép kín (Rotation)</h3><pre>D = 4;  n = 1;\ntime * 360 * n / D</pre></div><div><h3>Trôi theo vòng tròn (Position)</h3><pre>D = 4;  r = 60;\nw = time * 2 * Math.PI / D;\nvalue + [Math.cos(w), Math.sin(w)] * r</pre></div><div><h3>Rung ngẫu nhiên có lặp</h3><pre>D = 2;  f = 12;\ns = Math.floor((time % D) * f);\nseedRandom(s, true);\nvalue + [random(-20,20), random(-20,20)]</pre></div><div><h3>Wiggle có lặp</h3><pre>D = 3;  f = 2;  a = 40;\nt = time % D;\nw1 = wiggle(f, a, 1, .5, t);\nw2 = wiggle(f, a, 1, .5, t - D);\nlinear(t, 0, D, w1, w2)</pre></div><div><h3>Lặp một pre-comp mãi (Time Remap)</h3><pre>(time - startTime) % D</pre></div><div><h3>Lặp keyframe</h3><pre>loopOut("cycle")</pre></div></div>' +
      '<h2>Lỗi hay gặp</h2><ol class="how"><li><b>Khựng đúng một frame.</b> Frame cuối trùng frame đầu nên bị lặp đôi. Comp dài D giây chỉ render tới D trừ 1 frame, không để keyframe cuối nằm trong vùng xuất.</li><li><b>Đã bật Cycle vẫn giật.</b> Evolution phải quay đúng số vòng ghi trong Cycle, và mọi effect có Evolution (noise, displace) đều phải bật.</li><li><b>Crossfade bị tối ở giữa.</b> Chỉ mờ lớp trên, lớp dưới giữ 100%. Mờ cả hai lớp sẽ hụt sáng.</li></ol></div>';
    var ss = {};
    function fxOf(m) { return byId[m === 'saber' && byId[cur].need !== 'Saber' ? 'saberframe' : cur]; }
    function set() { $$('.cmp [data-m]').forEach(function (d) { var m = d.dataset.m, f = fxOf(m), c = $('canvas', d), s = ss[m] = defs(f, { loop: m }), no = m === 'native' && !f.nat, e = $('.seam', d); c._v.fx = [f]; if (no) s.loop = 'native';
      setTimeout(function () { if (!c.isConnected) return; var r = seam(f, s); e.className = 'seam ' + (r.ok ? 'ok' : 'bad'); e.textContent = r.ok ? (m === 'none' ? 'Có nhảy nhưng khó thấy' : 'Điểm nối khít') : 'Giật: gấp ' + Math.min(99, r.j / Math.max(r.n, .05)).toFixed(1) + ' lần bình thường'; }, 60); }); }
    $$('.cmp [data-m]').forEach(function (d) { var c = $('canvas', d), m = d.dataset.m; view(c, function (t) { ss[m].t = t; Engine.render(c, fxOf(m), ss[m]); }); });
    tick = function (t) { $$('.track>i').forEach(function (i) { var D = fxOf(i.closest('[data-m]').dataset.m).D; i.style.left = (t % D) / D * 100 + '%'; }); };
    $('#le').onchange = function () { cur = this.value; set(); }; set();
  }

  /* ---------- khử đen ---------- */
  function pageBlack() {
    var cur = 'fire', bg = 'scene', s = defs(byId[cur]);
    var T = { normal: ['Chưa khử', 'Nền đen che hết cảnh phía sau.', 'Blending Mode: Normal'], screen: ['Screen', 'Nhanh, không cháy sáng. Hợp khói, sương, rò sáng. Trên nền sáng thì nhạt và gần như mất.', 'Blending Mode: Screen'], add: ['Add', 'Rực nhất. Hợp lửa, sét, tia năng lượng. Dễ cháy trắng khi chồng nhiều lớp.', 'Blending Mode: Add'], unmult: ['Unmult', 'Trong suốt thật: có alpha, đổ bóng được, xuất PNG hay ProRes 4444 được. Đây là cách file .jsx dùng mặc định.', '1. Channel > Channel Combiner\n   From: Max RGB   To: Alpha\n2. Channel > Remove Color Matting\n   Background Color: đen'], luma: ['Luma key', 'Lấy độ sáng làm alpha. Màu xanh dương và đỏ bị mỏng hơn vì mắt thấy chúng tối.', 'Channel > Shift Channels\nTake Alpha From: Luminance\n(hoặc Track Matte: Luma)'] };
    app.innerHTML = '<div class="doc"><h1>Khử nền đen</h1><p>Hiệu ứng ánh sáng luôn dựng trên nền đen. Có hai hướng: để nguyên đen rồi dùng blend mode, hoặc đổi đen thành trong suốt thật. Đổi nền để thấy khác biệt.</p><div class="pick"><label>Hiệu ứng ' + fxSel('be', cur, function (f) { return !f.alpha && !f.full; }) + '</label><label>Nền phía sau ' + sel('bb', BGS.slice(1), bg) + '</label></div><div class="cmp">' + BLS.map(function (b) { return '<div data-m="' + b[0] + '"><canvas width="480" height="270"></canvas><h3>' + T[b[0]][0] + '</h3><p>' + T[b[0]][1] + '</p><pre>' + T[b[0]][2] + '</pre></div>'; }).join('') + '</div>' +
      '<h2>Vì sao Unmult ra đúng màu</h2><p>Một điểm cam tối trên nền đen thật ra là cam sáng nhưng mờ. Unmult lấy kênh sáng nhất làm độ đục, rồi chia màu cho độ đục đó để trả lại màu gốc.</p><pre style="margin-top:12px;max-width:560px">alpha = max(R, G, B)\nmàu   = RGB / alpha\n\nVí dụ (0.5, 0.2, 0) → alpha 0.5, màu (1, 0.4, 0)</pre>' +
      '<h2>Còn xám hoặc viền tối</h2><ol class="how"><li><b>Nền không đen tuyệt đối.</b> Thêm Levels, kéo Input Black lên 5–15 trước khi khử.</li><li><b>Vật thật sự có màu đen</b> (nét viền, bóng) sẽ mất theo. Phải tách bằng mask, Roto hoặc Luma Matte.</li><li><b>Mất glow khi xuất.</b> Xuất kênh RGB + Alpha, chọn Straight (Unmatted), định dạng ProRes 4444 hoặc PNG sequence. H.264 không giữ alpha.</li><li><b>Gộp nhiều hiệu ứng</b> thì cộng sáng hết trên nền đen, khử đen một lần ở comp ngoài cùng.</li></ol></div>';
    var set = function () { s = defs(byId[cur]); $$('.cmp canvas').forEach(function (c) { c._v.fx = [byId[cur]]; }); };
    $$('.cmp [data-m]').forEach(function (d) { var c = $('canvas', d), m = d.dataset.m; view(c, function (t) { Engine.render(c, byId[cur], Object.assign({}, s, { t: t, bg: bg, blend: m })); }, [byId[cur]]); });
    $('#be').onchange = function () { cur = this.value; set(); }; $('#bb').onchange = function () { bg = this.value; };
  }

  /* ---------- đưa vào AE ---------- */
  function pageAe() {
    app.innerHTML = '<div class="doc"><h1>Đưa hiệu ứng vào After Effects</h1><p>' + FXS.filter(function (f) { return !f.need; }).length + ' hiệu ứng chỉ dùng effect có sẵn của AE và bộ Cycore đi kèm. ' + FXS.filter(function (f) { return f.need; }).length + ' hiệu ứng ghi "Cần …" thì phải có <a href="#/plug">Saber hoặc Trapcode</a>.</p>' +
      '<h2>Lấy một hiệu ứng</h2><ol class="how"><li>Mở hiệu ứng trong <a href="#/">Thư viện</a>, chỉnh rồi bấm <b>Tải file .jsx</b>.</li><li>Trong AE mở comp muốn chèn. Không mở comp nào thì script tạo comp mới.</li><li>Vào <b>File &gt; Scripts &gt; Run Script File…</b> rồi chọn file vừa tải.</li><li>Mở comp có đuôi <b>"- src"</b> để sửa từng lớp. Bấm <kbd>Ctrl</kbd>+<kbd>Z</kbd> một lần là gỡ sạch.</li></ol>' +
      '<h2>Cài panel chứa tất cả</h2><p>Panel có danh sách theo tag, ô tìm, chỉnh thông số, gộp nhiều hiệu ứng, cùng nút khử đen và loop cho layer đang chọn.</p><p style="margin-top:12px"><button class="btn pri" id="pn">Tải AE_FX_Library.jsx</button></p><ol class="how"><li>Chép file vào thư mục sau, đổi số năm theo bản AE của bạn:<pre style="margin-top:6px">C:\\Program Files\\Adobe\\Adobe After Effects 2024\\Support Files\\Scripts\\ScriptUI Panels</pre></li><li>Mở lại AE, panel nằm ở cuối menu <b>Window</b>.</li><li>Muốn dùng thử trước thì chạy thẳng bằng Run Script File.</li></ol>' +
      '<h2>Các comp được tạo ra</h2><div class="scroll"><table><tr><th>Comp</th><th>Chứa gì</th></tr><tr><td>… - src</td><td>Các lớp gốc: noise, displace, màu, glow. Sửa ở đây.</td></tr><tr><td>ART - …</td><td>Hình bạn đưa vào (chỉ có khi chọn Hình). Thay file bằng Replace Footage là đổi cả hiệu ứng.</td></tr><tr><td>loop - …</td><td>Hai bản của src xếp crossfade (chỉ có khi loop crossfade kèm khử đen).</td></tr><tr><td>mix - …</td><td>Các hiệu ứng cộng sáng vào nhau (chỉ có khi trộn).</td></tr><tr><td>FX - …</td><td>Bản dùng được: đã loop, đã khử đen. Kéo comp này vào video.</td></tr></table></div>' +
      '<h2>Thay chữ, thay hình</h2><ol class="how"><li><b>Hiệu ứng có mục Nội dung</b> thì gõ chữ hoặc chọn hình ngay trên web. Hình được gói vào file .jsx, chạy ra là có sẵn.</li><li>Lần đầu cần cho phép script ghi file: <b>Edit &gt; Preferences &gt; Scripting &amp; Expressions</b>, bật <b>Allow Scripts to Write Files and Access Network</b>. Chưa bật thì script hỏi bạn chọn hình từ máy.</li><li>Muốn dùng layer có sẵn trong AE: chọn <b>Hình</b> mà không chọn file, rồi chọn layer trong comp trước khi chạy script.</li></ol><h2>Thời gian và fps</h2><p>Thời gian tính bằng frame. Trên web và trong AE chạy cùng số frame, cùng fps. Bấm play trong AE nhớ chờ thanh xanh render xong, chưa xong thì AE phát không đúng tốc độ.</p><h2>Khi có cảnh báo</h2><ol class="how"><li><b>"AE nay khong co effect…"</b>: bản AE thiếu effect đó. Các lớp khác vẫn được dựng.</li><li><b>Hình trong AE khác preview.</b> Preview trên web chỉ mô phỏng bằng shader để xem nhanh. Bố cục, màu và cách loop giống, chi tiết noise sẽ khác.</li><li><b>Render chậm.</b> Giảm số hiệu ứng có glow bán kính lớn, hoặc Pre-render comp "FX -" rồi dùng file video.</li></ol></div>';
    $('#pn').onclick = function () { save('AE_FX_Library', Exporter.panel()); };
  }

  /* ---------- Video Copilot & Trapcode ---------- */
  function pagePlug(at) {
    function card(id, txt) { var f = byId[id]; return '<div><canvas width="480" height="270" data-id="' + id + '" aria-hidden="true"></canvas><h3><a href="#/fx/' + id + '">' + f.n + '</a></h3><p>' + (txt || f.d) + '</p></div>'; }
    app.innerHTML = '<div class="doc plug"><h1>Video Copilot và Trapcode</h1><p>Plugin nào làm được gì, chỉnh thông số nào, loop và khử đen ra sao. Bấm vào hình để chỉnh và lấy file .jsx.</p><div class="pick">' + PLUGS.map(function (p) { return '<a class="btn sm" href="#/plug/' + slug(p.n) + '">' + p.n.replace('Trapcode ', '') + '</a>'; }).join('') + '<a class="btn sm" href="#/plug/stock">Không có plugin</a></div>' +
      PLUGS.map(function (p) { return '<section id="p-' + slug(p.n) + '"><h2>' + p.n + '</h2><p class="dim">' + p.by + '. <span class="' + p.st[0] + '">' + p.st[1] + '</span></p><p>' + p.d + '</p><div class="cmp">' + p.ids.map(function (i) { return card(i); }).join('') + '</div><div class="two"><div><h3>Cách dựng</h3><ol class="how">' + p.how.map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ol></div><div><h3>Thông số chính</h3><div class="scroll"><table>' + p.p.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div></div><div><h3>Loop</h3><p>' + p.loop + '</p>' + (p.loopx ? '<pre>' + p.loopx + '</pre>' : '') + '</div><div><h3>Nền đen</h3><p>' + p.black + '</p></div></div></section>'; }).join('') +
      '<section id="p-stock"><h2>Kiểu Video Copilot, không cần plugin</h2><p>Các cách dựng quen thuộc của Video Copilot, làm lại bằng effect có sẵn.</p><div class="cmp">' + VCWAYS.map(function (v) { return card(v[0], v[1]); }).join('') + '</div><h3 style="margin-top:28px">Chưa có plugin thì thay bằng gì</h3><div class="scroll"><table><tr><th>Hiệu ứng</th><th>Cần</th><th>Bản dùng effect có sẵn</th></tr>' + FXS.filter(function (f) { return f.need; }).map(function (f) { return '<tr><td><a href="#/fx/' + f.id + '">' + f.n + '</a></td><td>' + f.need + '</td><td><a href="#/fx/' + f.alt + '">' + byId[f.alt].n + '</a></td></tr>'; }).join('') + '<tr><td>Loé ống kính</td><td>Optical Flares (Video Copilot, trả phí)</td><td><a href="#/fx/flare">' + byId.flare.n + '</a></td></tr></table></div></section>' +
      '<h2>Xem thêm</h2><ul class="src">' + PLUGSRC.map(function (s) { return '<li><a href="' + s[1] + '" target="_blank" rel="noopener">' + s[0] + '</a></li>'; }).join('') + '</ul></div>';
    $$('.plug canvas').forEach(function (c) { var f = byId[c.dataset.id], s = defs(f); view(c, function (t) { s.t = still ? s.D * .4 : t; Engine.render(c, f, s); }, [f]).small = true; });
    var e = at && $('#p-' + at); if (e) e.scrollIntoView();
  }

  function clean() { views.forEach(function (v) { io.unobserve(v.cv); }); views = []; tick = null; }
  var first = true;
  function route() {
    var h = location.hash.replace(/^#\/?/, '').split('/'), n = h[0] || 'lib', P = { plug: pagePlug, mix: pageMix, loop: pageLoop, black: pageBlack, ae: pageAe };
    clean(); scrollTo(0, 0); if (n === 'fx') pageFx(h[1]); else (P[n] || pageLib)(h[1]);
    var k = n === 'fx' || !P[n] ? 'lib' : n; $$('.top nav a').forEach(function (a) { if (a.dataset.nav === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = (($('h1') || {}).textContent || '') + ' · AE FX'; if (!first) app.focus({ preventScroll: true }); first = false;
  }
  if (!Engine.ok) toast('Trình duyệt không có WebGL nên không xem trước được, vẫn tải .jsx bình thường.');
  if (!Engine.ok) { Engine.ready = function () { return true; }; Engine.render = Engine.mix = function () {}; Engine.diff = function () { return 0; }; }
  addEventListener('hashchange', route); route(); requestAnimationFrame(loop);
})();
