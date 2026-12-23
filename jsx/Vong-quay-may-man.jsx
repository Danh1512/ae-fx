/* Vòng quay may mắn
   Chạy: After Effects > File > Scripts > Run Script File...
   Mở sẵn một comp trước khi chạy thì hiệu ứng được chèn thẳng vào comp đó. */
(function () {

var FX = (function () {
  var F = { warn: [], folder: null, pic: null, sc: 1 };

  /* ---------- giá trị đặc biệt cho tham số ---------- */
  F.x = function (s) { return { expr: s }; };          // expression
  F.pct = function (v) { return { pct: v }; };         // phần trăm, tự nhận thang 0-1 / 0-100 / 0-255
  F.hex = function (h) {
    h = h.replace("#", "");
    return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
  };

  F.set = function (p, v, where) {
    if (!p) { F.warn.push("Khong tim thay tham so: " + where); return; }
    try {
      if (v !== null && typeof v === "object" && v.expr !== undefined) { p.expression = v.expr; }
      else if (v !== null && typeof v === "object" && v.pct !== undefined) {
        var m = p.hasMax ? p.maxValue : 100;
        p.setValue(m <= 1 ? v.pct / 100 : v.pct);
      }
      else { p.setValue(v); }
    } catch (e) { F.warn.push(where + ": " + e.toString()); }
  };

  /* match: matchName hoặc mảng matchName dự phòng */
  F.add = function (layer, match, params) {
    var par = layer.property("ADBE Effect Parade"), list = (match instanceof Array) ? match : [match], e = null, i, k;
    for (i = 0; i < list.length && !e; i++) { if (par.canAddProperty(list[i])) { e = par.addProperty(list[i]); } }
    if (!e) { F.warn.push("AE nay khong co effect: " + list[0]); return null; }
    for (k in params) { if (params.hasOwnProperty(k)) { F.set(e.property(k), params[k], e.name + " > " + k); } }
    return e;
  };

  /* plugin ngoài: tham số ghi bằng 4 số cuối của matchName vì nhiều plugin đặt tên trùng nhau */
  F.plug = function (layer, match, params) {
    var q = {}, k;
    for (k in params) { if (params.hasOwnProperty(k)) { q[match + "-" + k] = params[k]; } }
    return F.add(layer, match, q);
  };
  F.has = function (layer, match) { return !F.stock && layer.property("ADBE Effect Parade").canAddProperty(match); };

  /* ---------- comp và layer ---------- */
  F.comp = function (name, o, dur) {
    var c = app.project.items.addComp(name, o.w, o.h, 1, Math.ceil(dur * o.fps - 0.001) / o.fps, o.fps);   /* luôn tròn frame */
    c.bgColor = [0, 0, 0];
    if (F.folder) { c.parentFolder = F.folder; }
    return c;
  };
  F.solid = function (c, name, col, w, h) {
    return c.layers.addSolid(col || [0, 0, 0], name, Math.round(w || c.width), Math.round(h || c.height), 1, c.duration);
  };
  F.adj = function (c, name) { var s = F.solid(c, name, [1, 1, 1]); s.adjustmentLayer = true; return s; };
  F.blend = function (l, m) { l.blendingMode = BlendingMode[m]; return l; };
  F.tr = function (l, p) {
    var map = { pos: "ADBE Position", scale: "ADBE Scale", rot: "ADBE Rotate Z", op: "ADBE Opacity", rx: "ADBE Rotate X", anchor: "ADBE Anchor Point" }, k;
    for (k in p) { if (p.hasOwnProperty(k)) { F.set(l.property("ADBE Transform Group").property(map[k]), p[k], l.name + " > " + k); } }
    return l;
  };
  /* Nội dung chính: chữ, hoặc hình người dùng (F.pic, comp ART). Hình được tô một màu, keep = giữ màu gốc của hình */
  F.text = function (c, str, size, col, keep) {
    var m = Math.min(1.493 * c.height, 0.9 * c.width) * F.sc, l, dp, d, r;
    if (F.pic) { l = c.layers.add(F.pic); l.name = "Hinh"; if (!keep) { F.add(l, "ADBE Fill", { "Color": col }); } return l; }
    l = c.layers.addText(str); dp = l.property("ADBE Text Properties").property("ADBE Text Document"); d = dp.value;
    d.resetCharStyle(); d.fontSize = size; d.applyFill = true; d.fillColor = col; d.applyStroke = false;
    d.justification = ParagraphJustification.CENTER_JUSTIFY;
    try { d.font = "Arial-Black"; } catch (e) {}
    dp.setValue(d);
    r = l.sourceRectAtTime(0, false);
    if (r.width > m) { d.fontSize = size * m / r.width; dp.setValue(d); r = l.sourceRectAtTime(0, false); }   /* chữ dài thì thu lại cho vừa khung, giống preview */
    F.tr(l, { anchor: [r.left + r.width / 2, r.top + r.height / 2], pos: [c.width / 2, c.height / 2] });
    return l;
  };
  F.box = function (l, L) { return F.pic ? { width: L.pw, height: L.ph } : l.sourceRectAtTime(0, false); };
  /* chữ chỉ có viền. Hình: nở bóng ra rồi khoét chính nó (Set Matte đọc layer trước khi có effect) */
  F.outline = function (l, col, w) {
    if (F.pic) { l.property("ADBE Effect Parade").property(1).property("Color").setValue(col); F.add(l, "ADBE Minimax", { "Operation": 2, "Radius": Math.max(1, Math.round(w * 0.8)), "Channel": 2 }); F.matte(l, l, 4, true); return l; }
    var dp = l.property("ADBE Text Properties").property("ADBE Text Document"), d = dp.value;
    d.applyFill = false; d.applyStroke = true; d.strokeColor = col; d.strokeWidth = w; dp.setValue(d); return l;
  };
  F.ellMask = function (l, cx, cy, rx, ry, feather, mode) {
    var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), s = new Shape(), k = 0.5523;
    s.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    s.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
    s.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
    s.closed = true;
    m.property("ADBE Mask Shape").setValue(s);
    m.property("ADBE Mask Feather").setValue([feather, feather]);
    if (mode === "SUBTRACT") { m.maskMode = MaskMode.SUBTRACT; }
    return m;
  };
  /* Shape layer; list = mảng {size,pos,fill,stroke,width,dash,gap,trim:[a,b],rot,op,scale,rect,round,star:[số cánh,R ngoài,R trong],path:[[x,y,vào x,y,ra x,y]],open}.
     Nhóm đứng trước nằm trên. star không có R trong = đa giác đều. */
  F.shape = function (c, name, list) {
    var s = c.layers.addShape(), i, o, G, g, t, st, q;
    s.name = name;
    for (i = 0; i < list.length; i++) {
      o = list[i];
      G = s.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
      g = G.property("ADBE Vectors Group");
      if (o.rect) { q = g.addProperty("ADBE Vector Shape - Rect"); F.set(q.property("ADBE Vector Rect Size"), o.size, name + " size"); if (o.round) { F.set(q.property("ADBE Vector Rect Roundness"), o.round, name + " round"); } }
      else if (o.star) {
        q = g.addProperty("ADBE Vector Shape - Star"); F.set(q.property("ADBE Vector Star Type"), o.star[2] ? 1 : 2, name + " type"); F.set(q.property("ADBE Vector Star Points"), o.star[0], name + " points");
        F.set(q.property("ADBE Vector Star Outer Radius"), o.star[1], name + " R ngoai"); if (o.star[2]) { F.set(q.property("ADBE Vector Star Inner Radius"), o.star[2], name + " R trong"); }
      }
      else if (o.path) { q = g.addProperty("ADBE Vector Shape - Group"); F.set(q.property("ADBE Vector Shape"), F.path(o.path, o.open), name + " path"); }
      else { q = g.addProperty("ADBE Vector Shape - Ellipse"); F.set(q.property("ADBE Vector Ellipse Size"), o.size, name + " size"); }
      if (o.trim) {
        q = g.addProperty("ADBE Vector Filter - Trim");
        F.set(q.property("ADBE Vector Trim Start"), o.trim[0], name + " trim"); F.set(q.property("ADBE Vector Trim End"), o.trim[1], name + " trim"); if (o.trim[2]) { F.set(q.property("ADBE Vector Trim Offset"), o.trim[2], name + " trim"); }
      }
      if (o.stroke) {
        st = g.addProperty("ADBE Vector Graphic - Stroke");
        F.set(st.property("ADBE Vector Stroke Color"), o.stroke, name + " stroke");
        F.set(st.property("ADBE Vector Stroke Width"), o.width, name + " width");
        if (o.cap) { F.set(st.property("ADBE Vector Stroke Line Cap"), o.cap, name + " cap"); }
        if (o.dash) {
          st.property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Dash 1").setValue(o.dash);
          st.property("ADBE Vector Stroke Dashes").addProperty("ADBE Vector Stroke Gap 1").setValue(o.gap || o.dash);
        }
      }
      if (o.fill) { q = g.addProperty("ADBE Vector Graphic - Fill"); F.set(q.property("ADBE Vector Fill Color"), o.fill, name + " fill"); }
      G = s.property("ADBE Root Vectors Group").property(i + 1);
      t = G.property("ADBE Vector Transform Group");
      if (o.pos) { F.set(t.property("ADBE Vector Position"), o.pos, name + " pos"); }
      if (o.rot) { F.set(t.property("ADBE Vector Rotation"), o.rot, name + " rot"); }
      if (o.scale) { F.set(t.property("ADBE Vector Scale"), o.scale, name + " scale"); }
      if (o.op !== undefined) { F.set(t.property("ADBE Vector Group Opacity"), o.op, name + " opacity"); }
    }
    return s;
  };

  F.path = function (pts, open) {
    var s = new Shape(), v = [], a = [], b = [], i, p;
    for (i = 0; i < pts.length; i++) { p = pts[i]; v.push([p[0], p[1]]); a.push([p[2] || 0, p[3] || 0]); b.push([p[4] || 0, p[5] || 0]); }
    s.vertices = v; s.inTangents = a; s.outTangents = b; s.closed = !open; return s;
  };
  /* đầu expression cho hạt lặp kín: u chạy 0 -> 1, k vòng (nguyên) mỗi chu kỳ, lệch pha r */
  F.u = function (L, k, r) { return "u=(time*" + (L.turn(1) * k) + "+" + r + ")%1; "; };

  /* ---------- effect hay dùng ---------- */
  F.cycle = function (p, L, k) {           // Evolution chạy đủ số vòng nguyên trong D giây
    var n = L.revs(k);
    p["Evolution"] = F.x("time*" + (360 * n / L.D));
    if (L.loop === "native") { p["Cycle Evolution"] = 1; p["Cycle (in Revolutions)"] = n; }
    if (p["Random Seed"] === undefined) { p["Random Seed"] = L.seed; }
    return p;
  };
  F.noise = function (l, L, p, k) {        // p.W, p.H = Scale Width/Height (%)
    var q = {}, i;
    if (p.W) { q["Uniform Scaling"] = 0; q["Scale Width"] = p.W * L.sc * L.u; q["Scale Height"] = p.H * L.sc * L.u; }
    for (i in p) { if (p.hasOwnProperty(i) && i !== "W" && i !== "H") { q[i] = p[i]; } }
    return F.add(l, "ADBE Fractal Noise", F.cycle(q, L, k));
  };
  F.displace = function (l, L, amount, size, k, type) {
    return F.add(l, "ADBE Turbulent Displace", F.cycle({ "Displacement": type || 1, "Amount": amount, "Size": Math.max(2, size * L.sc * L.u), "Complexity": 3 }, L, k));
  };
  F.tritone = function (l, L) { return F.add(l, "ADBE Tritone", { "Highlights": L.c2, "Midtones": L.c1, "Shadows": [0, 0, 0] }); };
  F.blur = function (l, r, dim) { return F.add(l, "ADBE Box Blur2", { "Blur Radius": r, "Iterations": 3, "Blur Dimensions": dim || 1, "Repeat Edge Pixels": 1 }); };
  F.glow = function (l, thr, radius, inten) {
    var e = F.add(l, "ADBE Glo2", { "Glow Radius": radius, "Glow Intensity": inten, "Glow Operation": 6 }), p;
    if (e) { p = e.property("Glow Threshold"); F.set(p, p.value > 100 ? thr * 2.55 : thr, "Glow Threshold"); }
    return e;
  };
  F.threshold = function (l, lv) {         // lv thang 0-1 (so hoac chuoi expression); AE cu dung 0-255
    var e = F.add(l, ["ADBE Threshold2", "ADBE Threshold"], {}), p, k;
    if (!e) { return null; }
    p = e.property("Level"); k = p.value > 1 ? 255 : 1;
    F.set(p, typeof lv === "string" ? F.x("(" + lv + ")*" + k) : lv * k, "Threshold > Level"); return e;
  };
  /* mask dải ngang y1..y2: sau Polar Coordinates sẽ thành vành tròn (mask chạy TRƯỚC effect) */
  F.band = function (l, y1, y2, feather) {
    var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), s = new Shape(), w = l.width;
    s.vertices = [[-w, y1], [2 * w, y1], [2 * w, y2], [-w, y2]]; s.closed = true;
    m.property("ADBE Mask Shape").setValue(s); m.property("ADBE Mask Feather").setValue([0, feather]); return m;
  };
  F.softEdge = function (l, it, o) {        // lớp thu nhỏ trong bản trộn: làm mềm cạnh nào nằm lọt trong khung hình
    var k = it.scale / 100, hw = o.w * k / 2, hh = o.h * k / 2, x = o.w / 2 + it.x * o.h, y = o.h / 2 - it.y * o.h, r = it.rot || 0, f = 0.13 * o.h, far = 2 * o.w, m, s,
      a = r || x - hw > 1, b = r || x + hw < o.w - 1, t = r || y - hh > 1, d = r || y + hh < o.h - 1, x1 = a ? f : -far, x2 = b ? o.w - f : o.w + far, y1 = t ? f : -far, y2 = d ? o.h - f : o.h + far;
    if (!(a || b || t || d)) { return; }
    m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); s = new Shape();
    s.vertices = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]; s.closed = true;
    m.property("ADBE Mask Shape").setValue(s); m.property("ADBE Mask Feather").setValue([2 * f, 2 * f]);
  };
  F.ramp = function (l, a, ca, b, cb, radial) {
    return F.add(l, "ADBE Ramp", { "Start of Ramp": a, "Start Color": ca, "End of Ramp": b, "End Color": cb, "Ramp Shape": radial ? 2 : 1 });
  };
  F.polar = function (l, mirror) {         // Motion Tile mirror 50% để hai mép trái/phải khớp nhau
    if (mirror) { F.add(l, "ADBE Tile", { "Tile Width": 50, "Mirror Edges": 1 }); }
    return F.add(l, "ADBE Polar Coordinates", { "Interpolation": F.pct(100), "Type of Conversion": 1 });
  };

  /* KHỬ ĐEN bằng effect có sẵn: alpha = max(R,G,B), rồi chia bỏ phần đen đã nhân vào màu */
  F.unmult = function (l) {
    F.add(l, "ADBE Channel Combiner", { "From": 19, "To": 4 });
    F.add(l, "ADBE Remove Color Matting", { "Background Color": [0, 0, 0] });
  };

  F.echo = function (l, D) {
    return F.add(l, "ADBE Echo", { "Echo Time (seconds)": -D, "Number Of Echoes": 1, "Starting Intensity": 1, "Decay": 1, "Echo Operator": 1 });
  };
  /* hình của người dùng: layer đang chọn lúc chạy script, không có thì vẽ hình mẫu để thay sau */
  F.art = function (L, draw) {
    if (!L.art) { L.art = F.comp("ART - thay hinh cua ban vao day", L, L.dur); draw(L.art); }
    return L.art;
  };
  /* giải mã hình gói trong file .jsx rồi ghi ra cạnh project (chưa lưu project thì vào Documents) */
  F.unpack = function (q) {
    var K = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", T = {}, C = [], out = [], i, j, s, n, sum = 0, len = 0, dir, f, ok;
    for (i = 0; i < 64; i++) { T[K.charAt(i)] = i; }
    for (i = 0; i < 256; i++) { C[i] = String.fromCharCode(i); }
    for (i = 0; i < q.data.length; i++) { s = q.data[i]; len += s.length; for (j = 0; j < s.length; j += 97) { sum = (sum * 31 + s.charCodeAt(j)) % 1000003; } }
    dir = new Folder((app.project.file ? app.project.file.parent.fsName : Folder.myDocuments.fsName) + "/AE FX hinh");
    if (!dir.exists) { dir.create(); }
    f = new File(dir.fsName + "/" + (q.name.replace(/[^A-Za-z0-9_-]+/g, "-") || "hinh") + "-" + len + sum + "." + q.ext);
    if (f.exists && f.length > 0) { return f; }
    f.encoding = "BINARY"; ok = f.open("w");
    if (!ok) { return null; }
    for (i = 0; i < q.data.length && ok; i++) {
      s = q.data[i]; out = [];
      for (j = 0; j < s.length; j += 4) {
        n = (T[s.charAt(j)] << 18) | (T[s.charAt(j + 1)] << 12) | ((T[s.charAt(j + 2)] || 0) << 6) | (T[s.charAt(j + 3)] || 0);
        out.push(C[(n >> 16) & 255]); if (s.charAt(j + 2) !== "=") { out.push(C[(n >> 8) & 255]); } if (s.charAt(j + 3) !== "=") { out.push(C[n & 255]); }
      }
      ok = f.write(out.join(""));
    }
    f.close(); if (!ok) { f.remove(); return null; }
    return f;
  };
  /* q: hình gói sẵn {name,ext,data}, hoặc {file}, hoặc null = hỏi chọn file. Trả về footage đã import */
  F.footage = function (q) {
    var f = null, it = null, can = true;
    if (q && q.item) { return q.item; }
    if (q && q.file) { f = q.file; }
    else if (q && q.data) {
      try { can = app.preferences.getPrefAsLong("Main Pref Section", "Pref_SCRIPTING_FILE_NETWORK_SECURITY") === 1; } catch (e) {}
      if (can) { try { f = F.unpack(q); } catch (e2) { f = null; } }
      if (!f) { alert("AE dang chan script ghi file nen khong tu bung hinh ra duoc.\nBat: Edit > Preferences > Scripting & Expressions > Allow Scripts to Write Files and Access Network.\n\nGio hay chon hinh tu may cua ban."); }
    }
    if (!f) { f = File.openDialog("Chon hinh de ap hieu ung"); }
    if (!f) { return null; }
    it = app.project.importFile(new ImportOptions(f)); if (F.folder) { it.parentFolder = F.folder; }
    if (q) { q.item = it; }
    return it;
  };
  /* đặt hình vào comp ART, vừa khung 1.3H x 0.5H giống preview */
  F.photo = function (it, o) {
    var c = F.comp("ART - " + it.name, o, 2 * o.D + 2), l = c.layers.add(it), k = Math.min(Math.min(1.3 * o.h, 0.9 * o.w) / it.width, 0.5 * o.h / it.height) * o.sc;
    F.tr(l, { scale: [k * 100, k * 100], pos: [o.w / 2, o.h / 2] }); o.art = c; o.pw = it.width * k; o.ph = it.height * k;
  };
  F.grab = function (sel, o) {             /* layer đang chọn trong comp, giữ nguyên vị trí và cỡ */
    var c = F.comp("ART - " + sel.name, o, 2 * o.D + 2), l, r, s;
    sel.copyToComp(c); l = c.layer(1); l.startTime -= sel.inPoint; l.outPoint = c.duration; l.enabled = true;
    r = sel.sourceRectAtTime(sel.inPoint, false); s = sel.property("ADBE Transform Group").property("ADBE Scale").value;
    o.art = c; o.pw = Math.abs(r.width * s[0] / 100); o.ph = Math.abs(r.height * s[1] / 100);
  };
  /* Chữ khối vàng của logo slot: viền tối, vành vàng vát cạnh, rãnh tối, mặt chữ vát cạnh. Có hình người dùng thì đặt hình.
     src: expression cho Source Text (số chạy). Trả về {w,h} của nội dung */
  F.logo = function (c, str, size, L, src) {
    var m = function (a, k) { return [Math.min(1, a[0] * k), Math.min(1, a[1] * k), Math.min(1, a[2] * k)]; }, r, h, fs, y = c.height / 2,
      T = function (name, col, w) {
        var l = F.text(c, str, size, col), dp = l.property("ADBE Text Properties").property("ADBE Text Document"), d = dp.value;
        l.name = name; fs = d.fontSize; r = l.sourceRectAtTime(0, false);
        if (w) { d.applyStroke = true; d.strokeColor = col; d.strokeWidth = w * fs; d.strokeOverFill = true; dp.setValue(d); }
        F.tr(l, { anchor: [r.left + r.width / 2, -0.358 * fs] });
        if (src) { F.set(dp, F.x(src), name + " > Source Text"); }
        h = 0.358 * fs; return l;
      }, l, top, bot, w;
    if (F.pic) { l = c.layers.add(F.pic); l.name = "Hinh"; return { w: L.pw, h: L.ph }; }
    T("Vien toi", m(L.c1, 0.16), 0.17); w = r.width + 0.17 * fs;
    l = T("Vanh vang", L.c1, 0.115); top = [c.width / 2, y - h]; bot = [c.width / 2, y + h];
    F.ramp(l, top, L.c2, bot, m(L.c1, 0.8)); F.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 0.026 * fs, "Light Angle": -37, "Light Intensity": 0.6 });
    T("Ranh toi", m(L.c1, 0.22), 0.035);
    l = T("Mat chu", L.c1, 0); F.ramp(l, top, L.c2, [c.width / 2, y + 0.1 * h], m(L.c1, 0.8)); F.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 0.04 * fs, "Light Angle": -37, "Light Intensity": 0.55 });
    l = T("Anh hat duoi", L.c1, 0); F.ramp(l, [c.width / 2, y + 0.1 * h], [0, 0, 0], bot, m(L.c2, 0.55)); F.blend(l, "ADD");
    return { w: w, h: 0.886 * fs };
  };
  F.amount = function (s) { return parseInt(s.replace(/[^0-9]/g, "").substr(0, 7), 10) || 1250000; };
  /* light sweep: vệt trắng sắc cạnh bị kênh đỏ/lục của hình bẻ gãy, cắt gọn trong hình. x: expression ra vị trí ngang (px, 0 = giữa hình) */
  F.sweep = function (c, a, L, H, x, col) {
    var y = 0.8 * L.h, d = 0.584 * y, w = 0.125 * H, s = F.shape(c, "Vet sang", [{ path: [[d - w, -y], [d + w, -y], [-d + w, y], [-d - w, y]], fill: col, pos: F.x(x) }]);
    F.add(s, "ADBE Displacement Map", { "Displacement Map Layer": a.index, "Use For Horizontal Displacement": 1, "Max Horizontal Displacement": 0.27 * H * L.am, "Use For Vertical Displacement": 2, "Max Vertical Displacement": 0.37 * H * L.am });
    F.matte(s, a, 4); return s;
  };
  /* symbol mẫu số i, S = cạnh ô: trả về nhóm cho F.shape */
  F.sym = function (i, S, L) {
    var C = [L.c1, L.c2, [0.16, 0.42, 0.9], [0.2, 0.72, 0.3], [0.86, 0.16, 0.2], [0.62, 0.25, 0.85]][i],
      o = [{ size: [0.64 * S, 0.64 * S] }, { star: [4, 0.36 * S] }, { rect: true, size: [0.53 * S, 0.53 * S], round: 0.03 * S }, { star: [3, 0.4 * S] }, { star: [5, 0.37 * S, 0.23 * S] }, { star: [4, 0.38 * S, 0.15 * S] }][i];
    o.fill = [C[0] * 0.92, C[1] * 0.92, C[2] * 0.92]; o.stroke = [1, 0.93, 0.72]; o.width = 0.035 * S;
    return [{ size: [0.28 * S, 0.19 * S], pos: [0, -0.11 * S], fill: [1, 1, 1], op: 32 }, o];
  };
  F.matte = function (l, from, use, inv) {   // use: 4 = alpha, 5 = độ sáng
    return F.add(l, "ADBE Set Matte3", { "Take Matte From Layer": from.index, "Use For Matte": use, "Invert Matte": inv ? 1 : 0 });
  };

  /* ---------- dựng 1 hiệu ứng: src -> (loop) -> (khử đen) ---------- */
  F.build = function (def, o, black) {
    var L = {}, k, pre = def.pre || 0, echo = o.loop === "echo", X = echo ? o.D : ((o.loop === "cross" || o.loop === "saber") ? Math.min(o.D * 0.5, 2) : 0), src, out, a, b, mid;
    for (k in o) { if (o.hasOwnProperty(k)) { L[k] = o[k]; } }
    if (o.loop === "saber") { L.loop = "native"; }   /* Saber: phần quay khép tròn vòng, chỉ phần nhiễu cần hòa hai đầu */
    L.c1 = F.hex(o.c1); L.c2 = F.hex(o.c2);
    L.u = o.h / 1080; L.cx = o.w / 2; L.cy = o.h / 2;
    L.revs = function (n) { return Math.max(1, Math.round(n * o.sp * o.D / 4)); };
    L.turn = function (n) { return (L.revs(n) + (L.loop === "native" ? 0 : 0.37)) / o.D; };   // vòng / giây
    L.rnd = function (n) { var x = Math.sin((n + o.seed * 13.7) * 78.233) * 43758.5453; return x - Math.floor(x); };   // ngẫu nhiên cố định theo seed
    L.step = function (f) { return "Math.floor((time%" + o.D + ")*" + f + ")"; };
    L.dur = pre + o.D + X;
    F.sc = L.sc; F.pic = def.noimg ? null : (L.art || null);

    src = F.comp(def.name + " - src", o, L.dur);
    def.make(src, L);
    if (!def.alpha && src.layer(src.numLayers).name !== "Nen den") { F.solid(src, "Nen den").moveToEnd(); }

    out = F.comp((black === "unmult" && !def.alpha && X ? "loop - " : "FX - ") + def.name, o, o.D);
    if (echo) {                             /* ECHO: dựng dài gấp đôi, sáng dần rồi tắt dần, Echo cộng khung hình cách đúng D giây */
      a = F.comp("echo - " + def.name, o, 2 * o.D);
      b = a.layers.add(src); b.startTime = -pre;
      b.property("ADBE Transform Group").property("ADBE Opacity").setValuesAtTimes([0, o.D, 2 * o.D], [0, 100, 0]);
      b = out.layers.add(a); b.startTime = -o.D; F.echo(b, o.D);
    } else { b = out.layers.add(src); b.startTime = -pre; }
    if (X && !echo) {                                /* CROSSFADE: đoạn dư sau D giây phủ lên đầu rồi mờ dần */
      b.outPoint = o.D;
      a = out.layers.add(src); a.name = "Crossfade (phan du)";
      a.startTime = -pre - o.D; a.inPoint = 0; a.outPoint = X;
      a.property("ADBE Transform Group").property("ADBE Opacity").setValuesAtTimes([0, X], [100, 0]);
      if (def.alpha) { b.property("ADBE Transform Group").property("ADBE Opacity").setValuesAtTimes([0, X], [0, 100]); }
    } else if (o.loop === "pingpong") {     /* PING-PONG: đi tới rồi quay ngược */
      b.timeRemapEnabled = true;
      b.property("ADBE Time Remapping").expression = "t=time%" + o.D + "; d=" + (o.D / 2) + "; " + pre + "+(t<d?t:" + o.D + "-t)";
      b.outPoint = o.D;
    }
    if (black === "unmult" && !def.alpha) {
      if (X) { mid = out; out = F.comp("FX - " + def.name, o, o.D); b = out.layers.add(mid); }
      F.unmult(b);
      if (F.pic && def.txt) { a = out.layers.add(F.pic); a.name = "Giu phan toi cua hinh"; F.add(a, "ADBE Fill", { "Color": [0, 0, 0] }); a.moveToEnd(); }
    }
    F.pic = null; return out;
  };

  /* chèn vào comp đang mở và kéo dài vô hạn bằng time remap */
  F.insert = function (target, comp, o, black, alpha) {
    var l = target.layers.add(comp);
    if (!alpha && black === "add") { l.blendingMode = BlendingMode.ADD; }
    if (!alpha && black === "screen") { l.blendingMode = BlendingMode.SCREEN; }
    if (Math.abs(target.frameRate - o.fps) > 0.01) { comp.preserveNestedFrameRate = true; }   /* giữ nhịp fps đã chọn trên web */
    if (o.loop !== "none") {
      l.timeRemapEnabled = true;
      l.property("ADBE Time Remapping").expression = "(time-startTime)%" + o.D;
      l.outPoint = target.duration;
    }
    return l;
  };

  /* chạy 1 job: {name, items:[{def,o,blend,op,x,y,scale,rot}], o, black, insert} */
  F.run = function (job) {
    var active, target, out, m, i, it, c, l, q, one, multi = job.items.length > 1, o = job.o, clear = true, sel = null, k;
    if (!app.project) { app.newProject(); }
    active = app.project.activeItem;
    target = (active && active instanceof CompItem) ? active : null;
    app.beginUndoGroup("FX: " + job.name);
    F.warn = [];
    try {
      F.folder = app.project.items.addFolder("FX - " + job.name);
      it = job.items[0];
      one = target && target.selectedLayers && target.selectedLayers.length === 1 ? target.selectedLayers[0] : null;
      for (i = 0; i < job.items.length; i++) {      /* hình cho từng hiệu ứng: gói sẵn, layer đang chọn, hoặc chọn file */
        it = job.items[i]; q = it.o.src; if (!it.def.txt || it.def.noimg) { continue; }
        if (one && (q === "layer" || (!multi && it.def.art && !q && it.o.text === (it.def.say || "AE FX")))) {
          if (!multi) { sel = one; for (k = 0; k < 2; k++) { c = k ? o : it.o; c.w = target.width; c.h = target.height; } }
          F.grab(one, it.o);
        } else if (q === "layer" || q === "img") {
          if (!it.o.img) { it.o.img = job.pick = job.pick || {}; }
          c = it.o.img.none ? null : F.footage(it.o.img);
          if (c) { F.photo(c, it.o); } else { it.o.img.none = true; it.o.src = "text"; F.warn.push("Khong co hinh nen dung chu thay the"); }
        }
      }
      if (!multi) { out = F.build(job.items[0].def, job.items[0].o, job.black); }
      else {                                /* GOM: từng hiệu ứng trên nền đen, cộng lại, khử đen 1 lần */
        m = F.comp((job.black === "unmult" ? "mix - " : "FX - ") + job.name, o, o.D);
        for (i = 0; i < job.items.length; i++) {
          it = job.items[i]; c = F.build(it.def, it.o, "none");
          if (!it.def.alpha || it.blend !== "NORMAL") { clear = false; }
          l = m.layers.add(c); l.blendingMode = BlendingMode[it.blend];
          F.tr(l, { op: it.op, scale: [it.scale, it.scale], pos: [o.w / 2 + it.x * o.h, o.h / 2 - it.y * o.h], rot: it.rot || 0 });
          if (!it.def.alpha) { F.softEdge(l, it, o); }
        }
        if (!clear) { F.solid(m, "Nen den").moveToEnd(); }
        out = m;
        if (job.black === "unmult" && !clear) { out = F.comp("FX - " + job.name, o, o.D); F.unmult(out.layers.add(m)); }
      }
      if (job.insert && target) {
        l = F.insert(target, out, o, job.black, multi ? clear : job.items[0].def.alpha);
        if (sel) { l.startTime = sel.inPoint; l.moveBefore(sel); sel.enabled = false; }
      }
      else { out.openInViewer(); }
      if (!sel) { for (k = 1; k <= out.numLayers; k++) { out.layer(k).selected = false; } if (l) { l.selected = false; } }   /* để lần chạy sau không ăn nhầm layer vừa dựng */
    } catch (e) { F.warn.push("LOI: " + e.toString() + " (dong " + e.line + ")"); }
    app.endUndoGroup();
    if (F.warn.length) { alert("Dung xong '" + job.name + "', co " + F.warn.length + " canh bao:\n\n" + F.warn.slice(0, 12).join("\n")); }
    return out;
  };
  return F;
})();

