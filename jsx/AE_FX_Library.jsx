/* AE FX Library: panel chứa toàn bộ hiệu ứng.
   Chép vào ...\Support Files\Scripts\ScriptUI Panels rồi mở ở menu Window, hoặc chạy thử bằng File > Scripts > Run Script File. */
(function (thisObj) {

var FX = (function () {
  var F = { warn: [], folder: null };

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
    var c = app.project.items.addComp(name, o.w, o.h, 1, dur, o.fps);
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
  F.text = function (c, str, size, col) {
    var l = c.layers.addText(str), dp = l.property("ADBE Text Properties").property("ADBE Text Document"), d = dp.value, r;
    d.resetCharStyle(); d.fontSize = size; d.applyFill = true; d.fillColor = col; d.applyStroke = false;
    d.justification = ParagraphJustification.CENTER_JUSTIFY;
    try { d.font = "Arial-Black"; } catch (e) {}
    dp.setValue(d);
    r = l.sourceRectAtTime(0, false);
    F.tr(l, { anchor: [r.left + r.width / 2, r.top + r.height / 2], pos: [c.width / 2, c.height / 2] });
    return l;
  };
  /* chữ chỉ có viền */
  F.outline = function (l, col, w) {
    var dp = l.property("ADBE Text Properties").property("ADBE Text Document"), d = dp.value;
    d.applyFill = false; d.applyStroke = true; d.strokeColor = col; d.strokeWidth = w; dp.setValue(d); return l;
  };
  /* gõ từng ký tự: Source Text cắt theo expression k (số ký tự), chữ neo mép trái. Trả về vị trí x mép trái */
  F.typing = function (c, l, str, k) {
    var tp = l.property("ADBE Text Properties"), dp = tp.property("ADBE Text Document"), r = l.sourceRectAtTime(0, false), d = dp.value, x = c.width / 2 - r.width / 2, y = c.height / 2;
    d.justification = ParagraphJustification.LEFT_JUSTIFY; dp.setValue(d); r = l.sourceRectAtTime(0, false);
    F.tr(l, { anchor: [r.left, r.top + r.height / 2], pos: [x, y] });
    F.set(dp, F.x(k + "\"" + str.replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + "\".substr(0,k)"), l.name + " > Source Text");
    return x;
  };
  /* Animator dời từng ký tự [dx,dy], lượng 0..100 theo expression (dùng được textIndex) */
  F.hop = function (l, off, amount) {
    var a = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"), s;
    a.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D").setValue([off[0], off[1], 0]);
    s = a.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
    F.set(s.property("ADBE Text Expressible Amount"), F.x(amount), l.name + " > Amount"); return l;
  };
  /* solid cao dư, che mask nửa trên: mép trên nằm đúng tâm layer, Wave Warp không bị cắt đỉnh sóng */
  F.slab = function (c, name, col, w, h) {
    var s = F.solid(c, name, col, w, 2 * h), m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), g = new Shape();
    h = Math.round(h); w = Math.round(w);
    g.vertices = [[-9, h], [w + 9, h], [w + 9, 2 * h + 9], [-9, 2 * h + 9]]; g.closed = true; m.property("ADBE Mask Shape").setValue(g); return s;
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
        F.set(q.property("ADBE Vector Trim Start"), o.trim[0], name + " trim"); F.set(q.property("ADBE Vector Trim End"), o.trim[1], name + " trim");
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

  /* ---------- dựng 1 hiệu ứng: src -> (loop) -> (khử đen) ---------- */
  F.build = function (def, o, black) {
    var L = {}, k, pre = def.pre || 0, X = o.loop === "cross" ? Math.min(o.D * 0.5, 2) : 0, src, out, a, b, mid;
    for (k in o) { if (o.hasOwnProperty(k)) { L[k] = o[k]; } }
    L.c1 = F.hex(o.c1); L.c2 = F.hex(o.c2);
    L.u = o.h / 1080; L.cx = o.w / 2; L.cy = o.h / 2;
    L.revs = function (n) { return Math.max(1, Math.round(n * o.sp * o.D / 4)); };
    L.turn = function (n) { return (L.revs(n) + (o.loop === "native" ? 0 : 0.37)) / o.D; };   // vòng / giây
    L.rnd = function (n) { var x = Math.sin((n + o.seed * 13.7) * 78.233) * 43758.5453; return x - Math.floor(x); };   // ngẫu nhiên cố định theo seed
    L.step = function (f) { return "Math.floor((time%" + o.D + ")*" + f + ")"; };
    L.dur = pre + o.D + X;

    src = F.comp(def.name + " - src", o, L.dur);
    def.make(src, L);
    if (!def.alpha && src.layer(src.numLayers).name !== "Nen den") { F.solid(src, "Nen den").moveToEnd(); }

    out = F.comp((black === "unmult" && !def.alpha && X ? "loop - " : "FX - ") + def.name, o, o.D);
    b = out.layers.add(src); b.startTime = -pre;
    if (X) {                                /* CROSSFADE: đoạn dư sau D giây phủ lên đầu rồi mờ dần */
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
    }
    return out;
  };

  /* chèn vào comp đang mở và kéo dài vô hạn bằng time remap */
  F.insert = function (target, comp, o, black, alpha) {
    var l = target.layers.add(comp);
    if (!alpha && black === "add") { l.blendingMode = BlendingMode.ADD; }
    if (!alpha && black === "screen") { l.blendingMode = BlendingMode.SCREEN; }
    if (o.loop !== "none") {
      l.timeRemapEnabled = true;
      l.property("ADBE Time Remapping").expression = "(time-startTime)%" + o.D;
      l.outPoint = target.duration;
    }
    return l;
  };

  /* chạy 1 job: {name, items:[{def,o,blend,op,x,y,scale,rot}], o, black, insert} */
  F.run = function (job) {
    var active, target, out, m, i, it, c, l, multi = job.items.length > 1, o = job.o, clear = true;
    if (!app.project) { app.newProject(); }
    active = app.project.activeItem;
    target = (active && active instanceof CompItem) ? active : null;
    app.beginUndoGroup("FX: " + job.name);
    F.warn = [];
    try {
      F.folder = app.project.items.addFolder("FX - " + job.name);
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
      if (job.insert && target) { F.insert(target, out, o, job.black, multi ? clear : job.items[0].def.alpha); }
      else { out.openInViewer(); }
    } catch (e) { F.warn.push("LOI: " + e.toString() + " (dong " + e.line + ")"); }
    app.endUndoGroup();
    if (F.warn.length) { alert("Dung xong '" + job.name + "', co " + F.warn.length + " canh bao:\n\n" + F.warn.slice(0, 12).join("\n")); }
    return out;
  };
  return F;
})();

var LIB = [
{ tags: ",fire,magic,", D: 4, nat: false, c1: "#ff5a0a", c2: "#ffe9a0", def: {
  id: "fire", name: "L\u1eeda ch\u00e1y", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Noise"), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230, "Brightness": 0, W: 90, H: 260, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (600 * u * L.sp) + "]") }, 2);
    FX.displace(s, L, 60, 70, 2);
    m = FX.blend(FX.solid(c, "Mask chieu cao"), "MULTIPLY");
    FX.ramp(m, [L.cx, L.h], [1, 1, 1], [L.cx, L.h * (1 - 0.85 * L.am)], [0, 0, 0]);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 55, 60 * u, 0.8);
  }
} },
{ tags: ",fire,", D: 6, nat: false, c1: "#6d7480", c2: "#e8edf2", def: {
  id: "smoke", name: "Kh\u00f3i b\u1ed1c", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Noise khoi"), a;
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 170, "Brightness": 6 * L.am, W: 190, H: 210, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (175 * u * L.sp) + "]") }, 1);
    FX.displace(s, L, 90, 180, 1);
    FX.ellMask(s, L.cx, L.h * 0.62, L.w * 0.17, L.h * 0.5, 330 * u);
    a = FX.adj(c, "Mau + mem"); FX.tritone(a, L); FX.blur(a, 4 * u);
  }
} },
{ tags: ",fire,weather,bg,", D: 8, nat: true, c1: "#5c7a8c", c2: "#dbe8ee", def: {
  id: "fog", name: "S\u01b0\u01a1ng m\u00f9", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Noise suong"), m;
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 180, "Brightness": 5, W: 420, H: 130 }, 2);
    FX.displace(s, L, 50, 250, 2);
    m = FX.blend(FX.solid(c, "Mask do cao"), "MULTIPLY");
    FX.ramp(m, [L.cx, L.h * 0.85], [L.am, L.am, L.am], [L.cx, L.h * 0.05], [0, 0, 0]);
    FX.tritone(FX.adj(c, "Mau"), L);
  }
} },
{ tags: ",fire,particle,magic,", D: 5, nat: false, c1: "#ff6a1a", c2: "#ffd98a", def: {
  id: "embers", name: "T\u00e0n l\u1eeda bay", alpha: false, full: false, pre: 4,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Hat"), a;
    FX.add(s, "CC Particle Systems II", { "Birth Rate": 0.8 * L.am, "Longevity (sec)": 4, "Position": [L.cx, L.h * 1.03], "Radius X": 55, "Radius Y": 4, "Velocity": 0.8 * L.sp, "Gravity": -0.3 * L.sp, "Resistance": 4, "Particle Type": 6, "Birth Size": 0.12 * L.sc, "Death Size": 0.04, "Max Opacity": 1, "Birth Color": L.c2, "Death Color": L.c1, "Random Seed": L.seed });
    FX.displace(s, L, 45, 160, 2);
    a = FX.adj(c, "Glow"); FX.glow(a, 20, 22 * u, 1.6);
  }
} },
{ tags: ",weather,particle,", D: 3, nat: false, c1: "#8fb3d1", c2: "#e6f3ff", def: {
  id: "rain", name: "M\u01b0a", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Mua");
    FX.add(s, "CC Rainfall", { "Drops": 2500 * L.am, "Size": 4 * L.sc, "Scene Depth": 5000, "Speed": 4000 * L.sp, "Wind": 500, "Variation % (Wind)": 10, "Opacity": 70, "Influence %": 0, "Transfer Mode": 2, "Random Seed": L.seed });
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
  }
} },
{ tags: ",weather,particle,", D: 6, nat: false, c1: "#b9d3ea", c2: "#ffffff", def: {
  id: "snow", name: "Tuy\u1ebft r\u01a1i", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Tuyet");
    FX.add(s, "CC Snowfall", { "Flakes": 2500 * L.am, "Size": 11 * L.sc, "Variation % (Size)": 80, "Scene Depth": 5000, "Speed": 220 * L.sp, "Wind": 25, "Amount": 40, "Frequency": 1, "Opacity": 90, "Flake Flatness %": 0, "Influence %": 0, "Random Seed": L.seed });
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
  }
} },
{ tags: ",weather,light,bg,", D: 6, nat: true, c1: "#0a7f9c", c2: "#d8fff6", def: {
  id: "caustics", name: "V\u00e2n n\u01b0\u1edbc", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Gan sang"), a;
    FX.noise(s, L, { "Fractal Type": 4, "Invert": 1, "Contrast": 200, "Brightness": -10 + 10 * L.am, "Complexity": 3, W: 230, H: 230 }, 2);
    FX.displace(s, L, 40, 130, 2);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 50, 30 * L.u, 0.9);
  }
} },
{ tags: ",weather,energy,magic,", D: 2, nat: true, c1: "#4f7dff", c2: "#eef4ff", def: {
  id: "lightning", name: "Tia s\u00e9t", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Set"), st = L.step(12);
    FX.add(s, "ADBE Lightning 2", { "Lightning Type": 2, "Origin": [L.cx, -20 * u], "ADBE Lightning 2-0003": FX.x("seedRandom(" + st + "+" + L.seed + ",true); [" + L.cx + "+random(-1,1)*" + (L.w * 0.18) + "," + (L.h * 1.05) + "]"), "Conductivity State": FX.x(st + "*7.3+" + L.seed), "Core Radius": 3.5 * u * L.am, "Core Color": L.c2, "Glow Radius": 30 * u * L.am, "Glow Opacity": 20, "Glow Color": L.c1, "Turbulence": 1.3, "Forking": 0.28, "Decay": 0.35 });
    FX.tr(s, { op: FX.x("seedRandom(" + st + "+99,true); random(35,100)") });
    FX.glow(FX.adj(c, "Glow"), 30, 60 * u, 1);
  }
} },
{ tags: ",particle,bg,energy,", D: 5, nat: false, c1: "#7f9cff", c2: "#ffffff", def: {
  id: "starwarp", name: "Bay xuy\u00ean sao", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Sao", [1, 1, 1]), a;
    FX.add(s, "CC Star Burst", { "Scatter": 300, "Speed": -0.7 * L.sp, "Phase": L.seed * 30, "Grid Spacing": Math.max(2, 10 / L.am), "Size": 80 * L.sc, "Blend w. Original": 0 });
    FX.add(s, "CC Radial Fast Blur", { "Center": [L.cx, L.cy], "Amount": 80, "Zoom": 2 });
    a = FX.adj(c, "Mau + Glow"); FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 }); FX.glow(a, 20, 8 * u, 3);
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",energy,magic,anime,", D: 2, nat: true, c1: "#3aa0ff", c2: "#eafcff", def: {
  id: "shock", name: "S\u00f3ng xung k\u00edch", alpha: false, full: false, pre: 0,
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
{ tags: ",magic,energy,", D: 4, nat: true, c1: "#ff7a18", c2: "#fff0b8", def: {
  id: "portal", name: "C\u1ed5ng d\u1ecbch chuy\u1ec3n", alpha: false, full: false, pre: 0,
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
{ tags: ",energy,magic,", D: 4, nat: true, c1: "#8a2bff", c2: "#d9f3ff", def: {
  id: "orb", name: "C\u1ea7u plasma", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Mat cau");
    FX.noise(s, L, { "Fractal Type": 5, "Invert": 1, "Contrast": 220, "Brightness": 60 + 30 * L.am, "Complexity": 4, W: 120, H: 120 }, 3);
    FX.add(s, "CC Sphere", { "Radius": 320 * u * L.sc, "Offset": [L.cx, L.cy], "Light Intensity": 150, "Light Height": 100, "Ambient": 100, "Diffuse": 60, "Specular": 0 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 40, 25 * u, 1); FX.glow(a, 30, 140 * u, 0.9);
  }
} },
{ tags: ",energy,anime,magic,", D: 3, nat: false, c1: "#ffb400", c2: "#fffbd6", def: {
  id: "aura", name: "H\u00e0o quang", alpha: false, full: false, pre: 0,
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
{ tags: ",energy,magic,hud,", D: 3, nat: true, c1: "#00b7ff", c2: "#f0fdff", def: {
  id: "ering", name: "V\u00f2ng \u0111i\u1ec7n", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s, a, d = 690 * u * L.sc;
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      s = FX.shape(c, "Soi " + (i + 1), [{ size: [d, d], stroke: L.c2, width: 5 * u }]);
      FX.blend(s, "ADD");
      FX.add(s, "ADBE Turbulent Displace", FX.cycle({ "Amount": 85 * L.am, "Size": 55 * u, "Complexity": 4, "Random Seed": L.seed + i * 17 }, L, 3));
    }
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 45 * u, "Glow Intensity": 2 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",energy,magic,bg,", D: 6, nat: true, c1: "#5b2bd9", c2: "#9ff5ff", def: {
  id: "vortex", name: "L\u1ed1c xo\u00e1y n\u0103ng l\u01b0\u1ee3ng", alpha: false, full: false, pre: 0,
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
{ tags: ",light,weather,", D: 6, nat: true, c1: "#d98a2b", c2: "#fff3cf", def: {
  id: "godrays", name: "Tia n\u1eafng", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var p = [L.w * 0.15, -L.h * 0.16], d = Math.ceil(2.1 * Math.sqrt(Math.pow(L.w - p[0], 2) + Math.pow(L.h - p[1], 2))), s = FX.solid(c, "Khe sang", [0, 0, 0], d, d), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 260, "Brightness": -15, "Complexity": 3, W: 50, H: 9000 }, 2);
    FX.polar(s, true); FX.blur(s, 3 * L.u); FX.tr(s, { pos: p });
    a = FX.adj(c, "Mau"); FX.tritone(a, L);
    m = FX.blend(FX.solid(c, "Yeu dan"), "MULTIPLY"); FX.ramp(m, p, [L.am, L.am, L.am], [L.w * 0.95, L.h * 1.05], [0, 0, 0], true);
  }
} },
{ tags: ",light,trans,", D: 5, nat: true, c1: "#ff3d2e", c2: "#ffc46b", def: {
  id: "leak", name: "R\u00f2 s\u00e1ng phim", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Mang sang"), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 170, "Brightness": 0, "Complexity": 1, W: 700, H: 1100 }, 2);
    m = FX.blend(FX.solid(c, "Don ve mep"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy], [0, 0, 0], [L.w * 1.02, L.cy], [L.am, L.am, L.am], true);
    a = FX.adj(c, "Mau + blur"); FX.tritone(a, L); FX.blur(a, 70 * L.u);
  }
} },
{ tags: ",light,particle,bg,", D: 6, nat: true, c1: "#ff8a5c", c2: "#ffe3b0", def: {
  id: "bokeh", name: "Bokeh", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var i, s, w = 2 * Math.PI * L.turn(1), hd;
    FX.solid(c, "Nen den");
    for (i = 1; i <= 26; i++) {
      hd = "seedRandom(" + (i + L.seed * 100) + ",true); k=1+Math.floor(random(2)); ph=random(6.283); w=time*" + w + "*k+ph; ";
      s = FX.shape(c, "Dom " + i, [{ size: FX.x("seedRandom(" + (i + 500 + L.seed * 100) + ",true); d=random(" + (65 * L.u * L.sc) + "," + (250 * L.u * L.sc) + "); [d,d]"), fill: i % 2 ? L.c1 : L.c2 }]);
      FX.tr(s, { pos: FX.x(hd + "[random(" + L.w + ")+Math.sin(w)*" + (75 * L.u) + ",random(" + L.h + ")+Math.cos(w)*" + (75 * L.u) + "]"), op: FX.x(hd + "clamp((12+20*(1+Math.sin(w+ph*2)))*" + L.am + ",0,100)") });
      FX.blur(s, 7 * L.u); FX.blend(s, "ADD");
    }
  }
} },
{ tags: ",light,hud,", D: 5, nat: true, c1: "#2f7bff", c2: "#ffffff", def: {
  id: "flare", name: "L\u00f3e s\u00e1ng anamorphic", alpha: false, full: false, pre: 0,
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
{ tags: ",text,light,", D: 3, nat: true, c1: "#5b6b86", c2: "#ffffff", def: {
  id: "sweep", name: "Qu\u00e9t s\u00e1ng ch\u1eef", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var t = FX.text(c, L.text, 250 * L.u * L.sc, L.c1);
    FX.add(t, "CC Light Sweep", { "Center": FX.x("u=(time*" + L.turn(1) + ")%1; [linear(u,0,1," + (-L.w * 0.35) + "," + (L.w * 1.35) + ")," + L.cy + "]"), "Direction": 25, "Shape": 2, "Width": 150 * L.u, "Sweep Intensity": 90 * L.am, "Edge Intensity": 100 * L.am, "Edge Thickness": 4, "Light Color": L.c2, "Light Reception": 1 });
    FX.glow(t, 80, 25 * L.u, 0.6);
  }
} },
{ tags: ",glitch,text,", D: 2, nat: true, c1: "#ff2d55", c2: "#19e3ff", def: {
  id: "glitch", name: "Glitch ch\u1eef", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, st = L.step(12), k = 38 * u * L.am, i, t, a, cols = [L.c1, L.c2, [Math.max(0, 1 - L.c1[0] - L.c2[0]), Math.max(0, 1 - L.c1[1] - L.c2[1]), Math.max(0, 1 - L.c1[2] - L.c2[2])]];
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      t = FX.text(c, L.text, 250 * u * L.sc, cols[i]); t.name = "Chu " + (i + 1); FX.blend(t, "ADD");
      if (i < 2) { FX.tr(t, { pos: FX.x("seedRandom(" + st + "+" + (L.seed * 50) + ",true); on=random()<0.55?1:0; k=on*random(0.25,1.25)*" + (i ? -k : k) + "; value+[k,k*0.12]") }); }
    }
    a = FX.adj(c, "Giat khoi");
    FX.add(a, "ADBE Wave Warp", { "Wave Type": 8, "Wave Height": FX.x("seedRandom(" + st + "+" + (L.seed * 50 + 7) + ",true); random()<0.4?random(10," + (90 * u * L.am) + "):0"), "Wave Width": FX.x("seedRandom(" + st + "+31,true); random(20," + (120 * u) + ")"), "Direction": 0, "Wave Speed": 0, "Pinning": 2, "Phase": FX.x("seedRandom(" + st + "+77,true); random(360)") });
    a = FX.blend(FX.solid(c, "Soc quet", [0.6, 0.6, 0.6]), "MULTIPLY");
    FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 8 * u) });
  }
} },
{ tags: ",glitch,text,", D: 2, nat: true, c1: "#1c2a6b", c2: "#ff4fa3", def: {
  id: "vhs", name: "B\u0103ng VHS", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var u = L.u, b = FX.solid(c, "Nen"), i, t, a, k = 13 * u * L.am, cs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    FX.ramp(b, [L.cx, L.h], L.c1, [L.cx, 0], L.c2);
    for (i = 0; i < 3; i++) { t = FX.text(c, L.text, 250 * u * L.sc, cs[i]); t.name = "Kenh " + (i + 1); FX.blend(t, "SCREEN"); FX.tr(t, { pos: [L.cx + (i - 1) * k, L.cy] }); FX.add(t, "ADBE Motion Blur", { "Direction": 90, "Blur Length": 4 * u }); }
    a = FX.adj(c, "Vach nhieu");
    FX.add(a, "ADBE Wave Warp", { "Wave Type": 8, "Wave Height": 30 * u * L.am, "Wave Width": 6 * u, "Direction": 0, "Wave Speed": 0, "Phase": FX.x("seedRandom(" + L.step(15) + ",true); random(360)") });
    FX.ellMask(a, L.cx, 0, L.w, 45 * u, 40 * u);
    FX.tr(a, { pos: FX.x("u=(time*" + L.turn(1) + ")%1; [" + L.cx + "," + L.cy + "+linear(u,0,1," + (-120 * u) + "," + (L.h + 120 * u) + ")]") });
    a = FX.adj(c, "Hat nhieu"); FX.add(a, ["ADBE Noise", "ADBE Noise2"], { "Amount of Noise": 14 * L.am, "ADBE Noise-0002": 1 });
    a = FX.blend(FX.solid(c, "Soc quet", [0.65, 0.65, 0.65]), "MULTIPLY"); FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 6 * u) });
    a = FX.adj(c, "Vignette"); FX.add(a, "CC Vignette", { "Amount": 110 });
  }
} },
{ tags: ",glitch,hud,bg,", D: 5, nat: false, c1: "#08c24a", c2: "#d6ffe0", def: {
  id: "matrix", name: "M\u01b0a m\u00e3 Matrix", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, cols = Math.round(48 / L.sc), rows = Math.round(26 / L.sc), t, s, a, fs = L.h / rows, d;
    FX.solid(c, "Nen den");
    t = FX.text(c, "0", fs * 0.95, [1, 1, 1]);
    d = t.property("ADBE Text Properties").property("ADBE Text Document").value;
    try { d.font = "CourierNewPS-BoldMT"; d.leading = fs; } catch (e) {}
    t.property("ADBE Text Properties").property("ADBE Text Document").setValue(d);
    FX.set(t.property("ADBE Text Properties").property("ADBE Text Document"), FX.x("posterizeTime(" + (6 * L.sp) + "); ch='0123456789ABCDEFXZ<>*+=#'; r=''; for(y=0;y<" + rows + ";y++){for(x=0;x<" + cols + ";x++){r+=ch.charAt(Math.floor(random(ch.length)));} r+='\\r';} r"), "text");
    FX.tr(t, { anchor: [0, 0], pos: [L.cx, fs] });
    a = t.sourceRectAtTime(0, false); FX.tr(t, { scale: [100 * L.w / Math.max(1, a.width), 100] });
    s = FX.blend(FX.solid(c, "Vet roi"), "MULTIPLY");
    FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 2, "Contrast": 320, "Brightness": -40 + 25 * L.am, "Complexity": 1, W: 26, H: 420, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "+time*" + (520 * u * L.sp) + "]") }, 1);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 16 * u, 1.1);
  }
} },
{ tags: ",hud,energy,", D: 6, nat: true, c1: "#1fb6d6", c2: "#e8fdff", def: {
  id: "hud", name: "V\u00f2ng HUD", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = L.u * L.sc * 1080 * 2, u = L.u, T = 360 * L.turn(1), a, s;
    FX.solid(c, "Nen den");
    function ring(n, r, w, col, op, spd, extra) {
      var o = { size: [r * k, r * k], stroke: col, width: w * u * L.sc, op: op }, i;
      for (i in extra) { if (extra.hasOwnProperty(i)) { o[i] = extra[i]; } }
      s = FX.shape(c, n, [o]); if (spd) { FX.tr(s, { rot: FX.x("time*" + (T * spd)) }); } return s;
    }
    var C = 3.14159 * k;
    ring("Vach chia", 0.42, 24, L.c1, 90, 1, { dash: C * 0.42 / 144 });
    ring("Vien", 0.385, 4, L.c1, 80, 0, {});
    ring("Cung lon", 0.34, 40, L.c2, 90, -1, { trim: [0, 28] });
    ring("Cung nho", 0.34, 40, L.c1, 80, -1, { trim: [50, 62] });
    ring("Cung manh", 0.28, 8, L.c2, 90, 2, { trim: [0, 70] });
    ring("Khoi", 0.235, 32, L.c1, 60, -3, { dash: C * 0.235 / 24 });
    ring("Vien trong", 0.18, 5, L.c2, 80, 0, {});
    ring("Cung trong", 0.15, 20, L.c1, 100, 2, { trim: [0, 20] });
    s = FX.shape(c, "Cham tam", [{ size: [0.04 * k, 0.04 * k], fill: L.c2 }]); FX.tr(s, { op: FX.x("50+50*Math.sin(time*" + (2 * Math.PI * L.turn(4)) + ")") });
    a = FX.adj(c, "Glow"); FX.glow(a, 35, 28 * u, 0.7 * L.am);
  }
} },
{ tags: ",bg,hud,", D: 4, nat: true, c1: "#ff2fa0", c2: "#ffd34d", def: {
  id: "synth", name: "L\u01b0\u1edbi synthwave", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var u = L.u, cell = 150 * u * L.sc, s, b, hor = L.h * 0.52, W = L.w * 4;
    b = FX.solid(c, "Troi"); FX.ramp(b, [L.cx, 0], [0.04, 0.01, 0.12], [L.cx, hor], [0.18, 0.02, 0.2]);
    s = FX.solid(c, "Mat troi", [1, 1, 1], 540 * u, 540 * u);
    FX.ramp(s, [270 * u, 0], L.c2, [270 * u, 480 * u], L.c1);
    FX.add(s, "ADBE Venetian Blinds", { "Transition Completion": 30, "Direction": 90, "Width": 42 * u });
    FX.ellMask(s, 270 * u, 270 * u, 260 * u, 260 * u, 0); FX.tr(s, { pos: [L.cx, hor - 130 * u] }); FX.glow(s, 40, 80 * u, 0.6);
    b = FX.solid(c, "Che duoi chan troi", [0.05, 0.01, 0.1], L.w, L.h - hor); FX.tr(b, { pos: [L.cx, hor + (L.h - hor) / 2] });
    s = FX.solid(c, "San luoi", [0, 0, 0], W, W);
    FX.add(s, "ADBE Grid", { "Size From": 2, "Width": cell, "Border": 7 * u, "Color": L.c1, "Anchor": FX.x("[" + (W / 2) + "," + (W / 2) + "+(time*" + (cell * L.turn(3)) + ")%" + cell + "]") });
    s.threeDLayer = true;
    FX.tr(s, { anchor: [W / 2, W / 2, 0], pos: [L.cx, hor + 330 * u, 0], rx: -84 });
    FX.blend(s, "ADD"); FX.glow(s, 30, 22 * u, 1.2 * L.am);
    b = FX.solid(c, "Sang chan troi", L.c1); FX.ellMask(b, L.cx, hor, L.w * 0.6, 8 * u, 90 * u); FX.blend(b, "ADD"); FX.tr(b, { op: 60 });
  }
} },
{ tags: ",anime,trans,", D: 1, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "speed", name: "V\u1ec7t t\u1ed1c \u0111\u1ed9", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s = FX.solid(c, "Soc -> tia", [0, 0, 0], d, d);
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 700, "Brightness": -140 + 40 * L.am, "Complexity": 2, "Uniform Scaling": 0, "Scale Width": 9 * L.u, "Scale Height": 9000, "Random Seed": FX.x(L.step(12) + "+" + (L.seed * 40)) });
    FX.band(s, 2 * 420 * L.u * L.sc, 2 * d, 500 * L.u);
    FX.polar(s, true);
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",text,light,", D: 3, nat: true, c1: "#ff2e88", c2: "#ffe6f2", def: {
  id: "neon", name: "Ch\u1eef neon ch\u1eadp ch\u1eddn", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t, st = L.step(15);
    FX.solid(c, "Nen den");
    t = FX.text(c, L.text, 250 * u * L.sc, L.c2);
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 18 * u, "Glow Intensity": 1.6, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 110 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.tr(t, { op: FX.x("seedRandom(" + st + "+" + (L.seed * 60) + ",true); random()<0.16?random(25,55):random(94,100)") });
  }
} },
{ tags: ",text,fire,", D: 3, nat: false, c1: "#ff4d00", c2: "#fff1b0", def: {
  id: "firetext", name: "Ch\u1eef b\u1ed1c ch\u00e1y", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t, a, i, sz = 250 * u * L.sc;
    FX.solid(c, "Nen den");
    for (i = 0; i < 2; i++) {
      t = FX.text(c, L.text, sz, [1, 1, 1]); t.name = "Nguon lua " + (i + 1); FX.tr(t, { pos: [L.cx, L.cy - 50 * u * i] }); FX.blend(t, "SCREEN");
      FX.add(t, "ADBE Motion Blur", { "Direction": 0, "Blur Length": (45 + 35 * i) * u * L.am });
      FX.add(t, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": (70 + 40 * i) * L.am, "Size": (45 + 25 * i) * u, "Complexity": 3, "Offset (Turbulence)": FX.x("[" + L.cx + "," + L.cy + "-time*" + (560 * u * L.sp) + "]") }, L, 3));
    }
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 45 * u, 1);
    t = FX.text(c, L.text, sz, [L.c1[0] * 0.3, L.c1[1] * 0.2, L.c1[2] * 0.2]); t.name = "Chu doc duoc"; FX.tr(t, { op: 80 });
  }
} },
{ tags: ",text,", D: 3, nat: true, c1: "#ff5f6d", c2: "#ffc371", def: {
  id: "wavetext", name: "Ch\u1eef l\u01b0\u1ee3n s\u00f3ng", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 250 * u * L.sc, [1, 1, 1]);
    FX.ramp(t, [L.w * 0.15, L.cy], L.c1, [L.w * 0.85, L.cy], L.c2);
    FX.add(t, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 60 * u * L.am, "Wave Width": 1040 * u * L.sc, "Direction": 90, "Wave Speed": L.turn(2) });
    FX.add(t, "ADBE Drop Shadow", { "Opacity": 140, "Direction": 145, "Distance": 14 * u, "Softness": 30 * u });
  }
} },
{ tags: ",bg,", D: 8, nat: true, c1: "#5b3df5", c2: "#ff7a59", def: {
  id: "gradflow", name: "Gradient ch\u1ea3y", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Gradient"), w = 2 * Math.PI * L.turn(1), a = L.c1, b = L.c2, r = 230 * L.u;
    function pt(x, y, o, f) { return FX.x("w=time*" + (w * f) + "+" + o + "; [" + (L.w * x) + "+Math.cos(w)*" + r + "," + (L.h * y) + "+Math.sin(w)*" + r + "]"); }
    FX.add(s, "ADBE 4ColorGradient", { "Point 1": pt(0.17, 0.2, 0, 1), "Color 1": a, "Point 2": pt(0.84, 0.22, 1.5, -1), "Color 2": b, "Point 3": pt(0.22, 0.85, 2, 1), "Color 3": [a[2] * 0.55 + b[0] * 0.2, a[0] * 0.55 + b[1] * 0.2, a[1] * 0.55 + b[2] * 0.2], "Point 4": pt(0.81, 0.85, 4, -1), "Color 4": [(a[0] + b[0]) * 0.55, (a[1] + b[1]) * 0.55, (a[2] + b[2]) * 0.55], "Blend": 100 });
    FX.add(s, "ADBE Tile", { "Output Width": 200, "Output Height": 200, "Mirror Edges": 1 });
    FX.displace(s, L, 70 * L.am, 400, 1, 5);
    FX.add(s, ["ADBE Noise", "ADBE Noise2"], { "Amount of Noise": 3, "ADBE Noise-0002": 0 });
    FX.tr(s, { scale: [115, 115] });
  }
} },
{ tags: ",bg,shape,", D: 6, nat: true, c1: "#ff3d6e", c2: "#ffc857", def: {
  id: "lava", name: "Gi\u1ecdt d\u00ednh (metaball)", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, list = [], w = 2 * Math.PI * L.turn(1), b, a, g, R = function (n) { var x = Math.sin((n + L.seed * 13.7) * 78.233) * 43758.5453; return x - Math.floor(x); }, d;
    b = FX.solid(c, "Nen den");
    for (i = 1; i <= 9; i++) {
      d = (150 + 170 * R(i)) * u * L.sc;
      list.push({ size: [d, d], fill: [1, 1, 1], pos: FX.x("w=time*" + w + "; [Math.sin(w*" + (1 + Math.floor(R(i + 20) * 2)) + "+" + (6.283 * R(i + 40)) + ")*" + (560 * u * (0.4 + 0.6 * R(i + 60))) + ",Math.cos(w*" + (1 + Math.floor(R(i + 80) * 2)) + "+" + (6.283 * R(i + 100)) + ")*" + (355 * u) + "]") });
    }
    FX.shape(c, "Cac giot", list);
    a = FX.adj(c, "Blur + Threshold"); FX.blur(a, 34 * u); FX.threshold(a, 0.43 / L.am); FX.blur(a, 1.5 * u);
    g = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.ramp(g, [L.w * 0.35, L.h * 0.9], L.c1, [L.w * 0.65, L.h * 0.1], L.c2);
  }
} },
{ tags: ",bg,magic,", D: 8, nat: true, c1: "#d4145a", c2: "#8ff0ff", def: {
  id: "kaleido", name: "K\u00ednh v\u1ea1n hoa", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Nguon"), a;
    FX.noise(s, L, { "Fractal Type": 3, "Contrast": 200, "Brightness": -25, W: 130, H: 130 }, 3);
    FX.displace(s, L, 60 * L.am, 120, 3);
    a = FX.adj(c, "Mau + Kaleida"); FX.tritone(a, L);
    FX.add(a, "CC Kaleida", { "Center": [L.cx, L.cy], "Size": 45 * L.sc, "Mirroring": 6, "Rotation": FX.x("time*" + (360 * L.turn(1))) });
  }
} },
{ tags: ",bg,energy,shape,", D: 6, nat: true, c1: "#0b6e6e", c2: "#c9fff0", def: {
  id: "voronoi", name: "T\u1ebf b\u00e0o pha l\u00ea", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "O pha le"), a;
    FX.add(s, "ADBE Cell Pattern", FX.cycle({ "Cell Pattern": 2, "ADBE Cell Pattern-0003": 90, "Size": 95 * L.sc * L.u, "Disperse": 1 }, L, 1));
    s = FX.blend(FX.solid(c, "Vien o"), "ADD");
    FX.add(s, "ADBE Cell Pattern", FX.cycle({ "Cell Pattern": 3, "ADBE Cell Pattern-0003": 100, "Size": 95 * L.sc * L.u, "Disperse": 1 }, L, 1));
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.tr(s, { op: Math.min(100, 85 * L.am) });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 60, 22 * L.u, 0.8);
  }
} },
{ tags: ",bg,hud,shape,", D: 8, nat: true, c1: "#d9763f", c2: "#ffe2c2", def: {
  id: "contour", name: "\u0110\u01b0\u1eddng \u0111\u1ed3ng m\u1ee9c", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Dai do cao"), a;
    FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 4, "Contrast": 100, "Brightness": 0, "Complexity": 1, W: 480, H: 480 }, 1);
    FX.add(s, "ADBE Posterize", { "Level": Math.max(3, Math.round(10 * L.am)) });
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.blur(s, 1.2 * L.u); FX.threshold(s, 0.03); FX.blur(s, 0.7 * L.u);
    a = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.ramp(a, [0, L.h], L.c1, [L.w, 0], L.c2);
  }
} },
{ tags: ",bg,shape,anime,", D: 5, nat: true, c1: "#ff4d4d", c2: "#ffd23f", def: {
  id: "halftone", name: "Ch\u1ea5m halftone", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = 36 * L.u * L.sc, s = FX.solid(c, "Luoi cham", [1, 1, 1]), n, m, p = { "Fractal Type": 1, "Brightness": 3 * L.am, "Complexity": 2, W: 420, H: 420 };
    FX.add(s, "CC Ball Action", { "Grid Spacing": Math.max(1, Math.round(k / 2.4)), "Ball Size": 45, "Shading": 0, "Scatter": 0 }); FX.blur(s, k * 0.22);
    FX.tr(s, { scale: [106, 106] });
    n = FX.solid(c, "Song"); p["Contrast"] = 130; FX.noise(n, L, p, 2); FX.tr(n, { op: 50 });
    FX.threshold(FX.adj(c, "Cat thanh cham"), 0.5);
    m = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.noise(m, L, p, 2);
    FX.add(m, "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2 });
  }
} },
{ tags: ",bg,energy,hud,", D: 3, nat: true, c1: "#00a2ff", c2: "#e0f7ff", def: {
  id: "tunnel", name: "\u0110\u01b0\u1eddng h\u1ea7m", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), cell = d / 20, s = FX.solid(c, "Luoi ong", [0, 0, 0], d, d), m, a, ch = cell * L.sc;
    FX.add(s, "ADBE Grid", { "Size From": 3, "Width": cell, "Height": ch, "Border": 6 * u, "Color": L.c1, "Anchor": FX.x("[0,(time*" + (ch * L.turn(4)) + ")%" + ch + "]") });
    FX.polar(s, false);
    FX.add(s, "CC Lens", { "Center": [d / 2, d / 2], "Size": 130, "Convergence": -45 });
    FX.solid(c, "Nen den").moveToEnd();
    m = FX.blend(FX.solid(c, "Tam toi"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy], [0, 0, 0], [L.cx + 520 * u, L.cy], [1, 1, 1], true);
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 35 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",bg,anime,shape,", D: 5, nat: true, c1: "#ff9d1c", c2: "#ffe08a", def: {
  id: "sunburst", name: "Tia qu\u1ea1t quay", alpha: false, full: true, pre: 0,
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
{ tags: ",trans,magic,", D: 4, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "ink", name: "M\u1ef1c loang", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Noise"), m, a, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 100, "Brightness": -18, "Uniform Scaling": 1, "Scale": 200 * L.sc * L.u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Loang tu tam"), "ADD"); FX.ramp(m, [L.cx, L.cy], [0.55, 0.55, 0.55], [L.cx + L.w * 0.6, L.cy], [0, 0, 0], true);
    a = FX.adj(c, "Threshold"); FX.threshold(a, "linear(" + k + ",0,1,1,0)");
    FX.add(a, "ADBE Turbulent Displace", { "Amount": 35 * L.am, "Size": 22 * L.u, "Complexity": 4, "Random Seed": L.seed }); FX.blur(a, 1.2 * L.u);
    FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
  }
} },
{ tags: ",trans,glitch,", D: 3, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "blocks", name: "V\u1ee1 kh\u1ed1i pixel", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Noise"), m, a, n = 14 / L.sc, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 110 * L.am, "Brightness": -28, "Uniform Scaling": 1, "Scale": 40 * L.sc * L.u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Quet ngang"), "ADD"); FX.ramp(m, [0, L.cy], [0.55, 0.55, 0.55], [L.w, L.cy], [0, 0, 0]);
    a = FX.adj(c, "O vuong + Threshold"); FX.add(a, "ADBE Mosaic", { "Horizontal Blocks": Math.round(n * L.w / L.h), "Vertical Blocks": Math.round(n), "Sharp Colors": 1 });
    FX.threshold(a, "linear(" + k + ",0,1,1,0)");
    FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
  }
} },
{ tags: ",trans,shape,anime,", D: 2, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "blinds", name: "L\u00e1 ch\u1edbp ch\u00e9o", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var s = FX.solid(c, "Dai cheo", L.c1), k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Venetian Blinds", { "Transition Completion": FX.x("100-100*" + k), "Direction": 30, "Width": 180 * L.u * L.sc, "Feather": 2 * L.am * L.u });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",fire,energy,skill,", D: 2, nat: true, c1: "#ff5a12", c2: "#fff2b8", def: {
  id: "boom", name: "V\u1ee5 n\u1ed5", alpha: false, full: false, pre: 0,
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
{ tags: ",fire,magic,skill,", D: 3, nat: false, c1: "#ff4a0a", c2: "#ffe9a0", def: {
  id: "fireball", name: "C\u1ea7u l\u1eeda bay", alpha: false, full: false, pre: 0,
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
{ tags: ",fire,energy,", D: 2, nat: false, c1: "#2a6bff", c2: "#f2fbff", def: {
  id: "jet", name: "L\u1eeda ph\u1ea3n l\u1ef1c", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, y0 = L.cy - 0.44 * k, i, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Luong lua");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 170, "Brightness": 25 * L.am, W: 45, H: 260, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "+time*" + (3200 * u * L.sp) + "]") }, 4);
    FX.ellMask(s, L.cx, y0 + 0.4 * k, 0.062 * k, 0.42 * k, 60 * u);
    FX.displace(s, L, 28 * L.am, 60, 4);
    for (i = 0; i < 6; i++) {
      s = FX.shape(c, "Nut sang " + (i + 1), [{ size: [(0.085 - 0.01 * i) * k, (0.12 - 0.009 * i) * k], fill: [1, 1, 1] }]);
      FX.blur(s, 16 * u); FX.blend(s, "ADD");
      FX.tr(s, { pos: [L.cx, y0 + (0.03 + 0.135 * i) * k], op: FX.x("seedRandom(" + L.step(15) + "+" + (i * 50 + L.seed) + ",true); random(" + (75 - 10 * i) + "," + (95 - 11 * i) + ")") });
    }
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 40, 50 * u, 0.9);
  }
} },
{ tags: ",fire,trans,", D: 4, nat: true, c1: "#ff5a14", c2: "#fff0b0", def: {
  id: "burn", name: "M\u00e9p gi\u1ea5y ch\u00e1y", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = FX.solid(c, "Thu tu chay"), m, a;
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 65, "Brightness": -24, "Complexity": 5, "Uniform Scaling": 1, "Scale": 300 * L.sc * u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Chay tu tam"), "ADD"); FX.ramp(m, [L.cx, L.cy], [0.62, 0.62, 0.62], [L.cx + L.w * 0.6, L.cy], [0, 0, 0], true);
    a = FX.adj(c, "Duong chay"); FX.threshold(a, "linear(" + k + ",0,1,1.02," + (L.loop === "native" ? 0.2 : 0.02) + ")"); FX.blur(a, 2 * u);
    FX.add(a, "ADBE Find Edges", { "Invert": 1 }); FX.displace(a, L, 26 * L.am, 24, 3);
    a = FX.adj(c, "Ruc sang"); FX.blur(a, 4 * u); FX.add(a, "ADBE Easy Levels2", { "Input White": 0.7 }); FX.tritone(a, L); FX.glow(a, 25, 45 * u * L.am, 1);
  }
} },
{ tags: ",weather,bg,shape,", D: 4, nat: true, c1: "#2b86b0", c2: "#e6faff", def: {
  id: "ripple", name: "G\u1ee3n n\u01b0\u1edbc", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, U, x, r, list = [];
    for (i = 1; i <= 11; i++) {
      U = FX.u(L, 1, L.rnd(i)); x = [(L.rnd(i + 30) - 0.5) * L.w * 0.95, (L.rnd(i + 60) - 0.5) * L.h * 0.9]; r = 0.68 * k * L.sc;
      list.push({ size: FX.x(U + "[u*" + r + ",u*" + (r / 2.4) + "]"), pos: x, stroke: L.c2, width: 5 * L.u * L.am, op: FX.x(U + "100*Math.pow(1-u,1.5)*Math.min(1,u*12)") });
      list.push({ size: FX.x(U + "[u*" + (r * 0.62) + ",u*" + (r * 0.62 / 2.4) + "]"), pos: x, stroke: L.c1, width: 6 * L.u * L.am, op: FX.x(U + "90*Math.pow(1-u,1.5)*Math.min(1,u*12)") });
    }
    FX.shape(c, "Gon nuoc", list);
    FX.glow(FX.adj(c, "Glow"), 40, 16 * L.u, 0.7);
  }
} },
{ tags: ",weather,particle,party,", D: 6, nat: true, c1: "#4fb7d9", c2: "#ffffff", def: {
  id: "bubble", name: "Bong b\u00f3ng", alpha: false, full: false, pre: 0,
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
{ tags: ",weather,bg,", D: 10, nat: true, c1: "#2f74c0", c2: "#ffffff", def: {
  id: "clouds", name: "M\u00e2y tr\u1eddi", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var b = FX.solid(c, "Troi"), s;
    FX.ramp(b, [L.cx, 0], [L.c1[0] * 0.72, L.c1[1] * 0.72, L.c1[2] * 0.72], [L.cx, L.h], [L.c1[0] * 0.65 + L.c2[0] * 0.35, L.c1[1] * 0.65 + L.c2[1] * 0.35, L.c1[2] * 0.65 + L.c2[2] * 0.35]);
    s = FX.solid(c, "May");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230 * L.am, "Brightness": -22, "Complexity": 8, W: 420, H: 210 }, 1);
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
    FX.blend(s, "SCREEN");
  }
} },
{ tags: ",weather,light,bg,", D: 8, nat: true, c1: "#12d18e", c2: "#8a5cff", def: {
  id: "aurora", name: "C\u1ef1c quang", alpha: false, full: false, pre: 0,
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
{ tags: ",weather,particle,anime,party,", D: 6, nat: true, c1: "#ff7fab", c2: "#ffe3ee", def: {
  id: "petals", name: "C\u00e1nh hoa r\u01a1i", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, r, U, m, list = [], t, col;
    for (i = 1; i <= 30; i++) {
      r = (0.02 + 0.03 * L.rnd(i)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 40) * 1.7), L.rnd(i + 80)); t = L.rnd(i + 120); m = 1 + Math.floor(L.rnd(i + 160) * 2);
      col = [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t];
      list.push({ path: [[0, r, 0, 0, 0, 0], [-r * 0.62, -r * 0.35, 0, r * 0.6, 0, -r * 0.4], [-r * 0.16, -r, -r * 0.2, 0, 0, 0], [0, -r * 0.78, 0, 0, 0, 0], [r * 0.16, -r, 0, 0, r * 0.2, 0], [r * 0.62, -r * 0.35, 0, -r * 0.4, 0, r * 0.6]], fill: col, op: Math.min(100, 60 + 40 * L.am),
        pos: FX.x(U + "[" + ((L.rnd(i + 200) - 0.5) * L.w * 1.1) + "+Math.sin(u*12.566+" + i + ")*" + (0.06 * k) + "+(u-0.5)*" + (0.22 * k) + ",(u*1.12-0.56)*" + k + "]"),
        rot: FX.x(U + "u*360*" + m + "+" + (i * 57)), scale: FX.x(U + "[35+65*Math.abs(Math.cos(u*12.566+" + (i * 2) + ")),100]") });
    }
    FX.shape(c, "Canh hoa", list);
  }
} },
{ tags: ",weather,light,particle,", D: 4, nat: true, c1: "#5f9bff", c2: "#ffffff", def: {
  id: "meteor", name: "Sao b\u0103ng", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u, i, s, len, r, U, st = [], a, x0, y0;
    FX.solid(c, "Nen den");
    for (i = 1; i <= 70; i++) { r = L.rnd(i); st.push({ size: [(2 + 4 * L.rnd(i + 100)) * u, (2 + 4 * L.rnd(i + 100)) * u], fill: r > 0.5 ? L.c1 : L.c2, pos: [(L.rnd(i + 200) - 0.5) * L.w, (L.rnd(i + 300) - 0.5) * L.h], op: FX.x("40+35*Math.sin(time*" + (2 * Math.PI * L.turn(1) * (1 + Math.floor(r * 3))) + "+" + (r * 50) + ")") }); }
    FX.shape(c, "Nen sao", st);
    for (i = 1; i <= 7; i++) {
      len = Math.round((0.2 + 0.2 * L.rnd(i + 20)) * k * L.sc); U = FX.u(L, 1, (i + L.rnd(i)) / 7) + "u=u*2.6; ";
      s = FX.solid(c, "Sao bang " + i, [1, 1, 1], len, Math.max(3, 7 * u * L.am));
      FX.ramp(s, [0, 0], L.c2, [len, 0], [0, 0, 0]); FX.blend(s, "ADD");
      x0 = L.cx + ((L.rnd(i + 40) - 0.2) * 1.5 + 0.3) * k; y0 = L.cy - (0.12 + 0.42 * L.rnd(i + 60)) * k;
      FX.tr(s, { anchor: [0, Math.max(3, 7 * u * L.am) / 2], rot: -28.1, pos: FX.x(U + "u=Math.min(u,1); [" + x0 + "-u*" + (0.924 * k) + "," + y0 + "+u*" + (0.494 * k) + "]"), op: FX.x(U + "u>1?0:100*Math.min(1,u*6)*Math.min(1,(1-u)*2.2)") });
      FX.ellMask(s, 0, 3.5 * u * L.am, len, 3.5 * u * L.am, 0);
    }
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 26 * u, "Glow Intensity": 1.3, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",weather,bg,particle,light,", D: 6, nat: true, c1: "#5e7dff", c2: "#ffffff", def: {
  id: "stars", name: "Tr\u1eddi sao l\u1ea5p l\u00e1nh", alpha: false, full: false, pre: 0,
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
{ tags: ",magic,hud,anime,skill,", D: 8, nat: true, c1: "#ff8a1f", c2: "#fff3c4", def: {
  id: "mcircle", name: "Tr\u1eadn ph\u00e1p", alpha: false, full: false, pre: 0,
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
{ tags: ",energy,light,skill,", D: 2, nat: true, c1: "#ff1f45", c2: "#fff2f2", def: {
  id: "laser", name: "Ch\u00f9m laser", alpha: false, full: false, pre: 0,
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
{ tags: ",energy,hud,shape,skill,", D: 4, nat: true, c1: "#1784ff", c2: "#dff5ff", def: {
  id: "hexa", name: "Khi\u00ean l\u1ee5c gi\u00e1c", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, W = k / 10.5, R = W / Math.sqrt(3), w = 2 * Math.PI * L.turn(1), i, j, x, y, r, n = 0, ln = [], fl = [], a;
    FX.solid(c, "Nen den");
    for (j = -6; j <= 6; j++) {
      for (i = -6; i <= 6; i++) {
        x = (i + (Math.abs(j) % 2 ? 0.5 : 0)) * W; y = j * W * 0.8660254; r = Math.sqrt(x * x + y * y) / k; n++;
        if (r < 0.425) {
          ln.push({ star: [6, R * 0.97], stroke: L.c1, width: 3.5 * u, pos: [x, y], op: 45 + 120 * r });
          fl.push({ star: [6, R * 0.86], fill: L.c2, pos: [x, y], op: FX.x("w=time*" + w + "; " + L.am + "*(50*Math.pow(0.5+0.5*Math.sin(w-" + (r * 13) + "),4)+25*Math.pow(0.5+0.5*Math.sin(w*" + (1 + Math.floor(L.rnd(n) * 2)) + "+" + (6.28 * L.rnd(n + 200)) + "),6))") });
        }
      }
    }
    FX.shape(c, "Vien o", ln); a = FX.shape(c, "O sang", fl); FX.blend(a, "ADD");
    FX.shape(c, "Vong vien", [{ size: [0.93 * k, 0.93 * k], stroke: L.c2, width: 6 * u }]);
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 38 * u, "Glow Intensity": 1.2 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",energy,anime,particle,skill,", D: 2, nat: true, c1: "#27b8ff", c2: "#ffffff", def: {
  id: "charge", name: "T\u1ee5 n\u0103ng l\u01b0\u1ee3ng", alpha: false, full: false, pre: 0,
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
{ tags: ",magic,light,particle,party,", D: 4, nat: true, c1: "#ffc23d", c2: "#ffffff", def: {
  id: "sparkle", name: "L\u1ea5p l\u00e1nh", alpha: false, full: false, pre: 0,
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
{ tags: ",anime,energy,skill,", D: 1.5, nat: true, c1: "#1f8dff", c2: "#ffffff", def: {
  id: "slash", name: "Nh\u00e1t ch\u00e9m", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, U = FX.u(L, 1, 0), i, q, list = [], s, a, w = 0.0085 * k * L.am;
    for (i = 0; i < 18; i++) {
      q = i / 18;
      list.push({ size: [2 * (0.55 * k - i * w * 0.8), 2 * (0.55 * k - i * w * 0.8)], stroke: i < 4 ? L.c2 : [L.c2[0] + (L.c1[0] - L.c2[0]) * q, L.c2[1] + (L.c1[1] - L.c2[1]) * q, L.c2[2] + (L.c1[2] - L.c2[2]) * q], width: w, rot: 180, op: 100 - 4 * i,
        trim: [FX.x(U + "l=Math.pow(clamp((u-0.1)*2.1,0,1),1.6); 18+62*(" + (0.42 * q) + "+l*" + (1 - 0.42 * q) + ")"), FX.x(U + "l=Math.pow(clamp((u-0.1)*2.1,0,1),1.6); e=1-Math.pow(1-Math.min(u*3.2,1),3); a=" + (0.42 * q) + "+l*" + (1 - 0.42 * q) + "; 18+62*Math.max(a,e*" + (1 - 0.42 * q) + ")")] });
    }
    FX.solid(c, "Nen den");
    s = FX.shape(c, "Duong kiem", list); FX.tr(s, { scale: [100, 53], pos: [L.cx, L.cy + 0.06 * k], rot: -24 }); FX.blur(s, 2.5 * u);
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 45 * u, "Glow Intensity": 1.5 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",hud,energy,shape,", D: 5, nat: true, c1: "#1fc7d8", c2: "#ff6fc0", def: {
  id: "helix", name: "Chu\u1ed7i xo\u1eafn DNA", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, w = 2 * Math.PI * L.turn(1), i, x, A, bar = [], d1 = [], d2 = [], q = Math.sqrt(L.am), a;
    FX.solid(c, "Nen den");
    for (i = -13; i <= 13; i++) {
      x = i * 0.066 * k; A = "a=" + (i * 0.46) + "+time*" + w + "; ";
      bar.push({ rect: true, size: FX.x(A + "[" + (4 * u) + ",Math.abs(Math.sin(a))*" + (0.4 * k) + "]"), pos: [x, 0], fill: [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], op: 40 });
      d1.push({ size: FX.x(A + "d=(0.026+0.016*Math.cos(a))*" + (k * q) + "; [d,d]"), pos: FX.x(A + "[" + x + ",-Math.sin(a)*" + (0.2 * k) + "]"), fill: L.c1, op: FX.x(A + "65+35*Math.cos(a)") });
      d2.push({ size: FX.x(A + "d=(0.026-0.016*Math.cos(a))*" + (k * q) + "; [d,d]"), pos: FX.x(A + "[" + x + ",Math.sin(a)*" + (0.2 * k) + "]"), fill: L.c2, op: FX.x(A + "65-35*Math.cos(a)") });
    }
    FX.shape(c, "Thanh noi", bar); FX.shape(c, "Day 1", d1); FX.shape(c, "Day 2", d2);
    a = FX.adj(c, "Glow"); FX.glow(a, 30, 26 * u, 0.9 * L.am);
  }
} },
{ tags: ",energy,hud,shape,", D: 4, nat: true, c1: "#3f7dff", c2: "#f0f7ff", def: {
  id: "atom", name: "Qu\u1ef9 \u0111\u1ea1o nguy\u00ean t\u1eed", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, j, s, list, w, a;
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      w = 2 * Math.PI * L.turn(1) * (1 + i % 2); list = [];
      for (j = 0; j < 6; j++) { list.push({ size: [(0.03 - 0.003 * j) * k, (0.03 - 0.003 * j) * k], fill: L.c2, op: j ? 34 - 5 * j : 100, pos: FX.x("a=time*" + w + "+" + (i * 2.1 - j * 0.09) + "; [Math.cos(a)*" + (0.43 * k) + ",-Math.sin(a)*" + (0.15 * k) + "]") }); }
      list.push({ size: [0.86 * k, 0.3 * k], stroke: L.c1, width: 6 * u });
      s = FX.shape(c, "Quy dao " + (i + 1), list); FX.tr(s, { rot: i * 60 + 15 }); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Hat nhan", [{ size: [0.085 * k, 0.085 * k], fill: L.c2 }, { size: [0.2 * k, 0.2 * k], fill: L.c1, op: 65 }]); FX.blur(s, 20 * u); FX.blend(s, "ADD");
    FX.tr(s, { scale: FX.x("k=100+12*Math.sin(time*" + (2 * Math.PI * L.turn(2)) + "); [k,k]") });
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 36 * u, "Glow Intensity": 1.5 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  }
} },
{ tags: ",magic,energy,trans,skill,", D: 4, nat: true, c1: "#ff4d14", c2: "#ffe9b0", def: {
  id: "crack", name: "V\u1ebft n\u1ee9t ph\u00e1t s\u00e1ng", alpha: false, full: false, pre: 0,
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
{ tags: ",light,bg,party,", D: 6, nat: true, c1: "#5a4bff", c2: "#ff8fd8", def: {
  id: "spot", name: "\u0110\u00e8n s\u00e2n kh\u1ea5u", alpha: false, full: false, pre: 0,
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
{ tags: ",light,bg,", D: 8, nat: true, c1: "#ff6fcf", c2: "#4fe0ff", def: {
  id: "iris", name: "\u00c1nh x\u00e0 c\u1eeb", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var i, s, a, cs = [L.c1, L.c2, [1, 0.93, 0.55]];
    for (i = 0; i < 3; i++) {
      s = FX.solid(c, "Mang mau " + (i + 1)); FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 4, "Contrast": 125, "Brightness": i === 2 ? -4 : 4, "Complexity": 1, W: 520 - 70 * i, H: 420, "Random Seed": L.seed + 23 * i }, 1 + i % 2);
      FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": cs[i] }); if (i) { FX.blend(s, "ADD"); } FX.tr(s, { op: 62 });
    }
    a = FX.adj(c, "Uon + anh trang"); FX.add(a, "ADBE Tile", { "Output Width": 200, "Output Height": 200, "Mirror Edges": 1 }); FX.displace(a, L, 90, 260, 1, 5);
    s = FX.solid(c, "Anh trang", [1, 1, 1]); FX.blend(s, "SCREEN"); FX.tr(s, { op: Math.min(60, 26 * L.am) });
    FX.glow(FX.adj(c, "Glow"), 75, 70 * L.u, 0.2 * L.am);
  }
} },
{ tags: ",glitch,hud,", D: 3, nat: true, c1: "#00e5ff", c2: "#ff2d6f", def: {
  id: "bars", name: "V\u1ea1ch nhi\u1ec5u s\u1ed1", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, st = L.step(12), i, s, col;
    FX.solid(c, "Nen den");
    for (i = 0; i < 4; i++) {
      col = i % 2 ? L.c2 : L.c1; s = FX.solid(c, "Khoi nhieu " + (i + 1));
      FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 100, "Brightness": 0, "Complexity": 1, "Uniform Scaling": 0, "Scale Width": (330 - 70 * i) * u * L.sc, "Scale Height": (62 - 14 * i) * u * L.sc, "Random Seed": L.seed + 17 * i, "Evolution": FX.x("(" + st + ")*" + (137 + 40 * i)), "Offset Turbulence": FX.x("seedRandom(" + st + "+" + (i * 31) + ",true); [random(" + L.w + "),random(" + L.h + ")]") });
      FX.threshold(s, 1 - 0.1 * Math.min(4, L.am)); FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": col }); FX.blend(s, "ADD");
      FX.tr(s, { op: FX.x("seedRandom(" + st + "+" + (i * 77 + L.seed) + ",true); random()>0.3?random(50,100):0") });
    }
  }
} },
{ tags: ",glitch,bg,", D: 2, nat: true, c1: "#20242c", c2: "#e8eef5", def: {
  id: "static", name: "Nhi\u1ec5u m\u1ea5t s\u00f3ng", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var u = L.u, st = L.step(24), s, a, H = L.h;
    s = FX.solid(c, "Hat nhieu");
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 170, "Brightness": -6, "Complexity": 2, "Uniform Scaling": 0, "Scale Width": 9 * u * L.sc, "Scale Height": 4 * u * L.sc, "Random Seed": L.seed, "Evolution": FX.x("(" + st + ")*137"), "Offset Turbulence": FX.x("seedRandom(" + st + ",true); [random(" + L.w + "),random(" + L.h + ")]") });
    s = FX.shape(c, "Vet sang troi", [{ rect: true, size: [L.w * 1.1, H * 0.16], fill: [1, 1, 1] }]); FX.blur(s, 90 * u); FX.blend(s, "ADD");
    FX.tr(s, { op: Math.min(90, 38 * L.am), pos: FX.x("u=(time*" + L.turn(1) + ")%1; [" + L.cx + "," + (-0.25 * H) + "+u*" + (1.5 * H) + "]") });
    a = FX.solid(c, "Soc quet", [0, 0, 0]); FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 6 * u), "Feather": 1 }); FX.tr(a, { op: 45 });
    FX.add(FX.adj(c, "Hai mau"), "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2 });
  }
} },
{ tags: ",glitch,bg,hud,", D: 3, nat: true, c1: "#ff3b6b", c2: "#1de0ff", def: {
  id: "tvbars", name: "S\u1ecdc m\u00e0u TV c\u0169", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var W = L.w / 7, H = L.h, i, list = [], cs = [[0.78, 0.78, 0.78], [0.78, 0.78, 0.08], [0.08, 0.78, 0.78], [0.08, 0.78, 0.08], [0.78, 0.08, 0.78], [0.78, 0.08, 0.08], [0.08, 0.08, 0.78]], s, a, u = L.u, t, st = L.step(12);
    for (i = 0; i < 7; i++) {
      t = i / 6;
      list.push({ rect: true, size: [W + 1, H * 0.23], pos: [(i - 3) * W, H * 0.395], fill: i < 2 ? [0.05, 0.05, 0.05] : i < 4 ? [0.88, 0.88, 0.88] : [0.1 + 0.02 * i, 0.1 + 0.02 * i, 0.1 + 0.02 * i] });
      list.push({ rect: true, size: [W + 1, H * 0.085], pos: [(i - 3) * W, H * 0.24], fill: i % 2 ? [0.07, 0.07, 0.07] : [(L.c1[0] + (L.c2[0] - L.c1[0]) * t) * 0.85, (L.c1[1] + (L.c2[1] - L.c1[1]) * t) * 0.85, (L.c1[2] + (L.c2[2] - L.c1[2]) * t) * 0.85] });
      list.push({ rect: true, size: [W + 1, H * 0.71], pos: [(i - 3) * W, -H * 0.15], fill: cs[i] });
    }
    s = FX.shape(c, "Soc mau", list); FX.solid(c, "Nen den").moveToEnd();
    a = FX.adj(c, "Xo ngang"); FX.add(a, "ADBE Tile", { "Output Width": 120, "Output Height": 100, "Mirror Edges": 1 });
    FX.add(a, "ADBE Wave Warp", { "Wave Type": 8, "Wave Height": FX.x("seedRandom(" + st + "+5,true); random()>0.45?random(20," + (110 * u * L.am) + "):0"), "Wave Width": 90 * u * L.sc, "Direction": 0, "Wave Speed": 0, "Phase": FX.x("(" + st + ")*97") });
    a = FX.solid(c, "Soc quet", [0, 0, 0]); FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 7 * u), "Feather": 1 }); FX.tr(a, { op: 30 });
    FX.add(FX.adj(c, "Goc toi"), "CC Vignette", { "Amount": 70 });
  }
} },
{ tags: ",text,hud,", D: 4, nat: true, c1: "#46f08c", c2: "#eafff2", def: {
  id: "typing", name: "G\u00f5 m\u00e1y ch\u1eef", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, n = L.text.length, K = "u=(time*" + L.turn(1) + ")%1; k=Math.floor(" + n + "*Math.max(0,Math.min(1,Math.min(u/0.45,(0.95-u)/0.15)))+0.001); ", s = 250 * u * L.sc, t = FX.text(c, L.text, s, L.c2), x;
    t.name = "Chu go may"; x = FX.typing(c, t, L.text, K);
    FX.tr(FX.shape(c, "Con tro", [{ rect: true, size: [s * 0.095 * (0.6 + 0.4 * L.am), s], fill: L.c1 }]), { pos: FX.x(K + "r=thisComp.layer(\"Chu go may\").sourceRectAtTime(time,false); [" + (x + s * 0.13) + "+(k>0?r.width:0)," + L.cy + "]"), op: FX.x("u=(time*" + L.turn(1) + ")%1; (u>0.45&&u<0.8||u<0.02)?((time*" + L.turn(8) + ")%1<0.5?100:0):100") });
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 40 * u, "Glow Intensity": 0.5 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",text,light,", D: 4, nat: true, c1: "#2b6fd6", c2: "#ffb45a", def: {
  id: "chrome", name: "Ch\u1eef kim lo\u1ea1i", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, h = s * 0.37, n = FX.comp("Chu hai nua", L, c.duration), t = FX.text(n, L.text, s, [1, 1, 1]), b, l, d = [L.c2[0] * 0.13 + 0.02, L.c2[1] * 0.13 + 0.02, L.c2[2] * 0.13 + 0.02];
    t.name = "Nua troi"; FX.ramp(t, [L.cx, L.cy], [1, 1, 1], [L.cx, L.cy - h], [L.c1[0] * 0.6, L.c1[1] * 0.6, L.c1[2] * 0.6]);
    b = FX.text(n, L.text, s, [1, 1, 1]); b.name = "Nua dat"; FX.ramp(b, [L.cx, L.cy], d, [L.cx, L.cy + h], L.c2);
    FX.add(b, "ADBE Linear Wipe", { "Transition Completion": 50, "Wipe Angle": 180, "Feather": 0 });
    l = c.layers.add(n);
    FX.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 5 * u * L.sc, "Light Angle": -60, "Light Color": [1, 1, 1], "Light Intensity": 0.75 });
    FX.add(l, "CC Light Sweep", { "Center": FX.x("[" + (-0.2 * L.w) + "+((time*" + L.turn(1) + ")%1)*" + (1.4 * L.w) + "," + L.cy + "]"), "Direction": -25, "Width": 90 * u, "Sweep Intensity": 85 * L.am, "Edge Intensity": 60 });
  }
} },
{ tags: ",text,shape,", D: 4, nat: true, c1: "#ff4f8b", c2: "#ffd23f", def: {
  id: "echo", name: "Ch\u1eef vi\u1ec1n x\u1ebfp l\u1edbp", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, t, q;
    for (i = 8; i > 0; i--) {
      q = i / 8; t = FX.outline(FX.text(c, L.text, 250 * u * L.sc, [1, 1, 1]), [L.c2[0] + (L.c1[0] - L.c2[0]) * q, L.c2[1] + (L.c1[1] - L.c2[1]) * q, L.c2[2] + (L.c1[2] - L.c2[2]) * q], 4 * u);
      t.name = "Vien " + i; FX.tr(t, { op: 100 - 8.5 * i, pos: FX.x("[" + L.cx + "," + L.cy + "-" + (56 * u * i * L.am * L.sc) + "*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + "-" + (i * 0.32) + ")]") });
    }
    FX.text(c, L.text, 250 * u * L.sc, L.c2).name = "Chu chinh";
  }
} },
{ tags: ",text,anime,party,", D: 2, nat: true, c1: "#ffcf33", c2: "#ff6a3d", def: {
  id: "hop", name: "Ch\u1eef nh\u1ea3y t\u1eebng k\u00fd t\u1ef1", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, t, e = "100*Math.pow(Math.max(0,Math.sin(time*" + (2 * Math.PI * L.turn(2)) + "-(textIndex-1)*0.7)),1.5)";
    for (i = 4; i >= 0; i--) {
      t = FX.text(c, L.text, 250 * u * L.sc, i ? [L.c2[0] * (i > 2 ? 0.75 : 0.9), L.c2[1] * (i > 2 ? 0.75 : 0.9), L.c2[2] * (i > 2 ? 0.75 : 0.9)] : L.c1);
      t.name = i ? "Khoi " + i : "Chu chinh"; FX.hop(t, [0, -140 * u * L.am * L.sc], e);
      FX.tr(t, { pos: [L.cx + 3.8 * u * i * L.sc, L.cy + 4.9 * u * i * L.sc] });
    }
  }
} },
{ tags: ",vc,text,particle,magic,", D: 5, nat: true, c1: "#ffd9a0", c2: "#ff8a3c", def: {
  id: "dust", name: "Ch\u1eef tan th\u00e0nh b\u1ee5i", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = 250 * u * L.sc, t = FX.text(c, L.text, s, L.c1), r = t.sourceRectAtTime(0, false), a = (L.cx - r.width / 2) / L.w * 100 - 9, z = 118 - 2 * (a + 9) + 9, P = "k=" + k + "; p=" + a + "+k*" + z + "; ", i, b;
    t.name = "Chu nguyen"; FX.add(t, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p,0,100)"), "Wipe Angle": 90, "Feather": 90 * u });
    for (i = 0; i < 3; i++) {
      b = FX.text(c, L.text, s, [L.c1[0] + (L.c2[0] - L.c1[0]) * (0.3 + 0.3 * i), L.c1[1] + (L.c2[1] - L.c1[1]) * (0.3 + 0.3 * i), L.c1[2] + (L.c2[2] - L.c1[2]) * (0.3 + 0.3 * i)]); b.name = "Bui " + (i + 1);
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p-" + (9 * (i + 1)) + ",0,100)"), "Wipe Angle": 90, "Feather": 160 * u });
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(100-p+" + (9 * i) + ",0,100)"), "Wipe Angle": 270, "Feather": 160 * u });
      FX.add(b, "ADBE Turbulent Displace", { "Displacement": 1, "Amount": (35 + 45 * i) * L.am, "Size": 90 * u, "Complexity": 3, "Random Seed": L.seed + i });
      FX.add(b, "ADBE Scatter", { "Scatter Amount": (30 + 75 * i) * u * L.am, "Grain": 1 });
      FX.tr(b, { pos: [L.cx + (25 + 75 * i) * u * L.am, L.cy - (8 + 36 * i) * u * L.am], op: 95 - 20 * i });
    }
  }
} },
{ tags: ",text,light,hud,", D: 3, nat: true, c1: "#7a3cff", c2: "#e9dcff", def: {
  id: "runline", name: "Ch\u1eef vi\u1ec1n ch\u1ea1y s\u00e1ng", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, n = FX.comp("Vien sang", L, c.duration), q = FX.comp("Dai quay", { w: L.w, h: L.w, fps: L.fps }, c.duration), l, W = L.w, a;
    FX.solid(c, "Nen den"); FX.tr(FX.outline(FX.text(c, L.text, s, [1, 1, 1]), L.c1, 6 * u), { op: 40 });
    FX.solid(n, "Nen den"); FX.outline(FX.text(n, L.text, s, [1, 1, 1]), L.c2, 7 * u);
    FX.solid(q, "Nen den"); l = FX.shape(q, "Hai hinh quat", [{ path: [[0, 0], [W, -0.55 * W], [W, 0.55 * W]], fill: [1, 1, 1] }, { path: [[0, 0], [-W, -0.55 * W], [-W, 0.55 * W]], fill: [1, 1, 1] }]);
    FX.tr(l, { rot: FX.x("time*" + (360 * L.turn(1))) }); FX.blur(l, 60 * u);
    l = FX.blend(n.layers.add(q), "MULTIPLY"); FX.tr(l, { scale: [110, 40] });
    l = FX.blend(c.layers.add(n), "ADD");
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 26 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 95 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",anime,text,shape,", D: 2, nat: true, c1: "#ffd21f", c2: "#f0342c", def: {
  id: "pop", name: "N\u1ed5 ch\u1eef truy\u1ec7n tranh", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, n = FX.comp("Bong bong no", L, c.duration), R = 0.355 * k, r = (0.355 - 0.11 * L.am) * k, l, t, s, f = 200 * u * L.sc, w = 1 / 0.68;
    s = FX.shape(n, "Rang cua", [{ star: [14, R - 0.05 * k, r - 0.036 * k], fill: L.c1, scale: [100 * w, 100] }, { star: [14, R, r], fill: L.c2, scale: [100 * w, 100] }, { star: [14, R + 0.035 * k, r + 0.028 * k], fill: [0.03, 0.03, 0.03], scale: [100 * w, 100] }]);
    FX.tr(s, { rot: FX.x("5*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + ")") });
    t = FX.outline(FX.text(n, L.text, f, [1, 1, 1]), [0.03, 0.03, 0.03], 40 * u * L.sc); t.name = "Vien den"; FX.text(n, L.text, f, [1, 1, 1]);
    l = c.layers.add(n); FX.tr(l, { rot: -5.7, scale: FX.x(FX.u(L, 1, 0) + "e=u<0.8?1-Math.exp(-u*13)*Math.cos(u*26):Math.max(0,1-Math.pow((u-0.8)*6,2)); [e*100,e*100]") });
  }
} },
{ tags: ",anime,fire,shape,skill,", D: 1.5, nat: true, c1: "#b9c6d8", c2: "#ffffff", def: {
  id: "puff", name: "Kh\u00f3i ho\u1ea1t h\u00ecnh", alpha: true, full: false, pre: 0,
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
{ tags: ",party,particle,shape,", D: 5, nat: true, c1: "#ff3d71", c2: "#ffd23f", def: {
  id: "confetti", name: "Ph\u00e1o gi\u1ea5y", alpha: true, full: false, pre: 0,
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
{ tags: ",party,particle,light,fire,", D: 4, nat: true, c1: "#ff4d6d", c2: "#ffd98a", def: {
  id: "firework", name: "Ph\u00e1o hoa", alpha: false, full: false, pre: 0,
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
{ tags: ",party,particle,anime,", D: 5, nat: true, c1: "#ff3b6f", c2: "#ffb3c9", def: {
  id: "hearts", name: "Tim bay", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, i, r, t, U, col, s;
    for (i = 1; i <= 22; i++) {
      r = (0.028 + 0.05 * L.rnd(i)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 30) * 2), L.rnd(i + 60)); t = L.rnd(i + 90) * 0.8; col = [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t];
      s = FX.shape(c, "Tim " + i, [{ size: [r * 0.34, r * 0.24], pos: [-0.42 * r, -0.42 * r], rot: -35, fill: [1, 1, 1], op: 55 },
        { path: [[0, 0.9 * r, 0, 0, -0.25 * r, -0.25 * r], [-0.92 * r, -0.22 * r, 0, 0.42 * r, 0, -0.62 * r], [0, -0.42 * r, -0.12 * r, -0.62 * r, 0.12 * r, -0.62 * r], [0.92 * r, -0.22 * r, 0, -0.62 * r, 0, 0.42 * r]], fill: col }]);
      FX.tr(s, { pos: FX.x(U + "[" + (L.cx + (L.rnd(i + 120) - 0.5) * L.w * 0.95) + "+Math.sin(u*9.42+" + i + ")*" + (0.05 * k * L.am) + "," + (L.cy + 0.58 * k) + "-u*" + (1.14 * k) + "]"), rot: FX.x(U + "17*Math.sin(u*9.42+" + (i * 2) + ")"), scale: FX.x(U + "k=100*Math.min(1,u*5)*(1+0.06*Math.sin(u*37.7)); [k,k]"), op: FX.x(U + "100*Math.min(1,(1-u)/0.35)") });
    }
  }
} },
{ tags: ",hud,party,shape,", D: 4, nat: true, c1: "#7b2dff", c2: "#2de2ff", def: {
  id: "audio", name: "Ph\u1ed5 \u00e2m thanh", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, w = 2 * Math.PI * L.turn(1), i, e, t, list = [], s;
    for (i = 0; i < 48; i++) {
      e = 0.25 + 0.75 * Math.exp(-Math.pow((i - 23.5) / 13, 2)); t = i / 47;
      list.push({ rect: true, round: 0.0095 * k, pos: [(i - 23.5) * 1.5 / 48 * k, 0], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t],
        size: FX.x("w=time*" + w + "; a=0.5+0.3*Math.sin(w*" + (1 + i * 7 % 4) + "+" + (i * 1.7) + ")+0.2*Math.sin(w*" + (2 + i * 5 % 3) + "+" + (i * 0.9) + "); [" + (0.019 * k) + "," + (0.024 * k) + "+" + (0.68 * k * e * L.am) + "*Math.pow(Math.max(0,a),1.7)]") });
    }
    s = FX.shape(c, "Cot am thanh", list); FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Threshold": 40, "Glow Radius": 40 * u, "Glow Intensity": 0.7 * L.am, "Glow Colors": 1 });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",hud,energy,", D: 4, nat: true, c1: "#19e08a", c2: "#d9ffee", def: {
  id: "radar", name: "Radar qu\u00e9t", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, R = 0.44 * k, i, a, d, list = [], s, tr = L.turn(1), al;
    FX.solid(c, "Nen den");
    for (i = 4; i > 0; i--) { list.push({ size: [2 * R * i / 4, 2 * R * i / 4], stroke: L.c1, width: 4 * u, op: i === 4 ? 100 : 40 }); }
    list.push({ rect: true, size: [2 * R, 3 * u], fill: L.c1, op: 35 }); list.push({ rect: true, size: [3 * u, 2 * R], fill: L.c1, op: 35 });
    for (i = 0; i < 60; i++) { a = i * Math.PI / 30; list.push({ rect: true, size: [5 * u, 0.018 * k], rot: i * 6, pos: [Math.sin(a) * (R + 0.012 * k), -Math.cos(a) * (R + 0.012 * k)], fill: L.c1, op: 80 }); }
    list.push({ size: [2 * R, 2 * R], fill: L.c1, op: 5 });
    FX.shape(c, "Mat radar", list);
    list = [{ rect: true, size: [5 * u, R], pos: [0, -R / 2], fill: L.c2 }]; al = 2 * Math.PI * 0.34 / 30;
    for (i = 0; i < 30; i++) { list.push({ path: [[0, 0], [-Math.sin(i * al) * R, -Math.cos(i * al) * R], [-Math.sin((i + 1) * al) * R, -Math.cos((i + 1) * al) * R]], fill: L.c1, op: Math.min(100, 55 * L.am * Math.pow(1 - i / 30, 1.6)) }); }
    s = FX.shape(c, "Kim quet", list); FX.tr(s, { rot: FX.x("time*" + (360 * tr)) }); FX.blend(s, "ADD");
    list = [];
    for (i = 1; i <= 7; i++) {
      a = L.rnd(i); d = (0.12 + 0.8 * L.rnd(i + 20)) * R;
      list.push({ size: [0.021 * k, 0.021 * k], fill: L.c2, pos: [d * Math.sin(a * 2 * Math.PI), -d * Math.cos(a * 2 * Math.PI)], op: FX.x("100*Math.exp(-4*((time*" + tr + "+" + (1 - a) + ")%1))") });
      list.push({ size: FX.x("d=" + (0.024 * k) + "+" + (0.06 * k) + "*((time*" + tr + "+" + (1 - a) + ")%1); [d,d]"), stroke: L.c1, width: 4 * u, pos: [d * Math.sin(a * 2 * Math.PI), -d * Math.cos(a * 2 * Math.PI)], op: FX.x("100*Math.exp(-4*((time*" + tr + "+" + (1 - a) + ")%1))") });
    }
    FX.shape(c, "Muc tieu", list);
    FX.glow(FX.adj(c, "Glow"), 50, 26 * u, 0.7 * L.am);
  }
} },
{ tags: ",hud,shape,energy,", D: 8, nat: true, c1: "#1c8cff", c2: "#d6f1ff", def: {
  id: "globe", name: "Qu\u1ea3 c\u1ea7u d\u1eef li\u1ec7u", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, W = 1080, n = FX.comp("Luoi phang", { w: 2 * W, h: W, fps: L.fps }, c.duration), s, l, R = 0.4 * k, i, j, list = [], q = W / 9;
    s = FX.solid(n, "Luoi"); FX.add(s, "ADBE Grid", { "Size From": 2, "Width": q, "Border": 7, "Color": L.c1, "Anchor": [q, q / 2 + q * 4] });
    for (i = 0; i < 18; i++) { for (j = 1; j < 9; j++) { if (L.rnd(i % 6 * 9 + j) > 0.45) { list.push({ size: [30, 30], fill: L.c2, pos: [(i - 9 + 0.0) * q + 0, (j - 4.5) * q], op: FX.x("60+40*Math.sin(time*" + (2 * Math.PI * L.turn(1 + i % 3)) + "+" + (i % 6 * 7 + j) + ")") }); } } }
    FX.shape(n, "Diem nut", list);
    FX.solid(c, "Nen den");
    for (i = 1; i >= 0; i--) {
      l = FX.blend(c.layers.add(n), "ADD"); l.name = i ? "Mat sau" : "Mat truoc";
      FX.add(l, "CC Sphere", { "Rotation Y": FX.x("time*" + (120 * L.turn(1))), "Radius": R, "Render": i ? 3 : 2, "Offset": [W, W / 2], "Light Intensity": 0, "Ambient": 100 });
      FX.tr(l, { rot: 20, op: i ? 25 : Math.min(100, 95 * L.am) });
    }
    s = FX.solid(c, "Mep sang", L.c1); FX.ellMask(s, L.cx, L.cy, R, R, 0); FX.ellMask(s, L.cx, L.cy, R * 0.8, R * 0.8, 0.3 * k, "SUBTRACT"); FX.blend(s, "ADD"); FX.tr(s, { op: 70 });
    s = FX.shape(c, "Vong mep", [{ size: [2 * R, 2 * R], stroke: L.c2, width: 4 * u }]);
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 34 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  }
} },
{ tags: ",hud,shape,", D: 3, nat: true, c1: "#ff5b3a", c2: "#ffd0a8", def: {
  id: "loader", name: "V\u00f2ng t\u1ea3i", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, r, m, s, g, E;
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      r = (0.3 - 0.075 * i) * 2 * k; g = i % 2 ? -1 : 1; m = [L.c1[0] + (L.c2[0] - L.c1[0]) * i / 2, L.c1[1] + (L.c2[1] - L.c1[1]) * i / 2, L.c1[2] + (L.c2[2] - L.c1[2]) * i / 2];
      E = "l=19+15*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + "+" + (i * 2.1) + "); ";
      FX.shape(c, "Ranh " + (i + 1), [{ size: [r, r], stroke: m, width: 0.026 * k, op: 13 }]);
      s = FX.shape(c, "Cung " + (i + 1), [{ size: [r, r], stroke: m, width: 0.026 * k, cap: 2, trim: [FX.x(E + "50-l"), FX.x(E + "50+l")] }]);
      FX.tr(s, { rot: FX.x("time*" + (360 * g * L.turn(i ? 1 : 2))) });
    }
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Threshold": 90, "Glow Radius": 36 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 1 });
  }
} },
{ tags: ",bg,shape,weather,", D: 6, nat: true, c1: "#101a4a", c2: "#3fd0c9", def: {
  id: "hills", name: "S\u00f3ng x\u1ebfp l\u1edbp", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u, i, t, s, W = L.w * 1.3, H = L.h * 1.3;
    FX.solid(c, "Nen dam", [L.c1[0] * 0.55, L.c1[1] * 0.55, L.c1[2] * 0.55]);
    for (i = 0; i < 6; i++) {
      t = (i + 0.6) / 6;
      s = FX.slab(c, "Song " + (i + 1), [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t], Math.round(W), Math.round(H));
      FX.tr(s, { pos: [L.cx, L.cy + (-0.27 + 0.14 * i) * k] });
      FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 48 * u * L.am, "Wave Width": 6.2832 / (5.2 - 0.45 * i) * k * L.sc, "Direction": 90, "Wave Speed": (i % 2 ? -1 : 1) * L.turn(1), "Phase": i * 97 });
      FX.add(s, "ADBE Drop Shadow", { "Opacity": 95, "Direction": 0, "Distance": 10 * u, "Softness": 70 * u });
    }
  }
} },
{ tags: ",bg,shape,hud,", D: 5, nat: true, c1: "#4a54ff", c2: "#ff7ad9", def: {
  id: "dotwave", name: "L\u01b0\u1edbi ch\u1ea5m l\u01b0\u1ee3n", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = 1080 * L.u, S = 0.083 * k * L.sc, nx = Math.min(16, Math.ceil(L.w / S / 2)), ny = Math.min(9, Math.ceil(L.h / S / 2)), i, j, x, y, t, r, list, w = 2 * Math.PI * L.turn(1);
    for (j = -ny; j < ny; j++) {
      list = [];
      for (i = -nx; i < nx; i++) {
        x = (i + 0.5) * S; y = (j + 0.5) * S; t = Math.max(0, Math.min(1, x / k * 0.55 + 0.5)); r = Math.sqrt(Math.pow(x / k - 0.3, 2) + Math.pow(-y / k + 0.1, 2));
        list.push({ size: FX.x("w=time*" + w + "; v=0.5+0.28*Math.sin(" + (x / k * 6 - y / k * 4) + "-w)+0.22*Math.sin(" + (r * 11) + "-w*2); d=" + (2 * S) + "*(0.05+" + (0.4 * Math.sqrt(L.am)) + "*v*v); [d,d]"), pos: [x, y], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t] });
      }
      FX.shape(c, "Hang " + (j + ny + 1), list);
    }
  }
} },
{ tags: ",bg,shape,hud,", D: 4, nat: true, c1: "#ff2f7d", c2: "#30d5ff", def: {
  id: "squares", name: "Khung l\u1ed3ng xo\u00e1y", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, s, F0, t = "((time*" + L.turn(2) + ")%1)";
    FX.solid(c, "Nen den");
    for (i = 0; i < 14; i++) {
      F0 = "f=(" + i + "+" + t + ")/14; ";
      FX.shape(c, "Khung " + (i + 1), [{ rect: true, size: FX.x(F0 + "s=" + (0.024 * k) + "*Math.pow(110,f); [s,s]"), width: FX.x(F0 + (2.4 * u) + "+" + (16 * u) + "*f*f"), stroke: FX.x(F0 + "[" + L.c2[0] + "+f*" + (L.c1[0] - L.c2[0]) + "," + L.c2[1] + "+f*" + (L.c1[1] - L.c2[1]) + "," + L.c2[2] + "+f*" + (L.c1[2] - L.c2[2]) + ",1]"), rot: FX.x(F0 + "f*137.5+14.3*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + ")"), op: FX.x(F0 + "100*Math.min(1,f*4)") }]);
    }
    s = FX.adj(c, "Glow"); FX.add(s, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 30 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 1 });
  }
} },
{ tags: ",trans,shape,anime,", D: 2, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "dotwipe", name: "Ch\u1ea5m bi lan", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", S = Math.max(0.11 * 1080 * L.u * L.sc, L.w / 24), nx = Math.ceil(L.w / S / 2), ny = Math.ceil(L.h / S / 2), W = 0.35 + 0.45 * L.am, i, j, list;
    for (j = -ny; j < ny; j++) {
      list = [];
      for (i = -nx; i < nx; i++) { list.push({ size: FX.x("d=" + (1.52 * S) + "*Math.max(0,Math.min(1," + k + "*" + ((1 + W) / W) + "-(" + (((i + 0.5) * S / L.w + 0.5) / W) + "))); [d,d]"), pos: [(i + 0.5) * S, (j + 0.5) * S], fill: L.c1 }); }
      FX.shape(c, "Hang " + (j + ny + 1), list);
    }
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",trans,weather,anime,", D: 3, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "liquid", name: "Ch\u1ea5t l\u1ecfng d\u00e2ng", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, K = 1080 * u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s, H = L.h * 1.6, m = 0.5 * L.h + 0.18 * K * L.am;
    s = FX.slab(c, "Chat long", L.c1, Math.round(L.w * 1.3), Math.round(H));
    FX.tr(s, { pos: FX.x("[" + L.cx + "," + (L.cy + m) + "-" + (2 * m) + "*" + k + "]") });
    FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 65 * u * L.am, "Wave Width": 1.2566 * K * L.sc, "Direction": 90, "Wave Speed": L.turn(2) });
    FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 35 * u * L.am, "Wave Width": 0.5712 * K * L.sc, "Direction": 90, "Wave Speed": -L.turn(2) });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",trans,shape,anime,", D: 2, nat: true, c1: "#ff4f5e", c2: "#2f4bff", def: {
  id: "panels", name: "D\u1ea3i m\u00e0u l\u01b0\u1edbt", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var i, t, s, k = 0.5 + 0.5 * L.am, W = L.w * 0.5 + L.h * 0.2, H = L.h * 0.55, P, sk = 0.32 * H;
    for (i = 0; i < 5; i++) {
      t = i / 4; s = FX.shape(c, "Dai " + (i + 1), [{ path: [[-W + sk - W * 0.0, H], [W + sk, H], [W - sk, -H], [-W - sk, -H]], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t] }]);
      P = FX.u(L, 1, 0) + "a=clamp((u-" + (0.045 * i * k) + ")/0.36,0,1); b=clamp((u-" + (0.52 + 0.045 * (4 - i) * k) + ")/0.28,0,1); a=1-Math.pow(1-a,3); b=b*b*b; ";
      FX.tr(s, { pos: FX.x(P + "[" + L.cx + "+" + (2.05 * W) + "*(a-1+b)," + L.cy + "]") });
    }
  }
} },
{ tags: ",trans,shape,party,", D: 2, nat: true, c1: "#ffffff", c2: "#ffffff", def: {
  id: "starwipe", name: "M\u1edf h\u00ecnh sao", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", R = Math.sqrt(L.w * L.w + L.h * L.h) * 1.25 * Math.max(1, L.sc);
    FX.tr(FX.shape(c, "Ngoi sao", [{ star: [5, R, R / 2], fill: L.c1 }]), { scale: FX.x("k=" + k + "; s=100*k*k; [s,s]"), rot: FX.x("72*" + L.am + "*" + k) });
    FX.solid(c, "Nen den").moveToEnd();
  }
} },
{ tags: ",vc,plug,energy,skill,", D: 4, nat: true, c1: "#1f7bff", c2: "#aeb6c2", def: {
  id: "sabersword", name: "Ki\u1ebfm \u00e1nh s\u00e1ng Saber", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, K = "u=(time*" + L.turn(1) + ")%1; k=ease(u,0.03,0.16,0,1)*ease(u,0.84,0.96,1,0); a=0.6*Math.sin(u*2*Math.PI); ", y = L.cy + 324 * u * L.sc, R = 734 * u * L.sc, s = FX.solid(c, "Saber"), h, i, list = [];
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0003": L.c1, "0004": 50 * L.am, "0005": 3.4 * u * L.sc, "0006": [L.cx, y], "0007": FX.x(K + "[" + L.cx + "+Math.sin(a)*k*" + R + "," + y + "-Math.cos(a)*k*" + R + "]"), "0018": 0 });
    FX.tr(s, { op: FX.x(K + "k>0.002?100:0") });
    for (i = 0; i < 5; i++) { list.push({ rect: true, size: [25 * u * L.sc, 5 * u * L.sc], pos: [0, (30 + 22 * i) * u * L.sc], fill: [0.12, 0.13, 0.15] }); }
    list.push({ rect: true, size: [25 * u * L.sc, 128 * u * L.sc], round: 4 * u, pos: [0, 77 * u * L.sc], fill: L.c2 });
    h = FX.shape(c, "Chuoi kiem", list); FX.tr(h, { pos: [L.cx, y], rot: FX.x(K + "a*180/Math.PI") });
  }
} },
{ tags: ",vc,plug,energy,hud,", D: 4, nat: true, c1: "#ff5a1f", c2: "#2fa4ff", def: {
  id: "saberring", name: "V\u00f2ng Saber ch\u1ea1y", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s, R;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber vong " + (i + 1)); R = (367 - 97 * i) * u * L.sc; FX.ellMask(s, L.cx, L.cy, R, R, 0);
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 2, "0003": i ? L.c2 : L.c1, "0004": 42 * L.am, "0005": 3.2 * u, "0111": 0, "0008": 70, "0010": i ? 100 : 0, "0011": i ? 0 : 100, "0119": FX.x("time*" + (360 * L.turn(1) * (i ? -1 : 1))), "0018": 0 }); FX.blend(s, "ADD");
    }
  }
} },
{ tags: ",vc,plug,text,light,", D: 4, nat: true, c1: "#12a8ff", c2: "#ffffff", def: {
  id: "sabertext", name: "Ch\u1eef Saber neon", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 430 * u * L.sc, [1, 1, 1]), s = FX.solid(c, "Saber"), st = L.step(12);
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 3, "0132": t.index, "0003": L.c1, "0004": 45 * L.am, "0005": 2 * u, "0018": 0 });
    t.enabled = false;
    if (Math.min(L.c2[0], L.c2[1], L.c2[2]) < 0.99) { FX.add(s, "ADBE Tint", { "Map White To": L.c2, "Amount to Tint": 25 }); }
    FX.tr(s, { op: FX.x("u=(time%" + L.D + ")/" + L.D + "; seedRandom(" + st + "+" + L.seed + ",true); u<0.3?(random()>0.45?100:12):92+8*Math.sin(time*" + (2 * Math.PI * L.turn(4)) + ")") });
  }
} },
{ tags: ",vc,plug,energy,magic,", D: 3, nat: false, c1: "#3a6bff", c2: "#b44dff", def: {
  id: "saberbolt", name: "D\u00f2ng \u0111i\u1ec7n Saber", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber dien " + (i + 1));
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0006": [L.cx - 756 * u, L.cy], "0007": [L.cx + 756 * u, L.cy], "0003": i ? L.c2 : L.c1, "0004": 40 * L.am, "0005": 3 * u, "0120": L.seed + 9 * i, "0018": 30, "0094": 60 * L.sc, "1094": (70 + 50 * i) * L.sc * u, "1085": Math.min(5, 1.6 * L.sp), "0085": Math.min(5, 1.2 * L.sp) });
      FX.displace(s, L, 60 + 45 * i, 95 - 30 * i, 3);
      FX.blend(s, "ADD");
    }
  }
} },
{ tags: ",tc,plug,particle,magic,", D: 5, nat: false, c1: "#2a8cff", c2: "#ffd27a", def: {
  id: "porbit", name: "V\u1ec7t h\u1ea1t l\u01b0\u1ee3n Particular", alpha: false, full: false, pre: 3,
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
{ tags: ",tc,plug,magic,skill,fire,", D: 4, nat: false, c1: "#ff8a1c", c2: "#fff0c4", def: {
  id: "pportal", name: "C\u1ed5ng tia l\u1eeda Particular", alpha: false, full: false, pre: 2,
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
{ tags: ",tc,plug,particle,party,", D: 3, nat: true, c1: "#ff4d6d", c2: "#ffd75e", def: {
  id: "pburst", name: "N\u1ed5 h\u1ea1t c\u1ea7u Particular", alpha: false, full: false, pre: 0,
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
{ tags: ",tc,plug,fire,magic,", D: 5, nat: false, c1: "#6a3dff", c2: "#ff9ad5", def: {
  id: "psmoke", name: "Kh\u00f3i cu\u1ed9n Particular", alpha: false, full: false, pre: 4,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Khoi");
    FX.plug(s, "tc Particular", { "0146": 150, "0581": [L.cx, L.cy + 500 * u, 0], "0113": 2, "0112": 90, "0010": 9, "0011": 215 * u * L.sp, "0012": 25, "0002": 4 / L.sp, "0065": 25, "0029": 100, "0027": 74 * u * L.sc, "0074": 60, "0033": 9 * L.am, "0075": 50, "0070": [1, 1, 1], "0042": 260 * u * L.sc, "0045": 1.2, "0046": 5, "0047": 4, "0230": 100 * L.seed });
    FX.displace(s, L, 45, 70, 1); FX.tritone(s, L);
  }
} },
{ tags: ",tc,plug,shape,bg,", D: 6, nat: true, c1: "#ff3d8b", c2: "#ffd9a8", def: {
  id: "taoribbon", name: "Ruy b\u0103ng xo\u1eafn Tao", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Tao"), a;
    FX.plug(s, "tc Tao", { "0174": 1, "0153": 1, "0139": 72 * u * L.sc, "0141": [L.cx, L.cy, 0], "0118": 260, "0117": 100, "0006": 130 * u * L.sc * L.am, "0007": 5 * u, "0133": 60 * u, "0147": 540, "0066": FX.x("time*" + (180 * L.turn(1))), "0041": L.c1 });
    FX.tritone(s, L); a = FX.adj(c, "Glow"); FX.glow(a, 65, 50 * u, 0.4);
  }
} },
{ tags: ",tc,plug,bg,energy,", D: 8, nat: true, c1: "#1a6dff", c2: "#3dffd2", def: {
  id: "taolines", name: "D\u1ea3i s\u1ee3i s\u00e1ng Tao", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Tao soi"), g, k = L.revs(0.5) * 4;
    FX.plug(s, "tc Tao", { "0174": 1, "0153": 2, "0139": 2100 * u, "0141": [L.cx, L.cy, 0], "0118": 260, "0117": 100, "0006": 2.2 * u, "0007": 2.2 * u, "0133": 12 * u, "0196": 20, "0197": 1, "0205": 0, "0206": 3.6 * u * L.sc, "0207": 9 * u, "0013": 330 * u * L.sc * L.am, "0014": 170, "0015": FX.x("time*" + (k * 25 / L.D)), "0102": L.loop === "native" ? k * 25 : 0, "0030": 1, "0034": 2, "0041": [1, 1, 1], "0043": 45 });
    g = FX.solid(c, "Mau"); FX.ramp(g, [L.w * 0.15, 0], L.c1, [L.w * 0.85, 0], L.c2); FX.blend(g, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 30, 40 * u, 0.9 * L.am);
  }
} },
{ tags: ",tc,plug,text,light,", D: 5, nat: true, c1: "#ff9a2e", c2: "#fff4dc", def: {
  id: "shinetext", name: "Ch\u1eef t\u1ecfa tia Shine", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, w = 2 * Math.PI * L.turn(1), t, a;
    FX.text(c, L.text, 330 * u * L.sc, [1, 1, 1]); t = FX.adj(c, "Shine");
    FX.plug(t, "tc Shine", { "0001": FX.x("[" + L.cx + "+Math.sin(time*" + w + ")*" + (670 * u) + "," + L.cy + "-Math.cos(time*" + w + ")*" + (108 * u) + "]"), "0002": 6, "0003": 2.2 * L.am, "0005": 1, "0015": 0 });
    FX.tritone(t, L); a = FX.text(c, L.text, 330 * u * L.sc, L.c2); a.name = "Chu goc";
  }
} },
{ tags: ",tc,plug,light,magic,", D: 4, nat: true, c1: "#4d8dff", c2: "#ffc46b", def: {
  id: "starglow", name: "Sao l\u1ea5p l\u00e1nh Starglow", alpha: false, full: false, pre: 0,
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
{ tags: ",tc,plug,shape,hud,", D: 6, nat: true, c1: "#12e6e6", c2: "#8a5cff", def: {
  id: "strokeflower", name: "Hoa xo\u1eafn 3D Stroke", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "3D Stroke"), a;
    FX.ellMask(s, L.cx, L.cy, 454 * u * L.sc, 162 * u * L.sc, 0);
    FX.plug(s, "tc 3DStrokePath", { "0003": [1, 1, 1], "0004": 5 * u, "0005": 20, "0037": 0, "0038": 100, "0075": FX.x("time*" + (100 * L.turn(1))), "0078": 1, "0066": 1, "0068": 0, "0069": 0, "0070": 50, "0071": 50, "0015": 1, "0016": 1, "0017": 4, "0019": 0, "0020": 0, "0021": 0, "0022": 0, "0023": 0, "0024": 20 });
    a = FX.solid(c, "Mau"); FX.ramp(a, [L.cx - 420 * u, L.cy], L.c1, [L.cx + 420 * u, L.cy], L.c2); FX.blend(a, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 25, 34 * u, 1.1 * L.am);
  }
} },
{ tags: ",tc,plug,light,skill,", D: 2.5, nat: true, c1: "#ff4fa3", c2: "#fff0fa", def: {
  id: "strokeswoosh", name: "V\u1ec7t s\u00e1ng l\u01b0\u1ee3n 3D Stroke", alpha: false, full: false, pre: 0,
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
{ tags: ",tc,plug,magic,particle,", D: 6, nat: true, c1: "#19c3ff", c2: "#d7a2ff", def: {
  id: "formcreature", name: "Sinh v\u1eadt \u00e1nh s\u00e1ng Form", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = u * L.sc, s = FX.solid(c, "Form");
    FX.plug(s, "tc Form", { "0003": 2, "0489": 2, "0004": 760 * k, "0005": 1, "0006": 260 * k, "0008": 1, "0009": 120, "0517": [L.cx, L.cy, 0], "0016": 14, "0033": 1.6 * u, "0035": 40, "0036": [1, 1, 1], "0037": 2, "0159": 22 * k, "0160": 8, "0165": 1, "0166": 260 * k * L.am, "0167": 260 * k * L.am, "0168": 260 * k * L.am, "0169": 900 * Math.max(1, L.sp) / L.D, "0172": 2 * L.sp * 10, "0180": 7, "0173": L.loop === "native" ? 1 : 0, "0174": L.D, "0187": 77, "0527": [L.cx, L.cy, 0], "0190": 200 * k, "0191": 100, "0204": 2 });
    FX.tritone(s, L); FX.glow(FX.adj(c, "Glow"), 20, 40 * u, 1 * L.am);
  }
} },
{ tags: ",tc,plug,particle,hud,", D: 6, nat: true, c1: "#2f7dff", c2: "#c9f3ff", def: {
  id: "formsphere", name: "Qu\u1ea3 c\u1ea7u h\u1ea1t Form", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = u * L.sc, s = FX.solid(c, "Form cau");
    FX.plug(s, "tc Form", { "0003": 3, "0489": 2, "0004": 690 * k, "0005": 690 * k, "0006": 690 * k, "0007": 90, "0008": 46, "0009": 1, "0517": [L.cx, L.cy, 0], "0033": 3 * u, "0035": 80, "0036": [1, 1, 1], "0165": 1, "0166": 130 * k * L.am, "0167": 130 * k * L.am, "0168": 130 * k * L.am, "0169": 1500 * Math.max(1, L.sp) / L.D, "0180": 5, "0172": 20 * L.sp, "0173": L.loop === "native" ? 1 : 0, "0174": L.D, "0013": FX.x("time*" + (360 * L.turn(1))) });
    FX.tritone(s, L); FX.glow(FX.adj(c, "Glow"), 35, 34 * u, 0.8 * L.am);
  }
} },
{ tags: ",tc,plug,bg,shape,", D: 8, nat: true, c1: "#5a2dff", c2: "#ff9d5c", def: {
  id: "mirmesh", name: "L\u01b0\u1edbi \u0111a gi\u00e1c Mir", alpha: false, full: true, pre: 0,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Mir"), k = L.revs(0.5) * 25;
    FX.plug(s, "rg Mir", { "0006": 2700 * u, "0007": 1900 * u, "0151": [L.cx, L.cy, 0], "0004": Math.round(19 / L.sc), "0005": Math.round(13 / L.sc), "0013": 420 * u * L.am, "0014": 260, "0019": 2, "0015": FX.x("time*" + (k / L.D)), "0102": L.loop === "native" ? k : 0, "0041": [0.72, 0.72, 0.72], "0030": 3, "0093": 2, "0095": L.c2 });
    FX.tritone(s, L); s = c.layers.addLight("Den", [L.cx, L.cy]); s.lightType = LightType.POINT; FX.tr(s, { pos: [L.cx - 660 * u, L.cy - 440 * u, -500 * u] });
  }
} },
{ tags: ",vc,energy,magic,", D: 4, nat: true, c1: "#1e6bff", c2: "#eaf6ff", def: {
  id: "energy", name: "N\u0103ng l\u01b0\u1ee3ng \u0111i\u1ec7n", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, i, s;
    for (i = 0; i < 3; i++) {
      s = FX.solid(c, "Soi dien " + (i + 1)); FX.ellMask(s, L.cx, L.cy, 900 * u, (150 + 50 * i) * u * L.sc, 150 * u);
      FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 3, "Contrast": 1500, "Brightness": 0, "Complexity": 2, W: 560, H: 130, "Random Seed": L.seed + 31 * i }, 1); FX.add(s, "ADBE Find Edges", { "Invert": 1 });
      FX.displace(s, L, 65, 170, 1); if (i) { FX.tr(s, { scale: i === 1 ? [100, -100] : [-100, 100], op: 100 - 20 * i }); } FX.blend(s, "ADD");
    }
    s = FX.adj(c, "Mau"); FX.add(s, "ADBE Tritone", { "Highlights": L.c2, "Midtones": L.c1, "Shadows": [0, 0, 0] }); FX.glow(s, 25, 60 * u, 1.3 * L.am);
  }
} },
{ tags: ",vc,fire,skill,", D: 1.5, nat: true, c1: "#ff7a1a", c2: "#fff3cf", def: {
  id: "muzzle", name: "Ch\u1edbp n\u00f2ng s\u00fang", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = u * L.sc, f = L.turn(3), I = "Math.floor(time*" + f + ")", U = "u=(time*" + f + ")%1; ", x = L.cx - 454 * u, G = [], A = [[0, 780], [49, 260], [-49, 260], [22, 430], [-22, 430]], i, s, w;
    for (i = 0; i < 5; i++) { w = A[i][1] * 0.12; G.push({ path: [[0, 0, 0, w * 0.6, 0, -w * 0.6], [A[i][1] * 0.35, -w, -w, 0, w * 1.4, 0], [A[i][1], 0], [A[i][1] * 0.35, w, w * 1.4, 0, -w, 0]], rot: A[i][0], fill: [1, 1, 1] }); }
    s = FX.solid(c, "Khoi"); FX.ellMask(s, x + 160 * u, L.cy - 20 * u, 290 * u, 200 * u, 190 * u); FX.noise(s, L, { "Contrast": 130, "Brightness": -22, "Complexity": 5, W: 160, H: 130, "Random Seed": FX.x(I + "+" + L.seed) }, 1); FX.tr(s, { op: FX.x(U + "34*Math.min(1,u*4)*(1-u)") });
    for (i = 0; i < 2; i++) {
      s = FX.shape(c, i ? "Loi lua" : "Luoi lua", G); FX.tr(s, { pos: [x, L.cy], scale: FX.x("seedRandom(" + I + "%" + L.revs(3) + "+" + L.seed + ",true); s=" + (100 * k * (i ? 0.62 : 1)) + "*random(0.8,1.15); [s,s*random(0.75,1.2)]"), op: FX.x(U + "100*Math.min(1,1.25*Math.exp(-" + (i ? 14 : 10) + "*u))") });
      FX.add(s, "ADBE Turbulent Displace", { "Displacement": 1, "Amount": 48, "Size": 34 * k, "Complexity": 3, "Evolution": FX.x("(" + I + "%" + L.revs(3) + ")*137"), "Random Seed": L.seed });
      FX.add(s, "ADBE Fill", { "Color": i ? L.c2 : L.c1 }); FX.blur(s, (i ? 10 : 16) * u); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Quang", [{ size: [420 * k, 340 * k], fill: L.c1 }]); FX.blur(s, 150 * u); FX.tr(s, { pos: [x + 60 * u, L.cy], op: FX.x(U + "80*Math.exp(-11*u)") }); FX.blend(s, "ADD");
    FX.glow(FX.adj(c, "Glow"), 55, 40 * u, 0.7 * L.am);
  }
} },
{ tags: ",vc,fire,skill,", D: 4, nat: true, c1: "#ff8a2b", c2: "#e9edf2", def: {
  id: "smoketrail", name: "V\u1ec7t kh\u00f3i t\u00ean l\u1eeda", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, U = "u=(time*" + L.turn(1) + ")%1; H=u*2.6; ", X = L.w * 1.1 / 1.18, i, s, P = [], j, x, h = 1080 * u, a;
    function Y(t) { return -(-0.42 + 0.78 * Math.pow(t, 1.7)) * h; }
    for (j = 0; j <= 10; j++) { x = j / 10 * 1.2; P.push([(x * 2.1 - 1.05) * h, Y(x)]); }
    for (i = 2; i >= 0; i--) {
      s = FX.shape(c, "Khoi " + (3 - i), [{ path: P, open: true, stroke: L.c2, width: (32 + 62 * i) * u * L.sc * L.am, cap: 2, trim: [FX.x(U + "Math.max(0,Math.min(100,(H-" + (0.34 + 0.4 * i) + ")/1.2*100))"), FX.x(U + "Math.max(0,Math.min(100,(H-" + (0.02 + 0.2 * i) + ")/1.2*100))")] }]);
      FX.blur(s, (9 + 13 * i) * u); FX.displace(s, L, 38 + 32 * i, 80 + 22 * i, 1); FX.tr(s, { op: FX.x(U + (82 - 22 * i) + "*Math.max(0,Math.min(1,(1-u)*3.5))") });
    }
    a = FX.adj(c, "Van khoi"); FX.blend(a, "MULTIPLY"); a.adjustmentLayer = false; FX.noise(a, L, { "Contrast": 130, "Brightness": 22, "Complexity": 5, W: 130, H: 130 }, 1);
    s = FX.shape(c, "Dau lua", [{ size: [30 * u, 30 * u], fill: [1, 1, 1] }, { size: [80 * u, 80 * u], fill: L.c1 }]); FX.blur(s, 14 * u); FX.blend(s, "ADD");
    FX.tr(s, { pos: FX.x(U + "[" + L.cx + "+(H*2.1-1.05)*" + h + "," + L.cy + "-(-0.42+0.78*Math.pow(Math.min(H,1.4),1.7))*" + h + "]") });
    s = FX.shape(c, "Duoi lua", [{ path: P, open: true, stroke: L.c1, width: 26 * u * L.sc, cap: 2, trim: [FX.x(U + "Math.max(0,Math.min(100,(H-0.2)/1.2*100))"), FX.x(U + "Math.max(0,Math.min(100,H/1.2*100))")] }]); FX.blur(s, 16 * u); FX.blend(s, "ADD"); FX.tr(s, { op: 85 });
    s = FX.shape(c, "Quang", [{ size: [170 * u, 170 * u], fill: L.c1 }]); FX.blur(s, 110 * u); FX.blend(s, "ADD"); FX.tr(s, { pos: FX.x(U + "[" + L.cx + "+(H*2.1-1.05)*" + h + "," + L.cy + "-(-0.42+0.78*Math.pow(Math.min(H,1.4),1.7))*" + h + "]") });
  }
} },
{ tags: ",vc,text,skill,", D: 3, nat: true, c1: "#9fd4ff", c2: "#ffffff", def: {
  id: "shatter", name: "Ch\u1eef v\u1ee1 nh\u01b0 k\u00ednh", alpha: true, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 330 * u * L.sc, L.c2), a = FX.adj(c, "Shatter"), T0 = L.D * 0.3;
    FX.ramp(t, [L.cx, L.cy - 130 * u * L.sc], L.c2, [L.cx, L.cy + 130 * u * L.sc], L.c1);
    a = FX.add(a, "APC Shatter", { "View": 1, "Pattern": 5, "Repetitions": 16 / L.sc, "Origin": [L.cx, L.cy], "Extrusion Depth": 0.08, "Gravity": 2.4, "Rotation Speed": 0.5, "Randomness": 0.4, "Viscosity": 0.02 });
    if (a) {                                /* Force 1 và Force 2 trùng tên tham số nên gọi theo số thứ tự */
      FX.set(a.property(13), [L.cx, L.cy], "Force 1 > Position"); FX.set(a.property(15), FX.x("time<" + T0 + "?0:1"), "Force 1 > Radius"); FX.set(a.property(16), 2.4 * L.am, "Force 1 > Strength");
    }
    FX.tr(t, { op: FX.x("ease(time,0," + (L.D * 0.08) + ",0,100)") });
  }
} },
{ tags: ",vc,text,hud,", D: 4, nat: true, c1: "#00e0ff", c2: "#ff3df0", def: {
  id: "vegas", name: "Vi\u1ec1n ch\u1eef ch\u1ea1y \u0111\u00e8n", alpha: false, full: false, pre: 0,
  make: function (c, L) {
    var u = L.u, sz = 330 * u * L.sc, t = FX.text(c, L.text, sz, [(L.c1[0] + L.c2[0]) * 0.05, (L.c1[1] + L.c2[1]) * 0.05, (L.c1[2] + L.c2[2]) * 0.05]), i, s, v;
    t.name = "Chu mo"; t = FX.text(c, L.text, sz, [1, 1, 1]); t.name = "Chu nguon";
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Vegas " + (i + 1));
      v = FX.add(s, "APC Vegas", { "Stroke": 1, "Input Layer": t.index, "Length": 0.7, "Rotation": FX.x("-time*" + (360 * L.turn(1)) + "+" + (90 * i)), "Blend Mode": 1, "Color": i ? L.c2 : L.c1, "Width": 6 * u, "Hardness": 0.5, "Start Opacity": 0, "Mid-point Opacity": 0.5, "End Opacity": 1 });
      if (v) { FX.set(v.property(18), 2, "Vegas > Segments"); }   /* tên "Segments" trùng với nhóm chứa nó */
      FX.blend(s, "ADD");
    }
    t.enabled = false; FX.glow(FX.adj(c, "Glow"), 20, 36 * u, 1.4 * L.am);
  }
} },
{ tags: ",bg,shape,hud,", D: 4, nat: true, c1: "#ff2f92", c2: "#ffe066", def: {
  id: "radiowave", name: "S\u00f3ng sao Radio Waves", alpha: false, full: false, pre: 4,
  make: function (c, L) {
    var u = L.u, s = FX.solid(c, "Radio Waves"), g;
    FX.add(s, "APC Radio Waves", { "Producer Point": [L.cx, L.cy], "Wave Type": 1, "Sides": 5, "Star": 1, "Star Depth": -0.38, "Frequency": L.turn(10), "Expansion": 8 * L.sc, "Spin": 32 * L.am, "Lifespan (sec) ": 4, "Color": [1, 1, 1], "Fade-in Time": 0.3, "Fade-out Time": 1.5, "Start Width": 5 * u, "End Width": 7 * u });
    g = FX.solid(c, "Mau"); FX.ramp(g, [L.cx, L.cy], L.c2, [L.cx + 700 * u, L.cy], L.c1, true); FX.blend(g, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 25, 36 * u, 1.1 * L.am);
  }
} }
];
var TAGS = [["fire", "L\u1eeda & kh\u00f3i"], ["weather", "Th\u1eddi ti\u1ebft & n\u01b0\u1edbc"], ["energy", "N\u0103ng l\u01b0\u1ee3ng"], ["magic", "Ph\u00e9p thu\u1eadt"], ["light", "\u00c1nh s\u00e1ng"], ["particle", "H\u1ea1t"], ["glitch", "Glitch"], ["hud", "HUD & c\u00f4ng ngh\u1ec7"], ["text", "Ch\u1eef"], ["anime", "Anime"], ["shape", "H\u00ecnh kh\u1ed1i"], ["bg", "N\u1ec1n"], ["trans", "Chuy\u1ec3n c\u1ea3nh"], ["skill", "Chi\u00eau th\u1ee9c"], ["party", "L\u1ec5 h\u1ed9i"], ["vc", "Ki\u1ec3u Video Copilot"], ["tc", "Trapcode"], ["plug", "C\u1ea7n plugin ngo\u00e0i"]];
(function (thisObj, FX, LIB, TAGS) {
  var win = (thisObj instanceof Panel) ? thisObj : new Window("palette", "AE FX Library", undefined, { resizeable: true });
  var LOOPS = [["auto", "T\u1ef1 ch\u1ecdn"], ["native", "Loop g\u1ed1c (Cycle)"], ["cross", "Crossfade"], ["pingpong", "Ping-pong"], ["none", "Kh\u00f4ng loop"]];
  var BLACKS = [["unmult", "Trong su\u1ed1t (unmult)"], ["add", "Blend Add"], ["screen", "Blend Screen"], ["none", "Gi\u1eef n\u1ec1n \u0111en"]];
  var shown = [], c1 = "#ff5a0a", c2 = "#ffe9a0", g, i, ui = {};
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
  g = row(win, ""); ui.D = field(g, "Gi\u00e2y", "4"); ui.seed = field(g, "Seed", "1");
  g = row(win, "M\u00e0u"); ui.own = g.add("checkbox", undefined, "\u0110\u1ed5i m\u00e0u"); ui.c1 = g.add("button", undefined, c1); ui.c2 = g.add("button", undefined, c2);
  g = row(win, "Ch\u1eef"); ui.text = g.add("edittext", undefined, "AE FX"); ui.text.characters = 18;
  ui.insert = win.add("checkbox", undefined, "Ch\u00e8n v\u00e0o comp \u0111ang m\u1edf"); ui.insert.value = true;
  g = win.add("group"); g.alignChildren = ["fill", "center"]; ui.make = g.add("button", undefined, "T\u1ea1o hi\u1ec7u \u1ee9ng"); ui.mix = g.add("button", undefined, "G\u1ed9p c\u00e1c m\u1ee5c \u0111\u00e3 ch\u1ecdn");
  g = win.add("panel", undefined, "Layer \u0111ang ch\u1ecdn"); g.orientation = "row"; g.alignChildren = ["fill", "center"]; g.margins = 10;
  ui.un = g.add("button", undefined, "Kh\u1eed \u0111en"); ui.lc = g.add("button", undefined, "Loop crossfade"); ui.lp = g.add("button", undefined, "Loop ping-pong");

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
  function opts(it, D) {
    var a = app.project ? app.project.activeItem : null, use = a && a instanceof CompItem, lp = LOOPS[ui.loop.selection.index][0];
    if (lp === "auto" || (lp === "native" && !it.nat)) { lp = it.nat ? "native" : "cross"; }
    return { w: use ? a.width : 1920, h: use ? a.height : 1080, fps: use ? a.frameRate : 30, D: D, loop: lp, sp: val(ui.sp, 1), sc: val(ui.sc, 1), am: val(ui.am, 1), seed: val(ui.seed, 1), c1: ui.own.value ? c1 : it.c1, c2: ui.own.value ? c2 : it.c2, text: ui.text.text || "AE FX" };
  }
  function go(list, name) {
    var D = val(ui.D, 4), items = [], k;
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
  ui.list.onChange = function () { var p = picked(); if (p.length === 1) { ui.D.text = String(p[0].D); } };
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
