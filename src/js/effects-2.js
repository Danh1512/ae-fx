FXS.push(
/* ================= GLITCH & CÔNG NGHỆ ================= */
{ id: 'glitch', n: 'Glitch chữ', tags: ['glitch', 'text'], c: ['#ff2d55', '#19e3ff'], D: 2, nat: true, txt: true,
  d: 'Chữ tách màu và giật khối ngẫu nhiên. Hợp intro game, công nghệ, kinh dị.',
  ln: 'seedRandom(floor((time % D) × 12), true) cho ra cùng một dãy số sau mỗi D giây.',
  st: [['Text ×3 (Add)', 'Ba bản màu chồng nhau thành trắng'], ['Position expression', 'Mỗi bản lệch theo số ngẫu nhiên có chu kỳ'], ['Wave Warp (Square)', 'Cắt chữ thành khối giật'], ['Venetian Blinds', 'Sọc quét màn hình']],
  g: `float s=stp(12.),on=step(.45,h(vec2(s,1.)));vec2 q=p/sc;vec3 w=vec3(1.)-clamp(c1+c2,0.,1.);if(uS<1.5)return vec3(tx(q).r);
float k=.035*am*on*(h(vec2(s,2.))+.25);if(uS>2.5){float b=floor((p.y+.5)*(7.+floor(h(vec2(s,3.))*14.)));q.x+=step(.72,h(vec2(b,s)))*(h(vec2(b,s+9.))-.5)*.34*am*on;}
vec2 o=vec2(k,k*.25*(h(vec2(s,5.))-.5));float a=tx(q-o).r,b2=tx(q+o).r,m=tx(q).r;vec3 c=c1*a+c2*b2+w*m;c=mix(c,vec3(1.),a*b2*m);ST(2,c) ST(3,c) return c*(.72+.28*step(.5,fract(p.y*90.)));`,
  ae: function (c, L) {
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
  } },

{ id: 'vhs', n: 'Băng VHS', tags: ['glitch', 'text'], c: ['#1c2a6b', '#ff4fa3'], D: 2, nat: true, full: true, txt: true,
  d: 'Hình băng từ cũ: lem màu, nhiễu hạt, sọc quét, vạch nhiễu chạy dọc.',
  ln: 'Nhiễu lấy theo bước thời gian lặp, vạch nhiễu chạy trọn một lượt khung trong D giây.',
  st: [['Nền + Text', 'Gradient Ramp hai màu'], ['Tách màu', 'Chữ đỏ và xanh lệch ngang'], ['Wave Warp', 'Méo ngang ở vạch nhiễu'], ['Noise + Venetian Blinds', 'Hạt và sọc quét'], ['CC Vignette', 'Tối bốn góc']],
  g: `float s=stp(15.);vec2 q=p;float yb=fract(turn(1.)+.1)*1.3-.65,band=smoothstep(.09,0.,abs(p.y+yb));if(uS>2.5){q.x+=(h(vec2(floor(p.y*120.),s))-.5)*(.004+.09*band)*am;q.x+=.003*sin(p.y*40.+s);}
vec3 c=mix(c1,c2,smoothstep(-.6,.6,q.y+q.x*.3))*.8;float k=uS>1.5?.012*am:0.;vec3 t3=vec3(tx((q-vec2(k,0.))/sc).r,tx(q/sc).r,tx((q+vec2(k,0.))/sc).r);c=mix(c,vec3(1.),t3*.92);ST(1,c) ST(2,c) ST(3,c)
c+=(h(floor(gl_FragCoord.xy/R.y*300.)+s*37.)-.5)*.2*am+band*.13;c*=.82+.18*sin(p.y*700.);ST(4,c) return c*(1.-.75*dot(p,p));`,
  ae: function (c, L) {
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
  } },

{ id: 'matrix', n: 'Mưa mã Matrix', tags: ['glitch', 'hud', 'bg'], c: ['#08c24a', '#d6ffe0'], D: 5, nat: false,
  d: 'Cột ký tự xanh rơi xuống, đầu cột sáng trắng.',
  ln: 'Vệt sáng trôi xuống bằng Offset Turbulence nên cần crossfade. Ký tự đổi theo bước thời gian.',
  st: [['Text layer', 'Lưới ký tự sinh bằng expression'], ['Fractal Noise (Multiply)', 'Block, cột hẹp, trôi xuống'], ['Tritone + Glow', 'Xanh lá, đầu sáng']],
  g: `vec2 g=p*vec2(30.,17.)/sc;vec2 id=floor(g),f=fract(g);float s=floor(t*sp*3.+h(id)*9.);vec2 b=floor(f*vec2(6.,7.));float on=step(.48,h(b+id*11.+floor(h(id+s)*40.)*5.))*step(.5,b.x)*step(b.x,4.5)*step(.5,b.y);ST(1,on)
float v=0.;for(int i=0;i<2;i++){float k=float(i);float spd=.35+.5*h(vec2(id.x,k+4.));float y=id.y/17.*sc*.6+t*sp*spd+h(vec2(id.x,k))*7.;float a=fract(y);float w=step(1.-.8*am,h(vec2(id.x+k*50.,floor(y))));v=max(v,w*pow(1.-a,2.6));}ST(2,on*v) return tri(v*.95)*on+c1*.22*v*v;`,
  ae: function (c, L) {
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
  } },

{ id: 'hud', n: 'Vòng HUD', tags: ['hud', 'energy'], c: ['#1fb6d6', '#e8fdff'], D: 6, nat: true,
  d: 'Các vòng đo kiểu giao diện phi thuyền, quay ngược chiều nhau.',
  ln: 'Mỗi vòng quay một số vòng nguyên khác nhau, sau D giây tất cả cùng về góc 0.',
  st: [['Shape Layer: vòng nét đứt', 'Stroke Dashes'], ['Shape Layer: cung tròn', 'Trim Paths'], ['Rotation expression', 'time × 360 × số vòng / D'], ['Glow', 'Nhẹ']],
  g: `vec2 a=pol(p/sc);float r=a.y,q=uS>2.5?turn(1.):0.,v=0.;float A1=fract(a.x+q),A2=fract(a.x-q),A3=fract(a.x+q*2.),A4=fract(a.x-q*3.);
#define RG(R0,W) smoothstep(W,W-.003,abs(r-R0))
v+=RG(.42,.012)*step(.5,fract(A1*72.))*.7;v+=RG(.385,.004)*.6;ST(1,v)
v+=RG(.34,.02)*step(A2,.28);v+=RG(.34,.02)*step(.5,A2)*step(A2,.62)*.6;v+=RG(.28,.006)*step(A3,.7);v+=RG(.235,.016)*step(.35,fract(A4*12.))*.5;v+=RG(.18,.004)*.8;v+=RG(.15,.01)*step(A3,.2);v+=RG(.02,.02)*(.5+.5*sin(turn(4.)*2.*PI));
v+=(smoothstep(.003,.001,abs(p.x))+smoothstep(.003,.001,abs(p.y)))*step(.05,r)*step(r,.12)*.8;ST(2,v) ST(3,v) return tri(min(v,1.)*.85*min(am,1.2))+c1*.05*am*exp(-abs(r-.34)*14.);`,
  ae: function (c, L) {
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
  } },

{ id: 'synth', n: 'Lưới synthwave', tags: ['bg', 'hud'], c: ['#ff2fa0', '#ffd34d'], D: 4, nat: true, full: true,
  d: 'Sàn lưới neon chạy về phía người xem, mặt trời sọc phía sau. Phong cách thập niên 80.',
  ln: 'Lưới trượt đúng một số ô nguyên trong D giây. Ô mới nằm đè đúng chỗ ô cũ nên không thấy nối.',
  st: [['Grid', 'Lưới phẳng'], ['Layer 3D xoay X', 'Nằm xuống thành sàn, Anchor trượt theo ô'], ['Mặt trời', 'Elip + Gradient Ramp + Venetian Blinds'], ['Glow + ramp chân trời', 'Sương sáng ở đường chân trời']],
  g: `vec2 f=abs(fract(p*8./sc)-.5);ST(1,c1*smoothstep(.46,.49,max(f.x,f.y))) float y=-p.y-.02;vec3 c=mix(vec3(.05,.01,.12),vec3(.17,.02,.2),smoothstep(.5,-.05,p.y));
if(y>0.){float z=.12/(y+.004);vec2 g=vec2(p.x*z*9./sc,z*3.4/sc+turn(3.));vec2 e=abs(fract(g)-.5);float w=.012+.03*z*.35;float l=max(smoothstep(.5-w*1.6,.5,e.x),smoothstep(.5-w*2.2,.5,e.y));c=vec3(.05,.01,.1)+c1*l*exp(-z*.16)*am*1.2;}ST(2,c)
if(y<=0.){vec2 q=p-vec2(0.,.13);float d=length(q);float cut=step(.0,q.y+.02)+step(.38+.4*(-q.y)/.24*1.2,fract(q.y*24.));if(d<.24*1.)c=mix(c,mix(c1,c2,smoothstep(-.2,.2,q.y)),clamp(cut,0.,1.));if(uS>3.5)c+=c1*.22*exp(-max(d-.24,0.)*9.)*step(.24,d);}
if(uS>3.5)c+=c1*.5*exp(-abs(y)*34.);return c;`,
  ae: function (c, L) {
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
  } },

/* ================= ANIME ================= */
{ id: 'speed', n: 'Vệt tốc độ', tags: ['anime', 'trans'], c: ['#ffffff', '#ffffff'], D: 1, nat: true,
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
  g: `vec3 q=tx(p/sc);ST(1,c2*q.r) vec3 c=c2*q.r+c1*q.g*1.1*(1.-.6*q.r);ST(2,c) c+=c1*q.b*1.5*am;ST(3,c) float s=stp(15.);float f=h(vec2(s,4.))<.16?.25+.3*h(vec2(s,6.)):1.;return c*f*(.94+.06*h(vec2(s,8.)));`,
  ae: function (c, L) {
    var u = L.u, t, st = L.step(15);
    FX.solid(c, "Nen den");
    t = FX.text(c, L.text, 250 * u * L.sc, L.c2);
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 18 * u, "Glow Intensity": 1.6, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(t, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 110 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.tr(t, { op: FX.x("seedRandom(" + st + "+" + (L.seed * 60) + ",true); random()<0.16?random(25,55):random(94,100)") });
  } },

{ id: 'firetext', n: 'Chữ bốc cháy', tags: ['text', 'fire'], c: ['#ff4d00', '#fff1b0'], D: 3, nat: false, txt: true,
  d: 'Lửa liếm lên từ nét chữ, lòng chữ vẫn đọc được.',
  ln: 'Lửa trôi lên nên cần crossfade, giống hiệu ứng Lửa cháy.',
  st: [['Text layer', 'Chữ trắng làm nguồn lửa'], ['Directional Blur', 'Kéo chữ theo chiều dọc'], ['Turbulent Displace', 'Offset trôi lên: xé thành lưỡi lửa'], ['Tritone + Glow', 'Lên màu lửa'], ['Text phía trên', 'Chữ sắc nét để đọc']],
  g: `vec2 q=p/sc;float b=tx(q).r;ST(1,b) float z=ev(3.);float v=0.;vec2 o=vec2(0.);if(uS>2.5)o=vec2(fbm(vec2(q.x*7.,q.y*5.-t*sp*2.6),z)-.5,fbm(vec2(q.x*9.+9.,q.y*4.-t*sp*2.9),z)-.5)*vec2(.12,.3)*am;for(int i=0;i<12;i++){float f=float(i)/11.;vec2 w=q+o*(f+.15)-vec2(0.,f*.24*am);v+=(tx(w).r*.55+tx(w).g*.45)*(1.-f)*.21;}ST(2,v) ST(3,v) vec3 c=tri(v*1.05)*1.1+c1*tx(q).b*.35;ST(4,c) return mix(c,c2*.35+c1*.12*(1.+v),b*.88);`,
  ae: function (c, L) {
    var u = L.u, t, a, i, sz = 250 * u * L.sc;
    FX.solid(c, "Nen den");
    for (i = 0; i < 2; i++) {
      t = FX.text(c, L.text, sz, [1, 1, 1]); t.name = "Nguon lua " + (i + 1); FX.tr(t, { pos: [L.cx, L.cy - 50 * u * i] }); FX.blend(t, "SCREEN");
      FX.add(t, "ADBE Motion Blur", { "Direction": 0, "Blur Length": (45 + 35 * i) * u * L.am });
      FX.add(t, "ADBE Turbulent Displace", FX.cycle({ "Displacement": 1, "Amount": (70 + 40 * i) * L.am, "Size": (45 + 25 * i) * u, "Complexity": 3, "Offset (Turbulence)": FX.x("[" + L.cx + "," + L.cy + "-time*" + (560 * u * L.sp) + "]") }, L, 3));
    }
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 45 * u, 1);
    t = FX.text(c, L.text, sz, [L.c1[0] * 0.3, L.c1[1] * 0.2, L.c1[2] * 0.2]); t.name = "Chu doc duoc"; FX.tr(t, { op: 80 });
  } },

{ id: 'wavetext', n: 'Chữ lượn sóng', tags: ['text'], c: ['#ff5f6d', '#ffc371'], D: 3, nat: true, alpha: true, txt: true,
  d: 'Chữ uốn lượn như lá cờ, tô gradient hai màu.',
  ln: 'Wave Speed của Wave Warp là số sóng đi qua mỗi giây: đặt bằng số nguyên / D thì sau D giây sóng về đúng chỗ cũ.',
  st: [['Text + Gradient Ramp', 'Hai màu'], ['Wave Warp (Sine)', 'Wave Speed = số vòng nguyên / D'], ['Drop Shadow', 'Tách khỏi nền']],
  g: `vec2 q=p/sc;if(uS>1.5)q.y+=.055*am*sin(q.x*6.5-turn(2.)*2.*PI);float a=tx(q).r;vec3 c=mix(c1,c2,smoothstep(-.6,.6,p.x))*a;A=a;ST(1,c) ST(2,c) float s=tx(q+vec2(-.012,.016)).g*.55;A=max(a,s*(1.-a));return c;`,
  ae: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 250 * u * L.sc, [1, 1, 1]);
    FX.ramp(t, [L.w * 0.15, L.cy], L.c1, [L.w * 0.85, L.cy], L.c2);
    FX.add(t, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 60 * u * L.am, "Wave Width": 1040 * u * L.sc, "Direction": 90, "Wave Speed": L.turn(2) });
    FX.add(t, "ADBE Drop Shadow", { "Opacity": 140, "Direction": 145, "Distance": 14 * u, "Softness": 30 * u });
  } },

