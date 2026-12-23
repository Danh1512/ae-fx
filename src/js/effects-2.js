FXS.push(
/* ================= ANIME ================= */
{ id: 'speed', n: 'Vệt tốc độ', tags: ['win', 'trans'], c: ['#ffffff', '#ffffff'], D: 1, nat: true,
  d: 'Tia tập trung kiểu manga dồn vào tâm. Dùng khi nhân vật tung đòn hoặc giật mình.',
  ln: 'Random Seed nhảy theo floor((time % D) × 12), giống hoạt hình vẽ tay 12 hình/giây.',
  st: [['Fractal Noise', 'Scale W rất nhỏ, H rất lớn: sọc dọc'], ['Polar Coordinates', 'Sọc dọc thành tia quy tâm'], ['Khoét giữa', 'Làm tối phần trên dải sọc TRƯỚC Polar, uốn xong thành lỗ tròn mềm'], ['Tint', 'Màu tia']],
  g: `float s=stp(12.);ST(1,step(.62,ns(vec2(p.x*80.,s*9.),1.))) vec2 a=pol(p/sc);PX=150.;float n=ns(vec2(a.x*150.,s*9.),1.);PX=47.;n=n*.6+.4*ns(vec2(a.x*47.,s*5.+3.),1.);float v=smoothstep(.62-.1*am,.68-.1*am,n);ST(2,v)
PX=90.;float e=.27+.2*ns(vec2(a.x*90.,s*3.+40.),1.);v*=smoothstep(e,e+.22,a.y);ST(3,v) return c1*v;`,
  ae: function (c, L) {
    var d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s = FX.solid(c, "Soc -> tia", [0, 0, 0], d, d);
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 700, "Brightness": -140 + 40 * L.am, "Complexity": 2, "Uniform Scaling": 0, "Scale Width": 9 * L.u, "Scale Height": 9000, "Random Seed": FX.x(L.step(12) + "+" + (L.seed * 40)) });
    FX.band(s, 2 * 420 * L.u * L.sc, 2 * d, 500 * L.u);
    FX.polar(s, true);
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
    FX.solid(c, "Nen den").moveToEnd();
  } },

/* ================= CHỮ ================= */
{ id: 'neon', n: 'Chữ neon chập chờn', tags: ['text', 'light'], c: ['#ff2e88', '#ffe6f2'], D: 3, nat: true, txt: true,
  d: 'Biển đèn neon với quầng sáng, thỉnh thoảng chớp tắt như lỏng điện.',
  ln: 'Nhịp chớp tắt lấy từ seedRandom theo time % D nên lặp đúng nhịp.',
  st: [['Text layer', 'Màu sáng làm ruột đèn'], ['Glow Radius 15', 'Quầng gần'], ['Glow Radius 90', 'Quầng xa'], ['Opacity expression', 'Chớp tắt ngẫu nhiên có chu kỳ']],
  g: `vec3 q=tx(p/sc),n=own(p/sc,c2);ST(1,n*q.r) vec3 c=n*q.r+c1*q.g*1.1*(1.-mix(.6,1.,IM)*q.r);ST(2,c) c+=c1*q.b*1.5*am*(1.-IM*q.r);ST(3,c) float s=stp(15.);float f=h(vec2(s,4.))<.16?.25+.3*h(vec2(s,6.)):1.;return c*f*(.94+.06*h(vec2(s,8.)));`,
  ae: function (c, L) {
    var u = L.u, t, st = L.step(15);
    FX.solid(c, "Nen den");
    t = FX.text(c, L.text, 250 * u * L.sc, L.c2);
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 18 * u, "Glow Intensity": 1.6, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 110 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.tr(t, { op: FX.x("seedRandom(" + st + "+" + (L.seed * 60) + ",true); random()<0.16?random(25,55):random(94,100)") });
    if (FX.pic) { t.name = "Den"; FX.tr(FX.text(c, "", 0, null, true), { op: FX.x("thisComp.layer(\"Den\").transform.opacity") }); }   /* hình gốc nằm trên quầng, chớp cùng nhịp */
  } },

{ id: 'firetext', n: 'Chữ bốc cháy', tags: ['text', 'fire'], c: ['#ff4d00', '#fff1b0'], D: 3, nat: false, txt: true,
  d: 'Lửa liếm lên từ nét chữ, lòng chữ vẫn đọc được.',
  ln: 'Lửa trôi lên nên cần crossfade, giống hiệu ứng Lửa cháy.',
  st: [['Text layer', 'Chữ trắng làm nguồn lửa'], ['Directional Blur', 'Kéo chữ theo chiều dọc'], ['Turbulent Displace', 'Offset trôi lên: xé thành lưỡi lửa'], ['Tritone + Glow', 'Lên màu lửa'], ['Text phía trên', 'Chữ sắc nét để đọc']],
  g: `vec2 q=p/sc;float b=tx(q).r;ST(1,b) float z=ev(3.);float v=0.;vec2 o=vec2(0.);if(uS>2.5)o=vec2(fbm(vec2(q.x*7.,q.y*5.-t*sp*2.6),z)-.5,fbm(vec2(q.x*9.+9.,q.y*4.-t*sp*2.9),z)-.5)*vec2(.12,.3)*am;for(int i=0;i<12;i++){float f=float(i)/11.;vec2 w=q+o*(f+.15)-vec2(0.,f*.24*am);v+=(tx(w).r*.55+tx(w).g*.45)*(1.-f)*.21;}ST(2,v) ST(3,v) vec3 c=tri(v*1.05)*1.1+c1*tx(q).b*.35;ST(4,c) return mix(c,own(q,c2*.35+c1*.12*(1.+v)),b*(IM>.5?1.:.88));`,
  ae: function (c, L) {
    var u = L.u, t, a, i, sz = 250 * u * L.sc;
    FX.solid(c, "Nen den");
    for (i = 0; i < 2; i++) {
      t = FX.text(c, L.text, sz, [1, 1, 1]); t.name = "Nguon lua " + (i + 1); FX.tr(t, { pos: [L.cx, L.cy - 50 * u * i] }); FX.blend(t, "SCREEN");
      FX.add(t, "ADBE Motion Blur", { "Direction": 0, "Blur Length": (45 + 35 * i) * u * L.am });
      FX.add(t, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": (70 + 40 * i) * L.am, "Size": (45 + 25 * i) * u, "Complexity": 3, "Offset (Turbulence)": FX.x("[" + L.cx + "," + L.cy + "-time*" + (560 * u * L.sp) + "]") }, L, 3));
    }
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 45 * u, 1);
    t = FX.text(c, L.text, sz, [L.c1[0] * 0.3, L.c1[1] * 0.2, L.c1[2] * 0.2], true); t.name = "Chu doc duoc"; FX.tr(t, { op: FX.pic ? 100 : 80 });
  } },

