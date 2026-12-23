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

{ id: 'clouds', n: 'Mây trời', tags: ['amb', 'trans'], c: ['#2f74c0', '#ffffff'], D: 10, nat: true, full: true,
  d: 'Bầu trời xanh với mây xốp đổi hình chậm. Đổi màu cam tím để ra hoàng hôn.',
  ln: 'Mây chỉ đổi hình tại chỗ bằng Evolution có cycle. Kéo D dài cho mây chậm lại.',
  st: [['Fractal Noise', 'Kéo ngang, Contrast cao'], ['Tint', 'Đen thành màu trời, trắng thành mây'], ['Gradient Ramp', 'Trời đậm ở trên, nhạt về chân trời']],
  g: `float z=ev(1.);vec2 q=p/sc;float n=fbm(q*vec2(1.7,3.2)+2.,z);n=n*.8+.2*fbm(q*vec2(6.,9.),z);float v=smoothstep(.39,.39+.3/am,n);ST(1,v) vec3 sky=c1;ST(2,mix(sky,c2,v)) sky=mix(mix(c1,c2,.35),c1*.72,smoothstep(-.5,.5,p.y));float sh=smoothstep(.45,.8,fbm((q+vec2(0.,.03))*vec2(1.7,3.2)+2.,z));return mix(sky,mix(c2,mix(c1,c2,.62),sh*.55),v);`,
  ae: function (c, L) {
    var b = FX.solid(c, "Troi"), s;
    FX.ramp(b, [L.cx, 0], [L.c1[0] * 0.72, L.c1[1] * 0.72, L.c1[2] * 0.72], [L.cx, L.h], [L.c1[0] * 0.65 + L.c2[0] * 0.35, L.c1[1] * 0.65 + L.c2[1] * 0.35, L.c1[2] * 0.65 + L.c2[2] * 0.35]);
    s = FX.solid(c, "May");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230 * L.am, "Brightness": -22, "Complexity": 8, W: 420, H: 210 }, 1);
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
    FX.blend(s, "SCREEN");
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