/* ================= NỀN ================= */
{ id: 'gradflow', n: 'Gradient chảy', tags: ['bg'], c: ['#5b3df5', '#ff7a59'], D: 8, nat: true, full: true,
  d: 'Nền chuyển màu mềm, chảy chậm. Dùng cho video quảng cáo, giao diện, bìa.',
  ln: 'Bốn điểm màu đi theo quỹ đạo tròn khép kín, displace có cycle.',
  st: [['4-Color Gradient', 'Hai màu chính và hai màu pha'], ['Point expression', 'Mỗi điểm đi một vòng tròn'], ['Motion Tile + Turbulent Displace', 'Tile 200% Mirror Edges chống hở mép, rồi Amount 70, Size 400'], ['Noise 3%', 'Chống sọc màu (banding)']],
  g: `float w=uS>1.5?turn(1.)*2.*PI:0.,z=ev(1.);vec2 q=uS>2.5?dsp(p,.55*sc,.22*am,z):p;vec3 a=c1,b=c2,m=mix(c1,c2,.5)*1.15,k=c1.brg*.55+c2*.2;
vec2 P1=vec2(-.6,.3)+.22*vec2(cos(w),sin(w)),P2=vec2(.6,.28)+.22*vec2(sin(w),cos(w)),P3=vec2(-.5,-.35)+.2*vec2(sin(w+2.),cos(w+2.)),P4=vec2(.55,-.35)+.24*vec2(cos(w+4.),sin(w+4.));
float d1=1./(.05+dot(q-P1,q-P1)*3.),d2=1./(.05+dot(q-P2,q-P2)*3.),d3=1./(.05+dot(q-P3,q-P3)*3.),d4=1./(.05+dot(q-P4,q-P4)*3.);vec3 c=(a*d1+b*d2+k*d3+m*d4)/(d1+d2+d3+d4);ST(1,c) ST(2,c) ST(3,c) return c+(h(gl_FragCoord.xy)-.5)*.03;`,
  ae: function (c, L) {
    var s = FX.solid(c, "Gradient"), w = 2 * Math.PI * L.turn(1), a = L.c1, b = L.c2, r = 230 * L.u;
    function pt(x, y, o, f) { return FX.x("w=time*" + (w * f) + "+" + o + "; [" + (L.w * x) + "+Math.cos(w)*" + r + "," + (L.h * y) + "+Math.sin(w)*" + r + "]"); }
    FX.add(s, "ADBE 4ColorGradient", { "Point 1": pt(0.17, 0.2, 0, 1), "Color 1": a, "Point 2": pt(0.84, 0.22, 1.5, -1), "Color 2": b, "Point 3": pt(0.22, 0.85, 2, 1), "Color 3": [a[2] * 0.55 + b[0] * 0.2, a[0] * 0.55 + b[1] * 0.2, a[1] * 0.55 + b[2] * 0.2], "Point 4": pt(0.81, 0.85, 4, -1), "Color 4": [(a[0] + b[0]) * 0.55, (a[1] + b[1]) * 0.55, (a[2] + b[2]) * 0.55], "Blend": 100 });
    FX.add(s, "ADBE Tile", { "Output Width": 200, "Output Height": 200, "Mirror Edges": 1 });
    FX.displace(s, L, 70 * L.am, 400, 1, 5);
    FX.add(s, ["ADBE Noise", "ADBE Noise2"], { "Amount of Noise": 3, "ADBE Noise-0002": 0 });
    FX.tr(s, { scale: [115, 115] });
  } },

