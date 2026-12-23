/* Đợt 2, phần 1: lửa, thời tiết, năng lượng, ánh sáng */
FXS.push(
/* ================= LỬA & KHÓI ================= */
{ id: 'boom', n: 'Vụ nổ', tags: ['win', 'fire'], c: ['#ff5a12', '#fff2b8'], D: 2, nat: true,
  d: 'Cầu lửa bung ra rất nhanh rồi nguội và rách dần. Canh frame đầu vào đúng lúc va chạm.',
  ln: 'Mỗi chu kỳ là một lần nổ trọn vẹn, cuối chu kỳ lửa đã tắt hẳn nên điểm nối là khung đen.',
  st: [['Mask elip + Scale expression', 'Bung nhanh rồi chậm dần (ease-out)'], ['Fractal Noise + Turbulent Displace', 'Mặt lửa sần, mép rách'], ['Brightness expression', 'Giảm dần theo thời gian: lửa nguội và thủng'], ['Tritone + Glow', 'Lên màu lửa, chớp sáng lúc đầu']],
  g: `float u=fract(turn(1.)),e=1.-pow(1.-u,4.),z=ev(2.),R0=(.07+.43*e)*sc,b=min(1.,u*25.);float n=fbm(p/sc*(9.-5.*e)+3.,z);float d=length(p)/R0;ST(1,smoothstep(1.,.5,d)*b*(1.-u))
float v=smoothstep(1.,.45,d+(n-.5)*1.3*am);ST(2,v*n*1.6*b*(1.-u)) float q=pow(1.-u,1.3);v=clamp(v*(.35+1.25*n)*(.25+q*1.4)-u*(1.25-n*.9),0.,1.)*b;ST(3,v)
return tri(v)*1.15+c2*exp(-d*d*2.)*pow(1.-u,9.)*b*am+c1*.35*exp(-d*1.6)*q*q*b;`,
  ae: function (c, L) {
    var u = L.u, U = FX.u(L, 1, 0), s, a, R = 470 * u * L.sc;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Cau lua");
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 170, "Brightness": FX.x(U + "linear(Math.pow(u,0.7),0,1," + (75 * L.am) + ",-130)"), W: 95, H: 95 }, 2);
    FX.ellMask(s, L.cx, L.cy, R * 0.75, R * 0.75, R * 0.45);
    FX.displace(s, L, 60 * L.am, 75, 2);
    FX.tr(s, { scale: FX.x(U + "k=14+86*(1-Math.pow(1-u,4)); [k,k]"), op: FX.x(U + "100*Math.min(1,u*25)*Math.min(1,(1-u)*4)") });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 70 * u, 1);
    s = FX.solid(c, "Chop sang", L.c2); FX.ellMask(s, L.cx, L.cy, 60 * u, 60 * u, 420 * u); FX.blend(s, "ADD"); FX.tr(s, { op: FX.x(U + "100*Math.pow(1-u,9)*Math.min(1,u*25)") });
  } },