{ id: 'petals', n: 'Cánh hoa rơi', tags: ['amb', 'coin'], c: ['#ff7fab', '#ffe3ee'], D: 6, nat: true, alpha: true,
  d: 'Cánh hoa anh đào chao nghiêng rơi xuống. Đổi sang vàng cam để ra lá mùa thu.',
  ln: 'Mỗi cánh rơi một số lượt nguyên trong D giây rồi vào lại từ mép trên.',
  st: [['Shape Layer ×30', 'Cánh hoa vẽ bằng Path'], ['Position expression', 'Rơi bằng phép chia dư, chao theo sin'], ['Rotation và Scale expression', 'Xoay và lật cánh theo cos']],
  g: `vec3 c=vec3(0.);A=0.;for(int i=0;i<30;i++){float f=float(i)+1.;float k=1.+floor(h(vec2(f,4.))*1.7),r=(.02+.03*h(vec2(f,5.)))*sc;float u=uS>1.5?fract(turn(1.)*k+h(vec2(f,3.))):h(vec2(f,3.));vec2 o=vec2((h(vec2(f,1.))-.5)*2.+.06*sin(u*12.57+f)-.22*(u-.5),.56-1.12*u);vec2 q=p-o;if(dot(q,q)<.01*sc*sc){float a=f+(uS>2.5?u*6.283*(1.+floor(h(vec2(f,6.))*2.)):0.);q=rot(a)*q/r;if(uS>2.5)q.x/=.35+.65*abs(cos(u*12.57+f*2.));float y=q.y*.5+.5;float w=.95*pow(max(y,0.),.6)*pow(max(1.12-y,0.),.45);float v=smoothstep(.1,-.02,abs(q.x)-w*.72)*step(0.,y)*step(y,1.)*(1.-smoothstep(.12,.06,abs(q.x)-(y-.86)*1.2)*step(.86,y));c=mix(c,mix(c1,c2,clamp(y*.7+h(vec2(f,8.))*.4,0.,1.)),v);A=max(A,v);}}ST(1,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, r, U, m, list = [], t, col;
    for (i = 1; i <= 30; i++) {
      r = (0.02 + 0.03 * L.rnd(i)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 40) * 1.7), L.rnd(i + 80)); t = L.rnd(i + 120); m = 1 + Math.floor(L.rnd(i + 160) * 2);
      col = [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t];
      list.push({ path: [[0, r, 0, 0, 0, 0], [-r * 0.62, -r * 0.35, 0, r * 0.6, 0, -r * 0.4], [-r * 0.16, -r, -r * 0.2, 0, 0, 0], [0, -r * 0.78, 0, 0, 0, 0], [r * 0.16, -r, 0, 0, r * 0.2, 0], [r * 0.62, -r * 0.35, 0, -r * 0.4, 0, r * 0.6]], fill: col, op: Math.min(100, 60 + 40 * L.am),
        pos: FX.x(U + "[" + ((L.rnd(i + 200) - 0.5) * L.w * 1.1) + "+Math.sin(u*12.566+" + i + ")*" + (0.06 * k) + "+(u-0.5)*" + (0.22 * k) + ",(u*1.12-0.56)*" + k + "]"),
        rot: FX.x(U + "u*360*" + m + "+" + (i * 57)), scale: FX.x(U + "[35+65*Math.abs(Math.cos(u*12.566+" + (i * 2) + ")),100]") });
    }
    FX.shape(c, "Canh hoa", list);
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
{ id: 'mcircle', n: 'Trận pháp', tags: ['magic'], c: ['#ff8a1f', '#fff3c4'], D: 8, nat: true,
  d: 'Vòng tròn phép với sao sáu cánh và vành ký tự quay ngược nhau. Đặt nghiêng dưới chân nhân vật rất hợp.',
  ln: 'Mỗi vành quay số vòng nguyên. Sao sáu cánh đối xứng nên quay 1/6 vòng là đã trùng, ở đây cho quay trọn.',
  st: [['Shape Layer: vòng tròn', 'Stroke mảnh và Stroke đứt đoạn'], ['Hai tam giác đều', 'Polystar kiểu Polygon 3 cạnh, lệch 180° thành sao'], ['Rotation expression', 'Các vành quay ngược chiều'], ['Glow', 'Quầng sáng phép']],
  g: `vec2 q=p/sc;float w=uS>2.5?turn(1.)*2.*PI:0.,r=length(q),v=0.;
#define LN(D0,W0) smoothstep(W0,W0*.35,abs(D0))
#define PG(Q,N,RR) (length(Q)*cos(mod(atan((Q).x,(Q).y)+PI/N,2.*PI/N)-PI/N)-RR*cos(PI/N))
v+=LN(r-.45,.005)+LN(r-.385,.004)+LN(r-.2,.004)+LN(r-.13,.003);vec2 a=pol(rot(w)*q),a2=pol(rot(-w)*q);float id=floor(a.x*36.);float gl=step(.3,h(vec2(id,floor(r*140.))+3.))*step(.18,fract(a.x*36.))*step(fract(a.x*36.),.82);v+=smoothstep(.027,.024,abs(r-.418))*gl*.85;v+=step(.5,fract(a2.x*24.))*LN(r-.17,.012)*.8;ST(1,v)
vec2 s=rot(-w)*q;v+=LN(PG(s,3.,.385),.005);v+=LN(PG(-s,3.,.385),.005);for(int i=0;i<6;i++){vec2 o=.385*vec2(sin(float(i)*PI/3.),cos(float(i)*PI/3.));float d=length(s-o);v*=smoothstep(.028,.034,d);v+=LN(d-.032,.004)+smoothstep(.012,.008,d);}ST(2,v) vec2 s2=rot(w)*q;v+=LN(PG(s2,4.,.13),.004);ST(3,v)
v=min(v,1.);return c2*v*.75+c1*v*.4+c1*am*(.16*exp(-abs(r-.4)*22.)+.12*exp(-r*7.)+.05*smoothstep(.45,.2,r));`,
  ae: function (c, L) {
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
  } },

{ id: 'laser', n: 'Chùm laser', tags: ['energy', 'light'], c: ['#ff1f45', '#fff2f2'], D: 2, nat: true,
  d: 'Tia năng lượng bắn ngang, lõi trắng, sợi điện quấn quanh và chớp lóe ở họng súng.',
  ln: 'Tia đứng yên, chỉ các sợi quấn đổi hình bằng Evolution có cycle.',
  st: [['Shape Layer', 'Lõi trắng và quầng màu'], ['Turbulent Displace', 'Ba sợi mảnh rung quanh lõi'], ['Lóe đầu tia', 'Elip mờ nhấp nháy theo bước 15 fps'], ['Glow', 'Quầng rộng']],
  g: `vec2 q=p/sc;float x=q.x+.68/sc,m=smoothstep(0.,.03,x),j=.85+.15*h(vec2(stp(15.),2.));float d=abs(q.y);float v=smoothstep(.026*am,.012*am,d)*m;ST(1,c2*v+c1*m*.018/(d+.03)) vec3 c=c2*v+c1*m*j*(.02*am/(d+.018)-.02);
for(int i=0;i<3;i++){float f=float(i);PX=1e4;float n=(fbm(vec2(q.x*(5.+3.*f)+f*9.,f*5.),ev(5.)+f)-.5)*.3;float e=abs(q.y-n*smoothstep(0.,.4,x));c+=(c2*smoothstep(.004,.001,e)*.8+c1*.0022/(e+.004))*m;}ST(2,c) vec2 o=vec2(x,q.y);float r=length(o);c+=j*(c2*exp(-r*r*260.)*1.6+c1*exp(-r*9.)*.9+c2*exp(-abs(o.x)*160.)*exp(-d*9.)*.7);ST(3,c) return c;`,
  ae: function (c, L) {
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
  } },

{ id: 'charge', n: 'Tụ năng lượng', tags: ['energy'], c: ['#27b8ff', '#ffffff'], D: 2, nat: true,
  d: 'Các vệt sáng hút về tâm, lõi phập phồng to dần. Đặt trước khi tung chiêu.',
  ln: 'Mỗi vệt đi trọn từ ngoài vào tâm một số lượt nguyên trong D giây, lệch pha nhau.',
  st: [['Shape Layer ×44', 'Vệt mảnh hướng về tâm'], ['Position và Size expression', 'Bay vào nhanh dần, ngắn dần'], ['Lõi sáng', 'Elip mờ phập phồng theo sin'], ['Glow', 'Quầng xanh']],
  g: `vec3 c=vec3(0.);for(int i=0;i<44;i++){float f=float(i)+1.;float k=1.+floor(h(vec2(f,4.))*2.);float u=uS>1.5?fract(turn(1.)*k+h(vec2(f,3.))):h(vec2(f,3.));vec2 q=rot((f+h(vec2(f,1.)))*.1428*PI/3.142*3.1416)*p/sc;float r=.72*(1.-u*u)*(.6+.4*h(vec2(f,2.)))+.035,l=(.05+.13*(1.-u))*am;float y=q.y-r;float d=length(vec2(q.x,y-clamp(y,0.,l)));float w=.0022+.0028*h(vec2(f,7.));float a=smoothstep(0.,.25,u)*smoothstep(1.,.93,u);c+=(mix(c1,c2,u)*smoothstep(w,w*.3,d)+c1*.0011/(d+.006)*smoothstep(.06,0.,d))*a;}ST(1,c) ST(2,c)
float r=length(p)/sc,b=1.+.18*sin(turn(4.)*6.283);c+=c2*exp(-r*r*900./b)*1.4+c1*exp(-r*13./b)*1.1*am;ST(3,c) return c;`,
  ae: function (c, L) {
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
  } },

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

{ id: 'crack', n: 'Vết nứt phát sáng', tags: ['energy'], c: ['#ff4d14', '#ffe9b0'], D: 4, nat: true,
  d: 'Mặt đất nứt toác từ tâm, ánh sáng lọt lên qua khe. Đặt nghiêng dưới chân hoặc chồng lên tường.',
  ln: 'Độ lan đi ra rồi rút về theo cos. Chọn "Không loop" để nứt một chiều.',
  st: [['Cell Pattern', 'Static Plates: các mảng vỡ'], ['Find Edges + Threshold', 'Lấy đường nứt'], ['Ramp tròn (Multiply)', 'Bán kính lớn dần theo expression'], ['Tritone + Glow', 'Ánh sáng lọt qua khe']],
  g: `vec2 q=p/sc;q=dsp(q,.12,.022,.5);float e;float d=vor(q*5.,0.,e);ST(1,1.-d) float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float l=smoothstep(.05,.015,e);ST(2,l) float n=fbm3(p/sc*5.,.5),r=length(p)/sc,w=clamp(k*1.35-r*1.05+(n-.5)*.35,0.,1.);float o=smoothstep(0.,.5,w);l=smoothstep(.11*o*am+.001,.03*o,e)*smoothstep(0.,.05,w);ST(3,l) float f=.85+.15*sin(turn(3.)*6.283+n*9.);
return tri(l*(.55+.5*o))*1.1*f+c1*exp(-e*9.)*o*.75*f*am;`,
  ae: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = FX.solid(c, "Duong nut"), m, a;
    FX.add(s, "ADBE Cell Pattern", { "Cell Pattern": 3, "ADBE Cell Pattern-0003": 100, "Size": 115 * L.sc * u, "Disperse": 1, "Random Seed": L.seed, "Evolution": 40 * L.seed });
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.threshold(s, 0.06); FX.blur(s, 3 * u * L.am); FX.add(s, "ADBE Easy Levels2", { "Input White": 0.55 });
    FX.add(s, "ADBE Turbulent Displace", { "Amount": 32, "Size": 45 * u, "Complexity": 4, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Lan tu tam"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy], [1, 1, 1], FX.x("[" + L.cx + "+Math.max(1," + k + "*" + (1250 * u * L.sc) + ")," + L.cy + "]"), [0, 0, 0], true);
    FX.displace(m, L, 60, 120, 1);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 22, 26 * u, 1.3 * L.am); FX.glow(a, 30, 90 * u, 0.7 * L.am);
  } },

/* ================= ÁNH SÁNG ================= */
{ id: 'spot', n: 'Đèn sân khấu', tags: ['light', 'win'], c: ['#5a4bff', '#ff8fd8'], D: 6, nat: true,
  d: 'Các luồng đèn chiếu từ trên xuống, quét qua lại như sân khấu ca nhạc.',
  ln: 'Góc quét đi theo sin với số vòng nguyên.',
  st: [['Shape Layer ×6', 'Tam giác dài vẽ bằng Path, tâm xoay ở bóng đèn'], ['Rotation expression', 'Quét theo sin, mỗi đèn một pha'], ['Fast Box Blur', 'Mềm mép luồng sáng'], ['Ramp (Multiply)', 'Yếu dần xuống dưới']],
  g: `vec3 c=vec3(0.);float w=turn(1.)*2.*PI;for(int i=0;i<6;i++){float f=float(i);vec2 o=vec2(-.75+.3*f,.56);float a=uS>1.5?.52*sin(w*(1.+mod(f,2.))+f*1.9):.1*(f-2.5);vec2 q=rot(a)*(p-o);float y=-q.y;float x=abs(q.x)/(.012+y*.13*sc);float s=uS>2.5?0.:.85;float v=smoothstep(1.,s,x)*step(0.,y);if(uS>2.5)v*=v;if(uS>3.5)v*=exp(-y*1.5)*1.25;c+=mix(c1,c2,mod(f,2.))*v*.75*am;c+=c2*.0016/(dot(q,q)+.0016)*.5*step(3.5,uS);}ST(1,c) ST(2,c) ST(3,c) return c*(.85+.3*fbm3(p*3.,ev(1.)));`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u, i, s, m, w = 2 * Math.PI * L.turn(1), H = Math.sqrt(L.w * L.w + L.h * L.h) * 1.1;
    FX.solid(c, "Nen den");
    for (i = 0; i < 6; i++) {
      s = FX.shape(c, "Den " + (i + 1), [{ path: [[-0.012 * k, 0], [0.012 * k, 0], [0.13 * H * L.sc, H], [-0.13 * H * L.sc, H]], fill: i % 2 ? L.c2 : L.c1 }]);
      FX.blur(s, 26 * u); FX.blend(s, "ADD");
      FX.tr(s, { pos: [L.cx + (-0.75 + 0.3 * i) / 0.889 * L.w / 2, L.cy - 0.56 * k], rot: FX.x("30*Math.sin(time*" + (w * (1 + i % 2)) + "+" + (i * 1.9) + ")"), op: Math.min(100, 62 * L.am) });
    }
    m = FX.blend(FX.solid(c, "Yeu dan xuong duoi"), "MULTIPLY"); FX.ramp(m, [L.cx, 0], [1, 1, 1], [L.cx, L.h * 1.15], [0.12, 0.12, 0.12]);
    FX.glow(FX.adj(c, "Glow"), 60, 60 * u, 0.5);
  } }

);