{ id: 'lava', n: 'Giọt dính (metaball)', tags: ['bg', 'shape'], c: ['#ff3d6e', '#ffc857'], D: 6, nat: true,
  d: 'Các giọt tròn hút dính vào nhau rồi tách ra như đèn lava.',
  ln: 'Mỗi giọt đi theo sin/cos với số vòng nguyên.',
  st: [['Shape Layer', '9 elip chuyển động theo sin/cos'], ['Fast Box Blur', 'Làm nhòe để các giọt chạm nhau'], ['Threshold', 'Cắt sắc lại: chỗ nhòe chồng nhau dính liền'], ['Gradient Ramp (Multiply)', 'Tô hai màu']],
  g: `float v=0.,k=0.;for(int i=0;i<9;i++){float f=float(i)+1.;float a=h(vec2(f,1.))*6.283,b=h(vec2(f,2.))*6.283,w=turn(1.)*2.*PI;float n1=1.+floor(h(vec2(f,3.))*2.),n2=1.+floor(h(vec2(f,4.))*2.);vec2 o=vec2(.52*sin(w*n1+a)*(.4+.6*h(vec2(f,7.))),.33*cos(w*n2+b));float r=(.055+.07*h(vec2(f,5.)))*sc;float d=length(p-o);k=max(k,smoothstep(r,r-.005,d));v+=exp(-d*d/(r*r)*1.1);}ST(1,k) ST(2,v*.8) float e=.38/am;v=smoothstep(e,e+.02,v);ST(3,v) return mix(c1,c2,smoothstep(-.4,.4,p.y+p.x*.25))*v;`,
  ae: function (c, L) {
    var u = L.u, i, list = [], w = 2 * Math.PI * L.turn(1), b, a, g, R = function (n) { var x = Math.sin((n + L.seed * 13.7) * 78.233) * 43758.5453; return x - Math.floor(x); }, d;
    b = FX.solid(c, "Nen den");
    for (i = 1; i <= 9; i++) {
      d = (150 + 170 * R(i)) * u * L.sc;
      list.push({ size: [d, d], fill: [1, 1, 1], pos: FX.x("w=time*" + w + "; [Math.sin(w*" + (1 + Math.floor(R(i + 20) * 2)) + "+" + (6.283 * R(i + 40)) + ")*" + (560 * u * (0.4 + 0.6 * R(i + 60))) + ",Math.cos(w*" + (1 + Math.floor(R(i + 80) * 2)) + "+" + (6.283 * R(i + 100)) + ")*" + (355 * u) + "]") });
    }
    FX.shape(c, "Cac giot", list);
    a = FX.adj(c, "Blur + Threshold"); FX.blur(a, 34 * u); FX.threshold(a, 0.43 / L.am); FX.blur(a, 1.5 * u);
    g = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.ramp(g, [L.w * 0.35, L.h * 0.9], L.c1, [L.w * 0.65, L.h * 0.1], L.c2);
  } },

