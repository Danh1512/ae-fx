/* Mỗi hiệu ứng: g = GLSL preview, st = các lớp dựng (khớp với ST(n,...) trong shader), ae = hàm ExtendScript ES3 xuất ra .jsx
   nat: có loop gốc hay không · alpha: đã trong suốt sẵn · full: phủ kín khung, không cần khử đen · pre: giây chạy đà cho hạt */
var FXS = [
/* ================= LỬA & KHÓI ================= */
{ id: 'fire', n: 'Lửa cháy', tags: ['fire'], c: ['#ff5a0a', '#ffe9a0'], D: 4, nat: false,
  d: 'Ngọn lửa bốc từ đáy khung. Noise kéo dọc trôi lên, bị bẻ cong rồi cắt dần theo chiều cao.',
  ln: 'Noise trôi lên bằng Offset Turbulence nên không bao giờ quay lại vị trí cũ, Cycle Evolution không cứu được. Phải dùng crossfade.',
  st: [['Fractal Noise', 'Scale W 90, H 260, Offset Turbulence chạy lên'], ['Turbulent Displace', 'Amount 60, Size 70: bẻ lưỡi lửa'], ['Gradient Ramp (Multiply)', 'Trắng ở đáy, đen ở đỉnh để cắt ngọn'], ['Tritone', 'Đen → màu chính → màu sáng'], ['Glow', 'Threshold 55, Radius 60']],
  g: `float z=ev(2.);vec2 q=p/sc;q.y-=t*sp*.55;vec2 k=vec2(7.,2.6);float n=fbm(q*k,z);ST(1,cn(n,2.2,0.))
q=dsp(q,.16*1.,.07,z);n=fbm(q*k,z);ST(2,cn(n,2.2,0.))
float m=clamp(1.02-(p.y+.5)*1.25/am,0.,1.2);float v=clamp(cn(n,2.4,.12)*m*1.5-.18*(1.-m)*2.,0.,1.);v*=smoothstep(.95,.5,abs(p.x));ST(3,v)
vec3 c=tri(v);ST(4,c) return c*1.15+c1*.22*m*m;`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Noise"), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230, "Brightness": 0, W: 90, H: 260, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (600 * u * L.sp) + "]") }, 2);
    FX.displace(s, L, 60, 70, 2);
    m = FX.blend(FX.solid(c, "Mask chieu cao"), "MULTIPLY");
    FX.ramp(m, [L.cx, L.h], [1, 1, 1], [L.cx, L.h * (1 - 0.85 * L.am)], [0, 0, 0]);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 55, 60 * u, 0.8);
  } },

{ id: 'embers', n: 'Tàn lửa bay', tags: ['fire', 'amb'], c: ['#ff6a1a', '#ffd98a'], D: 5, nat: false, pre: 4,
  d: 'Đốm lửa nhỏ bay lên và lượn nhẹ. Hợp làm lớp phủ cho lửa, cổng phép, cảnh chiến trận.',
  ln: 'Hạt sinh ngẫu nhiên nên frame cuối không giống frame đầu. JSX cho hạt chạy đà 4 giây rồi crossfade.',
  st: [['CC Particle Systems II', 'Producer rộng ở đáy, Gravity âm để bay lên'], ['Turbulent Displace', 'Cho đường bay lượn'], ['Glow', 'Đốm sáng tỏa quầng']],
  g: `vec3 c=vec3(0.);for(int i=0;i<5;i++){float f=float(i);vec2 q=p;q.x+=uS>1.5?.035*sin(p.y*7.+t*sp*1.3+f*2.):0.;q*=(4.+f*1.6)/sc;q.y-=t*sp*(.9+f*.25);q+=f*vec2(3.7,9.1);vec2 g=floor(q),u=fract(q)-.5;float r=h(g+f*13.);vec2 o=vec2(h(g+3.),h(g+8.))-.5;float d=length(u-o*.75);float life=(.55+.45*sin(t*6.*sp+r*40.))*smoothstep(.62,-.35,p.y);float on=step(1.-.42*am,r);float s=.02+.035*h(g+21.);c+=on*life*(c2*smoothstep(s,s*.3,d)+(uS>2.5?c1*.018/(d*d*9.+.03)*smoothstep(.5,.1,d):vec3(0.)));}return c;`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Hat"), a;
    FX.add(s, "CC Particle Systems II", { "Birth Rate": 0.8 * L.am, "Longevity (sec)": 4, "Position": [L.cx, L.h * 1.03], "Radius X": 55, "Radius Y": 4, "Velocity": 0.8 * L.sp, "Gravity": -0.3 * L.sp, "Resistance": 4, "Particle Type": 6, "Birth Size": 0.12 * L.sc, "Death Size": 0.04, "Max Opacity": 1, "Birth Color": L.c2, "Death Color": L.c1, "Random Seed": L.seed });
    FX.displace(s, L, 45, 160, 2);
    a = FX.adj(c, "Glow"); FX.glow(a, 20, 22 * u, 1.6);
  } },

