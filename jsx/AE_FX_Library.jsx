/* AE FX Library: panel chứa toàn bộ hiệu ứng.
   Chép vào ...\Support Files\Scripts\ScriptUI Panels rồi mở ở menu Window, hoặc chạy thử bằng File > Scripts > Run Script File. */
(function (thisObj) {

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

var LIB = [
{ tags: ",fire,", D: 4, nat: false, saber: false, c1: "#ff5a0a", c2: "#ffe9a0", def: {
  id: "fire", name: "L\u1eeda ch\u00e1y", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Noise"), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230, "Brightness": 0, W: 90, H: 260, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (600 * u * L.sp) + "]") }, 2);
    FX.displace(s, L, 60, 70, 2);
    m = FX.blend(FX.solid(c, "Mask chieu cao"), "MULTIPLY");
    FX.ramp(m, [L.cx, L.h], [1, 1, 1], [L.cx, L.h * (1 - 0.85 * L.am)], [0, 0, 0]);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 55, 60 * u, 0.8);
  }
} },
{ tags: ",fire,amb,", D: 5, nat: false, saber: false, c1: "#ff6a1a", c2: "#ffd98a", def: {
  id: "embers", name: "T\u00e0n l\u1eeda bay", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 4,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Hat"), a;
    FX.add(s, "CC Particle Systems II", { "Birth Rate": 0.8 * L.am, "Longevity (sec)": 4, "Position": [L.cx, L.h * 1.03], "Radius X": 55, "Radius Y": 4, "Velocity": 0.8 * L.sp, "Gravity": -0.3 * L.sp, "Resistance": 4, "Particle Type": 6, "Birth Size": 0.12 * L.sc, "Death Size": 0.04, "Max Opacity": 1, "Birth Color": L.c2, "Death Color": L.c1, "Random Seed": L.seed });
    FX.displace(s, L, 45, 160, 2);
    a = FX.adj(c, "Glow"); FX.glow(a, 20, 22 * u, 1.6);
  }
} },
{ tags: ",amb,", D: 6, nat: false, saber: false, c1: "#b9d3ea", c2: "#ffffff", def: {
  id: "snow", name: "Tuy\u1ebft r\u01a1i", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Tuyet");
    FX.add(s, "CC Snowfall", { "Flakes": 2500 * L.am, "Size": 11 * L.sc, "Variation % (Size)": 80, "Scene Depth": 5000, "Speed": 220 * L.sp, "Wind": 25, "Amount": 40, "Frequency": 1, "Opacity": 90, "Flake Flatness %": 0, "Influence %": 0, "Random Seed": L.seed });
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
  }
} },
{ tags: ",win,energy,", D: 2, nat: true, saber: false, c1: "#3aa0ff", c2: "#eafcff", def: {
  id: "shock", name: "S\u00f3ng xung k\u00edch", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, f = L.turn(1), pr = "u=(time*" + f + ")%1; ", s, a;
    FX.solid(c, "Nen den");
    s = FX.shape(c, "Vong song", [{ size: FX.x(pr + "d=(1-Math.pow(1-u,3))*" + (1550 * u * L.sc) + "; [d,d]"), stroke: [1, 1, 1], width: FX.x(pr + (4 * u) + "+" + (90 * u * L.am) + "*Math.pow(1-u,1.6)") }]);
    FX.tr(s, { op: FX.x(pr + "100*Math.pow(1-u,1.6)*Math.min(1,u*14)") });
    FX.displace(s, L, 45, 60, 2);
    FX.add(s, "CC Radial Fast Blur", { "Center": [L.cx, L.cy], "Amount": 45, "Zoom": 1 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 35, 60 * u, 1.4);
  }
} },
{ tags: ",magic,energy,", D: 4, nat: true, saber: false, c1: "#ff7a18", c2: "#fff0b8", def: {
  id: "portal", name: "C\u1ed5ng d\u1ecbch chuy\u1ec3n", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, d = Math.ceil(L.h * 1.3), s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Vong nang luong", [0, 0, 0], d, d);
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 190, "Brightness": 22 * L.am, W: 420, H: 55 }, 2);
    FX.band(s, 2 * 265 * u * L.sc, 2 * 410 * u * L.sc, 190 * u);
    FX.polar(s, true);
    FX.displace(s, L, 40, 90, 2);
    FX.add(s, "ADBE Twirl", { "Angle": 140, "Twirl Radius": 50, "Twirl Center": [d / 2, d / 2] });
    FX.tr(s, { rot: FX.x("time*" + (360 * L.turn(1))) });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 70 * u, 1.2);
  }
} },
{ tags: ",energy,magic,", D: 3, nat: false, saber: false, c1: "#ffb400", c2: "#fffbd6", def: {
  id: "aura", name: "H\u00e0o quang", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Khi");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230, "Brightness": 55 * L.am, W: 70, H: 340, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (1200 * u * L.sp) + "]") }, 3);
    FX.ellMask(s, L.cx, L.h * 0.55, 300 * u * L.sc, 480 * u * L.sc, 130 * u);
    FX.ellMask(s, L.cx, L.h * 0.62, 170 * u * L.sc, 330 * u * L.sc, 220 * u, "SUBTRACT");
    FX.displace(s, L, 70, 80, 3);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 40, 60 * u, 0.4);
  }
} },
{ tags: ",magic,", D: 6, nat: true, saber: false, c1: "#5b2bd9", c2: "#9ff5ff", def: {
  id: "vortex", name: "L\u1ed1c xo\u00e1y n\u0103ng l\u01b0\u1ee3ng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s, m, a;
    s = FX.solid(c, "May xoay", [0, 0, 0], d, d);
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 210, "Brightness": 0, W: 200, H: 200 }, 1);
    FX.add(s, "ADBE Twirl", { "Angle": 320 * L.am, "Twirl Radius": 45, "Twirl Center": [d / 2, d / 2] });
    FX.tr(s, { rot: FX.x("time*" + (-360 * L.turn(1))) });
    m = FX.blend(FX.solid(c, "Toi dan ra mep", [0, 0, 0], d, d), "MULTIPLY"); FX.ramp(m, [d / 2, d / 2], [1, 1, 1], [d / 2 + L.w * 0.52, d / 2], [0, 0, 0], true);
    m = FX.blend(FX.solid(c, "Tam sang", [1, 1, 1]), "ADD"); FX.ellMask(m, L.cx, L.cy, 40 * u, 40 * u, 160 * u);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 55, 80 * u, 0.8);
  }
} },
{ tags: ",light,amb,", D: 6, nat: true, saber: false, c1: "#d98a2b", c2: "#fff3cf", def: {
  id: "godrays", name: "Tia n\u1eafng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var p = [L.w * 0.15, -L.h * 0.16], d = Math.ceil(2.1 * Math.sqrt(Math.pow(L.w - p[0], 2) + Math.pow(L.h - p[1], 2))), s = FX.solid(c, "Khe sang", [0, 0, 0], d, d), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 260, "Brightness": -15, "Complexity": 3, W: 50, H: 9000 }, 2);
    FX.polar(s, true); FX.blur(s, 3 * L.u); FX.tr(s, { pos: p });
    a = FX.adj(c, "Mau"); FX.tritone(a, L);
    m = FX.blend(FX.solid(c, "Yeu dan"), "MULTIPLY"); FX.ramp(m, p, [L.am, L.am, L.am], [L.w * 0.95, L.h * 1.05], [0, 0, 0], true);
  }
} },
{ tags: ",light,", D: 5, nat: true, saber: false, c1: "#2f7bff", c2: "#ffffff", def: {
  id: "flare", name: "L\u00f3e s\u00e1ng anamorphic", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, P = "x=Math.sin(time*" + (2 * Math.PI * L.turn(1)) + ")*" + (450 * u) + "; ", s, i, a, d;
    FX.solid(c, "Nen den");
    for (i = 1; i < 5; i++) {
      d = (65 + 48 * i) * u;
      s = FX.shape(c, "Bong ma " + i, [{ size: [d, d], fill: L.c1 }]);
      FX.tr(s, { pos: FX.x(P + "[" + L.cx + "-x*" + ((i * 0.45 - 0.3) * 1.6) + "," + (L.cy + 50 * u * i) + "]"), op: 14 * L.am }); FX.blur(s, 4 * u); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Vet ngang", [{ size: [L.w * 0.95 * L.sc, 6 * u], fill: L.c2 }]); FX.blur(s, 130 * u, 2); FX.tr(s, { pos: FX.x(P + "[" + L.cx + "+x," + (L.cy - 43 * u) + "]") }); FX.blend(s, "ADD");
    s = FX.shape(c, "Loi", [{ size: [70 * u * L.sc, 70 * u * L.sc], fill: L.c2 }]); FX.blur(s, 14 * u); FX.tr(s, { pos: FX.x(P + "[" + L.cx + "+x," + (L.cy - 43 * u) + "]") }); FX.blend(s, "ADD");
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 120 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",light,text,frame,win,", D: 1, nat: true, saber: false, c1: "#e0620c", c2: "#ffe27a", def: {
  id: "sweep", name: "Light sweep theo h\u00ecnh", alpha: true, full: false, art: true, txt: true, noimg: false, say: "FREE SPIN", pre: 0,
  make: function (c, L) {
    var B = null, art = FX.art(L, function (a) { B = FX.logo(a, L.text, 394 * L.u * L.sc, L); }), a = c.layers.add(art), H, X;
    a.name = "Hinh goc"; B = B || { w: L.pw, h: L.ph }; H = Math.min(B.h, 0.32 * L.h * L.sc); X = B.w / 2 + 0.92 * H;
    FX.sweep(c, a, L, H, "u=(time*" + L.turn(4) + ")%1; [(u*2-1)*" + X + ",0]", [0.85 + 0.15 * L.c2[0], 0.85 + 0.15 * L.c2[1], 0.85 + 0.15 * L.c2[2]]);
  }
} },
{ tags: ",win,trans,", D: 1, nat: true, saber: false, c1: "#ffffff", c2: "#ffffff", def: {
  id: "speed", name: "V\u1ec7t t\u1ed1c \u0111\u1ed9", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s = FX.solid(c, "Soc -> tia", [0, 0, 0], d, d);
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 700, "Brightness": -140 + 40 * L.am, "Complexity": 2, "Uniform Scaling": 0, "Scale Width": 9 * L.u, "Scale Height": 9000, "Random Seed": FX.x(L.step(12) + "+" + (L.seed * 40)) });
    FX.band(s, 2 * 420 * L.u * L.sc, 2 * d, 500 * L.u);
    FX.polar(s, true);
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",text,light,", D: 3, nat: true, saber: false, c1: "#ff2e88", c2: "#ffe6f2", def: {
  id: "neon", name: "Ch\u1eef neon ch\u1eadp ch\u1eddn", alpha: false, full: false, art: false, txt: true, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t, st = L.step(15);
    FX.solid(c, "Nen den");
    t = FX.text(c, L.text, 250 * u * L.sc, L.c2);
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 18 * u, "Glow Intensity": 1.6, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 110 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.tr(t, { op: FX.x("seedRandom(" + st + "+" + (L.seed * 60) + ",true); random()<0.16?random(25,55):random(94,100)") });
    if (FX.pic) { t.name = "Den"; FX.tr(FX.text(c, "", 0, null, true), { op: FX.x("thisComp.layer(\"Den\").transform.opacity") }); }   /* hình gốc nằm trên quầng, chớp cùng nhịp */
  }
} },
{ tags: ",light,win,", D: 5, nat: true, saber: false, c1: "#ff9d1c", c2: "#ffe08a", def: {
  id: "sunburst", name: "Tia qu\u1ea1t quay", alpha: false, full: true, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s, m;
    FX.solid(c, "Nen", L.c1);
    s = FX.solid(c, "Canh quat", L.c2, d, d);
    FX.add(s, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 0, "Width": d / 16 });
    FX.polar(s, false);
    FX.tr(s, { rot: FX.x("time*" + (360 / 16 * L.turn(2))) });
    m = FX.solid(c, "Tam sang", [1, 1, 1]); FX.ellMask(m, L.cx, L.cy, 120 * L.u * L.sc, 120 * L.u * L.sc, 420 * L.u); FX.tr(m, { op: Math.min(100, 70 * L.am) });
  }
} },
{ tags: ",trans,amb,", D: 4, nat: true, saber: false, c1: "#ffffff", c2: "#ffffff", def: {
  id: "ink", name: "M\u1ef1c loang", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Noise"), m, a, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 100, "Brightness": -18, "Uniform Scaling": 1, "Scale": 200 * L.sc * L.u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Loang tu tam"), "ADD"); FX.ramp(m, [L.cx, L.cy], [0.55, 0.55, 0.55], [L.cx + L.w * 0.6, L.cy], [0, 0, 0], true);
    a = FX.adj(c, "Threshold"); FX.threshold(a, "linear(" + k + ",0,1,1,0)");
    FX.add(a, "ADBE Turbulent Displace", { "Amount": 35 * L.am, "Size": 22 * L.u, "Complexity": 4, "Random Seed": L.seed }); FX.blur(a, 1.2 * L.u);
    FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
  }
} },
{ tags: ",win,fire,", D: 2, nat: true, saber: false, c1: "#ff5a12", c2: "#fff2b8", def: {
  id: "boom", name: "V\u1ee5 n\u1ed5", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, U = FX.u(L, 1, 0), s, a, R = 470 * u * L.sc;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Cau lua");
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 170, "Brightness": FX.x(U + "linear(Math.pow(u,0.7),0,1," + (75 * L.am) + ",-130)"), W: 95, H: 95 }, 2);
    FX.ellMask(s, L.cx, L.cy, R * 0.75, R * 0.75, R * 0.45);
    FX.displace(s, L, 60 * L.am, 75, 2);
    FX.tr(s, { scale: FX.x(U + "k=14+86*(1-Math.pow(1-u,4)); [k,k]"), op: FX.x(U + "100*Math.min(1,u*25)*Math.min(1,(1-u)*4)") });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 70 * u, 1);
    s = FX.solid(c, "Chop sang", L.c2); FX.ellMask(s, L.cx, L.cy, 60 * u, 60 * u, 420 * u); FX.blend(s, "ADD"); FX.tr(s, { op: FX.x(U + "100*Math.pow(1-u,9)*Math.min(1,u*25)") });
  }
} },
{ tags: ",fire,energy,", D: 3, nat: false, saber: false, c1: "#ff4a0a", c2: "#ffe9a0", def: {
  id: "fireball", name: "C\u1ea7u l\u1eeda bay", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, x = L.cx + 0.3 * k, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Lua");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 170, "Brightness": 28 * L.am, W: 190, H: 90, "Offset Turbulence": FX.x("[" + L.cx + "-time*" + (1300 * u * L.sp) + "," + L.cy + "]") }, 3);
    FX.ellMask(s, x, L.cy, 0.13 * k, 0.13 * k, 70 * u); FX.ellMask(s, x - 0.42 * k, L.cy, 0.46 * k, 0.075 * k, 90 * u);
    FX.add(s, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": 75 * L.am, "Size": 70 * u * L.sc, "Complexity": 3, "Offset (Turbulence)": FX.x("[" + L.cx + "-time*" + (1300 * u * L.sp) + "," + L.cy + "]") }, L, 3));
    s = FX.solid(c, "Loi sang", [1, 1, 1]); FX.ellMask(s, x, L.cy, 0.05 * k, 0.05 * k, 150 * u); FX.blend(s, "ADD"); FX.tr(s, { op: 75 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 60 * u, 0.9);
  }
} },
{ tags: ",fire,trans,frame,", D: 4, nat: true, saber: false, c1: "#c2511d", c2: "#fff0c4", def: {
  id: "burn", name: "Ch\u00e1y th\u00e0nh tro", alpha: true, full: false, art: true, txt: true, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = u * L.sc, art = FX.art(L, function (a) {
      var h = 1080 * k, g = [0.86, 0.6, 0.22];
      if (L.src === "text") { FX.ramp(FX.text(a, L.text, 380 * k, [1, 1, 1]), [L.cx, L.cy - 150 * k], [1, 0.86, 0.46], [L.cx, L.cy + 150 * k], [0.55, 0.3, 0.07]); return; }
      FX.shape(a, "Symbol mau", [{ star: [4, 0.12 * h], scale: [80, 100], fill: [0.85, 0.16, 0.13] }, { star: [4, 0.2 * h], scale: [80, 100], stroke: g, width: 0.026 * h },
        { rect: true, size: [0.43 * h, 0.61 * h], round: 0.02 * h, stroke: g, width: 0.006 * h }, { rect: true, size: [0.496 * h, 0.676 * h], round: 0.035 * h, stroke: g, width: 0.026 * h },
        { rect: true, size: [0.54 * h, 0.72 * h], round: 0.05 * h, fill: [0.46, 0.05, 0.07] }]);
    }), M = FX.comp("Vung chay (trang = con lai)", L, L.dur), O = FX.comp("Vat dang chay", L, L.dur), E = FX.comp("Mep lua", L, L.dur), s, a, m, t, up = function (v) { return FX.x("[" + L.cx + "," + L.cy + "-time*" + (v * u * L.sp) + "]"); };
    /* 1. vùng cháy */
    s = FX.solid(M, "CC Burn Film", [1, 1, 1]); FX.add(s, "CC Burn Film", { "Burn": FX.x("linear(time,0," + (L.D * 0.72) + ",0,75)"), "Center": [L.cx, L.cy], "Random Seed": L.seed }); FX.add(s, "ADBE Solid Composite", { "Color": [0, 0, 0] });
    FX.solid(M, "Nen den").moveToEnd();
    /* 2. hình bị khoét + viền than */
    m = O.layers.add(M); m.name = "Vung chay"; m.enabled = false;
    a = O.layers.add(art); a.name = "Hinh goc";
    t = O.layers.add(M); t.name = "Vien than"; FX.blur(t, 30 * k); FX.add(t, "ADBE Easy Levels2", { "Gamma": 0.6 }); t.preserveTransparency = true; FX.blend(t, "MULTIPLY");
    s = FX.adj(O, "Khoet theo vung chay"); FX.matte(s, m, 5);
    /* 3. mép lửa */
    t = E.layers.add(O); t.name = "Vat (matte)"; t.enabled = false;
    s = E.layers.add(M); s.name = "Mep lua"; FX.add(s, "ADBE Invert", {}); FX.blur(s, 9 * k); FX.displace(s, L, 60 * L.am, 25, 6);
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 200, "Brightness": 15, "Sub Influence (%)": 100, W: 45, H: 45, "Offset Turbulence": up(300), "Blending Mode": 5 }, 4); FX.matte(s, t, 4);
    FX.solid(E, "Nen den").moveToEnd();
    /* 4. ghép */
    s = c.layers.add(O); s.name = "Hinh dang chay";
    s = c.layers.add(E); s.name = "Khoi"; FX.add(s, "CC Wide Time", { "Forward Steps": 0, "Backward Steps": Math.round(0.67 * L.fps) }); FX.blur(s, 14 * u);
    FX.noise(s, L, { "Fractal Type": 5, "Contrast": 150, "Brightness": 10, "Complexity": 10, "Sub Influence (%)": 90, "Sub Scaling": 65, W: 200, H: 200, "Offset Turbulence": up(170), "Blending Mode": 5 }, 2); FX.displace(s, L, 60, 110, 2, 2);
    FX.add(s, "ADBE Tint", { "Map White To": [0.62, 0.6, 0.6], "Amount to Tint": FX.pct(100) }); FX.unmult(s); FX.tr(s, { pos: [L.cx, L.cy - 50 * k], op: 45 });
    s = c.layers.add(E); s.name = "Mep lua"; FX.tritone(s, L); FX.glow(s, 30, 50 * u, 1.4 * L.am); FX.unmult(s); FX.blend(s, "ADD");
    s = c.layers.add(E); s.name = "Tan lua"; FX.add(s, "CC Wide Time", { "Forward Steps": 0, "Backward Steps": Math.round(2 * L.fps) }); FX.blur(s, 10 * k); FX.add(s, "ADBE Easy Levels2", { "Input White": 0.16 });
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 600, "Brightness": -165, "Complexity": 4, W: 22, H: 22, "Offset Turbulence": up(260), "Blending Mode": 5 }, 4); FX.displace(s, L, 50, 50, 4);
    FX.tritone(s, L); FX.glow(s, 30, 30 * u, 1.6 * L.am); FX.unmult(s); FX.tr(s, { pos: [L.cx, L.cy - 70 * k] }); FX.blend(s, "ADD");
  }
} },
{ tags: ",amb,coin,", D: 6, nat: true, saber: false, c1: "#4fb7d9", c2: "#ffffff", def: {
  id: "bubble", name: "Bong b\u00f3ng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, r, n, P, hi = [], body = [], e, w = 2 * Math.PI;
    for (i = 1; i <= 22; i++) {
      r = (0.018 + 0.055 * Math.pow(L.rnd(i), 1.6)) * k * L.sc; n = 1 + Math.floor(L.rnd(i + 30) * 1.6);
      P = function (dx, dy) { return FX.x(FX.u(L, n, L.rnd(i + 60)) + "[" + ((L.rnd(i + 90) - 0.5) * L.w * 0.98 + dx) + "+Math.sin(u*" + (2 * w) + "+" + i + ")*" + (0.03 * k) + "," + (0.62 * k + dy) + "-u*" + (1.24 * k) + "]"); };
      hi.push({ size: [r * 0.36, r * 0.36], fill: L.c2, pos: P(-0.38 * r, -0.42 * r), op: 90 });
      body.push({ size: [2 * r, 2 * r], stroke: L.c1, width: Math.max(1, r * 0.13 * L.am), pos: P(0, 0), op: 95 });
      body.push({ size: [2 * r, 2 * r], fill: L.c1, pos: P(0, 0), op: 13 * L.am });
    }
    FX.shape(c, "Vo bong bong", body); FX.shape(c, "Dom sang", hi);
  }
} },
{ tags: ",amb,light,", D: 8, nat: true, saber: false, c1: "#12d18e", c2: "#8a5cff", def: {
  id: "aurora", name: "C\u1ef1c quang", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u, i, n, s, m, l;
    FX.solid(c, "Nen den");
    for (i = 0; i < 2; i++) {
      n = FX.comp("Rem " + (i + 1), L, c.duration);
      s = FX.solid(n, "Soc doc"); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 150, "Brightness": 8 * L.am, "Complexity": 4, W: 90 - 25 * i, H: 6000, "Random Seed": L.seed + 11 * i }, 2);
      m = FX.blend(FX.solid(n, "Hai mau"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy + 0.2 * k], L.c1, [L.cx, L.cy - 0.22 * k], L.c2);
      m = FX.blend(FX.solid(n, "Tan len tren"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy + 0.22 * k], [1, 1, 1], [L.cx, L.cy - 0.36 * k], [0, 0, 0]);
      m = FX.solid(n, "Mep duoi", [0, 0, 0], L.w, L.h); FX.band(m, L.cy + 0.23 * k, L.h * 3, 20 * u);
      l = FX.blend(c.layers.add(n), "ADD"); FX.tr(l, { pos: [L.cx, L.cy + (i ? -0.13 : 0.02) * k], scale: [112, 100], op: i ? 60 : 100 });
      FX.add(l, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 75 * u, "Wave Width": (1250 - 300 * i) * u * L.sc, "Direction": 90, "Wave Speed": (i ? -1 : 1) * L.turn(1) });
      FX.add(l, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 30 * u, "Wave Width": (520 + 170 * i) * u * L.sc, "Direction": 90, "Wave Speed": (i ? 1 : -1) * L.turn(1) });
    }
    FX.glow(FX.adj(c, "Glow"), 40, 60 * u, 0.5 * L.am);
  }
} },
{ tags: ",amb,light,", D: 6, nat: true, saber: false, c1: "#5e7dff", c2: "#ffffff", def: {
  id: "stars", name: "Tr\u1eddi sao l\u1ea5p l\u00e1nh", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, r, d, list = [], s, t;
    s = FX.solid(c, "Dai ngan ha", null, L.w * 1.6, L.h * 1.6); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 140, "Brightness": -10, W: 260, H: 260 }, 1);
    FX.ellMask(s, L.w * 0.8, L.h * 0.8, L.w * 0.6, L.h * 0.05, 330 * u); FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 }); FX.tr(s, { rot: -28, op: 90 });
    for (i = 1; i <= Math.min(220, Math.round(110 * L.am)); i++) {
      r = L.rnd(i); d = (4.5 + 9 * Math.pow(L.rnd(i + 300), 3)) * u * L.sc; t = L.rnd(i + 900);
      list.push({ size: [d, d], fill: t > 0.6 ? L.c2 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], pos: [(L.rnd(i + 500) - 0.5) * L.w, (L.rnd(i + 700) - 0.5) * L.h], op: FX.x("55+45*Math.sin(time*" + (2 * Math.PI * L.turn(1) * (1 + Math.floor(r * 3))) + "+" + (r * 60) + ")") });
    }
    s = FX.shape(c, "Sao", list); FX.blend(s, "ADD"); FX.glow(s, 50, 16 * u, 1.8);
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",magic,", D: 8, nat: true, saber: false, c1: "#ff8a1f", c2: "#fff3c4", def: {
  id: "mcircle", name: "Tr\u1eadn ph\u00e1p", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, T = 360 * L.turn(1), W = 5 * u, s, l, i, a, ru, x, tk = [];
    FX.solid(c, "Nen den");
    function ring(r, w, col) { return { size: [2 * r * k, 2 * r * k], stroke: col, width: w }; }
    FX.shape(c, "Vong tinh", [ring(0.45, W * 1.2, L.c2), ring(0.385, W, L.c2), ring(0.2, W, L.c2), ring(0.13, W * 0.8, L.c2)]);
    for (i = 0; i < 36; i++) {                                    // ký tự: mỗi ô vài nét ngẫu nhiên
      a = i * Math.PI / 18; ru = 0.418 * k;
      for (x = 0; x < 3; x++) { if (L.rnd(i * 3 + x) > 0.3) { tk.push({ rect: true, size: [(8 + 26 * L.rnd(i + x * 50)) * u * L.sc, 7 * u * L.sc], pos: [Math.sin(a) * (ru + (x - 1) * 15 * u * L.sc), -Math.cos(a) * (ru + (x - 1) * 15 * u * L.sc)], rot: i * 10, fill: L.c2, op: 85 }); } }
    }
    s = FX.shape(c, "Vanh ky tu", tk); FX.tr(s, { rot: FX.x("time*" + T) });
    s = FX.shape(c, "Vanh dut", [{ size: [0.34 * k, 0.34 * k], stroke: L.c1, width: 20 * u * L.sc, dash: Math.PI * 0.34 * k / 48 }]); FX.tr(s, { rot: FX.x("time*" + (-T)) });
    l = [];
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; x = [Math.sin(a) * 0.385 * k, -Math.cos(a) * 0.385 * k]; l.push({ size: [0.02 * k, 0.02 * k], fill: L.c2, pos: x }); l.push({ size: [0.064 * k, 0.064 * k], stroke: L.c2, width: W, fill: [0, 0, 0], pos: x }); }
    l.push({ star: [3, 0.385 * k], stroke: L.c2, width: W }); l.push({ star: [3, 0.385 * k], stroke: L.c2, width: W, rot: 180 });
    s = FX.shape(c, "Sao sau canh", l); FX.tr(s, { rot: FX.x("time*" + (-T)) }); FX.blend(s, "ADD");
    s = FX.shape(c, "Hinh vuong trong", [{ star: [4, 0.13 * k], stroke: L.c2, width: W * 0.9 }]); FX.tr(s, { rot: FX.x("time*" + T) });
    s = FX.solid(c, "Quang nen", L.c1); FX.ellMask(s, L.cx, L.cy, 0.25 * k, 0.25 * k, 0.4 * k); FX.blend(s, "ADD"); FX.tr(s, { op: 14 * L.am });
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 34 * u, "Glow Intensity": 1.5 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",energy,light,", D: 2, nat: true, saber: false, c1: "#ff1f45", c2: "#fff2f2", def: {
  id: "laser", name: "Ch\u00f9m laser", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, x0 = L.cx - 0.68 * 1080 * u, W = L.w * 1.3, st = L.step(15), i, s, a;
    FX.solid(c, "Nen den");
    s = FX.shape(c, "Quang mau", [{ rect: true, size: [W, 0.11 * k * L.am], fill: L.c1 }]); FX.tr(s, { pos: [x0 + W / 2, L.cy], op: FX.x("seedRandom(" + st + "+3,true); random(60,80)") }); FX.blur(s, 40 * u);
    for (i = 0; i < 3; i++) {
      s = FX.shape(c, "Soi dien " + (i + 1), [{ rect: true, size: [W, 5 * u], fill: L.c2 }]); FX.tr(s, { pos: [x0 + W / 2, L.cy], op: 85 }); FX.blend(s, "ADD");
      FX.add(s, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": 95 + 25 * i, "Size": (110 - 22 * i) * u * L.sc, "Complexity": 4, "Random Seed": L.seed + 13 * i }, L, 5));
    }
    s = FX.shape(c, "Loi", [{ rect: true, size: [W, 0.042 * k * L.am], fill: L.c2, round: 0.02 * k }]); FX.tr(s, { pos: [x0 + W / 2, L.cy] }); FX.blur(s, 5 * u); FX.blend(s, "ADD");
    s = FX.shape(c, "Loe dau tia", [{ size: [0.13 * k, 0.13 * k], fill: L.c2 }, { size: [0.03 * k, 0.5 * k], fill: L.c2, op: 70 }, { size: [0.34 * k, 0.34 * k], fill: L.c1, op: 55 }]); FX.blur(s, 26 * u); FX.blend(s, "ADD");
    FX.tr(s, { pos: [x0, L.cy], scale: FX.x("seedRandom(" + st + "+9,true); k=random(88,112); [k,k]") });
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 55 * u, "Glow Intensity": 1.1 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",energy,", D: 2, nat: true, saber: false, c1: "#27b8ff", c2: "#ffffff", def: {
  id: "charge", name: "T\u1ee5 n\u0103ng l\u01b0\u1ee3ng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, U, a, m, w, list = [], s, P;
    FX.solid(c, "Nen den");
    for (i = 1; i <= 44; i++) {
      U = FX.u(L, 1 + Math.floor(L.rnd(i) * 2), L.rnd(i + 50)); a = (i + L.rnd(i + 100)) * 0.1428 * Math.PI; m = (0.6 + 0.4 * L.rnd(i + 150)) * 0.72 * k; w = (5 + 6 * L.rnd(i + 200)) * u;
      P = U + "l=(0.05+0.13*(1-u))*" + (k * L.am) + "; ";
      list.push({ rect: true, round: w, size: FX.x(P + "[" + w + ",l]"), pos: FX.x(P + "r=" + m + "*(1-u*u)+" + (0.035 * k) + "+l/2; [" + Math.sin(a) + "*r," + (-Math.cos(a)) + "*r]"), rot: a * 180 / Math.PI, fill: i % 3 ? L.c1 : L.c2, op: FX.x(U + "100*Math.min(1,u*4)*Math.min(1,(1-u)*14)") });
    }
    FX.shape(c, "Vet hut vao", list);
    s = FX.shape(c, "Loi", [{ size: [0.075 * k, 0.075 * k], fill: L.c2 }, { size: [0.2 * k, 0.2 * k], fill: L.c1, op: 70 }]); FX.blur(s, 24 * u); FX.blend(s, "ADD");
    FX.tr(s, { scale: FX.x("k=100+16*Math.sin(time*" + (2 * Math.PI * L.turn(4)) + "); [k,k]") });
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 40 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",coin,magic,", D: 4, nat: true, saber: false, c1: "#ffc23d", c2: "#ffffff", def: {
  id: "sparkle", name: "L\u1ea5p l\u00e1nh", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u, i, r, U, list = [], s;
    for (i = 1; i <= 26; i++) {
      r = (0.03 + 0.075 * Math.pow(L.rnd(i), 2)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 40) * 3), L.rnd(i + 80));
      list.push({ star: [4, r, r * 0.1], fill: L.c2, pos: [(L.rnd(i + 120) - 0.5) * L.w * 0.95, (L.rnd(i + 160) - 0.5) * L.h * 0.92], rot: FX.x(U + "(u-0.5)*29"), scale: FX.x(U + "k=100*Math.pow(Math.sin(u*Math.PI),3); [k,k]") });
    }
    FX.solid(c, "Nen den"); s = FX.shape(c, "Sao bon canh", list);
    FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 16 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 60 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",energy,", D: 4, nat: true, saber: false, c1: "#ff4d14", c2: "#ffe9b0", def: {
  id: "crack", name: "V\u1ebft n\u1ee9t ph\u00e1t s\u00e1ng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = FX.solid(c, "Duong nut"), m, a;
    FX.add(s, "ADBE Cell Pattern", { "Cell Pattern": 3, "ADBE Cell Pattern-0003": 100, "Size": 115 * L.sc * u, "Disperse": 1, "Random Seed": L.seed, "Evolution": 40 * L.seed });
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.threshold(s, 0.06); FX.blur(s, 3 * u * L.am); FX.add(s, "ADBE Easy Levels2", { "Input White": 0.55 });
    FX.add(s, "ADBE Turbulent Displace", { "Amount": 32, "Size": 45 * u, "Complexity": 4, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Lan tu tam"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy], [1, 1, 1], FX.x("[" + L.cx + "+Math.max(1," + k + "*" + (1250 * u * L.sc) + ")," + L.cy + "]"), [0, 0, 0], true);
    FX.displace(m, L, 60, 120, 1);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 22, 26 * u, 1.3 * L.am); FX.glow(a, 30, 90 * u, 0.7 * L.am);
  }
} },
{ tags: ",light,win,", D: 6, nat: true, saber: false, c1: "#5a4bff", c2: "#ff8fd8", def: {
  id: "spot", name: "\u0110\u00e8n s\u00e2n kh\u1ea5u", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u, i, s, m, w = 2 * Math.PI * L.turn(1), H = Math.sqrt(L.w * L.w + L.h * L.h) * 1.1;
    FX.solid(c, "Nen den");
    for (i = 0; i < 6; i++) {
      s = FX.shape(c, "Den " + (i + 1), [{ path: [[-0.012 * k, 0], [0.012 * k, 0], [0.13 * H * L.sc, H], [-0.13 * H * L.sc, H]], fill: i % 2 ? L.c2 : L.c1 }]);
      FX.blur(s, 26 * u); FX.blend(s, "ADD");
      FX.tr(s, { pos: [L.cx + (-0.75 + 0.3 * i) / 0.889 * L.w / 2, L.cy - 0.56 * k], rot: FX.x("30*Math.sin(time*" + (w * (1 + i % 2)) + "+" + (i * 1.9) + ")"), op: Math.min(100, 62 * L.am) });
    }
    m = FX.blend(FX.solid(c, "Yeu dan xuong duoi"), "MULTIPLY"); FX.ramp(m, [L.cx, 0], [1, 1, 1], [L.cx, L.h * 1.15], [0.12, 0.12, 0.12]);
    FX.glow(FX.adj(c, "Glow"), 60, 60 * u, 0.5);
  }
} },
{ tags: ",text,", D: 4, nat: true, saber: false, c1: "#2b6fd6", c2: "#ffb45a", def: {
  id: "chrome", name: "Ch\u1eef kim lo\u1ea1i", alpha: true, full: false, art: false, txt: true, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, h = FX.pic ? L.ph / 2 : s * 0.37, n = FX.comp("Chu hai nua", L, c.duration), t = FX.text(n, L.text, s, [1, 1, 1]), b, l, d = [L.c2[0] * 0.13 + 0.02, L.c2[1] * 0.13 + 0.02, L.c2[2] * 0.13 + 0.02];
    t.name = "Nua troi"; FX.ramp(t, [L.cx, L.cy], [1, 1, 1], [L.cx, L.cy - h], [L.c1[0] * 0.6, L.c1[1] * 0.6, L.c1[2] * 0.6]);
    b = FX.text(n, L.text, s, [1, 1, 1]); b.name = "Nua dat"; FX.ramp(b, [L.cx, L.cy], d, [L.cx, L.cy + h], L.c2);
    FX.add(b, "ADBE Linear Wipe", { "Transition Completion": 50, "Wipe Angle": 180, "Feather": 0 });
    l = c.layers.add(n);
    FX.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 5 * u * L.sc, "Light Angle": -60, "Light Color": [1, 1, 1], "Light Intensity": 0.75 });
    FX.add(l, "CC Light Sweep", { "Center": FX.x("[" + (-0.2 * L.w) + "+((time*" + L.turn(1) + ")%1)*" + (1.4 * L.w) + "," + L.cy + "]"), "Direction": -25, "Width": 90 * u, "Sweep Intensity": 85 * L.am, "Edge Intensity": 60 });
  }
} },
{ tags: ",frame,light,", D: 3, nat: true, saber: false, c1: "#7a3cff", c2: "#e9dcff", def: {
  id: "runline", name: "Ch\u1eef vi\u1ec1n ch\u1ea1y s\u00e1ng", alpha: false, full: false, art: false, txt: true, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, n = FX.comp("Vien sang", L, c.duration), q = FX.comp("Dai quay", { w: L.w, h: L.w, fps: L.fps }, c.duration), l, W = L.w, a;
    FX.solid(c, "Nen den"); if (FX.pic) { FX.text(c, "", 0, null, true); }
    FX.tr(FX.outline(FX.text(c, L.text, s, [1, 1, 1]), L.c1, 6 * u), { op: 40 });
    FX.solid(n, "Nen den"); FX.outline(FX.text(n, L.text, s, [1, 1, 1]), L.c2, 7 * u);
    FX.solid(q, "Nen den"); l = FX.shape(q, "Hai hinh quat", [{ path: [[0, 0], [W, -0.55 * W], [W, 0.55 * W]], fill: [1, 1, 1] }, { path: [[0, 0], [-W, -0.55 * W], [-W, 0.55 * W]], fill: [1, 1, 1] }]);
    FX.tr(l, { rot: FX.x("time*" + (360 * L.turn(1))) }); FX.blur(l, 60 * u);
    l = FX.blend(n.layers.add(q), "MULTIPLY"); FX.tr(l, { scale: [110, 40] });
    l = FX.blend(c.layers.add(n), "ADD");
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 26 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 95 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",fire,", D: 1.5, nat: true, saber: false, c1: "#b9c6d8", c2: "#ffffff", def: {
  id: "puff", name: "Kh\u00f3i ho\u1ea1t h\u00ecnh", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, j, a, r, d, P, list = [];
    for (j = 0; j < 2; j++) {
      for (i = 1; i <= 18; i++) {
        a = i * 0.698 + L.rnd(i) * 0.5; r = (0.07 + 0.09 * L.rnd(i + 30)) * k * L.sc; d = (0.08 + 0.34 * L.rnd(i + 60)) * k * L.sc * (0.5 + 0.5 * L.am);
        P = FX.u(L, 1, 0) + "e=1-Math.pow(1-u,3); r=" + r + "*Math.max(0,1-Math.pow(u*1.06,2.2))*Math.min(1,u*14); ";
        list.push({ size: FX.x(P + "r=r*" + (j ? 2 : 1.6) + "; [r,r]"), fill: j ? L.c1 : L.c2, pos: FX.x(P + "[" + (Math.cos(a) * d) + "*e" + (j ? "" : "-0.18*r") + "," + (-Math.sin(a) * 0.62 * d) + "*e-" + (0.07 * k) + "*u" + (j ? "" : "-0.24*r") + "]") });
      }
    }
    FX.shape(c, "Cum khoi", list);
  }
} },
{ tags: ",win,coin,", D: 5, nat: true, saber: false, c1: "#ff3d71", c2: "#ffd23f", def: {
  id: "confetti", name: "Ph\u00e1o gi\u1ea5y", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, U, list = [], cs = [L.c1, L.c2, [(L.c1[2] + 0.2) / 2, (L.c1[0] + 0.7) / 2, (L.c1[1] + 1) / 2], [0.95, 0.95, 0.95]], q;
    for (i = 1; i <= 64; i++) {
      U = FX.u(L, 1 + Math.floor(L.rnd(i) * 2), L.rnd(i + 70)); q = cs[i % 4];
      list.push({ rect: true, size: [(0.022 + 0.012 * L.rnd(i + 140)) * k * L.sc, 0.038 * k * L.sc], fill: FX.x(U + "f=Math.cos(u*25.133+" + (i * 2) + ")<0?0.72:1; [" + q[0] + "*f," + q[1] + "*f," + q[2] + "*f,1]"),
        pos: FX.x(U + "[" + ((L.rnd(i + 210) - 0.5) * L.w * 1.05) + "+Math.sin(u*12.566+" + i + ")*" + (0.04 * k * L.am) + ",(u*1.1-0.55)*" + k + "]"), rot: FX.x(U + "u*360*" + (1 + Math.floor(L.rnd(i + 280) * 3)) + "+" + (i * 57)), scale: FX.x(U + "[100,8+92*Math.abs(Math.cos(u*25.133+" + (i * 2) + "))]") });
    }
    FX.shape(c, "Giay mau", list);
  }
} },
{ tags: ",win,", D: 4, nat: true, saber: false, c1: "#ff4d6d", c2: "#ffd98a", def: {
  id: "firework", name: "Ph\u00e1o hoa", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, K = 1080 * u, j, i, r, n, a, list, s, U, P, R, m, w, cs = [L.c1, L.c2, [L.c1[0] * 0.25 + 0.26, L.c1[1] * 0.25 + 0.45, L.c1[2] * 0.25 + 0.75]];
    FX.solid(c, "Nen den");
    for (j = 0; j < 3; j++) {
      list = []; U = FX.u(L, 1, j * 0.37) + "u=Math.min(1,u*1.25); "; m = cs[j];
      for (r = 0; r < 2; r++) {
        n = r ? 16 : 28;
        for (i = 0; i < n; i++) {
          a = (i + 0.5) / n * 2 * Math.PI; R = (r ? 0.19 : 0.33) * k * (0.9 + 0.2 * L.rnd(i + 40 * r + 90 * j)); w = 6 * u;
          P = U + "e=1-Math.pow(1-u,3); l=" + (0.1 * k * L.am * (r ? 0.6 : 1)) + "*(1-u)+" + w + "; ";
          list.push({ rect: true, round: w, size: FX.x(P + "[" + w + ",l]"), rot: a * 180 / Math.PI, pos: FX.x(P + "r=" + R + "*e-l/2; [" + Math.sin(a) + "*r," + (-Math.cos(a)) + "*r]"), fill: i % 3 ? m : [m[0] * 0.5 + 0.5, m[1] * 0.5 + 0.5, m[2] * 0.5 + 0.5] });
        }
      }
      list.push({ size: FX.x(U + "d=" + (0.16 * k) + "*Math.exp(-u*14); [d,d]"), fill: [1, 1, 1] });
      s = FX.shape(c, "Chum phao " + (j + 1), list); FX.blend(s, "ADD");
      FX.tr(s, { pos: FX.x(U + "[" + (L.cx + (-0.45 + 0.45 * j) * K) + "," + (L.cy - (0.08 + 0.12 * (j % 2)) * K) + "+u*u*" + (0.13 * k) + "]"), op: FX.x(U + "f=100*Math.pow(1-u,0.5); if(u>0.55){seedRandom(Math.floor(u*22)+" + (j * 9) + ",true); f=f*random(0.55,1);} u<0.005?0:f") });
      FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 34 * u, "Glow Intensity": 1.7 * L.am, "Glow Colors": 2, "Color A": m, "Color B": m });
    }
  }
} },
{ tags: ",plug,energy,", D: 4, nat: true, saber: true, c1: "#1f7bff", c2: "#aeb6c2", def: {
  id: "sabersword", name: "Ki\u1ebfm \u00e1nh s\u00e1ng Saber", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, K = "u=(time*" + L.turn(1) + ")%1; k=ease(u,0.03,0.16,0,1)*ease(u,0.84,0.96,1,0); a=0.6*Math.sin(u*2*Math.PI); ", y = L.cy + 324 * u * L.sc, R = 734 * u * L.sc, s = FX.solid(c, "Saber"), h, i, list = [];
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0003": L.c1, "0004": 50 * L.am, "0005": 3.4 * u * L.sc, "0006": [L.cx, y], "0007": FX.x(K + "[" + L.cx + "+Math.sin(a)*k*" + R + "," + y + "-Math.cos(a)*k*" + R + "]"), "0018": 0 });
    FX.tr(s, { op: FX.x(K + "k>0.002?100:0") });
    for (i = 0; i < 5; i++) { list.push({ rect: true, size: [25 * u * L.sc, 5 * u * L.sc], pos: [0, (30 + 22 * i) * u * L.sc], fill: [0.12, 0.13, 0.15] }); }
    list.push({ rect: true, size: [25 * u * L.sc, 128 * u * L.sc], round: 4 * u, pos: [0, 77 * u * L.sc], fill: L.c2 });
    h = FX.shape(c, "Chuoi kiem", list); FX.tr(h, { pos: [L.cx, y], rot: FX.x(K + "a*180/Math.PI") });
  }
} },
{ tags: ",plug,energy,frame,", D: 4, nat: true, saber: true, c1: "#ff5a1f", c2: "#2fa4ff", def: {
  id: "saberring", name: "V\u00f2ng Saber ch\u1ea1y", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s, R;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber vong " + (i + 1)); R = (367 - 97 * i) * u * L.sc; FX.ellMask(s, L.cx, L.cy, R, R, 0);
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 2, "0003": i ? L.c2 : L.c1, "0004": 42 * L.am, "0005": 3.2 * u, "0111": 0, "0008": 70, "0010": i ? 100 : 0, "0011": i ? 0 : 100, "0119": FX.x("time*" + (360 * L.turn(1) * (i ? -1 : 1))), "0018": 0 }); FX.blend(s, "ADD");
    }
  }
} },
{ tags: ",plug,text,", D: 4, nat: true, saber: true, c1: "#12a8ff", c2: "#ffffff", def: {
  id: "sabertext", name: "Ch\u1eef Saber neon", alpha: false, full: false, art: false, txt: true, noimg: true, pre: 0,
  make: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 430 * u * L.sc, [1, 1, 1]), s = FX.solid(c, "Saber"), st = L.step(12);
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 3, "0132": t.index, "0003": L.c1, "0004": 45 * L.am, "0005": 2 * u, "0018": 0 });
    t.enabled = false;
    if (Math.min(L.c2[0], L.c2[1], L.c2[2]) < 0.99) { FX.add(s, "ADBE Tint", { "Map White To": L.c2, "Amount to Tint": 25 }); }
    FX.tr(s, { op: FX.x("u=(time%" + L.D + ")/" + L.D + "; seedRandom(" + st + "+" + L.seed + ",true); u<0.3?(random()>0.45?100:12):92+8*Math.sin(time*" + (2 * Math.PI * L.turn(4)) + ")") });
  }
} },
{ tags: ",plug,magic,", D: 5, nat: false, saber: false, c1: "#2a8cff", c2: "#ffd27a", def: {
  id: "porbit", name: "V\u1ec7t h\u1ea1t l\u01b0\u1ee3n Particular", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 3,
  make: function (c, L) {
    var u = L.u, i, s, P = FX.x("a=(time+9)*" + (1.35 * L.sp) + "; [" + L.cx + "+Math.sin(a)*" + (648 * u * L.sc) + "," + L.cy + "-Math.sin(2*a)*" + (248 * u * L.sc) + ",Math.cos(a)*" + (250 * u * L.sc) + "]");
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Hat to" : "Vet hat");
      FX.plug(s, "tc Particular", { "0146": (i ? 260 : 5200) * L.am, "0581": P, "0011": (i ? 60 : 22) * u, "0012": 60, "0013": 4, "0002": 2.4 / L.sp, "0065": 40, "0027": (i ? 7 : 2.6) * u, "0074": 60, "0033": i ? 90 : 75, "0075": 60, "0070": i ? L.c2 : L.c1, "0069": 2, "0711": 130 * u * L.sc, "0230": 100 * L.seed + i });
      FX.blend(s, "ADD");
    }
    FX.glow(FX.adj(c, "Glow"), 25, 45 * u, 0.9 * L.am);
  }
} },
{ tags: ",plug,magic,win,", D: 4, nat: false, saber: false, c1: "#ff8a1c", c2: "#fff0c4", def: {
  id: "pportal", name: "C\u1ed5ng tia l\u1eeda Particular", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 2,
  make: function (c, L) {
    var u = L.u, R = 335 * u * L.sc, i, s, r;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Tan lua xa" : "Tia lua");
      FX.plug(s, "tc Particular", { "0146": (i ? 1500 : 7000) * L.am, "0581": FX.x("a=time*" + (4 * Math.PI * L.sp) + "+" + i * Math.PI + "; [" + L.cx + "+Math.cos(a)*" + R + "," + L.cy + "+Math.sin(a)*" + R + ",0]"), "0011": (i ? 150 : 55) * u, "0012": 90, "0013": i ? 14 : 6, "0002": (i ? 1.1 : 0.7) / L.sp, "0065": 70, "0027": (i ? 3.6 : 2.6) * u, "0074": 70, "0070": i ? L.c1 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], "0069": 2, "0017": 260 * u, "0230": 100 * L.seed + i });
      FX.blend(s, "ADD");
    }
    r = FX.shape(c, "Vong loi", [{ size: [2 * R, 2 * R], stroke: L.c2, width: 5 * u }]); FX.displace(r, L, 9 * L.am, 24, 3); FX.blend(r, "ADD");
    r = FX.shape(c, "Quang", [{ size: [2 * R, 2 * R], stroke: L.c1, width: 26 * u }]); FX.blur(r, 26 * u); FX.blend(r, "ADD"); FX.tr(r, { op: 60 });
    FX.glow(FX.adj(c, "Glow"), 30, 40 * u, 0.9 * L.am);
  }
} },
{ tags: ",plug,win,coin,", D: 3, nat: true, saber: false, c1: "#ff4d6d", c2: "#ffd75e", def: {
  id: "pburst", name: "N\u1ed5 h\u1ea1t c\u1ea7u Particular", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, P = 1 / L.turn(1), i, s;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Lop trong" : "Lop ngoai");
      FX.plug(s, "tc Particular", { "0146": FX.x("time%" + P + "<0.1?" + ((i ? 9000 : 16000) * L.am) + ":0"), "0581": [L.cx, L.cy, 0], "0011": (i ? 640 : 1150) * u * L.sc, "0012": i ? 35 : 8, "0018": 2.2, "0017": 55 * u, "0002": P * 0.92, "0065": 45, "0027": (i ? 5 : 4) * u, "0074": 50, "0070": i ? L.c2 : L.c1, "0069": 2, "0042": 60 * u, "0230": 100 * L.seed + i });
      FX.tr(s, { op: FX.x("u=(time%" + P + ")/" + P + "; ease(u,0.35,0.93,100,0)") }); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Chop", [{ size: [260 * u, 260 * u], fill: L.c2 }]); FX.blur(s, 90 * u); FX.blend(s, "ADD"); FX.tr(s, { op: FX.x("100*Math.exp(-26*(time%" + P + ")/" + P + ")") });
    FX.glow(FX.adj(c, "Glow"), 25, 50 * u, 1 * L.am);
  }
} },
{ tags: ",plug,fire,", D: 5, nat: false, saber: false, c1: "#6a3dff", c2: "#ff9ad5", def: {
  id: "psmoke", name: "Kh\u00f3i cu\u1ed9n Particular", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 4,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Khoi");
    FX.plug(s, "tc Particular", { "0146": 150, "0581": [L.cx, L.cy + 500 * u, 0], "0113": 2, "0112": 90, "0010": 9, "0011": 215 * u * L.sp, "0012": 25, "0002": 4 / L.sp, "0065": 25, "0029": 100, "0027": 74 * u * L.sc, "0074": 60, "0033": 7 * L.am, "0075": 50, "0070": [1, 1, 1], "0042": 520 * u * L.sc, "0045": 1.2, "0046": 5, "0047": 4, "0230": 100 * L.seed });
    FX.add(s, "ADBE Corner Pin", { "Upper Left": [-0.9 * L.w, -0.45 * L.h], "Upper Right": [1.9 * L.w, -0.45 * L.h], "Lower Left": [0.1 * L.w, L.h], "Lower Right": [0.9 * L.w, L.h] }); FX.displace(s, L, 70, 90, 1);
    FX.solid(c, "Nen den").moveToEnd();
    s = FX.adj(c, "Van khoi + mau"); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 190, "Brightness": 22, "Complexity": 7, W: 190, H: 230, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (230 * u * L.sp) + "]"), "Blending Mode": 5 }, 1);
    FX.tritone(s, L);
  }
} },
{ tags: ",plug,light,coin,", D: 4, nat: true, saber: false, c1: "#4d8dff", c2: "#ffc46b", def: {
  id: "starglow", name: "Sao l\u1ea5p l\u00e1nh Starglow", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s = [], a, r;
    for (i = 0; i < 16; i++) {
      r = (15 + 15 * L.rnd(i + 40)) * u;
      s.push({ size: [r, r], fill: [1, 1, 1], pos: [(L.rnd(i) - 0.5) * L.w * 0.9, (L.rnd(i + 20) - 0.5) * L.h * 0.86], scale: FX.x("k=Math.pow(Math.max(0,Math.sin(2*Math.PI*(time*" + L.turn(1 + Math.floor(L.rnd(i + 60) * 2.9)) + "+" + L.rnd(i + 80) + "))),2); [100*k,100*k]") });
    }
    for (i = 0; i < 2; i++) {                 /* preset 9 = cánh trắng hình chữ thập, sau đó chỉnh độ dài từng hướng */
      a = FX.shape(c, i ? "Canh cheo" : "Canh thang", s);
      FX.plug(a, "tc Starglow", { "0059": 9, "0003": 40, "0010": (i ? 44 : 80) * L.sc, "0021": 7 * L.am, "0012": i ? 0 : 1, "0013": i ? 0 : 1, "0014": i ? 0 : 1, "0015": i ? 0 : 1, "0016": i, "0017": i, "0018": i, "0019": i });
      FX.add(a, "ADBE Tint", { "Map White To": i ? L.c2 : L.c1, "Amount to Tint": 100 }); FX.blend(a, "ADD");
    }
    FX.blend(FX.shape(c, "Loi trang", s), "ADD"); FX.glow(FX.adj(c, "Glow"), 40, 40 * u, 0.8 * L.am);
  }
} },
{ tags: ",plug,light,energy,", D: 2.5, nat: true, saber: false, c1: "#ff4fa3", c2: "#fff0fa", def: {
  id: "strokeswoosh", name: "V\u1ec7t s\u00e1ng l\u01b0\u1ee3n 3D Stroke", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, j, s, m, P, x, k = u * L.sc;
    for (i = 0; i < 3; i++) {
      s = FX.solid(c, "Vet " + (i + 1)); P = [];
      for (j = 0; j <= 8; j++) { x = j / 8; P.push([L.cx + (x * 1.7 - 0.85) * 1080 * k, L.cy - (0.25 * Math.sin(x * 4.6 + 0.4 + i * 0.22) - 0.1 + i * 0.035) * 1080 * k]); }
      for (j = 0; j <= 8; j++) { x = 0.25 * 4.6 * Math.cos(j / 8 * 4.6 + 0.4 + i * 0.22) * 1080 * k / 24; m = 1.7 * 1080 * k / 24; P[j] = [P[j][0], P[j][1], -m, x, m, -x]; }
      m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path(P, true));
      x = "u=Math.max(0,Math.min(1,((time*" + L.turn(1) + ")%1)*1.35-" + (i * 0.1) + ")); ";
      FX.plug(s, "tc 3DStrokePath", { "0003": L.c2, "0004": (13 - 3 * i) * u, "0005": 40, "0037": FX.x(x + "ease(u,0.22,1,0,100)"), "0038": FX.x(x + "ease(u,0,0.72,0,100)"), "0066": 1, "0068": 0, "0069": 0, "0070": 50, "0071": 50 });
      FX.blend(s, "ADD");
    }
    FX.add(FX.adj(c, "Glow mau"), "ADBE Glo2", { "Glow Based On": 2, "Glow Threshold": 20, "Glow Radius": 60 * u, "Glow Intensity": 1.3 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",win,light,frame,", D: 1.6, nat: true, saber: false, c1: "#ff9a1f", c2: "#fff3c4", def: {
  id: "winburst", name: "Symbol tr\u00fang th\u01b0\u1edfng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, U = "u=Math.min(1,time/" + L.D + "*" + ((0.7 + 0.3 * L.sp) * 1.15) + "); e=1-Math.pow(1-u,3); f=Math.pow(1-u,1.5); ", i, b, g, l = [], s;
    s = FX.shape(c, "Tia no", [{ star: [14, 0.5 * k, 0.03 * k], fill: L.c1, op: 75 }, { star: [21, 0.42 * k, 0.02 * k], fill: L.c2, rot: 9, op: 45 }]);
    FX.blur(s, 7 * L.u); FX.tr(s, { scale: FX.x(U + "s=25+100*e; [s,s]"), rot: FX.x(U + "u*22"), op: FX.x(U + "Math.min(100,f*" + (110 * L.am) + ")") });
    s = FX.solid(c, "Mo dan ra ngoai", L.c2); FX.ellMask(s, L.cx, L.cy, 0.13 * k, 0.13 * k, 0.22 * k); FX.tr(s, { scale: FX.x(U + "s=130-90*u; [s,s]"), op: FX.x(U + "100*Math.pow(1-u,3)") }); FX.blend(s, "ADD");
    s = FX.shape(c, "Vong sang", [{ size: FX.x(U + "s=" + (2 * k) + "*(0.1+0.4*e); [s,s]"), stroke: L.c2, width: FX.x(U + (k * 0.036) + "*(1-u)+" + (4 * L.u)) }]); FX.tr(s, { op: FX.x(U + "100*f") }); FX.blend(s, "ADD");
    for (i = 1; i <= 22; i++) {
      b = 2 * Math.PI * (i + L.rnd(i) * 0.8) / 22; g = (0.32 + 0.34 * L.rnd(i + 30)) * (0.7 + 0.3 * L.am) * k;
      l.push({ rect: true, size: FX.x(U + "[" + k + "*(0.12*(1-u)+0.01)," + (0.014 * k) + "*(1-u*0.6)]"), round: 9, fill: [(L.c1[0] + 3 * L.c2[0]) / 4, (L.c1[1] + 3 * L.c2[1]) / 4, (L.c1[2] + 3 * L.c2[2]) / 4], pos: FX.x(U + "[e*" + g * Math.cos(b) + ",e*" + g * Math.sin(b) + "]"), rot: b * 180 / Math.PI });
    }
    s = FX.shape(c, "Tia lua", l); FX.tr(s, { op: FX.x(U + "linear(u,0.75,1,100,0)") }); FX.blend(s, "ADD");
    FX.glow(FX.adj(c, "Glow"), 40, 45 * L.u, 0.9 * L.am);
  }
} },
{ tags: ",win,coin,light,magic,", D: 1.5, nat: true, saber: false, c1: "#ffae1a", c2: "#fff6cf", def: {
  id: "trail", name: "V\u1ec7t bay v\u1ec1 \u00f4 ti\u1ec1n th\u1eafng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, A = [-0.62 * k, 0.3 * k], B = [-0.25 * k, -0.5 * k], D = [0.62 * k, -0.3 * k], P = [[A[0], A[1], 0, 0, (B[0] - A[0]) * 2 / 3, (B[1] - A[1]) * 2 / 3], [D[0], D[1], (B[0] - D[0]) * 2 / 3, (B[1] - D[1]) * 2 / 3]],
      U = "v=time/" + L.D + "*" + (1.35 * (0.7 + 0.3 * L.sp)) + "; u=ease(v,0,1,0,1); w=ease(v,0.28,1.15,0,1); ", Q = function (s) { return "s=" + s + "; q=[(1-s)*(1-s)*" + A[0] + "+2*s*(1-s)*" + B[0] + "+s*s*" + D[0] + ",(1-s)*(1-s)*" + A[1] + "+2*s*(1-s)*" + B[1] + "+s*s*" + D[1] + "]; "; }, i, s, l = [], f;
    for (i = 0; i < 6; i++) { f = i / 6; l.push({ path: P, open: true, stroke: L.c2, cap: 2, width: (0.032 - 0.0045 * (5 - i)) * k, trim: [FX.x(U + "100*(w+(u-w)*" + f + ")"), FX.x(U + "100*u")], op: 22 + 10 * i }); }
    s = FX.shape(c, "Duoi sang", l); FX.blur(s, 3 * L.u);
    s = FX.solid(c, "Mau duoi", L.c1); FX.tr(s, { op: 35 }); FX.blend(s, "MULTIPLY");
    for (i = 1, l = []; i <= 30; i++) {
      f = i / 31;
      l.push({ size: [0.011 * k * (0.6 + L.rnd(i)), 0.011 * k * (0.6 + L.rnd(i))], fill: [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], pos: FX.x(U + Q(f) + "z=clamp((u-" + f + ")*2.4,0,1); [q[0]+" + ((L.rnd(i + 40) - 0.5) * 0.16 * k * L.am) + "*Math.sqrt(z),q[1]+" + ((L.rnd(i + 80) - 0.5) * 0.16 * k * L.am) + "*Math.sqrt(z)+" + (0.09 * k) + "*z*z]"), scale: FX.x(U + "z=(u-" + f + ")*2.4; k=z<=0||z>=1?0:100*(1-z); [k,k]") });
    }
    FX.blend(FX.shape(c, "Bui vang", l), "ADD");
    s = FX.shape(c, "Dau sang", [{ size: [0.04 * k, 0.04 * k], fill: L.c2, pos: FX.x(U + Q("u") + "q") }, { star: [4, 0.2 * k, 0.008 * k], fill: L.c2, pos: D, scale: FX.x(U + "k=100*linear(u,0.94,1,0,1)*(1-w); [k,k]") }]); FX.tr(s, { op: FX.x(U + "linear(w,0.94,1,100,0)") }); FX.blend(s, "ADD");
    FX.glow(FX.adj(c, "Glow"), 35, 55 * L.u, 1.2 * L.am);
  }
} },
{ tags: ",frame,light,energy,", D: 2, nat: true, saber: false, c1: "#ffa31a", c2: "#fff4c9", def: {
  id: "frame", name: "Khung s\u00e1ng ch\u1ea1y vi\u1ec1n", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, l = [], i, j, s, off = FX.x("time*" + (360 * L.turn(1)));
    for (j = 0; j < 2; j++) { for (i = 0; i < 7; i++) { l.push({ rect: true, size: [0.72 * k, 0.72 * k], round: 0.07 * k, stroke: i > 4 ? L.c2 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], width: (0.007 + 0.0018 * i) * k, cap: 2, trim: [50 * j + 4.6 * i, 50 * j + 34, off], op: 14 + 12 * i }); } }
    FX.shape(c, "Khung mo", [{ rect: true, size: [0.72 * k, 0.72 * k], round: 0.07 * k, stroke: L.c1, width: 0.009 * k, op: 32 }]);
    s = FX.shape(c, "Dom sang chay", l); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 35, 26 * L.u, 1 * L.am); FX.glow(s, 45, 90 * L.u, 0.7 * L.am);
  }
} },
{ tags: ",frame,light,win,", D: 2, nat: true, saber: false, c1: "#ff8a00", c2: "#fff2b8", def: {
  id: "bulbs", name: "B\u00f3ng \u0111\u00e8n ch\u1ea1y vi\u1ec1n", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, g = 0.072 * k, X = 9, Y = 6, i, x, y, P = [], a = [], b = [], s;
    for (x = -X; x < X; x++) { P.push([x, -Y]); } for (y = -Y; y < Y; y++) { P.push([X, y]); } for (x = X; x > -X; x--) { P.push([x, Y]); } for (y = Y; y > -Y; y--) { P.push([-X, y]); }
    for (i = 0; i < P.length; i++) {
      a.push({ size: [0.031 * k, 0.031 * k], pos: [P[i][0] * g, P[i][1] * g], fill: [L.c1[0] * 0.28, L.c1[1] * 0.28, L.c1[2] * 0.28] });
      b.push({ size: [0.031 * k, 0.031 * k], pos: [P[i][0] * g, P[i][1] * g], fill: L.c2, stroke: L.c1, width: 0.004 * k, op: FX.x("k=(((" + i + "-time*" + (3 * L.turn(2)) + ")%3)+3)%3; k<0.85?ease(k,0,0.15,0,100):ease(k,0.85,1.25,100,0)") });
    }
    FX.shape(c, "Bong tat", a); s = FX.shape(c, "Bong sang", b); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 40, 22 * L.u, 1 * L.am); FX.glow(s, 45, 75 * L.u, 0.6 * L.am);
  }
} },
{ tags: ",plug,frame,energy,", D: 3, nat: false, saber: true, c1: "#ff6a14", c2: "#ffd36b", def: {
  id: "saberframe", name: "Khung Saber ch\u1ea1y vi\u1ec1n", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, h = 0.36 * k, r = 0.07 * k, b = r * 0.5523, i, s, m, x = L.cx, y = L.cy;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber khung " + (i + 1)); m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
      m.property("ADBE Mask Shape").setValue(FX.path([[x - h + r, y - h, -b, 0, 0, 0], [x + h - r, y - h, 0, 0, b, 0], [x + h, y - h + r, 0, -b, 0, 0], [x + h, y + h - r, 0, 0, 0, b], [x + h - r, y + h, b, 0, 0, 0], [x - h + r, y + h, 0, 0, -b, 0], [x - h, y + h - r, 0, b, 0, 0], [x - h, y - h + r, 0, 0, 0, -b]]));
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 2, "0003": i ? L.c2 : L.c1, "0004": 45 * L.am, "0005": 3.4 * u, "0111": 0, "0008": 100, "0010": 0, "0011": 54, "0119": FX.x("time*" + (360 * L.turn(1)) + "+" + (180 * i)), "0018": 22 * L.am, "0094": 45 * L.sc, "1094": 22 * L.sc * u, "1085": Math.min(5, 1.1 * L.sp), "0085": Math.min(5, 1.1 * L.sp), "0120": L.seed + 9 * i }); FX.blend(s, "ADD");
    }
  }
} },
{ tags: ",win,text,light,", D: 3, nat: true, saber: false, c1: "#e0620c", c2: "#ffe27a", def: {
  id: "wintext", name: "Ch\u1eef th\u1eafng \u0111\u1eadp xu\u1ed1ng", alpha: true, full: false, art: false, txt: true, noimg: false, say: "BIG WIN", pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, G = FX.comp("Logo", L, L.dur), B = FX.logo(G, L.text, 394 * L.u * L.sc, L), W = FX.comp("Logo + vet sang", L, L.dur), a = W.layers.add(G), H = Math.min(B.h, 0.32 * k), X = B.w / 2 + 0.92 * H, s, m, i, b, g, l = [],
      U = "a=time*" + (0.6 + 0.4 * L.sp) + "; k=a-0.2; z=" + L.D + "-time; ", S = U + "s=k<0?3.2-2.2*Math.pow(a/0.2,2):1+" + (0.13 * L.am) + "*Math.exp(-k*7)*Math.sin(k*30+1.6)+0.012*Math.sin(k*5); if(z<0.25){s*=Math.max(0.001,z/0.25*(1+1.6*(1-z/0.25)))}; ",
      P = FX.x(U + "d=k<0?0:Math.exp(-k*9)*" + (0.016 * L.am * k) + "; [" + L.cx + "+Math.sin(k*71)*d," + L.cy + "-Math.cos(k*57)*d]"), Z = FX.x(S + "[s*100,s*100]"), C = [(3 * L.c1[0] + 7 * L.c2[0]) / 10, (3 * L.c1[1] + 7 * L.c2[1]) / 10, (3 * L.c1[2] + 7 * L.c2[2]) / 10];
    FX.sweep(W, a, L, H, "u=clamp((time/" + L.D + "-0.36)/0.3,0,1); [(u*2-1)*" + X + ",0]", [0.85 + 0.15 * L.c2[0], 0.85 + 0.15 * L.c2[1], 0.85 + 0.15 * L.c2[2]]);
    for (i = 0; i < 2; i++) {
      s = FX.shape(c, i ? "Vong xung" : "Quang vong xung", [{ size: FX.x(U + "r=k<0?0:(0.25+0.95*(1-Math.exp(-k*5)))*" + (2 * k) + "; [r,r/1.55]"), stroke: i ? C : L.c1, width: FX.x(U + "k<0?0:" + ((i ? 0.022 : 0.09) * k) + "*Math.exp(-k*5.5)+" + ((i ? 3 : 10) * L.u)) }]);
      FX.blur(s, (i ? 3 : 34) * L.u); FX.tr(s, { op: FX.x(U + "k<0?0:" + Math.min(100, i ? 100 : 100 * L.am) + "*Math.exp(-k*" + (i ? 5.5 : 4) + ")") }); FX.blend(s, "ADD");
    }
    for (i = 1; i <= 30; i++) {
      b = 2 * Math.PI * (i + L.rnd(i) * 0.8) / 30; g = (0.45 + 0.5 * L.rnd(i + 40)) * (0.6 + 0.4 * L.am) * k;
      l.push({ rect: true, size: [0.055 * k, 0.009 * k], round: 9, fill: C, pos: FX.x(U + "k=Math.max(0,k); e=1-Math.exp(-k*5); [" + (Math.cos(b) * B.w * 0.42) + "+e*" + (g * Math.cos(b)) + "," + (-Math.sin(b) * 0.62 * B.h * 0.5) + "-e*" + (g * Math.sin(b) * 0.62) + "+" + (0.35 * k) + "*k*k]"),
        rot: FX.x(U + "k=Math.max(0,k); f=Math.exp(-k*5)*3; radiansToDegrees(Math.atan2(" + (-Math.sin(b) * 0.62) + "*f+0.7*k," + Math.cos(b) + "*f))") });
    }
    s = FX.shape(c, "Tia lua", l); FX.tr(s, { op: FX.x(U + "k<0?0:100*clamp(1.4-k*1.7,0,1)") }); FX.glow(s, 40, 30 * L.u, 0.8 * L.am);
    s = c.layers.add(G); s.name = "Quang sau chu"; FX.add(s, "ADBE Fill", { "Color": L.c1 }); FX.blur(s, 34 * L.u); FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "k<0?0:Math.min(100," + (100 * L.am) + "*(Math.exp(-k*3)+0.18))") });
    s = c.layers.add(W); s.name = "Chu"; FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "100*clamp(a/0.12,0,1)") });
    s = c.layers.add(G); s.name = "Loe trang"; FX.add(s, "ADBE Fill", { "Color": [1, 1, 1] }); FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "k<0?0:100*Math.exp(-k*11)") });
  }
} },
{ tags: ",win,text,coin,", D: 3, nat: true, saber: false, c1: "#e0620c", c2: "#ffe27a", def: {
  id: "count", name: "S\u1ed1 ti\u1ec1n th\u1eafng ch\u1ea1y", alpha: true, full: false, art: false, txt: true, noimg: true, say: "1,250,000", pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, N = FX.amount(L.text), F = String(N).replace(/\B(?=(\d{3})+$)/g, ","), v = 0.7 + 0.3 * L.sp, U = "u=clamp(time/" + (L.D * 0.72) + "*" + v + ",0,1); k=time-" + (L.D * 0.72 / v) + "; ", G = FX.comp("So tien", L, L.dur), B, s, i, l = [], S, P = Math.max(0.5, L.sp) * 1.3;
    B = FX.logo(G, F, 394 * L.u * L.sc, L, U + "n=String(Math.floor(" + N + "*(1-Math.pow(1-u,3))+0.001)); r=''; for(i=0;i<n.length;i++){if(i>0&&(n.length-i)%3==0){r+=','}; r+=n.charAt(i)}; r");
    S = FX.x(U + "s=u<1?1+0.012*Math.sin(time*40):1+" + (0.16 * L.am) + "*Math.exp(-k*6)*Math.cos(k*17); [s*100,s*100]");
    s = c.layers.add(G); s.name = "Quang sau so"; FX.add(s, "ADBE Fill", { "Color": L.c1 }); FX.blur(s, 40 * L.u); FX.tr(s, { scale: S, op: FX.x(U + "Math.min(100," + (100 * L.am) + "*(0.35*u+(u<1?0:Math.exp(-k*4))))") });
    s = c.layers.add(G); s.name = "So tien"; FX.tr(s, { scale: S });
    s = c.layers.add(G); s.name = "Loe trang"; FX.add(s, "ADBE Fill", { "Color": [1, 1, 1] }); FX.tr(s, { scale: S, op: FX.x(U + "u<1?0:90*Math.exp(-k*7)") });
    for (i = 1; i <= 9; i++) {
      U = "p=time*" + P + "+" + L.rnd(i) + "; n=Math.floor(p); z=p-n; ";
      l.push({ star: [4, 0.075 * k, 0.005 * k], fill: [0.4 * L.c2[0] + 0.6, 0.4 * L.c2[1] + 0.6, 0.4 * L.c2[2] + 0.6], pos: FX.x(U + "seedRandom(n*31+" + (i * 7 + L.seed) + ",true); [(random()-0.5)*" + (B.w * 1.02) + ",(random()-0.5)*" + (B.h * 0.9) + "]"), scale: FX.x(U + "k=Math.pow(Math.sin(z*Math.PI),2)*" + (100 * L.am) + "; [k,k]") });
    }
    s = FX.shape(c, "Lap lanh", l); FX.glow(s, 40, 20 * L.u, 0.8 * L.am);
  }
} },
{ tags: ",win,frame,light,", D: 2.4, nat: true, saber: false, c1: "#ff8a1c", c2: "#fff2b0", def: {
  id: "payline", name: "\u0110\u01b0\u1eddng th\u1eafng", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, G = 0.27 * k, v = 2.4 * (0.7 + 0.3 * L.sp), Y = [0, -1, 0, 1, 0], P = [], i, s, l = [], g = [], h = [], q, W = FX.comp("Duong thang (sua path o day)", L, L.dur),
      U = "T=time/" + L.D + "; u=clamp(T*" + v + ",0,1); k=Math.max(0,T-" + (1 / v) + ")*" + L.D + "; b=u<1?1:0.62+0.38*Math.cos(k*11); f=linear(T,0.88,1,1,0); ";
    for (i = 0; i < 5; i++) { P.push([(i - 2) * G, Y[i] * G]); }
    FX.shape(W, "Duong thang", [{ path: P, open: true, stroke: L.c2, width: 0.012 * k, cap: 2, trim: [0, FX.x(U + "u*100")] }, { path: P, open: true, stroke: L.c1, width: 0.024 * k, cap: 2, trim: [0, FX.x(U + "u*100")], op: 45 }]);
    q = FX.shape(W, "Quang duong", [{ path: P, open: true, stroke: L.c1, width: 0.06 * k, cap: 2, trim: [0, FX.x(U + "u*100")] }]); FX.blur(q, 34 * L.u); FX.tr(q, { op: Math.min(100, 90 * L.am) }); FX.blend(q, "ADD");
    for (i = 0; i < 5; i++) {
      s = U + "e=Math.max(0,(u-" + (i / 4) + ")*" + (L.D / v) + ")+k; ";
      l.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, stroke: L.c2, width: 0.009 * k, pos: P[i], scale: FX.x(s + "z=100+16*Math.exp(-e*9)*Math.cos(e*20); [z,z]"), op: FX.x(s + "u<" + (i / 4) + "?0:100") });
      g.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, fill: [L.c1[0] * 0.4 + L.c2[0] * 0.6, L.c1[1] * 0.4 + L.c2[1] * 0.6, L.c1[2] * 0.4 + L.c2[2] * 0.6], pos: P[i], op: FX.x(s + "u<" + (i / 4) + "?0:7+60*Math.exp(-e*7)") });
      h.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, stroke: L.c1, width: 0.03 * k, pos: P[i], op: FX.x(s + "u<" + (i / 4) + "?0:100") });
    }
    FX.blend(FX.shape(W, "Loe trong o", g), "ADD"); q = FX.shape(W, "Quang o", h); FX.blur(q, 20 * L.u); FX.tr(q, { op: Math.min(100, 80 * L.am) }); FX.blend(q, "ADD"); FX.shape(W, "Khung o", l);
    s = U + "x=(u*4-2)*" + G + "; n=Math.min(3,Math.floor(u*4)); w=u*4-n; y=[0,-1,0,1,0]; [x,(y[n]+(y[n+1]-y[n])*w)*" + G + "]";
    s = FX.shape(W, "Dau tia", [{ size: [0.045 * k, 0.045 * k], fill: L.c2, pos: FX.x(s) }]); FX.tr(s, { op: FX.x(U + "u<1?100:0") }); FX.blend(s, "ADD");
    FX.glow(s, 35, 40 * L.u, 1.1 * L.am);
    s = c.layers.add(W); s.name = "Nhay va tat"; FX.tr(s, { op: FX.x(U + "100*b*f") });
  }
} },
{ tags: ",win,frame,light,", D: 4, nat: true, saber: false, c1: "#b3121f", c2: "#ffd257", def: {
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
} },
{ tags: ",win,frame,", D: 2.4, nat: true, saber: false, c1: "#e8a21c", c2: "#38c8f0", def: {
  id: "tumble", name: "Symbol r\u01a1i n\u1ea3y", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, G = 0.29 * k, i, j, s, U, v = 0.75 + 0.25 * L.sp;
    for (i = 0; i < 5; i++) { for (j = 0; j < 3; j++) {
      s = FX.shape(c, "Symbol cot " + (i + 1) + " hang " + (3 - j), FX.sym(Math.floor(L.rnd(i * 3 + j + 1) * 5.99), G, L));
      U = "a=time*" + v + "-" + (i * 0.09 + j * 0.07) + "; b=" + (L.D - 0.02 - (4 - i) * 0.05 - j * 0.03) + "-time; w=a-0.36; q=w<0?0:Math.exp(-w*8)*" + L.am + "; ";
      FX.tr(s, { anchor: [0, 0.4 * G], pos: FX.x(U + "y=" + (L.cy - (j - 1.4) * G) + "; if(w<0){m=Math.max(a,0)/0.36; y-=" + (1.25 * k) + "*(1-m*m)}else{y-=Math.abs(Math.sin(w*11))*" + (0.055 * k) + "*q}; if(b<0.36){m=1-Math.max(b,0)/0.36; y+=" + (1.3 * k) + "*m*m}; [" + (L.cx + (i - 2) * G) + ",y]"),
        scale: FX.x(U + "s=w<0?1-0.08*Math.max(a,0)/0.36:1+0.2*q*Math.cos(w*22); [s*100,(2-s)*100]") });
    } }
  }
} },
{ tags: ",frame,energy,light,win,", D: 2, nat: true, saber: false, c1: "#ff5a1f", c2: "#ffe48a", def: {
  id: "anticip", name: "Reel h\u1ed3i h\u1ed9p", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, n = 2 * L.revs(4) + (L.loop === "native" ? 0 : 0.37), U = "w=(time*" + (n / L.D) + ")%1; h=Math.exp(-w*5)+(w>0.25?0.6*Math.exp(-((w+0.75)%1)*6):0); ", i, a, l = [], s, H, m, e, C = [(6 * L.c1[0] + 4 * L.c2[0]) / 10, (6 * L.c1[1] + 4 * L.c2[1]) / 10, (6 * L.c1[2] + 4 * L.c2[2]) / 10], halo = function (n, w, b, o) { var q = FX.shape(c, n, [{ rect: true, size: [0.34 * k, 0.88 * k], round: 0.03 * k, stroke: L.c1, width: w * k }]); FX.blur(q, b * L.u); FX.tr(q, { op: FX.x(U + "Math.min(100," + (o * L.am) + "*(0.45+0.8*h))") }); FX.blend(q, "ADD"); }, box = { rect: true, size: [0.34 * k, 0.88 * k], round: 0.03 * k };
    s = FX.solid(c, "Sang trong cot", L.c1, 0.34 * k, 0.88 * k); FX.tr(s, { op: FX.x(U + "7+12*h") });
    for (i = 1; i <= 40; i++) {
      a = L.rnd(i) * 2 - 1; a = (a < 0 ? -1 : 1) * (1 - a * a * 0.9); H = FX.u(L, L.revs(4) / L.revs(1) * (1 + Math.floor(L.rnd(i + 50) * 3)), L.rnd(i + 100)); m = (0.05 + 0.13 * L.rnd(i + 150)) * k;
      l.push({ size: [0.0055 * k, 2 * m], fill: C, pos: FX.x(H + "[" + (a * 0.155 * k) + ",(0.62-1.24*u)*" + k + "]"), op: 30 + 70 * Math.abs(a) });
    }
    s = FX.shape(c, "Vet sang doc", l); FX.blur(s, 5 * L.u, 3); FX.tr(s, { op: Math.min(100, 85 * L.am) }); FX.blend(s, "ADD");
    m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path([[-0.17 * k, -0.44 * k], [0.17 * k, -0.44 * k], [0.17 * k, 0.44 * k], [-0.17 * k, 0.44 * k]]));
    halo("Quang rong", 0.12, 90, 45); halo("Quang sat vien", 0.04, 22, 85); box.stroke = [(L.c1[0] + 3 * L.c2[0]) / 4, (L.c1[1] + 3 * L.c2[1]) / 4, (L.c1[2] + 3 * L.c2[2]) / 4]; box.width = 0.01 * k; s = FX.shape(c, "Khung cot", [box]); FX.tr(s, { op: FX.x(U + "Math.min(100,55+45*h)") }); FX.blend(s, "ADD");
    for (i = 0, l = []; i < 6; i++) {
      H = FX.u(L, L.revs(4) / L.revs(1), Math.floor(i / 2) / 3); a = (i % 2 ? 1 : -1) * 0.17 * k; e = FX.x(H + "100*Math.sin(u*Math.PI)");
      l.push({ size: [0.03 * k, 0.03 * k], fill: L.c2, pos: FX.x(H + "[" + a + ",(1-2*u)*" + (0.4136 * k) + "]"), op: e }); l.push({ size: [0.012 * k, 0.24 * k], fill: C, pos: FX.x(H + "[" + a + ",(1-2*u)*" + (0.4136 * k) + "+" + (0.08 * k) + "]"), op: FX.x(H + "60*Math.pow(Math.sin(u*Math.PI),2)") });
    }
    s = FX.shape(c, "Dom chay mep", l); FX.glow(s, 35, 30 * L.u, 0.8 * L.am); FX.blend(s, "ADD");
  }
} },
{ tags: ",magic,light,win,", D: 3, nat: true, saber: false, c1: "#ff9d1e", c2: "#fff4c2", def: {
  id: "pillar", name: "C\u1ed9t s\u00e1ng tri\u1ec7u h\u1ed3i", alpha: false, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, y = L.cy + 0.34 * k, i, s, l = [], H, r, z, PU = "0.88+0.12*Math.sin(time*" + (6.28319 * L.turn(4)) + ")", C = [(3 * L.c1[0] + 7 * L.c2[0]) / 10, (3 * L.c1[1] + 7 * L.c2[1]) / 10, (3 * L.c1[2] + 7 * L.c2[2]) / 10],
      beam = function (n, w1, w2, col, bl, op, o) { o = L.cx + (o || 0) * k; var q = FX.solid(c, n, col), m = q.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path([[o - w1 * k, y], [o + w1 * k, y], [o + w2 * k, y - 0.88 * k], [o - w2 * k, y - 0.88 * k]])); FX.ramp(q, [L.cx, y - 0.02 * k], col, [L.cx, y - 0.82 * k], [0, 0, 0]); FX.blur(q, bl * k, 2); FX.tr(q, { op: FX.x(Math.min(100, op * L.am) + "*(" + PU + ")") }); FX.blend(q, "ADD"); };
    beam("Cot rong", 0.13, 0.17, L.c1, 0.03, 38); beam("Vach trai", 0.016, 0.02, L.c1, 0.014, 60, -0.12); beam("Vach phai", 0.016, 0.02, L.c1, 0.014, 60, 0.12); beam("Loi sang", 0.022, 0.03, C, 0.016, 62);
    for (i = 0; i < 4; i++) {
      H = FX.u(L, L.revs(2) / L.revs(1), i / 4);
      l.push({ size: FX.x(H + "w=" + (2 * k) + "*(0.12+0.17*Math.sqrt(u)); [w,w/4.6]"), stroke: C, width: 0.011 * k, pos: FX.x(H + "[0," + (0.34 * k) + "-u*" + (0.66 * k) + "]"), op: FX.x(H + "80*Math.pow(Math.sin(u*Math.PI),0.8)*(1-u*0.5)") });
    }
    FX.blend(FX.shape(c, "Vong bay len", l), "ADD");
    for (i = 1, l = []; i <= 44; i++) {
      z = L.rnd(i) - 0.5; r = i >= 26; H = FX.u(L, 1 + Math.floor(L.rnd(i + 50) * 2.99) + (r ? 1 : 0), L.rnd(i + 100)); s = (0.007 + 0.01 * L.rnd(i + 150)) * k;
      l.push({ size: r ? [0.005 * k, 0.15 * k] : [s, s], fill: r ? C : L.c2, pos: FX.x(H + "[" + (z * (r ? 0.24 : 0.5) * k) + "*(1+0.35*u)" + (r ? "" : "+" + (0.02 * k) + "*Math.sin(u*12.566+" + i + ")") + "," + (0.34 * k) + "-u*" + ((r ? 0.95 : 0.8) * k) + "]"), op: FX.x(H + (r ? 70 : 100) + "*Math.sin(u*Math.PI)" + (r ? "" : "*(0.55+0.45*Math.sin(u*40+" + i + "))")) });
    }
    FX.blend(FX.shape(c, "Vet va bui", l), "ADD");
    s = FX.solid(c, "Loe chan cot", L.c1); FX.ellMask(s, L.cx, y, 0.2 * k, 0.045 * k, 0.13 * k); FX.tr(s, { op: FX.x(Math.min(100, 90 * L.am) + "*(" + PU + ")") }); FX.blend(s, "ADD");
    s = FX.shape(c, "Vong chan cot", [{ size: [0.16 * k, 0.035 * k], fill: L.c2, pos: [0, 0.34 * k] }, { size: [0.5 * k, 0.5 * k / 4.4], stroke: L.c2, width: 0.007 * k, pos: [0, 0.34 * k], op: 70 }]); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 60, 50 * L.u, 0.45 * L.am);
  }
} },
{ tags: ",frame,light,", D: 2, nat: true, saber: false, c1: "#12a04a", c2: "#ffe08a", def: {
  id: "spinbtn", name: "N\u00fat Spin", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc, w = [1, 1, 1], M = function (a, b, q) { return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; }, X = function (a, q) { return [Math.min(1, a[0] * q), Math.min(1, a[1] * q), Math.min(1, a[2] * q)]; }, s, l = [], i, j, b = FX.comp("Nut", L, L.dur), f, m, t = 360 * L.turn(2),
      disc = function (n, r, top, bot) { var q = FX.solid(b, n, top), g = r * k; FX.ellMask(q, L.cx, L.cy, g, g, 0); if (bot) { FX.ramp(q, [L.cx, L.cy - g], top, [L.cx, L.cy + g], bot); } return q; };
    disc("Vanh ngoai", 0.34, M(L.c2, w, 0.35), X(L.c2, 0.32)); disc("Vanh trong", 0.318, X(L.c2, 0.4), M(L.c2, w, 0.2)); disc("Ranh toi", 0.29, X(L.c1, 0.14)); disc("Mat nut", 0.275, M(L.c1, w, 0.12), X(L.c1, 0.5));
    s = FX.solid(b, "Hat sang duoi", L.c1); FX.ellMask(s, L.cx, L.cy + 0.15 * k, 0.12 * k, 0.09 * k, 0.12 * k); FX.tr(s, { op: 55 }); FX.blend(s, "ADD");
    s = FX.solid(b, "Bong kinh", w); FX.ellMask(s, L.cx, L.cy - 0.125 * k, 0.2 * k, 0.125 * k, 0); FX.add(s, "ADBE Linear Wipe", { "Transition Completion": 45, "Wipe Angle": 0, "Feather": 190 * L.u * L.sc }); FX.tr(s, { op: 42 });
    for (j = 0; j < 2; j++) {
      f = j ? M(L.c2, w, 0.7) : X(L.c1, 0.12);
      s = FX.shape(b, j ? "Mui ten" : "Bong mui ten", [
        { path: [[0.074 * k, -0.075 * k], [0.196 * k, -0.075 * k], [0.135 * k, 0.012 * k]], fill: f }, { path: [[-0.074 * k, 0.075 * k], [-0.196 * k, 0.075 * k], [-0.135 * k, -0.012 * k]], fill: f },
        { size: [0.27 * k, 0.27 * k], stroke: f, width: 0.04 * k, trim: [0, 40, -67] }, { size: [0.27 * k, 0.27 * k], stroke: f, width: 0.04 * k, trim: [0, 40, 113] }]);
      FX.tr(s, { rot: FX.x("time*" + t), op: j ? 100 : 60, pos: [L.cx, L.cy + (j ? 0 : 0.008 * k)] });
    }
    m = FX.comp("Vet loe", L, L.dur); s = FX.shape(m, "Vet loe", [{ rect: true, size: [0.085 * k, 0.9 * k], fill: w, op: 50 }, { rect: true, size: [0.022 * k, 0.9 * k], pos: [-0.078 * k, 0], fill: w, op: 40 }]);
    FX.tr(s, { rot: 24, pos: FX.x("u=Math.min(1,((time*" + ((L.loop === "native" ? L.revs(4) : 1.37) / L.D) + ")%1)*1.7); [" + L.cx + "+(u*1.5-0.75)*" + k + "," + L.cy + "]") });
    s = b.layers.add(m); FX.ellMask(s, L.cx, L.cy, 0.275 * k, 0.275 * k, 0);
    s = c.layers.add(b); s.name = "Nut"; f = FX.x("s=100+2*Math.sin(time*" + (6.28319 * L.turn(4)) + "); [s,s]"); FX.tr(s, { scale: f });
    for (j = 0; j < 2; j++) { for (i = 0; i < 6; i++) { l.push({ size: [0.658 * k, 0.658 * k], stroke: i > 3 ? M(L.c2, w, 0.7) : L.c2, width: (0.012 + 0.002 * i) * k, cap: 2, trim: [50 * j + 4.8 * i, 50 * j + 30, FX.x("time*" + t + "-108")], op: 14 + 14 * i }); } }
    s = FX.shape(c, "Dom chay quanh vanh", l); FX.tr(s, { scale: f, op: Math.min(100, 100 * L.am) }); FX.glow(s, 35, 24 * L.u, 1 * L.am); FX.blend(s, "ADD");
  }
} },
{ tags: ",magic,light,win,", D: 3, nat: true, saber: false, c1: "#1450d8", c2: "#9fe8ff", def: {
  id: "gem", name: "\u0110\u00e1 qu\u00fd l\u1ea5p l\u00e1nh", alpha: true, full: false, art: false, txt: false, noimg: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u * L.sc * 0.36, R = [1, 0.74, 0.44, 0], ap = 0.92388, l = [], e = [], g = [], s, j, d, v, id, ph, A, Z, F, P = function (r, a) { return [r * k * Math.cos(a), -r * k * Math.sin(a)]; }, i, u, K = [0.8, 0.95, 0.62], O = [0.05, 0.05, 0.2], m = Math.PI / 8;
    for (v = 0; v < 3; v++) { for (s = 0; s < 8; s++) { for (j = 0; j < 2; j++) {
      id = s * 2 + j + v * 16; A = s * 2 * m; Z = A + (j ? m : -m);
      F = v < 2 ? [P(R[v] * ap, A), P(R[v], Z), P(R[v + 1], Z), P(R[v + 1] * ap, A)] : [P(R[2] * ap, A), P(R[2], Z), [0, 0]];
      ph = (s + j * 0.5) / 8 * 6.28319 * [1, -2, 1][v] + v * 2.1 + L.rnd(id) * 1.3; d = 0.12 * 0.7 * (R[v] + R[v + 1]) / 2 * Math.sin((A + Z) / 2);
      l.push({ path: F, fill: FX.x("b=Math.pow(0.5+0.5*Math.sin(time*" + (6.28319 * L.turn(4)) + "+" + ph + "),1.6)*" + K[v] + "+" + (O[v] + d) + "; a=[" + L.c1.join(",") + "]; z=[" + L.c2.join(",") + "]; w=0.35*linear(b,0.75,1,0,1); o=[]; for(i=0;i<3;i++){o[i]=b<0.5?a[i]*(0.16+0.84*Math.max(0,b*2)):a[i]+(z[i]+(1-z[i])*w-a[i])*Math.min(1,b*2-1)}; [o[0],o[1],o[2],1]") });
      if (v < 2) { e.push({ path: [P(R[v], Z), P(R[v + 1], Z)], open: true, stroke: L.c2, width: 0.01 * k, op: 40 }); } if (!j) { e.push({ path: [P(R[v] * ap, A), P(R[v + 1] * ap, A)], open: true, stroke: L.c2, width: 0.01 * k, op: 40 }); }
    } } }
    for (i = 0; i < 3; i++) { for (F = [], s = 0; s < 8; s++) { F.push(P(R[i], (2 * s + 1) * m)); } e.push({ path: F, stroke: L.c2, width: 0.012 * k, op: 45 }); if (!i) { u = FX.shape(c, "Quang vien da", [{ path: F, fill: L.c1 }]); FX.blur(u, 30 * L.u); FX.tr(u, { op: Math.min(100, 60 * L.am) }); } }
    FX.shape(c, "Cac mat cat", l); FX.shape(c, "Canh", e);
    for (i = 0; i < 6; i++) { s = P(i < 3 ? 0.98 : 0.74, (Math.floor(L.rnd(i + 80) * 8) * 2 + 1) * m); g.push({ star: [4, 0.42 * k, 0.022 * k], fill: [0.3 * L.c2[0] + 0.7, 0.3 * L.c2[1] + 0.7, 0.3 * L.c2[2] + 0.7], pos: s, scale: FX.x(FX.u(L, L.revs(4) / L.revs(1), i / 6) + "e=100*Math.pow(Math.max(0,1-Math.abs(u-0.5)*5),1.5); [e,e]") }); }
    s = FX.shape(c, "Sao chop", g); FX.glow(s, 30, 30 * L.u, 1.1 * L.am);
  }
} }
];
var TAGS = [["win", "Th\u1eafng l\u1edbn"], ["frame", "Khung & vi\u1ec1n symbol"], ["coin", "V\u00e0ng & h\u1ea1t"], ["fire", "L\u1eeda & kh\u00f3i"], ["energy", "N\u0103ng l\u01b0\u1ee3ng"], ["magic", "Ph\u00e9p thu\u1eadt"], ["light", "\u00c1nh s\u00e1ng"], ["text", "Ch\u1eef & logo"], ["amb", "Kh\u00f4ng kh\u00ed & n\u1ec1n"], ["trans", "Chuy\u1ec3n c\u1ea3nh"], ["plug", "C\u1ea7n plugin ngo\u00e0i"]];
(function (thisObj, FX, LIB, TAGS) {
  var win = (thisObj instanceof Panel) ? thisObj : new Window("palette", "AE FX Library", undefined, { resizeable: true });
  var LOOPS = [["auto", "T\u1ef1 ch\u1ecdn"], ["native", "Loop g\u1ed1c (Cycle)"], ["cross", "Crossfade"], ["echo", "Loop Echo"], ["saber", "Loop Saber"], ["pingpong", "Ping-pong"], ["none", "Kh\u00f4ng loop"]];
  var BLACKS = [["unmult", "Trong su\u1ed1t (unmult)"], ["add", "Blend Add"], ["screen", "Blend Screen"], ["none", "Gi\u1eef n\u1ec1n \u0111en"]];
  var shown = [], c1 = "#ff5a0a", c2 = "#ffe9a0", g, i, ui = {}, pic = null;
  win.orientation = "column"; win.alignChildren = ["fill", "top"]; win.margins = 8; win.spacing = 6;

  function row(parent, label) { var r = parent.add("group"), t; r.alignChildren = ["left", "center"]; r.spacing = 6; if (label) { t = r.add("statictext", undefined, label); t.preferredSize.width = 74; } return r; }
  function drop(parent, list) { var a = [], k, d; for (k = 0; k < list.length; k++) { a.push(list[k][1]); } d = parent.add("dropdownlist", undefined, a); d.selection = 0; return d; }
  function field(parent, label, v) { parent.add("statictext", undefined, label); var e = parent.add("edittext", undefined, v); e.characters = 5; return e; }
  function val(e, d) { var n = parseFloat(String(e.text).replace(",", ".")); return isNaN(n) || n <= 0 ? d : n; }
  function toHex(n) { var s = n.toString(16); while (s.length < 6) { s = "0" + s; } return "#" + s; }

  g = row(win, "Tag"); ui.tag = drop(g, [["", "T\u1ea5t c\u1ea3"]].concat(TAGS));
  g = row(win, "T\u00ecm"); ui.q = g.add("edittext", undefined, ""); ui.q.characters = 22;
  ui.list = win.add("listbox", undefined, [], { multiselect: true }); ui.list.preferredSize = [280, 210]; ui.list.alignment = ["fill", "fill"];
  win.add("statictext", undefined, "Gi\u1eef Ctrl \u0111\u1ec3 ch\u1ecdn nhi\u1ec1u r\u1ed3i b\u1ea5m G\u1ed9p");
  g = row(win, "Loop"); ui.loop = drop(g, LOOPS);
  g = row(win, "N\u1ec1n \u0111en"); ui.black = drop(g, BLACKS);
  g = row(win, "Th\u00f4ng s\u1ed1"); ui.sp = field(g, "T\u1ed1c \u0111\u1ed9", "1"); ui.sc = field(g, "C\u1ee1", "1"); ui.am = field(g, "M\u1ea1nh", "1");
  g = row(win, ""); ui.seed = field(g, "Seed", "1");
  g = row(win, "Th\u1eddi gian"); ui.D = field(g, "Gi\u00e2y", "4"); ui.fr = field(g, "Frame", "60"); ui.fps = field(g, "fps", "15");
  g = row(win, "M\u00e0u"); ui.own = g.add("checkbox", undefined, "\u0110\u1ed5i m\u00e0u"); ui.c1 = g.add("button", undefined, c1); ui.c2 = g.add("button", undefined, c2);
  g = row(win, "N\u1ed9i dung"); ui.src = drop(g, [["", "Ch\u1eef"], ["layer", "Layer \u0111ang ch\u1ecdn"], ["img", "File h\u00ecnh"]]); ui.pick = g.add("button", undefined, "Ch\u1ecdn h\u00ecnh...");
  g = row(win, "Ch\u1eef"); ui.text = g.add("edittext", undefined, "AE FX"); ui.text.characters = 18;
  ui.insert = win.add("checkbox", undefined, "Ch\u00e8n v\u00e0o comp \u0111ang m\u1edf"); ui.insert.value = true;
  g = win.add("group"); g.alignChildren = ["fill", "center"]; ui.make = g.add("button", undefined, "T\u1ea1o hi\u1ec7u \u1ee9ng"); ui.mix = g.add("button", undefined, "G\u1ed9p c\u00e1c m\u1ee5c \u0111\u00e3 ch\u1ecdn");
  g = win.add("panel", undefined, "Layer \u0111ang ch\u1ecdn"); g.orientation = "column"; g.alignChildren = ["fill", "top"]; g.margins = 10; g.spacing = 6; i = g; g = i.add("group"); g.alignChildren = ["fill", "center"];
  ui.un = g.add("button", undefined, "Kh\u1eed \u0111en"); ui.lc = g.add("button", undefined, "Loop crossfade"); ui.lp = g.add("button", undefined, "Loop ping-pong");
  g = i.add("group"); g.alignChildren = ["fill", "center"]; ui.le = g.add("button", undefined, "Loop Echo"); ui.ls = g.add("button", undefined, "Loop Saber");

  function fill() {
    var tag = ui.tag.selection.index ? TAGS[ui.tag.selection.index - 1][0] : "", q = ui.q.text.toLowerCase(), k;
    ui.list.removeAll(); shown = [];
    for (k = 0; k < LIB.length; k++) {
      if (tag && LIB[k].tags.indexOf("," + tag + ",") < 0) { continue; }
      if (q && (LIB[k].def.name + " " + LIB[k].def.id).toLowerCase().indexOf(q) < 0) { continue; }
      shown.push(LIB[k]); ui.list.add("item", LIB[k].def.name);
    }
  }
  function picked() {
    var s = ui.list.selection, a = [], k; if (!s) { return a; } if (s.length === undefined) { s = [s]; }
    for (k = 0; k < s.length; k++) { a.push(shown[s[k].index]); } return a;
  }
  function rate() { return Math.min(99, Math.max(1, val(ui.fps, 15))); }
  function snap(s) { return Math.max(5, Math.round(s * rate())) / rate(); }       /* luôn tròn frame, ít nhất 5 frame */
  function show(s) { s = snap(s); ui.D.text = String(Math.round(s * 1000) / 1000); ui.fr.text = String(Math.round(s * rate())); }
  function opts(it, D) {
    var a = app.project ? app.project.activeItem : null, use = a && a instanceof CompItem, tx = ui.text.text || "AE FX", sr = ["", "layer", "img"][ui.src.selection.index], lp = LOOPS[ui.loop.selection.index][0];
    if (lp === "auto" || (lp === "native" && !it.nat) || (lp === "saber" && !it.saber)) { lp = it.nat ? "native" : (it.saber ? "saber" : "cross"); }
    return { w: use ? a.width : 1920, h: use ? a.height : 1080, fps: rate(), D: D, loop: lp, sp: val(ui.sp, 1), sc: val(ui.sc, 1), am: val(ui.am, 1), seed: val(ui.seed, 1), c1: ui.own.value ? c1 : it.c1, c2: ui.own.value ? c2 : it.c2, text: tx, src: sr || (tx === "AE FX" ? "" : "text"), img: sr === "img" ? pic : null };
  }
  function go(list, name) {
    var D = snap(val(ui.D, 4)), items = [], k;
    D = Math.floor(D * 1000000 + 0.0005) / 1000000; if (pic) { pic.item = null; pic.none = false; }
    for (k = 0; k < list.length; k++) { items.push({ def: list[k].def, o: opts(list[k], D), blend: list[k].def.alpha ? "NORMAL" : "ADD", op: 100, scale: 100, rot: 0, x: 0, y: 0 }); }
    FX.run({ name: name, items: items, o: items[0].o, black: list.length === 1 && list[0].def.full ? "none" : BLACKS[ui.black.selection.index][0], insert: ui.insert.value });
  }
  function layers(fn, name) {
    var c = app.project ? app.project.activeItem : null, s, k;
    if (!(c && c instanceof CompItem) || !c.selectedLayers.length) { alert("H\u00e3y ch\u1ecdn \u00edt nh\u1ea5t m\u1ed9t layer trong comp."); return; }
    s = c.selectedLayers; app.beginUndoGroup(name); FX.warn = [];
    try { for (k = 0; k < s.length; k++) { fn(s[k], c); } } catch (e) { alert(e.toString()); }
    app.endUndoGroup(); if (FX.warn.length) { alert(FX.warn.join("\n")); }
  }
  ui.tag.onChange = fill; ui.q.onChanging = fill;
  ui.list.onChange = function () { var p = picked(); if (p.length === 1) { show(p[0].D); } };
  ui.D.onChange = ui.fps.onChange = function () { show(val(ui.D, 4)); };
  ui.fr.onChange = function () { show(val(ui.fr, 60) / rate()); };
  ui.pick.onClick = function () { var f = File.openDialog("Ch\u1ecdn h\u00ecnh PNG, JPG, PSD..."); if (f) { pic = { file: f }; ui.src.selection = 2; ui.pick.text = decodeURI(f.name); } };
  ui.c1.onClick = function () { var n = $.colorPicker(parseInt(c1.substr(1), 16)); if (n >= 0) { c1 = toHex(n); ui.c1.text = c1; ui.own.value = true; } };
  ui.c2.onClick = function () { var n = $.colorPicker(parseInt(c2.substr(1), 16)); if (n >= 0) { c2 = toHex(n); ui.c2.text = c2; ui.own.value = true; } };
  ui.make.onClick = function () { var p = picked(), k; if (!p.length) { alert("Ch\u1ecdn m\u1ed9t hi\u1ec7u \u1ee9ng trong danh s\u00e1ch."); return; } for (k = 0; k < p.length; k++) { go([p[k]], p[k].def.name); } };
  ui.list.onDoubleClick = ui.make.onClick;
  ui.mix.onClick = function () { var p = picked(), n = [], k; if (p.length < 2) { alert("Gi\u1eef Ctrl \u0111\u1ec3 ch\u1ecdn t\u1eeb hai hi\u1ec7u \u1ee9ng."); return; } for (k = 0; k < p.length; k++) { n.push(p[k].def.name); } go(p, n.join(" + ")); };
  ui.un.onClick = function () { layers(function (l) { FX.unmult(l); }, "Khu den"); };
  ui.lc.onClick = function () {
    layers(function (l, c) {                 /* cắt đuôi X giây, phủ lên đầu */
      var a = l.inPoint, b = l.outPoint, X = Math.min((b - a) / 3, 1), d = l.duplicate(), op = d.property("ADBE Transform Group").property("ADBE Opacity");
      d.moveBefore(l); l.outPoint = b - X; d.startTime = d.startTime - (b - X - a); d.inPoint = a; d.outPoint = a + X;
      op.setValuesAtTimes([a, a + X], [100, 0]);
      alert("Loop d\u00e0i " + (Math.round((b - X - a) * 100) / 100) + " gi\u00e2y. \u0110\u1eb7t work area \u0111\u00fang \u0111o\u1ea1n n\u00e0y khi xu\u1ea5t.");
    }, "Loop crossfade");
  };
  ui.le.onClick = function () {
    layers(function (l, c) {                 /* gom layer vào comp riêng, sáng dần rồi tắt dần, Echo cộng bản cách nửa độ dài */
      var a = l.inPoint, H = (l.outPoint - a) / 2, n = l.name, p = c.layers.precompose([l.index], "echo - " + n, true), k, e, op;
      for (k = 1; k <= c.numLayers; k++) { if (c.layer(k).source === p) { e = c.layer(k); break; } }
      op = p.layer(1).property("ADBE Transform Group").property("ADBE Opacity");
      if (op.numKeys || op.expressionEnabled) { FX.warn.push("Opacity c\u1ee7a layer c\u00f3 key ho\u1eb7c expression, h\u00e3y pre-compose tr\u01b0\u1edbc."); return; }
      op.setValuesAtTimes([a, a + H, a + 2 * H], [0, 100, 0]); FX.echo(e, H);
      e.startTime = e.startTime - H; e.inPoint = a; e.outPoint = a + H;
      alert("Loop d\u00e0i " + (Math.round(H * 100) / 100) + " gi\u00e2y. \u0110\u1eb7t work area \u0111\u00fang \u0111o\u1ea1n n\u00e0y khi xu\u1ea5t.");
    }, "Loop Echo");
  };
  ui.ls.onClick = function () {
    layers(function (l) {                    /* Mask Evolution quay tròn vòng trong D giây */
      var fx = l.property("ADBE Effect Parade").property("VIDEOCOPILOT LightSaber"), k, p;
      if (!fx) { FX.warn.push("Layer " + l.name + " ch\u01b0a c\u00f3 Saber."); return; }
      for (k = 1; k <= fx.numProperties; k++) { p = fx.property(k); if (p.matchName === "VIDEOCOPILOT LightSaber-0119") { p.expression = "D = " + val(ui.D, 4) + ";  n = 1;\ntime * 360 * n / D"; return; } }
    }, "Loop Saber");
  };
  ui.lp.onClick = function () {
    layers(function (l, c) {
      if (!l.canSetTimeRemapEnabled) { alert("Layer n\u00e0y kh\u00f4ng d\u00f9ng Time Remap \u0111\u01b0\u1ee3c, h\u00e3y pre-compose tr\u01b0\u1edbc."); return; }
      l.timeRemapEnabled = true; var r = l.property("ADBE Time Remapping"), n = r.numKeys, f = c.frameDuration, t1 = r.keyTime(n) - f, v = r.valueAtTime(t1, true);
      r.setValueAtTime(t1, v); r.removeKey(r.numKeys);   /* khung cuối của Time Remap là khung trống */
      r.expression = 'loopOut("pingpong")'; l.outPoint = c.duration;
    }, "Loop ping-pong");
  };
  fill();
  win.layout.layout(true); win.onResizing = win.onResize = function () { this.layout.resize(); };
  if (win instanceof Window) { win.center(); win.show(); }
})(thisObj, FX, LIB, TAGS);
})(this);