{ id: 'kaleido', n: 'Kính vạn hoa', tags: ['bg', 'magic'], c: ['#d4145a', '#8ff0ff'], D: 8, nat: true, full: true,
  d: 'Hoa văn đối xứng biến đổi liên tục. Nền cho nhạc, visual sân khấu.',
  ln: 'Noise cycle Evolution, góc xoay của kính đi trọn vòng.',
  st: [['Fractal Noise', 'Swirly, Contrast cao'], ['Tritone', 'Hai màu tương phản'], ['CC Kaleida', 'Flower, Size 45, Rotation quay trọn vòng']],
  g: `float z=ev(3.);vec2 q=p/sc;ST(1,cn(fbm(q*3.,z),2.4,0.)) ST(2,tri(cn(fbm(q*3.,z),2.4,0.))) q=rot(turn(1.)*2.*PI)*q;float a=atan(q.y,q.x),r=length(q),s=PI/4.;a=abs(mod(a,s*2.)-s);q=r*vec2(cos(a),sin(a));q=abs(mod(q+.3,.6)-.3);q=dsp(q,.25,.08*am,z);float n=fbm(q*7.+4.,z),m=rdg(q*4.,z);vec3 c=tri(cn(n*.55+m*.45,3.4,-.42));return c+c1.gbr*.25*cn(m,3.,-.3);`,
  ae: function (c, L) {
    var s = FX.solid(c, "Nguon"), a;
    FX.noise(s, L, { "Fractal Type": 3, "Contrast": 200, "Brightness": -25, W: 130, H: 130 }, 3);
    FX.displace(s, L, 60 * L.am, 120, 3);
    a = FX.adj(c, "Mau + Kaleida"); FX.tritone(a, L);
    FX.add(a, "CC Kaleida", { "Center": [L.cx, L.cy], "Size": 45 * L.sc, "Mirroring": 6, "Rotation": FX.x("time*" + (360 * L.turn(1))) });
  } },