/* ================= THỜI TIẾT & NƯỚC ================= */
{ id: 'snow', n: 'Tuyết rơi', tags: ['amb'], c: ['#b9d3ea', '#ffffff'], D: 6, nat: false,
  d: 'Bông tuyết rơi lững lờ, hạt gần to và mờ, hạt xa nhỏ và nét.',
  ln: 'CC Snowfall sinh hạt ngẫu nhiên, dùng crossfade. Kéo D dài 6 giây trở lên cho tự nhiên.',
  st: [['CC Snowfall', 'Flakes, Size, Wiggle để đung đưa'], ['Tint', 'Nhuộm màu tuyết']],
  g: `float d=0.;for(int i=0;i<6;i++){float f=float(i);vec2 q=p;q.x+=.03*sin(t*sp*(.8+f*.2)+p.y*3.+f*4.);q*=(3.+f*2.)/sc;q.y+=t*sp*(.6+f*.09);q+=f*vec2(5.3,2.1);vec2 g=floor(q),u=fract(q)-.5;float r=h(g+f*17.);vec2 o=(vec2(h(g+5.),h(g+11.))-.5)*.7;float s=.05+.09*h(g+2.);d+=step(1.-.6*am,r)*smoothstep(s,s*mix(.1,.6,f/5.),length(u-o))*(.45+f*.1);}ST(1,d) return mix(c1,c2,d)*d;`,
  ae: function (c, L) {
    var s = FX.solid(c, "Tuyet");
    FX.add(s, "CC Snowfall", { "Flakes": 2500 * L.am, "Size": 11 * L.sc, "Variation % (Size)": 80, "Scene Depth": 5000, "Speed": 220 * L.sp, "Wind": 25, "Amount": 40, "Frequency": 1, "Opacity": 90, "Flake Flatness %": 0, "Influence %": 0, "Random Seed": L.seed });
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
  } },

