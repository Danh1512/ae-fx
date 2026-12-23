/* Đợt 4: nhóm dành riêng cho game slot */

FXS.push(
/* ================= VÀNG & THẮNG LỚN ================= */
{ id: 'coinrain', n: 'Mưa xu vàng', tags: ['coin', 'win'], c: ['#d98a14', '#fff0a6'], D: 4, nat: true, alpha: true,
  d: 'Xu vàng rơi kín màn hình, mỗi đồng tự lật và loé sáng. Dùng cho Big Win, Mega Win.',
  ln: 'Mỗi đồng xu rơi và lật số lượt nguyên trong một chu kỳ nên khép tuyệt đối.',
  st: [['Shape Layer', 'Một đồng xu: mép dày, vành, mặt, hoạ tiết'], ['Position expression', 'Rơi bằng phép chia dư, xu to rơi nhanh hơn'], ['Scale X expression', 'cos theo thời gian làm xu lật'], ['Nhân nhiều layer', 'Mỗi layer một cỡ, một pha']],
  g: `vec3 c=vec3(0.);A=0.;for(int i=0;i<34;i++){float f=float(i)+1.;float z=f/34.,S=mix(.028,.075,z*z)*sc;float k=1.+floor(z*2.99);float u=uS>.5&&uS<1.5?h(vec2(f,3.)):fract(turn(1.)*k+h(vec2(f,3.)));vec2 o=vec2((h(vec2(f,1.))-.5)*1.85,.6-1.2*u);vec2 v=(p-o)/S;if(dot(v,v)<1.6){float a=f+(uS>.5&&uS<2.5?0.:6.2832*u*(1.+floor(h(vec2(f,6.))*3.)));float W;vec3 K;v=rot((h(vec2(f,9.))-.5)*1.4)*v;COIN(v,a,W,K)c=mix(c,K*mix(.55,1.,z),W);A=max(A,W);}}ST(3,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, z, S, H, s;
    for (i = 1; i <= 34; i++) {
      z = i / 34; S = 2 * (0.028 + 0.047 * z * z) * k * L.sc; H = FX.u(L, 1 + Math.floor(z * 2.99), L.rnd(i));
      s = FX.shape(c, "Xu " + i, FX.coin(S, "(" + i + "+u*6.28319*" + (1 + Math.floor(L.rnd(i + 90) * 3)) + ")", H, L.c1, L.c2, i));
      FX.tr(s, { pos: FX.x(H + "[" + (L.cx + (L.rnd(i + 40) - 0.5) * 1.05 * L.w) + "," + L.cy + "+(u*1.2-0.6)*" + k + "]"), rot: (L.rnd(i + 140) - 0.5) * 80 });
    }
  } },

{ id: 'coinburst', n: 'Xu phun trào', tags: ['coin', 'win'], c: ['#d98a14', '#fff0a6'], D: 2.5, nat: true, alpha: true, hit: true,
  d: 'Một chùm xu bắn lên từ dưới rồi rơi xuống theo trọng lực. Đặt sau bảng số tiền thắng.',
  ln: 'Bắn một lần, mọi đồng xu rơi khỏi khung trước frame cuối.',
  st: [['Shape Layer', 'Một đồng xu'], ['Position expression', 'v·t − ½·g·t²: bay lên rồi rơi'], ['Scale X expression', 'Lật liên tục'], ['Nhân 36 layer', 'Lệch thời điểm bắn và hướng bắn']],
  g: `vec3 c=vec3(0.);A=0.;for(int i=0;i<36;i++){float f=float(i)+1.;float S=(.026+.034*h(vec2(f,2.)))*sc;float u=(t/D*2.5-h(vec2(f,5.))*.35)*(.8+.2*sp);if(u<0.)continue;vec2 V=vec2((h(vec2(f,1.))-.5)*1.5*am,1.35+.75*h(vec2(f,7.)));vec2 o=vec2(V.x*u,-.58+V.y*u-1.15*u*u);vec2 v=(p-o)/S;if(dot(v,v)<1.6){float W;vec3 K;v=rot(f)*v;float a=f+(uS>.5&&uS<2.5?0.:u*(5.+7.*h(vec2(f,8.))));COIN(v,a,W,K)c=mix(c,K,W);A=max(A,W);}}ST(3,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, S, H, s;
    for (i = 1; i <= 36; i++) {
      S = 2 * (0.026 + 0.034 * L.rnd(i)) * k * L.sc; H = "u=Math.max(0,(time*" + (2.5 / L.D) + "-" + (L.rnd(i + 30) * 0.35) + ")*" + (0.8 + 0.2 * L.sp) + "); ";
      s = FX.shape(c, "Xu " + i, FX.coin(S, "(" + i + "+u*" + (5 + 7 * L.rnd(i + 60)) + ")", H, L.c1, L.c2, i));
      FX.tr(s, { pos: FX.x(H + "[" + L.cx + "+" + ((L.rnd(i + 90) - 0.5) * 1.5 * L.am * k) + "*u," + L.cy + "+(0.58-" + (1.35 + 0.75 * L.rnd(i + 120)) + "*u+1.15*u*u)*" + k + "]"), rot: i * 57 });
    }
  } },

{ id: 'winburst', n: 'Symbol trúng thưởng', tags: ['win', 'light', 'frame'], c: ['#ff9a1f', '#fff3c4'], D: 1.6, nat: true, hit: true,
  d: 'Loé sáng sau symbol vừa trúng: chớp trắng, tia nở xoay, vòng sáng và tia lửa bắn ra. Đặt dưới layer symbol.',
  ln: 'Nổ một nhịp rồi tắt hẳn, lặp lại thành nhịp nhấp nháy của symbol trúng.',
  st: [['Tia nở', 'Ngôi sao nhiều cánh mờ dần ra ngoài, xoay nhẹ'], ['Vòng sáng', 'Ellipse nở nhanh rồi chậm, nét mỏng dần'], ['Tia lửa', '22 nét ngắn bay ra'], ['Chớp tâm + Glow', 'Sáng nhất ở vài frame đầu']],
  g: `float u=clamp(T*(.7+.3*sp)*1.15,0.,1.),e=1.-pow(1.-u,3.),r=length(p)/sc,a=atan(p.y,p.x),v=0.;vec3 c=vec3(0.);float R0=.1+.4*e,fd=pow(1.-u,1.5);
float s=a*7./PI+u*1.2,ry=pow(abs(cos(s*PI*.5)),5.)*.7+pow(abs(cos((s*1.5+.7)*PI)),9.)*.45;v=ry*smoothstep(R0*1.25,.05,r)*fd*1.1*am;c+=tri(min(v,1.));ST(1,c)
float w=.004+.035*(1.-u);v=smoothstep(w,0.,abs(r-R0))*fd;c+=c2*v+c1*exp(-abs(r-R0)*22.)*fd*.6;ST(2,c)
for(int i=0;i<22;i++){float f=float(i)+1.,b=6.2832*(f+h(vec2(f,2.))*.8)/22.,g=e*(.32+.34*h(vec2(f,3.)))*(.7+.3*am);vec2 d=vec2(cos(b),sin(b)),q=p/sc;float l=dot(q,d),x=abs(q.x*d.y-q.y*d.x);float n=.12*(1.-u)+.01;v=smoothstep(.009*(1.-u*.6),.001,x)*smoothstep(g-n,g,l)*smoothstep(g+.004,g,l)*smoothstep(1.,.75,u);c+=mix(c1,c2,.75)*v;}ST(3,c)
return c+c2*exp(-r*r*(30.+300.*u))*pow(1.-u,4.)*1.6+c1*exp(-r*5.)*fd*.5;`,
  ae: function (c, L) {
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
  } },

{ id: 'trail', n: 'Vệt bay về ô tiền thắng', tags: ['win', 'coin', 'light', 'magic'], c: ['#ffae1a', '#fff6cf'], D: 1.5, nat: true, hit: true,
  d: 'Đốm sáng kéo đuôi bay theo đường cong từ symbol tới ô tiền thắng, rắc bụi vàng phía sau và loé lên khi tới nơi.',
  ln: 'Bay một lượt rồi tắt. Muốn nhiều vệt thì nhân layer và lệch thời gian.',
  st: [['Đường cong', 'Path trong Shape Layer, sửa điểm đầu và điểm cuối theo bố cục của bạn'], ['Trim Paths', 'End chạy trước, Start đuổi theo thành cái đuôi'], ['Bụi vàng', 'Hạt nhỏ rơi lại dọc đường bay'], ['Đầu sáng + Glow', 'Chấm sáng ở đầu, loé khi tới đích']],
  g: `vec2 a=vec2(-.62,-.3)*sc,b=vec2(-.25,.5)*sc,d=vec2(.62,.3)*sc,q;float u=clamp(T*1.35*(.7+.3*sp),0.,1.),H=u*u*(3.-2.*u),tl=clamp((T*1.35*(.7+.3*sp)-.28)*1.15,0.,1.);tl=tl*tl*(3.-2.*tl);vec3 c=vec3(0.);
float v=0.,g=0.;for(int i=0;i<40;i++){float f=float(i)/39.,s=mix(tl,H,f);q=mix(mix(a,b,s),mix(b,d,s),s);float l=length(p-q);if(uS>.5&&uS<1.5){s=f;q=mix(mix(a,b,s),mix(b,d,s),s);v=max(v,smoothstep(.02,.012,length(p-q)));}else{float w=.004+.015*f*sc;v=max(v,smoothstep(w,w*.3,l)*f);g+=exp(-l*(46.-22.*f))*f*.045;}}
ST(1,vec3(v)) float on=smoothstep(.995,.94,tl);c=(c2*v+c1*g*1.6*am)*max(on,0.);ST(2,c)
for(int i=0;i<30;i++){float f=float(i)+1.,s=f/31.;float k=(H-s)*2.4;if(k>0.&&k<1.){q=mix(mix(a,b,s),mix(b,d,s),s)+(vec2(h(vec2(f,1.)),h(vec2(f,2.)))-.5)*.16*sqrt(k)*am-vec2(0.,.09*k*k);float l=length(p-q),r=.0045*(1.-k)*(.6+h(vec2(f,3.)));c+=mix(c1,c2,.6)*(smoothstep(r+.002,r*.4,l)+.25*exp(-l*170.))*(.5+.5*sin(k*30.+f));}}ST(3,c)
q=mix(mix(a,b,H),mix(b,d,H),H);float l=length(p-q),fl=smoothstep(.96,1.,H)*(1.-tl);vec2 x=abs(p-q);c+=c2*(exp(-l*l*3800.)*1.4+exp(-l*30.)*.5)*step(tl,.97)+(c2*exp(-l*13.)+c1*exp(-l*6.)+c2*exp(-min(x.x,x.y)*150.)*exp(-l*9.))*fl*1.1*am;return c;`,
  ae: function (c, L) {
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
  } },

/* ================= KHUNG SYMBOL ================= */
{ id: 'frame', n: 'Khung sáng chạy viền', tags: ['frame', 'light', 'energy'], c: ['#ffa31a', '#fff4c9'], D: 2, nat: true,
  d: 'Hai đốm sáng kéo đuôi rượt nhau quanh khung bo góc. Đặt lên ô symbol trúng, wild, nút Spin.',
  ln: 'Đốm sáng đi đúng số vòng nguyên quanh khung nên khép tuyệt đối.',
  st: [['Khung bo góc', 'Rounded Rectangle, chỉ có nét'], ['Trim Paths', 'Offset chạy một vòng, chỉ chừa một đoạn'], ['Nhiều nét chồng nhau', 'Nét ngắn dần tạo cái đuôi nhạt dần'], ['Glow', 'Lên quầng sáng']],
  g: `vec2 B=vec2(.36,.36)*sc,q=p;float r=.07*sc,x,s;BOX(q,B,r,x)PERI(q,B,s)x=abs(x);float b=smoothstep(.006,.002,x);ST(1,vec3(b)) float w=turn(1.),v=0.,g=0.,h2=0.;for(int i=0;i<2;i++){float a=fract(w+float(i)*.5-s),m=pow(clamp(1.-a/.34,0.,1.),1.6),k=.0035+.006*m;v+=smoothstep(k+.002,k*.4,x)*m;
for(int j=0;j<22;j++){float f=(float(j)+.5)/22.;vec2 o;PPT(w+float(i)*.5-f*f*.34,B,r,o)float l=length(p-o),e=pow(1.-f*f,1.6)*f;g+=e*(.34*exp(-l*l*900.)+.11*exp(-l*13.));if(j==0)h2+=exp(-l*l*6000.)+.35*exp(-l*34.);}}
ST(3,vec3(v)) return c1*b*.3+c2*(v+h2)+c1*g*am+c1*.05*exp(-x*30.);`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, l = [], i, j, s, off = FX.x("time*" + (360 * L.turn(1)));
    for (j = 0; j < 2; j++) { for (i = 0; i < 7; i++) { l.push({ rect: true, size: [0.72 * k, 0.72 * k], round: 0.07 * k, stroke: i > 4 ? L.c2 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], width: (0.007 + 0.0018 * i) * k, cap: 2, trim: [50 * j + 4.6 * i, 50 * j + 34, off], op: 14 + 12 * i }); } }
    FX.shape(c, "Khung mo", [{ rect: true, size: [0.72 * k, 0.72 * k], round: 0.07 * k, stroke: L.c1, width: 0.009 * k, op: 32 }]);
    s = FX.shape(c, "Dom sang chay", l); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 35, 26 * L.u, 1 * L.am); FX.glow(s, 45, 90 * L.u, 0.7 * L.am);
  } },