{ id: 'voronoi', n: 'Tế bào pha lê', tags: ['bg', 'energy', 'shape'], c: ['#0b6e6e', '#c9fff0'], D: 6, nat: true,
  d: 'Mạng ô đa giác co giãn. Dùng cho nền công nghệ, khiên năng lượng, da bò sát.',
  ln: 'Cell Pattern có sẵn Cycle Evolution.',
  st: [['Cell Pattern', 'Crystals, Evolution cycle'], ['Viền ô', 'Static Plates + Find Edges'], ['Tritone', 'Hai màu'], ['Glow', 'Viền sáng']],
  g: `float e;float n=revs(1.);float d=vor(p/sc*6.,T*(cyc>.5?n:n+.37),e);ST(1,1.-d) float l=smoothstep(.09,.0,e)*am;float v=(1.-d)*.38+l;ST(2,v) vec3 c=tri(v);ST(3,c) return c+c2*.12*smoothstep(.35,0.,e);`,
  ae: function (c, L) {
    var s = FX.solid(c, "O pha le"), a;
    FX.add(s, "ADBE Cell Pattern", FX.cycle({ "Cell Pattern": 2, "ADBE Cell Pattern-0003": 90, "Size": 95 * L.sc * L.u, "Disperse": 1 }, L, 1));
    s = FX.blend(FX.solid(c, "Vien o"), "ADD");
    FX.add(s, "ADBE Cell Pattern", FX.cycle({ "Cell Pattern": 3, "ADBE Cell Pattern-0003": 100, "Size": 95 * L.sc * L.u, "Disperse": 1 }, L, 1));
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.tr(s, { op: Math.min(100, 85 * L.am) });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 60, 22 * L.u, 0.8);
  } },