/* ================= NĂNG LƯỢNG & PHÉP THUẬT ================= */
{ id: 'shock', n: 'Sóng xung kích', tags: ['win', 'energy'], c: ['#3aa0ff', '#eafcff'], D: 2, nat: true,
  d: 'Vòng năng lượng nổ ra từ tâm rồi tan. Đặt đúng lúc va chạm hoặc tiếp đất.',
  ln: 'Mỗi chu kỳ vòng tròn lớn hết cỡ, tắt hẳn rồi mới hiện lại từ tâm trong vài frame, nên điểm nối là khung đen.',
  st: [['Shape Layer', 'Elip có Stroke, Size theo expression ease-out'], ['Turbulent Displace', 'Làm mép vòng sần'], ['CC Radial Fast Blur', 'Tia tỏa ra ngoài'], ['Tritone + Glow', 'Màu năng lượng']],
  g: `float n=revs(1.);float u=fract(T*(cyc>.5?n:n+.37));float e=1.-pow(1.-u,3.);float R0=e*.72*sc;float fade=pow(1.-u,1.6)*min(1.,u*14.);float w=.004+.07*fade*am;vec2 a=pol(p);PX=10.;
float r=a.y;float v=smoothstep(w,0.,abs(r-R0))*fade;ST(1,v) r+=(fbm(vec2(a.x*10.,u*3.),1.)-.5)*.13;v=smoothstep(w,0.,abs(r-R0))*fade;ST(2,v)
PX=60.;float ray=ns(vec2(a.x*60.,3.),1.);v+=fade*.75*ray*smoothstep(R0,R0*.35,R0-a.y+.0)*step(a.y,R0)*smoothstep(R0*.3,R0,a.y);v+=.6*pow(fade,5.)*exp(-a.y*a.y*22.);ST(3,v) return tri(v)*1.1+c1*.012*fade/(abs(r-R0)+.03);`,
  ae: function (c, L) {
    var u = L.u, f = L.turn(1), pr = "u=(time*" + f + ")%1; ", s, a;
    FX.solid(c, "Nen den");
    s = FX.shape(c, "Vong song", [{ size: FX.x(pr + "d=(1-Math.pow(1-u,3))*" + (1550 * u * L.sc) + "; [d,d]"), stroke: [1, 1, 1], width: FX.x(pr + (4 * u) + "+" + (90 * u * L.am) + "*Math.pow(1-u,1.6)") }]);
    FX.tr(s, { op: FX.x(pr + "100*Math.pow(1-u,1.6)*Math.min(1,u*14)") });
    FX.displace(s, L, 45, 60, 2);
    FX.add(s, "CC Radial Fast Blur", { "Center": [L.cx, L.cy], "Amount": 45, "Zoom": 1 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 35, 60 * u, 1.4);
  } },

{ id: 'portal', n: 'Cổng dịch chuyển', tags: ['magic', 'energy'], c: ['#ff7a18', '#fff0b8'], D: 4, nat: true,
  d: 'Vòng lửa xoáy quanh tâm rỗng. Lồng cảnh khác vào giữa để làm cổng không gian.',
  ln: 'Lớp noise quay trọn số vòng nguyên trong D giây, cộng Cycle Evolution.',
  st: [['Fractal Noise', 'Kéo ngang rất dài'], ['Polar Coordinates', 'Rect to Polar: uốn dải noise thành vòng'], ['Chừa một dải ngang', 'Làm tối trên và dưới dải noise TRƯỚC Polar, uốn xong thành vòng khuyên'], ['Twirl + xoay layer', 'Quay đúng số vòng nguyên'], ['Tritone + Glow', 'Lên màu lửa phép']],
  g: `float z=ev(2.);PX=6.;vec2 f0=p*2.;float n=fbm(vec2(p.x*3.,p.y*14.),z);ST(1,cn(n,2.4,0.))
vec2 a=pol(p/sc);n=fbm(vec2(a.x*6.,a.y*16.),z);ST(2,cn(n,2.4,0.))
float m=smoothstep(.2,.3,a.y)*smoothstep(.47,.32,a.y);ST(3,cn(n,2.4,0.)*m)
vec2 q=rot(-turn(1.)*2.*PI)*p/sc;a=pol(q);a.x+=a.y*1.3;n=fbm(vec2(a.x*6.,a.y*16.),z);PX=9.;float n2=fbm(vec2(a.x*9.+.5,a.y*7.),z);float w=a.y+(n2-.5)*.13;m=smoothstep(.21,.31,w)*smoothstep(.48,.32,w);float v=cn(n,2.6,.14*am)*m;ST(4,v)
return tri(v)*1.15+c1*.02*am/(abs(a.y-.31)+.05);`,
  ae: function (c, L) {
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
  } },

{ id: 'aura', n: 'Hào quang', tags: ['energy', 'magic'], c: ['#ffb400', '#fffbd6'], D: 3, nat: false,
  d: 'Khí bốc quanh người kiểu nhân vật vận công. Đặt dưới layer nhân vật.',
  ln: 'Khí luôn trôi lên nên cần crossfade.',
  st: [['Fractal Noise', 'Kéo dọc, trôi lên rất nhanh'], ['Hai mask elip', 'Elip ngoài ôm dáng người, elip trong Subtract cho rỗng giữa'], ['Turbulent Displace', 'Tạo lưỡi khí nhọn'], ['Tritone + Glow', 'Vàng sáng']],
  g: `float z=ev(3.);vec2 q=p/sc;vec2 k=vec2(8.,1.8);float n=fbm(vec2(q.x,q.y-t*sp*1.1)*k,z);ST(1,cn(n,2.6,0.))
vec2 e=vec2(q.x/.3,(q.y+.06)/.5);float d=length(e);ST(2,cn(n,2.6,0.)*smoothstep(1.15,.7,d))
q.x*=1.+.6*smoothstep(-.1,.5,q.y);n=fbm(vec2(q.x,q.y-t*sp*1.1)*k,z);e=vec2(q.x/.3,(q.y+.06)/.5);d=length(e)+(n-.5)*.85;float o=smoothstep(1.05,.75,d);float v=o*(.35+.9*smoothstep(.35,.95,d))*am;v*=smoothstep(-.5,-.2,p.y+(n-.5)*.12);ST(3,v) return tri(v)+c1*.22*exp(-pow(max(length(e)-.8,0.),2.)*4.);`,
  ae: function (c, L) {
    var u = L.u, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Khi");
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 230, "Brightness": 55 * L.am, W: 70, H: 340, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (1200 * u * L.sp) + "]") }, 3);
    FX.ellMask(s, L.cx, L.h * 0.55, 300 * u * L.sc, 480 * u * L.sc, 130 * u);
    FX.ellMask(s, L.cx, L.h * 0.62, 170 * u * L.sc, 330 * u * L.sc, 220 * u, "SUBTRACT");
    FX.displace(s, L, 70, 80, 3);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 40, 60 * u, 0.4);
  } },