/* ================= NỀN ================= */
{ id: 'sunburst', n: 'Tia quạt quay', tags: ['light', 'win'], c: ['#ff9d1c', '#ffe08a'], D: 5, nat: true, full: true,
  d: 'Nền tia quạt quay chậm sau chữ hoặc sản phẩm. Kiểu poster và game show.',
  ln: 'Có 16 cánh giống hệt nhau, chỉ cần quay đúng một số cánh nguyên là trùng khít, không cần quay hết 360°.',
  st: [['Venetian Blinds', 'Sọc dọc đều nhau'], ['Polar Coordinates', 'Sọc thành cánh quạt'], ['Rotation expression', 'Quay 1/16 vòng × số nguyên'], ['Ramp tròn', 'Tâm sáng']],
  g: `ST(1,mix(c1,c2,step(.5,fract(p.x*9.)))) vec2 a=pol(p);float q=uS>2.5?turn(2.):0.;float x=fract(a.x*16.+q);float w=.012/(a.y+.01);float v=smoothstep(.5-w,.5+w,abs(x*2.-1.)*1.);vec3 c=mix(c1,c2,v);ST(2,c) ST(3,c) return mix(c,mix(c2,vec3(1.),.6),exp(-a.y*4.5/sc)*min(am,1.3)*.75);`,
  ae: function (c, L) {
    var d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s, m;
    FX.solid(c, "Nen", L.c1);
    s = FX.solid(c, "Canh quat", L.c2, d, d);
    FX.add(s, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 0, "Width": d / 16 });
    FX.polar(s, false);
    FX.tr(s, { rot: FX.x("time*" + (360 / 16 * L.turn(2))) });
    m = FX.solid(c, "Tam sang", [1, 1, 1]); FX.ellMask(m, L.cx, L.cy, 120 * L.u * L.sc, 120 * L.u * L.sc, 420 * L.u); FX.tr(m, { op: Math.min(100, 70 * L.am) });
  } },

/* ================= CHUYỂN CẢNH (matte trắng đen) ================= */
{ id: 'ink', n: 'Mực loang', tags: ['trans', 'amb'], c: ['#ffffff', '#ffffff'], D: 4, nat: true, matte: true,
  d: 'Mảng mực loang phủ kín khung. Dùng làm Luma Matte để lộ cảnh sau.',
  ln: 'Độ phủ đi 0 → 100 → 0 theo cos nên khép kín. Chọn "Không loop" để lấy chuyển cảnh một chiều.',
  st: [['Fractal Noise', 'Noise mềm'], ['Ramp tròn (Add)', 'Loang từ tâm ra'], ['Threshold', 'Cắt thành mảng trắng đen, Level chạy theo thời gian'], ['Turbulent Displace', 'Mép mực rách mịn']],
  g: `vec2 q=p/sc;if(uS>3.5)q=dsp(q,.09,.03*am,.5);float n=fbm(q*4.,.5);ST(1,n) float v=n*.62+.55*(1.-length(q)*.95);ST(2,v) float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float th=mix(1.02,-.02,k);return c1*smoothstep(th,th+.015,v);`,
  ae: function (c, L) {
    var s = FX.solid(c, "Noise"), m, a, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Contrast": 100, "Brightness": -18, "Uniform Scaling": 1, "Scale": 200 * L.sc * L.u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Loang tu tam"), "ADD"); FX.ramp(m, [L.cx, L.cy], [0.55, 0.55, 0.55], [L.cx + L.w * 0.6, L.cy], [0, 0, 0], true);
    a = FX.adj(c, "Threshold"); FX.threshold(a, "linear(" + k + ",0,1,1,0)");
    FX.add(a, "ADBE Turbulent Displace", { "Amount": 35 * L.am, "Size": 22 * L.u, "Complexity": 4, "Random Seed": L.seed }); FX.blur(a, 1.2 * L.u);
    FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
  } }

);

/* Tag: màu lấy theo nhãn layer của After Effects */
var TAGS = [
  ['win', 'Thắng lớn', '#f2c14e'], ['frame', 'Khung & viền symbol', '#ee8a3c'], ['coin', 'Vàng & hạt', '#e8d44d'], ['fire', 'Lửa & khói', '#e4574c'],
  ['energy', 'Năng lượng', '#5f7ff0'], ['magic', 'Phép thuật', '#a673e0'], ['light', 'Ánh sáng', '#e8e0a0'], ['text', 'Chữ & logo', '#c9cdd4'],
  ['amb', 'Không khí & nền', '#7fb7e6'], ['trans', 'Chuyển cảnh', '#4fae5a'], ['plug', 'Cần plugin ngoài', '#b9bec8']
];