{ id: 'contour', n: 'Đường đồng mức', tags: ['bg', 'hud', 'shape'], c: ['#d9763f', '#ffe2c2'], D: 8, nat: true,
  d: 'Đường viền như bản đồ địa hình, biến dạng chậm. Nền tối giản cho chữ.',
  ln: 'Noise cycle Evolution, đường viền bám theo noise nên tự loop.',
  st: [['Fractal Noise', 'Complexity 1, rất mềm'], ['Posterize', '10 mức: chia noise thành các bậc độ cao'], ['Find Edges + Threshold', 'Lấy ranh giới các bậc thành nét'], ['Ramp (Multiply)', 'Màu nét']],
  g: `float z=ev(1.);float n=fbm3(p/sc*1.5,z);ST(1,n) float k=n*14.*am;ST(2,abs(fract(k*.5)*2.-1.)) float w=.055*14.*.5;float f=abs(fract(k)-.5);
vec2 e=vec2(.003,0.);float gx=fbm3((p+e.xy)/sc*1.5,z)-n,gy=fbm3((p+e.yx)/sc*1.5,z)-n;float g=length(vec2(gx,gy))/.003*14.*am;float v=smoothstep(.0045*g,.0015*g,.5-f);ST(3,v) float maj=step(.5,mod(floor(k+.5),5.))<.5?1.:.55;return tri(v*maj);`,
  ae: function (c, L) {
    var s = FX.solid(c, "Dai do cao"), a;
    FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 4, "Contrast": 100, "Brightness": 0, "Complexity": 1, W: 480, H: 480 }, 1);
    FX.add(s, "ADBE Posterize", { "Level": Math.max(3, Math.round(10 * L.am)) });
    FX.add(s, "ADBE Find Edges", { "Invert": 1 }); FX.blur(s, 1.2 * L.u); FX.threshold(s, 0.03); FX.blur(s, 0.7 * L.u);
    a = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.ramp(a, [0, L.h], L.c1, [L.w, 0], L.c2);
  } },