var DEF_wheel = {
  id: "wheel", name: "V\u00f2ng quay may m\u1eafn", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, R = 0.4 * k, W = FX.comp("Mat vong quay (thay hinh o day)", L, L.dur), i, a, l = [], m = [], b = [], N = L.revs(4) + 2, t = Math.PI / 12, C, s, M = function (x, y, q) { return [x[0] + (y[0] - x[0]) * q, x[1] + (y[1] - x[1]) * q, x[2] + (y[2] - x[2]) * q]; }, w = [1, 1, 1],
      dark = M([L.c1[0] * 0.28, L.c1[1] * 0.28, L.c1[2] * 0.28], [0.1, 0.04, 0.16], 0.5), D2 = [L.c2[0] * 0.35, L.c2[1] * 0.35, L.c2[2] * 0.35], O = R * 1.045;
    for (i = 0; i < 12; i++) {
      C = [L.c1, dark, M(L.c2, [1, 0.96, 0.85], 0.35)][i % 3]; a = -30 * i;
      m.push({ star: [5, 0.041 * k, 0.023 * k], fill: i % 3 < 2 ? L.c2 : L.c1, pos: [0.29 * k * Math.sin(a * Math.PI / 180), -0.29 * k * Math.cos(a * Math.PI / 180)], rot: a });
      l.push({ path: [[0, 0], [-O * Math.sin(t), -O * Math.cos(t)], [0, -O * 1.03], [O * Math.sin(t), -O * Math.cos(t)]], fill: C, stroke: [L.c2[0] * 0.8, L.c2[1] * 0.8, L.c2[2] * 0.8], width: 0.007 * k, rot: a });
    }
    FX.shape(W, "12 o mau", m.concat(l)); s = FX.solid(W, "Toi o tam", w); FX.ramp(s, [L.cx, L.cy], [0.6, 0.6, 0.6], [L.cx, L.cy + R], w, true); FX.blend(s, "MULTIPLY"); FX.ellMask(s, L.cx, L.cy, R, R, 0);
    s = c.layers.add(W); s.name = "Vong quay"; FX.ellMask(s, L.cx, L.cy, R, R, 0); s.motionBlur = true; c.motionBlur = true; c.shutterAngle = Math.min(720, Math.round(15 * L.fps)); c.shutterPhase = -Math.round(Math.min(720, 15 * L.fps) / 2);
    FX.tr(s, { rot: FX.x("w=Math.min(1,(time%" + L.D + ")/" + (0.8 * L.D) + "); e=w<0.25?w*w*2.285714:1-Math.pow((1-w)/0.75,3)*0.857143; " + (-360 * N) + "*e") });
    s = FX.shape(c, "Loe o thang", [{ path: [[0, 0], [-R * Math.sin(t), -R * Math.cos(t)], [0, -R], [R * Math.sin(t), -R * Math.cos(t)]], fill: L.c2 }]); FX.tr(s, { op: FX.x("T=(time%" + L.D + ")/" + L.D + "; T<0.8?0:" + Math.min(100, 60 * L.am) + "*(0.5-0.5*Math.cos((T-0.8)/0.2*6.28319*3))") }); FX.blend(s, "ADD");
    s = FX.solid(c, "Vanh vang", L.c2); FX.ellMask(s, L.cx, L.cy, 0.45 * k, 0.45 * k, 0); FX.ellMask(s, L.cx, L.cy, R, R, 0, "SUBTRACT"); FX.ramp(s, [L.cx - 0.1 * k, L.cy - R], M(L.c2, w, 0.25), [L.cx + 0.1 * k, L.cy + R], D2); FX.add(s, "ADBE Bevel Alpha", { "Edge Thickness": 0.01 * k, "Light Angle": -30, "Light Intensity": 0.35 });
    for (i = 0; i < 24; i++) {
      a = 2 * Math.PI * i / 24; C = [0.425 * k * Math.sin(a), -0.425 * k * Math.cos(a)];
      b.push({ size: [0.022 * k, 0.022 * k], pos: C, fill: [1, 0.97, 0.82], op: FX.x("n=" + i + "-Math.floor((time%" + L.D + ")*" + (24 * L.revs(4) / L.D) + "+0.001); ((n%3)+3)%3<0.5?100:12") });
    }
    for (i = 0, l = []; i < 24; i++) { a = 2 * Math.PI * i / 24; l.push({ size: [0.022 * k, 0.022 * k], pos: [0.425 * k * Math.sin(a), -0.425 * k * Math.cos(a)], fill: [L.c1[0] * 0.5, L.c1[1] * 0.5, L.c1[2] * 0.5] }); }
    FX.shape(c, "Bong tat", l); s = FX.shape(c, "Bong sang", b); FX.glow(s, 40, 18 * L.u, 0.9 * L.am);
    s = FX.solid(c, "Tam vang", L.c2); FX.ellMask(s, L.cx, L.cy, 0.077 * k, 0.077 * k, 0); FX.ramp(s, [L.cx, L.cy - 0.07 * k], M(L.c2, w, 0.3), [L.cx, L.cy + 0.07 * k], D2);
    s = FX.solid(c, "Tam do", L.c1); FX.ellMask(s, L.cx, L.cy, 0.056 * k, 0.056 * k, 0); FX.ramp(s, [L.cx, L.cy - 0.06 * k], [L.c1[0] * 0.4, L.c1[1] * 0.4, L.c1[2] * 0.4], [L.cx, L.cy + 0.06 * k], M(L.c1, w, 0.12));
    a = [[-0.046 * k, -0.49 * k], [0.046 * k, -0.49 * k], [0, -0.375 * k]];
    FX.shape(c, "Kim", [{ path: [[-0.03 * k, -0.477 * k], [0.03 * k, -0.477 * k], [0, -0.402 * k]], fill: L.c1 }, { path: a, fill: M(L.c2, w, 0.2), stroke: D2, width: 0.003 * k }]);
  }
};

FX.run({
  name: "V\u00f2ng quay may m\u1eafn",
  black: "unmult",
  insert: true,
  o: { w: 1920, h: 1080, fps: 15, D: 4, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#b3121f", c2: "#ffd257", text: "AE FX" },
  items: [
    { def: DEF_wheel, blend: "ADD", op: 100, scale: 100, rot: 0, x: 0, y: 0,
      o: { w: 1920, h: 1080, fps: 15, D: 4, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#b3121f", c2: "#ffd257", text: "AE FX" } }
  ]
});
})();