{ id: 'firebox', n: 'Khung lửa', tags: ['frame', 'fire', 'win'], c: ['#ff4d0a', '#ffe79a'], D: 3, nat: false,
  d: 'Lửa liếm quanh khung bo góc, ngọn bốc lên trên. Dùng cho symbol trúng hoặc cả cột reel đang nóng.',
  ln: 'Lửa trôi lên mãi nên không tự khép. Echo cho lửa đều nhất, Crossfade cũng ổn.',
  st: [['Khung nét', 'Rounded Rectangle, làm mờ nhẹ'], ['Turbulent Displace', 'Offset chạy lên, kéo nét thành ngọn lửa'], ['Fractal Noise (Multiply)', 'Khoét lửa thành từng lưỡi'], ['Tritone + Glow', 'Lên màu lửa']],
  g: `float z=ev(3.);p.y+=.045*sc;vec2 B=vec2(.3,.3)*sc,q=p;float r=.05*sc,x,s;BOX(q,B,r,x)ST(1,vec3(smoothstep(.02,.0,abs(x)))) vec2 f=p/sc-vec2(0.,t*sp*.6);vec2 w=vec2(fbm3(f*5.,z),fbm3(f*5.+7.,z))-.5;float n=fbm(vec2(f.x*7.,f.y*2.6)+w*1.2,z),m=fbm(vec2(f.x*15.,f.y*6.)+w*2.5+5.,z);
float v=0.,e,H=.21*am*sc;for(int i=0;i<18;i++){float a=float(i)/17.;q=p-vec2((w.x*.13+(m-.5)*.05)*a*sc,H*a);BOX(q,B,r,x)e=smoothstep(.026*sc,0.,abs(x)+(m-.5)*.012*sc);v=max(v,e*smoothstep(a*.62+.12,a*.62+.42,n*1.25+.12*(1.-a))*pow(1.-a*.8,1.15));}ST(2,vec3(v))
v*=.3+1.05*cn(m,2.4,.0)+.25*n;ST(3,vec3(v)) BOX(p,B,r,x)x=abs(x);return tri(min(v*.98,1.))*1.15+c1*exp(-x*13.)*(.14+.35*n)*am+c2*smoothstep(.007,.001,x)*(.25+.6*m);`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, up = function (v) { return FX.x("[" + L.cx + "," + L.cy + "-time*" + (v * u * L.sp) + "]"); }, i, s, e, a, box = function (n, w) { return FX.shape(c, n, [{ rect: true, size: [0.6 * k, 0.6 * k], round: 0.05 * k, pos: [0, 0.045 * k], stroke: [1, 1, 1], width: w * k }]); };
    for (i = 0; i < 4; i++) {
      s = box("Luoi lua " + (i + 1), 0.05 - 0.009 * i); FX.blur(s, 9 * u); FX.tr(s, { pos: [L.cx, L.cy - 0.034 * k * i * L.am], op: 100 - 20 * i });
      e = FX.displace(s, L, (30 + 22 * i) * L.am, 42 + 14 * i, 3); if (e) { FX.set(e.property("Offset (Turbulence)"), up(594), "Offset"); } FX.blend(s, "LIGHTEN");
    }
    s = FX.blend(FX.solid(c, "Noise khoet lua"), "MULTIPLY"); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 210, "Brightness": 32, W: 55, H: 110, "Offset Turbulence": up(594) }, 3);
    s = box("Vien nong", 0.008); FX.tr(s, { op: 70 }); FX.blend(s, "ADD");
    FX.solid(c, "Nen den").moveToEnd();
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 45, 50 * u, 0.9 * L.am);
  } },