{ id: 'halftone', n: 'Chấm halftone', tags: ['bg', 'shape', 'anime'], c: ['#ff4d4d', '#ffd23f'], D: 5, nat: true,
  d: 'Lưới chấm to nhỏ theo sóng, kiểu in báo và pop-art.',
  ln: 'Lưới chấm đứng yên, sóng noise bên dưới có cycle.',
  st: [['Fractal Noise', 'Sóng sáng tối mềm, Opacity 50%'], ['CC Ball Action + Blur', 'Lưới bi trắng, làm mờ mép'], ['Threshold', 'Cắt tổng hai lớp: chỗ noise tối thì chấm nhỏ']],
  g: `float z=ev(2.);float n=fbm3(p/sc*1.6,z);float v=cn(n,2.3,.03*am);ST(1,tri(v)) vec2 g=rot(.0)*p*30./sc;vec2 id=floor(g),f=fract(g)-.5;vec2 cp=(id+.5)*sc/30.;float m=cn(fbm3(cp/sc*1.6,z),2.4,.06*am);float d=length(f);ST(2,tri(m)*smoothstep(.46,.4,d)) float r=.52*sqrt(m);return mix(c1,c2,m)*smoothstep(r,r-.09,d)*step(.02,m);`,
  ae: function (c, L) {
    var k = 36 * L.u * L.sc, s = FX.solid(c, "Luoi cham", [1, 1, 1]), n, m, p = { "Fractal Type": 1, "Brightness": 3 * L.am, "Complexity": 2, W: 420, H: 420 };
    FX.add(s, "CC Ball Action", { "Grid Spacing": Math.max(1, Math.round(k / 2.4)), "Ball Size": 45, "Shading": 0, "Scatter": 0 }); FX.blur(s, k * 0.22);
    FX.tr(s, { scale: [106, 106] });
    n = FX.solid(c, "Song"); p["Contrast"] = 130; FX.noise(n, L, p, 2); FX.tr(n, { op: 50 });
    FX.threshold(FX.adj(c, "Cat thanh cham"), 0.5);
    m = FX.blend(FX.solid(c, "To mau"), "MULTIPLY"); FX.noise(m, L, p, 2);
    FX.add(m, "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2 });
  } },

{ id: 'tunnel', n: 'Đường hầm', tags: ['bg', 'energy', 'hud'], c: ['#00a2ff', '#e0f7ff'], D: 3, nat: true,
  d: 'Lưới hình ống lao về phía người xem.',
  ln: 'Lưới trượt đúng số ô nguyên trong D giây trước khi bị uốn tròn.',
  st: [['Grid', 'Anchor trượt theo ô'], ['Polar Coordinates', 'Uốn thành vòng đồng tâm và tia'], ['CC Lens', 'Tạo cảm giác phối cảnh'], ['Ramp tròn + Glow', 'Tâm tối, mép sáng']],
  g: `vec2 f=abs(fract(vec2(p.x*9.,p.y*9.-turn(4.)))-.5);ST(1,c1*smoothstep(.45,.49,max(f.x,f.y))) vec2 a=pol(p);float r=a.y/sc;f=abs(fract(vec2(a.x*20.,r*9.-turn(4.)))-.5);ST(2,c1*smoothstep(.45,.49,max(f.x,f.y))) float z=.32/(r+.02);vec2 g=vec2(a.x*20.,z*2.2+turn(4.));f=abs(fract(g)-.5);float l=max(smoothstep(.44,.5,f.x),smoothstep(.42-.02*z,.5,f.y));vec3 c=mix(c1,c2,l*smoothstep(.2,.9,r))*l;ST(3,c) float fl=step(.8,h(vec2(floor(a.x*20.),mod(floor(z*2.2+turn(4.)),revs(4.)))));return (c+c1*fl*.35*am)*smoothstep(.02,.45,r);`,
  ae: function (c, L) {
    var u = L.u, d = Math.ceil(Math.sqrt(L.w * L.w + L.h * L.h)), cell = d / 20, s = FX.solid(c, "Luoi ong", [0, 0, 0], d, d), m, a, ch = cell * L.sc;
    FX.add(s, "ADBE Grid", { "Size From": 3, "Width": cell, "Height": ch, "Border": 6 * u, "Color": L.c1, "Anchor": FX.x("[0,(time*" + (ch * L.turn(4)) + ")%" + ch + "]") });
    FX.polar(s, false);
    FX.add(s, "CC Lens", { "Center": [d / 2, d / 2], "Size": 130, "Convergence": -45 });
    FX.solid(c, "Nen den").moveToEnd();
    m = FX.blend(FX.solid(c, "Tam toi"), "MULTIPLY"); FX.ramp(m, [L.cx, L.cy], [0, 0, 0], [L.cx + 520 * u, L.cy], [1, 1, 1], true);
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 35 * u, "Glow Intensity": 1.4 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
  } },

{ id: 'sunburst', n: 'Tia quạt quay', tags: ['bg', 'anime', 'shape'], c: ['#ff9d1c', '#ffe08a'], D: 5, nat: true, full: true,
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
{ id: 'ink', n: 'Mực loang', tags: ['trans', 'magic'], c: ['#ffffff', '#ffffff'], D: 4, nat: true, matte: true,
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
  } },

{ id: 'blocks', n: 'Vỡ khối pixel', tags: ['trans', 'glitch'], c: ['#ffffff', '#ffffff'], D: 3, nat: true, matte: true,
  d: 'Từng ô vuông bật lên ngẫu nhiên cho tới khi phủ kín. Matte chuyển cảnh kiểu công nghệ.',
  ln: 'Độ phủ đi 0 → 100 → 0 theo cos. Chọn "Không loop" để lấy một chiều.',
  st: [['Fractal Noise', 'Noise Type Block'], ['Ramp (Add)', 'Quét từ trái sang phải'], ['Mosaic', 'Ép thành ô vuông lớn'], ['Threshold', 'Level chạy theo thời gian']],
  g: `vec2 g=floor(p*14./sc);float n=ns(p*14./sc,1.);ST(1,n) ST(2,n*.55+.5*(.5-p.x/1.78)) vec2 q=(g+.5)*sc/14.;float v=h(g)*.5*am+.62*(.5-q.x/1.78);ST(3,v) float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);return c1*step(mix(1.13*max(am,1.),-.03,k),v);`,
  ae: function (c, L) {
    var s = FX.solid(c, "Noise"), m, a, n = 14 / L.sc, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 110 * L.am, "Brightness": -28, "Uniform Scaling": 1, "Scale": 40 * L.sc * L.u, "Random Seed": L.seed });
    m = FX.blend(FX.solid(c, "Quet ngang"), "ADD"); FX.ramp(m, [0, L.cy], [0.55, 0.55, 0.55], [L.w, L.cy], [0, 0, 0]);
    a = FX.adj(c, "O vuong + Threshold"); FX.add(a, "ADBE Mosaic", { "Horizontal Blocks": Math.round(n * L.w / L.h), "Vertical Blocks": Math.round(n), "Sharp Colors": 1 });
    FX.threshold(a, "linear(" + k + ",0,1,1,0)");
    FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c1 });
  } },

