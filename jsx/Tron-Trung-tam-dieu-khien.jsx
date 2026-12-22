/* Trung tâm điều khiển
   Chạy: After Effects > File > Scripts > Run Script File...
   Mở sẵn một comp trước khi chạy thì hiệu ứng được chèn thẳng vào comp đó. */
(function () {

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

var DEF_dotwave = {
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
};

var DEF_globe = {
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
};

var DEF_radar = {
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
};

var DEF_loader = {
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
};

var DEF_audio = {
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
};

FX.run({
  name: "Trung t\u00e2m \u0111i\u1ec1u khi\u1ec3n",
  black: "unmult",
  insert: true,
  o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#4a54ff", c2: "#ff7ad9", text: "AE FX" },
  items: [
    { def: DEF_dotwave, blend: "SCREEN", op: 14, scale: 100, rot: 0, x: 0, y: 0,
      o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#4a54ff", c2: "#ff7ad9", text: "AE FX" } },
    { def: DEF_globe, blend: "ADD", op: 100, scale: 80, rot: 0, x: 0, y: 0.06,
      o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#1c8cff", c2: "#d6f1ff", text: "AE FX" } },
    { def: DEF_radar, blend: "ADD", op: 85, scale: 38, rot: 0, x: -0.62, y: 0.05,
      o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#19e08a", c2: "#d9ffee", text: "AE FX" } },
    { def: DEF_loader, blend: "ADD", op: 85, scale: 42, rot: 0, x: 0.62, y: 0.05,
      o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#19b8ff", c2: "#d6f1ff", text: "AE FX" } },
    { def: DEF_audio, blend: "ADD", op: 70, scale: 45, rot: 0, x: 0, y: -0.4,
      o: { w: 1920, h: 1080, fps: 30, D: 8, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#1c8cff", c2: "#2de2ff", text: "AE FX" } }
  ]
});
})();
