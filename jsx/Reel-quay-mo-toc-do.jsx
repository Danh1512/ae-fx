/* Reel quay mờ tốc độ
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
  /* đồng xu: S = đường kính, ang = biểu thức góc lật (radian), head = đầu expression */
  F.coin = function (S, ang, head, C1, C2, i) {
    var a = head + "a=" + ang + "; ", sx = F.x(a + "[Math.max(9,Math.abs(Math.cos(a))*100),100]"), m = function (c, k) { return [c[0] * k, c[1] * k, c[2] * k]; };
    return [{ star: [4, S * 0.24], scale: sx, fill: C2 }, { size: [S * 0.8, S * 0.8], scale: sx, fill: m(C1, 0.8), stroke: C1, width: S * 0.03 },
      { size: [S, S], scale: sx, fill: F.x(a + "k=0.62+0.38*Math.sin(a+" + i + "); [" + [0, 1, 2].join("|").replace(/\d/g, function (n) { return C1[n] + "*(1-k)+" + C2[n] + "*k"; }).replace(/\|/g, ",") + ",1]") },
      { size: [S, S], scale: sx, pos: F.x(a + "[" + (0.1 * S) + "*Math.sin(a)*(Math.cos(a)<0?1:-1),0]"), fill: m(C1, 0.45) }];
  };
  F.matte = function (l, from, use, inv) {   // use: 4 = alpha, 5 = độ sáng
    return F.add(l, "ADBE Set Matte3", { "Take Matte From Layer": from.index, "Use For Matte": use, "Invert Matte": inv ? 1 : 0 });
  };

  /* ---------- dựng 1 hiệu ứng: src -> (loop) -> (khử đen) ---------- */
  F.build = function (def, o, black) {
    var L = {}, k, pre = def.pre || 0, echo = o.loop === "echo", X = echo ? o.D : (o.loop === "cross" || o.loop === "saber") ? Math.min(o.D * 0.5, 2) : 0, src, out, a, b, mid;
    for (k in o) { if (o.hasOwnProperty(k)) { L[k] = o[k]; } }
    if (o.loop === "saber") { L.loop = "native"; }   /* Saber: phần quay khép tròn vòng, chỉ phần nhiễu cần hòa hai đầu */
    L.c1 = F.hex(o.c1); L.c2 = F.hex(o.c2);
    L.u = o.h / 1080; L.cx = o.w / 2; L.cy = o.h / 2;
    L.revs = function (n) { return Math.max(1, Math.round(n * o.sp * o.D / 4)); };
    L.turn = function (n) { return (L.revs(n) + (L.loop === "native" ? 0 : 0.37)) / o.D; };   // vòng / giây
    L.rnd = function (n) { var x = Math.sin((n + o.seed * 13.7) * 78.233) * 43758.5453; return x - Math.floor(x); };   // ngẫu nhiên cố định theo seed
    L.step = function (f) { return "Math.floor((time%" + o.D + ")*" + f + ")"; };
    L.dur = pre + o.D + X;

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
    var active, target, out, m, i, it, c, l, multi = job.items.length > 1, o = job.o, clear = true, sel = null, k;
    if (!app.project) { app.newProject(); }
    active = app.project.activeItem;
    target = (active && active instanceof CompItem) ? active : null;
    app.beginUndoGroup("FX: " + job.name);
    F.warn = [];
    try {
      F.folder = app.project.items.addFolder("FX - " + job.name);
      it = job.items[0];
      if (target && !multi && it.def.art && target.selectedLayers && target.selectedLayers.length === 1) {
        sel = target.selectedLayers[0];
        for (i = 0; i < 2; i++) { k = i ? o : it.o; k.w = target.width; k.h = target.height; k.fps = target.frameRate; }
        c = F.comp("ART - " + sel.name, o, 2 * o.D + 2); sel.copyToComp(c); l = c.layer(1); l.startTime -= sel.inPoint; l.outPoint = c.duration; it.o.art = c;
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

var DEF_reelspin = {
  id: "reelspin", name: "Reel quay m\u1edd t\u1ed1c \u0111\u1ed9", alpha: true, full: false, art: false, pre: 0,
  make: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, w = Math.round(0.384 * k), h = Math.round(0.31 * k), S = FX.comp("Dai symbol (thay hinh o day)", { w: w, h: h * 6, fps: L.fps }, L.dur), i, s, y, l = [], W = [1, 0.95, 0.8], r = h, a, m,
      C = [L.c1, L.c2, [L.c1[0] * 0.45 + 0.05, L.c1[1] * 0.45 + 0.2, Math.min(1, L.c1[2] * 0.45 + 0.5)], [(L.c1[0] + 1) / 2, (L.c1[1] + 1) / 2, (L.c1[2] + 1) / 2], [0.25, 0.55, 0.2], [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2]];
    for (i = 0; i < 6; i++) {
      y = (i - 2.5) * h; s = i === 0 ? { size: [0.62 * r, 0.62 * r] } : i === 1 ? { star: [4, 0.35 * r] } : i === 2 ? { rect: true, size: [0.52 * r, 0.52 * r], round: 0.05 * r } : i === 3 ? { star: [3, 0.38 * r] } : i === 4 ? { star: [5, 0.38 * r, 0.24 * r] } : { star: [4, 0.4 * r, 0.14 * r] };
      s.pos = [0, y]; s.fill = C[i]; s.stroke = W; s.width = 0.04 * r; l.push(s);
    }
    FX.solid(S, "Nen reel", [0.135, 0.095, 0.21]); FX.shape(S, "Symbol", l);
    for (i = 0; i < 3; i++) {
      m = FX.comp("Cot " + (i + 1), { w: w, h: h * 6, fps: L.fps }, L.dur); s = m.layers.add(S);
      FX.add(s, "ADBE Offset", { "Shift Center To": FX.x("[" + (w / 2) + "," + (3 * h) + "+((time*" + (L.turn(1) * (i + 1)) + "+" + (i / 3) + ")%1)*" + (6 * h) + "]") });
      FX.add(s, "ADBE Motion Blur", { "Direction": 0, "Blur Length": 56 * u * L.am * L.sc });
      s = c.layers.add(m); s.name = "Cot " + (i + 1); FX.tr(s, { pos: [L.cx + (i - 1) * 0.4 * k, L.cy] });
      a = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); y = 0.46 * k; a.property("ADBE Mask Shape").setValue(FX.path([[-1, 3 * h - y], [w + 1, 3 * h - y], [w + 1, 3 * h + y], [-1, 3 * h + y]]));
      l = FX.solid(c, "Bong tren duoi", [1, 1, 1], w, Math.round(0.92 * k)); FX.tr(l, { pos: [L.cx + (i - 1) * 0.4 * k, L.cy] }); FX.ramp(l, [w / 2, 0.46 * k], [1, 1, 1], [w / 2, 0], [0.12, 0.12, 0.12]); FX.add(l, "ADBE Mirror", { "Reflection Center": [w / 2, 0.46 * k], "Reflection Angle": -90 }); FX.blend(l, "MULTIPLY");
    }
  }
};

FX.run({
  name: "Reel quay m\u1edd t\u1ed1c \u0111\u1ed9",
  black: "unmult",
  insert: true,
  o: { w: 1920, h: 1080, fps: 30, D: 1, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#e8a21c", c2: "#c8262e", text: "AE FX" },
  items: [
    { def: DEF_reelspin, blend: "ADD", op: 100, scale: 100, rot: 0, x: 0, y: 0,
      o: { w: 1920, h: 1080, fps: 30, D: 1, loop: "native", sp: 1, sc: 1, am: 1, seed: 1, c1: "#e8a21c", c2: "#c8262e", text: "AE FX" } }
  ]
});
})();