{ id: 'blinds', n: 'Lá chớp chéo', tags: ['trans', 'shape', 'anime'], c: ['#ffffff', '#ffffff'], D: 2, nat: true, matte: true,
  d: 'Các dải chéo mở dần rồi khép lại. Chuyển cảnh gọn, nhịp nhanh.',
  ln: 'Độ mở đi 0 → 100 → 0 theo cos. Chọn "Không loop" để lấy một chiều.',
  st: [['Solid trắng', 'Mảng phủ kín'], ['Venetian Blinds', 'Direction 30°, Completion theo expression']],
  g: `ST(1,1.) float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float x=fract((p.x*.86+p.y*.5)*6./sc);float e=.01*am;return c1*(k>=.999?1.:smoothstep(k+e*.1,k-e,x)*step(.001,k));`,
  ae: function (c, L) {
    var s = FX.solid(c, "Dai cheo", L.c1), k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)";
    FX.add(s, "ADBE Venetian Blinds", { "Transition Completion": FX.x("100-100*" + k), "Direction": 30, "Width": 180 * L.u * L.sc, "Feather": 2 * L.am * L.u });
    FX.solid(c, "Nen den").moveToEnd();
  } }
);

/* Tag: màu lấy theo nhãn layer của After Effects */
var TAGS = [
  ['fire', 'Lửa & khói', '#e4574c'], ['weather', 'Thời tiết & nước', '#7fb7e6'], ['energy', 'Năng lượng', '#5f7ff0'], ['magic', 'Phép thuật', '#a673e0'],
  ['light', 'Ánh sáng', '#e8d44d'], ['particle', 'Hạt', '#e5a26a'], ['glitch', 'Glitch', '#e07fb8'], ['hud', 'HUD & công nghệ', '#58c4c4'],
  ['text', 'Chữ', '#c9cdd4'], ['anime', 'Anime', '#ee8a3c'], ['shape', 'Hình khối', '#a9cfa4'], ['bg', 'Nền', '#8f7a66'], ['trans', 'Chuyển cảnh', '#4fae5a']
];

/* Công thức trộn sẵn: [id, blend, opacity, scale, x, y, ghi đè] */
var RECIPES = [
  { n: 'Cổng ma thuật', d: 'Tia nền làm quầng, cổng xoáy làm hình chính, điện viền mép, tàn lửa cho sống động.', D: 4, l: [['vortex', 'ADD', 45, 60, 0, 0, { c1: '#8a2a00', c2: '#ff9a3c' }], ['portal', 'ADD', 100, 100, 0, 0], ['ering', 'ADD', 70, 98, 0, 0, { c1: '#ff7a18', c2: '#fff0c8' }], ['embers', 'ADD', 90, 100, 0, 0]] },
  { n: 'Va chạm năng lượng', d: 'Vệt tốc độ dồn mắt vào tâm, sóng nổ ra, cầu plasma làm lõi, sét chớp đè lên.', D: 2, l: [['speed', 'ADD', 28, 100, 0, 0], ['shock', 'ADD', 100, 110, 0, 0], ['orb', 'ADD', 100, 55, 0, 0, { c1: '#2f7bff', c2: '#eafcff' }], ['lightning', 'SCREEN', 80, 100, 0, 0]] },
  { n: 'Trại lửa đêm tuyết', d: 'Lửa nhỏ ở dưới, khói bốc phía sau, tàn lửa và tuyết phủ trước.', D: 6, l: [['smoke', 'SCREEN', 55, 100, 0, .12], ['fire', 'ADD', 100, 62, 0, -.19], ['embers', 'ADD', 90, 100, 0, 0], ['snow', 'SCREEN', 70, 100, 0, 0]] },
  { n: 'Biển neon mưa đêm', d: 'Sương làm sâu nền, bokeh giả đèn phố, chữ neon ở giữa, mưa phủ trên cùng.', D: 3, l: [['fog', 'SCREEN', 50, 100, 0, 0, { c1: '#2b2350', c2: '#8f7ad0' }], ['bokeh', 'ADD', 55, 100, 0, 0, { c1: '#ff2e88', c2: '#37c8ff' }], ['neon', 'ADD', 100, 90, 0, 0], ['rain', 'SCREEN', 60, 100, 0, 0]] },
  { n: 'Quét mục tiêu', d: 'Đường hầm làm nền mờ, HUD ở giữa, lóe sáng lướt ngang, chữ glitch đè lên.', D: 6, l: [['contour', 'SCREEN', 35, 100, 0, 0, { c1: '#0c6f86', c2: '#7feaff' }], ['hud', 'ADD', 100, 100, 0, 0], ['flare', 'ADD', 70, 100, 0, 0], ['glitch', 'SCREEN', 100, 34, 0, 0]] },
  { n: 'Thần thánh giáng lâm', d: 'Tia nắng rọi, hào quang ôm người, bokeh vàng bay quanh.', D: 6, l: [['godrays', 'ADD', 85, 100, 0, 0], ['aura', 'ADD', 100, 95, 0, -.02], ['bokeh', 'SCREEN', 40, 100, 0, 0, { c1: '#ffb84d', c2: '#fff3cf' }]] }
];