{ id: 'vortex', n: 'Lốc xoáy năng lượng', tags: ['magic'], c: ['#5b2bd9', '#9ff5ff'], D: 6, nat: true,
  d: 'Mây xoáy hút vào tâm như thiên hà hoặc hố đen.',
  ln: 'Xoay layer đúng số vòng nguyên, Evolution cũng cycle theo.',
  st: [['Fractal Noise', 'Contrast cao'], ['Twirl', 'Angle lớn, Radius 50'], ['Xoay layer', 'Số vòng nguyên trong D giây'], ['Ramp tròn + Tritone + Glow', 'Tối dần ra mép, tâm sáng']],
  g: `float z=ev(1.);vec2 q=p/sc;float n=fbm(q*4.,z);ST(1,cn(n,2.,0.))
float r=length(q);q=rot(5.5*exp(-r*3.2)*am)*q;ST(2,cn(fbm(q*4.,z),2.,0.))
q=rot(turn(1.)*2.*PI)*q;n=fbm(q*4.,z);ST(3,cn(n,2.,0.))
float v=cn(n,2.3,.02)*smoothstep(.95,.1,r);v+=.75*exp(-r*r*70.);return tri(v)+c1*.25*exp(-r*4.);`,
  ae: function (c, L) {
    var u = L.u, d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), s, m, a;
    s = FX.solid(c, "May xoay", [0, 0, 0], d, d);
    FX.noise(s, L, { "Fractal Type": 7, "Contrast": 210, "Brightness": 0, W: 200, H: 200 }, 1);
    FX.add(s, "ADBE Twirl", { "Angle": 320 * L.am, "Twirl Radius": 45, "Twirl Center": [d / 2, d / 2] });
    FX.tr(s, { rot: FX.x("time*" + (-360 * L.turn(1))) });
    m = FX.blend(FX.solid(c, "Toi dan ra mep", [0, 0, 0], d, d), "MULTIPLY"); FX.ramp(m, [d / 2, d / 2], [1, 1, 1], [d / 2 + L.w * 0.52, d / 2], [0, 0, 0], true);
    m = FX.blend(FX.solid(c, "Tam sang", [1, 1, 1]), "ADD"); FX.ellMask(m, L.cx, L.cy, 40 * u, 40 * u, 160 * u);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 55, 80 * u, 0.8);
  } },

/* ================= ÁNH SÁNG ================= */
{ id: 'godrays', n: 'Tia nắng', tags: ['light', 'amb'], c: ['#d98a2b', '#fff3cf'], D: 6, nat: true,
  d: 'Chùm sáng rọi chéo từ góc trên, lay động nhẹ như nắng qua tán cây.',
  ln: 'Nguồn sáng cố định, noise tạo khe hở chạy Evolution có cycle.',
  st: [['Fractal Noise', 'Scale H rất lớn: sọc dọc sáng tối'], ['Polar Coordinates', 'Sọc thành tia, tâm layer đặt ở góc trên'], ['Tritone', 'Vàng nắng'], ['Ramp (Multiply)', 'Yếu dần theo khoảng cách']],
  g: `float z=ev(2.);ST(1,cn(fbm(p/sc*5.,z),3.,-.1)) vec2 s=vec2(-.62,.66);vec2 q=p-s;float a=atan(q.x,-q.y);float n=fbm(vec2(a*9./sc,1.),z)*.65+fbm3(vec2(a*26./sc,7.),z)*.35;float v=pow(cn(n,2.1,0.),1.6)*am;ST(2,v) ST(3,tri(v)) return tri(v)*smoothstep(1.7,.1,length(q))*1.1+c1*.3*exp(-length(q)*2.2);`,
  ae: function (c, L) {
    var p = [L.w * 0.15, -L.h * 0.16], d = Math.ceil(2.1 * Math.sqrt(Math.pow(L.w - p[0], 2) + Math.pow(L.h - p[1], 2))), s = FX.solid(c, "Khe sang", [0, 0, 0], d, d), m, a;
    FX.noise(s, L, { "Fractal Type": 1, "Contrast": 260, "Brightness": -15, "Complexity": 3, W: 50, H: 9000 }, 2);
    FX.polar(s, true); FX.blur(s, 3 * L.u); FX.tr(s, { pos: p });
    a = FX.adj(c, "Mau"); FX.tritone(a, L);
    m = FX.blend(FX.solid(c, "Yeu dan"), "MULTIPLY"); FX.ramp(m, p, [L.am, L.am, L.am], [L.w * 0.95, L.h * 1.05], [0, 0, 0], true);
  } },

