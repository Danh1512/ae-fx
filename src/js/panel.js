/* Panel ScriptUI, viết bằng ES3. Được chuyển thành chuỗi khi xuất. */
var PANEL_MAIN = function (thisObj, FX, LIB, TAGS) {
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
};