{ id: 'bulbs', n: 'Bóng đèn chạy viền', tags: ['frame', 'light', 'win'], c: ['#ff8a00', '#fff2b8'], D: 2, nat: true,
  d: 'Hàng bóng đèn quanh khung sáng đuổi nhau kiểu bảng hiệu casino. Đặt quanh bảng Jackpot, Big Win.',
  ln: 'Cứ 3 bóng một nhịp. Số nhịp trong một chu kỳ là số nguyên nên khép tuyệt đối.',
  st: [['60 ellipse trên khung', 'Đặt cách đều, bóng tắt màu tối'], ['Opacity expression', 'Cứ 3 bóng sáng 1, dời đi từng nhịp'], ['Glow', 'Quầng sáng quanh bóng đang bật']],
  g: `float g=.072*sc,R0=.0155*sc,b=0.,o=0.,gl=0.,hi=0.;vec2 B=vec2(9.,6.)*g,q;float w=turn(2.)*3.;for(int i=0;i<60;i++){float f=float(i);PPT((f+.001)/60.,B,0.,q)float r=length(p-q),k=mod(f-w,3.),e=smoothstep(0.,.15,k)*smoothstep(1.25,.85,k),d=smoothstep(R0+.002,R0-.002,r);b+=d;o+=d*e;hi+=d*smoothstep(R0,0.,length(p-q+vec2(.005,-.005)*sc));gl+=e*(exp(-r*42.)*.75+exp(-r*17.)*.2);}
ST(1,c1*b*.4) vec3 c=c1*b*(.22+.2*hi)+mix(c1,c2,.55+.45*hi)*o*1.1;ST(2,c) return c+c1*gl*am;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, g = 0.072 * k, X = 9, Y = 6, i, x, y, P = [], a = [], b = [], s;
    for (x = -X; x < X; x++) { P.push([x, -Y]); } for (y = -Y; y < Y; y++) { P.push([X, y]); } for (x = X; x > -X; x--) { P.push([x, Y]); } for (y = Y; y > -Y; y--) { P.push([-X, y]); }
    for (i = 0; i < P.length; i++) {
      a.push({ size: [0.031 * k, 0.031 * k], pos: [P[i][0] * g, P[i][1] * g], fill: [L.c1[0] * 0.28, L.c1[1] * 0.28, L.c1[2] * 0.28] });
      b.push({ size: [0.031 * k, 0.031 * k], pos: [P[i][0] * g, P[i][1] * g], fill: L.c2, stroke: L.c1, width: 0.004 * k, op: FX.x("k=(((" + i + "-time*" + (3 * L.turn(2)) + ")%3)+3)%3; k<0.85?ease(k,0,0.15,0,100):ease(k,0.85,1.25,100,0)") });
    }
    FX.shape(c, "Bong tat", a); s = FX.shape(c, "Bong sang", b); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 40, 22 * L.u, 1 * L.am); FX.glow(s, 45, 75 * L.u, 0.6 * L.am);
  } },

{ id: 'reelspin', n: 'Reel quay mờ tốc độ', tags: ['frame', 'win'], c: ['#e8a21c', '#c8262e'], D: 1, nat: true, alpha: true,
  d: 'Ba cột symbol quay nhoè theo chiều dọc. Thay symbol mẫu trong comp "Dai symbol" bằng symbol của game là dùng được.',
  ln: 'Mỗi cột cuộn đúng số vòng dải symbol nên nối tuyệt đối, có thể cho quay bao lâu tuỳ ý.',
  st: [['Dải symbol', 'Một comp dọc xếp 6 symbol'], ['Offset', 'Shift Center To cuộn dải theo expression, tự nối đầu đuôi'], ['Directional Blur', 'Nhoè dọc theo tốc độ quay'], ['Ramp (Multiply)', 'Tối trên dưới cho ra dáng trống quay']],
  g: `float W0=.4*sc,H0=.92*sc,cw=W0*.96;float x=p.x/W0+1.5,C0=floor(x);A=0.;if(C0<0.||C0>2.||abs(p.y)>H0*.5)return vec3(0.);float lx=(fract(x)-.5)*W0;if(abs(lx)>cw*.5)return vec3(0.);A=1.;vec3 c=vec3(0.);float H1=.31*sc;float dir=uS>.5&&uS<1.5?0.:turn(1.)*(1.+C0);float bl=uS>.5&&uS<2.5?0.:.2*am;
for(int i=0;i<26;i++){float y=p.y/H1+dir*6.+(float(i)/25.-.5)*bl*2.+C0*2.+.5;float k=floor(y),id=mod(k,6.);vec2 q=vec2(lx/H1,fract(y)-.5);float d=length(q),s;if(id<1.)s=d-.33;else if(id<2.)s=abs(q.x)*1.15+abs(q.y)-.38;else if(id<3.)s=max(abs(q.x),abs(q.y))-.28;else if(id<4.)s=max(abs(q.x)*.87+q.y*.5,-q.y)-.2;else if(id<5.)s=d-.3+.07*cos(atan(q.y,q.x)*5.);else s=min(abs(q.x),abs(q.y))*1.6+d*.55-.21;
vec3 a=id<1.?c1:id<2.?c2:id<3.?c1*.45+vec3(.05,.2,.5):id<4.?mix(c1,vec3(1.),.45):id<5.?c2.gbr+vec3(.1,.35,.1):mix(c2,c1,.4);a=mix(a*.55,mix(a,vec3(1.),.3),clamp(q.y+.6,0.,1.));vec3 b=mix(vec3(.10,.07,.16),vec3(.17,.12,.26),.5+q.x);c+=mix(b,mix(vec3(1.,.95,.8),a,smoothstep(-.02,-.05,s)),smoothstep(.02,-.01,s))/26.;}
ST(3,c) float g=clamp(1.-pow(abs(p.y)/(H0*.5),2.6),0.,1.);return c*(.12+.95*g);`,
  ae: function (c, L) {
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
  } },

{ id: 'saberframe', n: 'Khung Saber chạy viền', tags: ['plug', 'frame', 'energy'], need: 'Saber', alt: 'frame', c: ['#ff6a14', '#ffd36b'], D: 3, nat: false,
  d: 'Hai luồng Saber chạy quanh khung symbol, mép rung như lửa điện. Mẫu chuẩn để dùng kiểu loop Saber.',
  ln: 'Mask Evolution quay tròn vòng nên đầu nối đuôi, còn nhiễu của Saber thì hòa hai đầu. Kiểu loop Saber làm cả hai việc này.',
  st: [['Mask bo góc + Saber', 'Core Type: Layer Masks'], ['Start / End Offset', 'Mỗi luồng chỉ dài gần nửa khung, đuôi nhọn'], ['Mask Evolution', 'time × 360 × số vòng ÷ D'], ['Glow Distortion', 'Quầng rung như lửa, phần này cần hòa hai đầu']],
  g: `float z=t*2.6*sp;vec2 B=vec2(.36,.36)*sc,q=p;float x,s,r=.07*sc;PERI(q,B,s)float w=uS>.5&&uS<2.5?0.:turn(1.),J=uS>.5&&uS<3.5?0.:1.,L1=uS>.5&&uS<1.5?1.:0.;vec2 nn=vec2(fbm3(p*11./sc+vec2(0.,-t*sp*.5),z),fbm3(p*11./sc+vec2(7.,-t*sp*.5),z))-.5;q=p+nn*.045*J*am;BOX(q,B,r,x)x=abs(x);vec3 c=vec3(0.);float fl=mix(1.,.45+1.5*fbm(p*8./sc-vec2(0.,t*sp*.6),z),J);
for(int i=0;i<2;i++){float a=fract(w+float(i)*.5-s),m=max(L1,smoothstep(.0,.012,a)*pow(clamp(1.-a/.46,0.,1.),.9)),g=0.;vec3 k=i==0?c1:c2;for(int j=0;j<24;j++){float f=(float(j)+.5)/24.;vec2 o;PPT(w+float(i)*.5-f*.46,B,r,o)float l=length(q-o);g+=(1.-f)*(.42*exp(-l*l*1500.)+.075*exp(-l*13.));}c+=vec3(smoothstep(.0065*m+.001,.0015*m,x))*step(.004,m)+k*g*fl*am;}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, h = 0.36 * k, r = 0.07 * k, b = r * 0.5523, i, s, m, x = L.cx, y = L.cy;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber khung " + (i + 1)); m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
      m.property("ADBE Mask Shape").setValue(FX.path([[x - h + r, y - h, -b, 0, 0, 0], [x + h - r, y - h, 0, 0, b, 0], [x + h, y - h + r, 0, -b, 0, 0], [x + h, y + h - r, 0, 0, 0, b], [x + h - r, y + h, b, 0, 0, 0], [x - h + r, y + h, 0, 0, -b, 0], [x - h, y + h - r, 0, b, 0, 0], [x - h, y - h + r, 0, 0, 0, -b]]));
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 2, "0003": i ? L.c2 : L.c1, "0004": 45 * L.am, "0005": 3.4 * u, "0111": 0, "0008": 100, "0010": 0, "0011": 54, "0119": FX.x("time*" + (360 * L.turn(1)) + "+" + (180 * i)), "0018": 22 * L.am, "0094": 45 * L.sc, "1094": 22 * L.sc * u, "1085": Math.min(5, 1.1 * L.sp), "0085": Math.min(5, 1.1 * L.sp), "0120": L.seed + 9 * i }); FX.blend(s, "ADD");
    }
  } }
);