{ id: 'flare', n: 'Lóe sáng anamorphic', tags: ['light'], c: ['#2f7bff', '#ffffff'], D: 5, nat: true,
  d: 'Vệt lóe ngang kiểu ống kính điện ảnh, lướt qua lại. Đặt sau logo hoặc lên nguồn sáng.',
  ln: 'Vị trí đi theo sin nên khép kín.',
  st: [['Shape Layer', 'Elip dẹt ngang và lõi tròn'], ['Fast Box Blur', 'Chỉ blur ngang'], ['Glow', 'Quầng xanh'], ['Position expression', 'sin(2π·t/D) ra bóng ma đối xứng']],
  g: `float x=uS>3.5?.42*sin(turn(1.)*2.*PI):0.;vec2 s=vec2(x,.04),q=p-s;float k=1.+.12*sin(turn(3.)*2.*PI);float v=smoothstep(.9,.0,abs(q.x)/sc)*smoothstep(.006,.0,abs(q.y))+smoothstep(.035*sc,.0,length(q));ST(1,v)
float b=exp(-abs(q.x)*2.4/sc)*exp(-abs(q.y)*150.)+exp(-dot(q,q)*500./sc);ST(2,b) vec3 c=c2*b*k*am+c1*(.9*exp(-abs(q.x)*1.7/sc)*exp(-abs(q.y)*42.)+.6*exp(-length(q)*9./sc))*am*k;ST(3,c)
for(int i=1;i<5;i++){float f=float(i);vec2 g=p+s*(f*.45-.3)*1.6;float r=.03+.022*f;c+=mix(c1,c2,.25)*.13*smoothstep(r,r*.8,length(g))*am;}return c;`,
  ae: function (c, L) {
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
  } },

{ id: 'sweep', n: 'Light sweep theo hình', tags: ['light', 'text', 'frame', 'win'], c: ['#e0620c', '#ffe27a'], D: 1, nat: true, alpha: true, txt: true, art: true, gold: 'logo', say: 'FREE SPIN',
  d: 'Vệt trắng sắc cạnh lướt qua logo, bị màu của hình bẻ gãy nên bám theo gờ nổi và viền của từng chữ. Trong AE, chọn sẵn layer logo rồi chạy script là vệt sáng ăn thẳng vào hình của bạn.',
  ln: 'Vệt sáng vào từ ngoài mép trái và ra khỏi mép phải, nên frame đầu và frame cuối đều chỉ có hình gốc.',
  st: [['Hình gốc', 'Logo hoặc chữ có gờ nổi, càng nhiều mảng sáng tối thì vệt gãy càng đẹp'], ['Vệt trắng nghiêng', 'Shape Layer trắng đặc, chạy đều từ trái qua phải'], ['Displacement Map', 'Chọn chính layer hình, để mặc định: kênh đỏ đẩy ngang, kênh lục đẩy dọc'], ['Set Matte', 'Vệt chỉ hiện trong hình. Blend Normal, không blur, không glow']],
  g: `vec2 q=p/sc;vec3 b=pic(q);A=tx(q).r;ST(1,b) float H=min(uIh,.32),n=revs(4.),x=mix(-1.,1.,fract(T*(cyc>.5?n:n+.37)))*(uTi.y*.5+H*.92);ST(2,max(b*.35,vec3(smoothstep(H*.125+.002,H*.125-.002,abs(q.x-.584*q.y-x)))))
vec2 e=pic(q).rg;if(uS>.5&&uS<3.5){vec2 v=q+vec2((e.r-.5)*.54,(.5-e.g)*.74)*H*am;return max(b*.35,vec3(smoothstep(H*.125+.002,H*.125-.002,abs(v.x-.584*v.y-x))));}
return mix(b,mix(c2,vec3(1.),.85),swp(q,x,H));`,
  ae: function (c, L) {
    var B = null, art = FX.art(L, function (a) { B = FX.logo(a, L.text, 394 * L.u * L.sc, L); }), a = c.layers.add(art), H, X;
    a.name = "Hinh goc"; B = B || { w: L.pw, h: L.ph }; H = Math.min(B.h, 0.32 * L.h * L.sc); X = B.w / 2 + 0.92 * H;
    FX.sweep(c, a, L, H, "u=(time*" + L.turn(4) + ")%1; [(u*2-1)*" + X + ",0]", [0.85 + 0.15 * L.c2[0], 0.85 + 0.15 * L.c2[1], 0.85 + 0.15 * L.c2[2]]);
  } }
];