{ id: 'fireball', n: 'Cầu lửa bay', tags: ['fire', 'energy'], c: ['#ff4a0a', '#ffe9a0'], D: 3, nat: false,
  d: 'Quả cầu lửa lao sang phải, đuôi lửa kéo dài phía sau. Gắn vào đường bay của chiêu thức.',
  ln: 'Đuôi lửa trôi liên tục về sau nên ghép bằng crossfade.',
  st: [['Fractal Noise', 'Offset Turbulence trôi sang trái'], ['Hai mask elip', 'Elip tròn làm đầu, elip dẹt dài làm đuôi'], ['Turbulent Displace', 'Đuôi rách thành lưỡi lửa'], ['Tritone + Glow', 'Lên màu']],
  g: `float z=ev(3.);vec2 q=p/sc-vec2(.33,0.);float n=fbm(vec2(q.x+t*sp*1.5,q.y*1.8)*4.5,z);ST(1,cn(n,2.,0.)) float b=clamp(1.+q.x/1.05,0.,1.),w=.17*pow(b,.7)+.001;float d=length(vec2(max(q.x,0.),q.y))/w;ST(2,cn(n,2.,.2)*smoothstep(1.,.5,d))
float k=.35+1.3*clamp(-q.x,0.,1.);d+=(n-.5)*2.2*k*am;float v=smoothstep(1.,.15,d)*smoothstep(0.,.45,b);ST(3,v) return tri(v*(.75+.35*n))*1.1+c1*.3*exp(-length(q)*5.);`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, x = L.cx + 0.3 * k, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Lua");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 170, "Brightness": 28 * L.am, W: 190, H: 90, "Offset Turbulence": FX.x("[" + L.cx + "-time*" + (1300 * u * L.sp) + "," + L.cy + "]") }, 3);
    FX.ellMask(s, x, L.cy, 0.13 * k, 0.13 * k, 70 * u); FX.ellMask(s, x - 0.42 * k, L.cy, 0.46 * k, 0.075 * k, 90 * u);
    FX.add(s, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": 75 * L.am, "Size": 70 * u * L.sc, "Complexity": 3, "Offset (Turbulence)": FX.x("[" + L.cx + "-time*" + (1300 * u * L.sp) + "," + L.cy + "]") }, L, 3));
    s = FX.solid(c, "Loi sang", [1, 1, 1]); FX.ellMask(s, x, L.cy, 0.05 * k, 0.05 * k, 150 * u); FX.blend(s, "ADD"); FX.tr(s, { op: 75 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 60 * u, 0.9);
  } },

{ id: 'burn', n: 'Cháy thành tro', tags: ['fire', 'trans', 'frame'], c: ['#c2511d', '#fff0c4'], D: 4, nat: true, alpha: true, art: true, txt: true, mau: true, hit: true,
  d: 'Hình bị lửa ăn lỗ chỗ rồi tan hết: mép cháy đỏ rực, viền than, tàn lửa bay lên và khói mỏng. Trong AE, chọn sẵn layer symbol hoặc cờ rồi chạy script là hình đó cháy.',
  ln: 'Cháy một lần từ nguyên vẹn tới hết. Muốn hiện hình ra thì đảo ngược thời gian bằng Time-Reverse Layer.',
  st: [['Hình gốc', 'Layer sẽ bị cháy'], ['CC Burn Film', 'Burn 0 → 70 tạo vùng cháy, dùng làm Set Matte để khoét hình'], ['Viền than', 'Bản mờ của vùng cháy, nhân tối vào hình'], ['Mép lửa', 'Đảo vùng cháy, Turbulent Displace, Tritone, Glow, blend Add'], ['Tàn lửa + khói', 'CC Wide Time kéo dài vết cháy, nhân với Fractal Noise trôi lên']],
  g: `float z=ev(4.),u=T;vec2 q=p/sc;vec2 b=abs(q)-vec2(.27,.36);float B=length(max(b+.05,0.))+min(max(b.x,b.y)+.05,0.)-.05;float in0=smoothstep(.003,-.003,B);
float dm=abs(q.x)*1.25+abs(q.y);vec3 a=mix(vec3(.30,.03,.05),vec3(.62,.07,.09),.5+.5*q.y/.36+.12*sin(dm*60.));vec3 gd=mix(vec3(.55,.30,.07),vec3(1.,.86,.46),clamp(.5+.9*(q.y-q.x)+.3*sin(q.y*30.),0.,1.));
a=mix(a,gd,smoothstep(.004,-.002,abs(B+.022)-.013)+smoothstep(.003,-.001,abs(B+.055)-.003));a=mix(a,gd,smoothstep(.004,-.002,abs(dm-.2)-.014));a=mix(a,mix(vec3(.75,.1,.1),vec3(1.,.55,.4),step(0.,q.x*q.y)*.7),smoothstep(.004,-.002,dm-.12));
vec2 BX=vec2(.27,.36);if(uIs>.5){in0=tx(q).r;BX=vec2(uTi.y,uIh)*.5;a=own(q,mix(vec3(.55,.30,.07),vec3(1.,.86,.46),clamp(.5+2.2*q.y,0.,1.)));}
A=in0;ST(1,a*in0)
vec2 w=dsp(q,.06,.016*am,z);float o=fbm(w*4.2+3.,.5)*.8+fbm(w*13.,.5)*.2,O=fbm(q*4.2+3.,.5)*.8+.1;float th=mix(.12,.92,clamp(u/.72,0.,1.));float e=o-th;float on=smoothstep(0.,.04,u);
float k=smoothstep(-.004,.006,e);k=mix(1.,k,on);A=in0*k;ST(2,a*A)
float ch=smoothstep(.17,.0,e)*on;vec3 c=a*mix(1.,.05,pow(ch,.75));ST(3,c*A) c*=A;
float n=fbm(q*11.-vec2(0.,t*.5),z);float ed=on*in0*(exp(-abs(e-.004)*60.)*(.45+1.2*n)+.35*exp(-max(e,0.)*26.)*step(0.,e)*n)*am;c+=tri(ed*.95)*1.15;A=max(A,ed*.9);ST(4,c)
float hot=0.;for(int i=0;i<4;i++){float f=float(i)*.05+.015;vec2 r=q-vec2((n-.5)*.05,f);vec2 br=abs(r)-BX;float g=fbm3(r*4.2+3.,.5)*.8+.1-th;hot+=exp(-g*g*170.)*step(max(br.x,br.y),0.)*(uIs>.5?min(tx(r).g*1.5,1.):1.)*(1.-f*3.4);}hot*=on*.6;
vec2 m=dsp(q-vec2(0.,t*sp*.24),.13,.05,z);float s=fbm(m*31.,z*1.4);float em=smoothstep(.665,.73,s)*min(hot,1.)*1.5*am;c+=tri(em)*1.3;A=max(A,min(em,1.));
float sm=fbm(dsp(q-vec2(0.,t*.16),.3,.12,z)*5.,z);sm=smoothstep(.42,.85,sm)*min(hot,1.)*.33;c+=vec3(.42,.4,.4)*sm*(1.-A);A=max(A,A+sm*(1.-A));return c;`,
  ae: function (c, L) {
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
  } },

/* ================= THỜI TIẾT & NƯỚC ================= */
{ id: 'bubble', n: 'Bong bóng', tags: ['amb', 'coin'], c: ['#4fb7d9', '#ffffff'], D: 6, nat: true,
  d: 'Bong bóng trong suốt nổi lên và lắc lư. Dùng cho cảnh dưới nước, xà phòng, đồ uống.',
  ln: 'Bong bóng ra khỏi mép trên thì vào lại từ mép dưới, mỗi quả đi một số lượt nguyên trong D giây.',
  st: [['Shape Layer ×22', 'Elip có viền sáng'], ['Position expression', 'Đi lên bằng phép chia dư, lắc theo sin'], ['Đốm sáng', 'Elip nhỏ lệch góc trên trái đi theo']],
  g: `vec3 c=vec3(0.);for(int i=0;i<22;i++){float f=float(i)+1.;float r=(.018+.055*pow(h(vec2(f,5.)),1.6))*sc,k=1.+floor(h(vec2(f,4.))*1.6);float u=uS>1.5?fract(turn(1.)*k+h(vec2(f,3.))):h(vec2(f,3.));vec2 o=vec2((h(vec2(f,1.))-.5)*1.75+.03*sin(u*12.57+f),-.62+1.24*u);vec2 q=(p-o)/r;float d=length(q);if(d<1.05){c+=smoothstep(1.03,.95,d)*(c1*(.12+.85*pow(d,6.))+c2*.3*pow(d,14.))*am;if(uS>2.5)c+=c2*smoothstep(.24,.1,length(q-vec2(-.38,.42)))*.9;}}ST(1,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, r, n, P, hi = [], body = [], e, w = 2 * Math.PI;
    for (i = 1; i <= 22; i++) {
      r = (0.018 + 0.055 * Math.pow(L.rnd(i), 1.6)) * k * L.sc; n = 1 + Math.floor(L.rnd(i + 30) * 1.6);
      P = function (dx, dy) { return FX.x(FX.u(L, n, L.rnd(i + 60)) + "[" + ((L.rnd(i + 90) - 0.5) * L.w * 0.98 + dx) + "+Math.sin(u*" + (2 * w) + "+" + i + ")*" + (0.03 * k) + "," + (0.62 * k + dy) + "-u*" + (1.24 * k) + "]"); };
      hi.push({ size: [r * 0.36, r * 0.36], fill: L.c2, pos: P(-0.38 * r, -0.42 * r), op: 90 });
      body.push({ size: [2 * r, 2 * r], stroke: L.c1, width: Math.max(1, r * 0.13 * L.am), pos: P(0, 0), op: 95 });
      body.push({ size: [2 * r, 2 * r], fill: L.c1, pos: P(0, 0), op: 13 * L.am });
    }
    FX.shape(c, "Vo bong bong", body); FX.shape(c, "Dom sang", hi);
  } },

{ id: 'aurora', n: 'Cực quang', tags: ['amb', 'light'], c: ['#12d18e', '#8a5cff'], D: 8, nat: true,
  d: 'Rèm sáng phương Bắc uốn lượn, mép dưới sắc, tan dần lên trên và đổi màu.',
  ln: 'Rèm uốn theo sóng có số vòng nguyên, sọc sáng đổi bằng Evolution có cycle.',
  st: [['Fractal Noise', 'Scale H rất lớn: sọc dọc như nếp rèm'], ['Ramp (Multiply)', 'Mép dưới sáng, tan lên trên, hai màu'], ['Wave Warp', 'Uốn rèm theo chiều dọc'], ['Hai lớp rèm (Add)', 'Lệch nhau để có chiều sâu']],
  g: `float z=ev(2.),w=turn(1.)*2.*PI;vec3 c=vec3(0.);float s0=0.;for(int i=0;i<3;i++){float f=float(i);vec2 q=p/sc;float b=-.2+.15*f+(uS>2.5?.07*sin(q.x*(2.6+f)+w+f*2.)+.035*sin(q.x*(6.-f)-w+f*4.):0.);float n=fbm(vec2(q.x*(9.+4.*f)+f*7.,.5),z);n=.25+1.1*n*n*2.;float y=q.y-b;float v=smoothstep(-.02,.025,y)*exp(-max(y,0.)*(5.5-f))*n*(1.-.25*f)*am;s0+=n*.35;if(uS<1.5||(uS<3.5&&f>.5))continue;c+=mix(c1,c2,smoothstep(.02,.38,y))*v;}ST(1,s0) return c;`,
  ae: function (c, L) {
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
  } },

{ id: 'stars', n: 'Trời sao lấp lánh', tags: ['amb', 'light'], c: ['#5e7dff', '#ffffff'], D: 6, nat: true,
  d: 'Nền trời sao tĩnh với từng ngôi sao nhấp nháy, thêm dải ngân hà mờ.',
  ln: 'Độ sáng mỗi sao đi theo sin với số vòng nguyên khác nhau.',
  st: [['Shape Layer ×110', 'Chấm tròn nhỏ, vị trí ngẫu nhiên cố định'], ['Opacity expression', 'Nhấp nháy theo sin'], ['Fractal Noise + Mask chéo', 'Dải ngân hà mờ, màu chính']],
  g: `vec3 c=vec3(0.);for(int i=0;i<3;i++){float f=float(i);vec2 g=p*(8.+7.*f)/sc+f*7.3,id=floor(g);float r=h(id+f*31.);vec2 e=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.75;float tw=uS>1.5?.5+.5*sin(turn(1.+floor(r*3.9))*6.283+r*60.):1.;float s=.036+.06*h(id+13.),d=length(e);c+=mix(c1,c2,.45+.55*h(id+5.))*step(1.-.75*am,r)*(smoothstep(s,0.,d)+.0026*(1.-.3*f)/(d*d+.012)*smoothstep(.45,.1,d))*(.15+.95*tw);}ST(1,c) ST(2,c)
vec2 q=rot(.5)*p;float n=fbm(q*3.+5.,ev(1.));return c+c1*.75*exp(-q.y*q.y*18.)*pow(n,2.)*1.3;`,
  ae: function (c, L) {
    var u = L.u, i, r, d, list = [], s, t;
    s = FX.solid(c, "Dai ngan ha", null, L.w * 1.6, L.h * 1.6); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 140, "Brightness": -10, W: 260, H: 260 }, 1);
    FX.ellMask(s, L.w * 0.8, L.h * 0.8, L.w * 0.6, L.h * 0.05, 330 * u); FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 }); FX.tr(s, { rot: -28, op: 90 });
    for (i = 1; i <= Math.min(220, Math.round(110 * L.am)); i++) {
      r = L.rnd(i); d = (4.5 + 9 * Math.pow(L.rnd(i + 300), 3)) * u * L.sc; t = L.rnd(i + 900);
      list.push({ size: [d, d], fill: t > 0.6 ? L.c2 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], pos: [(L.rnd(i + 500) - 0.5) * L.w, (L.rnd(i + 700) - 0.5) * L.h], op: FX.x("55+45*Math.sin(time*" + (2 * Math.PI * L.turn(1) * (1 + Math.floor(r * 3))) + "+" + (r * 60) + ")") });
    }
    s = FX.shape(c, "Sao", list); FX.blend(s, "ADD"); FX.glow(s, 50, 16 * u, 1.8);
    FX.solid(c, "Nen den").moveToEnd();
  } },

/* ================= NĂNG LƯỢNG & PHÉP THUẬT ================= */
{ id: 'sparkle', n: 'Lấp lánh', tags: ['coin', 'magic'], c: ['#ffc23d', '#ffffff'], D: 4, nat: true,
  d: 'Sao bốn cánh lóe lên rồi tắt rải rác. Phủ lên trang sức, sản phẩm, phép thuật.',
  ln: 'Mỗi sao lóe một số lần nguyên trong D giây, lúc bắt đầu và kết thúc đều tắt.',
  st: [['Shape Layer ×26', 'Polystar 4 cánh, bán kính trong rất nhỏ'], ['Scale expression', 'Lóe theo sin³, xoay nhẹ'], ['Glow', 'Quầng vàng']],
  g: `vec3 c=vec3(0.);for(int i=0;i<26;i++){float f=float(i)+1.;vec2 o=(vec2(h(vec2(f,1.)),h(vec2(f,2.)))-.5)*vec2(1.7,.92);float k=1.+floor(h(vec2(f,4.))*3.);float u=fract(turn(1.)*k+h(vec2(f,3.)));float s=uS>1.5?pow(sin(u*PI),3.):.8;float r=(.03+.075*pow(h(vec2(f,5.)),2.))*sc*s+1e-4;vec2 q=rot(uS>1.5?(u-.5)*.5:0.)*(p-o);float d=length(q);q=abs(q)/r;float v=smoothstep(1.,.0,pow(q.x,.55)+pow(q.y,.55));c+=(c2*min(v*3.,1.)+c1*v)*step(.02,s);if(uS>2.5)c+=(c1*.35*exp(-d*3.2/r)+c2*.5*exp(-d*d*30./(r*r)))*s*am;}ST(1,c) ST(2,c) return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u, i, r, U, list = [], s;
    for (i = 1; i <= 26; i++) {
      r = (0.03 + 0.075 * Math.pow(L.rnd(i), 2)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 40) * 3), L.rnd(i + 80));
      list.push({ star: [4, r, r * 0.1], fill: L.c2, pos: [(L.rnd(i + 120) - 0.5) * L.w * 0.95, (L.rnd(i + 160) - 0.5) * L.h * 0.92], rot: FX.x(U + "(u-0.5)*29"), scale: FX.x(U + "k=100*Math.pow(Math.sin(u*Math.PI),3); [k,k]") });
    }
    FX.solid(c, "Nen den"); s = FX.shape(c, "Sao bon canh", list);
    FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 16 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 60 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } },

/* ================= ÁNH SÁNG ================= */
);
