/* Đợt 5: chữ thắng và các khoảnh khắc của máy slot */

FXS.push(
{ id: 'wintext', n: 'Chữ thắng đập xuống', tags: ['win', 'text', 'light'], c: ['#e0620c', '#ffe27a'], D: 3, nat: true, alpha: true, txt: true, hit: true, gold: 'logo', say: 'BIG WIN',
  d: 'Chữ vàng khối nổi phóng từ ngoài vào, đập xuống rung màn hình, toé lửa, loé trắng rồi có vệt sáng quét qua. Dùng cho Big Win, Mega Win, Free Spin.',
  ln: 'Chữ thu nhỏ biến mất ở cuối chu kỳ, frame đầu và frame cuối đều trống. Muốn giữ chữ lại thì đặt freeze ở khoảng giữa.',
  st: [['Chữ vàng', 'Bốn lớp chữ: viền tối, vành vàng, rãnh tối, mặt chữ. Ramp + Bevel Alpha'], ['Scale expression', 'Từ 320% đập về 100%, nảy tắt dần, cuối chu kỳ thu về 0'], ['Light sweep', 'Vệt trắng quét qua lúc chữ đứng yên'], ['Loé, vòng xung, tia lửa', 'Bật đúng lúc chữ chạm, tắt trong nửa giây']],
  g: `float a=t*(.6+.4*sp),k=a-.2,z=D-t,s=k<0.?mix(3.2,1.,(a/.2)*(a/.2)):1.+.13*exp(-k*7.)*sin(k*30.+1.6)*am+.012*sin(k*5.)*step(0.,k);s*=z<.25?max(.001,z/.25*(1.+1.6*(1.-z/.25))):1.;if(uS>.5&&uS<1.5){s=1.;k=1.;a=1.;}float dk=k<0.?0.:exp(-k*9.)*am;
vec2 e=p/sc,q=(e-vec2(sin(k*71.),cos(k*57.))*.016*dk)/s;float op=clamp(a/.12,0.,1.);float A0=tx(q).r*op;vec3 c=pic(q)*op;A=A0;ST(2,c)
float H=min(uIh,.32),x=mix(-1.,1.,clamp((t/D-.36)/.3,0.,1.))*(uTi.y*.5+H*.92);c=mix(c,mix(c2,vec3(1.),.85),swp(q,x,H)*op);ST(3,c)
if(k>=0.){c=mix(c,vec3(1.)*A0,exp(-k*11.));vec3 g=(c1*tx(q).b*.55+c2*tx(q).g*.35)*(1.-A0)*(exp(-k*3.)*1.6+.16*step(.25,z))*am;
vec2 v=e*vec2(1.,1.55);float r=length(v),R0=.25+.95*(1.-exp(-k*5.)),f=exp(-k*5.5);g+=(c2*smoothstep(.05*f+.004,0.,abs(r-R0))+c1*exp(-abs(r-R0)*14.)*.5)*f*(1.-A0);
for(int i=0;i<30;i++){float n=float(i)+1.,b=6.2832*(n+h(vec2(n,2.))*.8)/30.,l=(.45+.5*h(vec2(n,3.)))*(1.-exp(-k*5.))*(.6+.4*am);vec2 d=vec2(cos(b),sin(b)*.62),o=vec2(d.x*uTi.y*.42,d.y*uIh*.5)+d*l-vec2(0.,.35*k*k);d=normalize(d*exp(-k*5.)*3.-vec2(0.,.7*k));vec2 w=e-o;float y=dot(w,d),x1=abs(w.x*d.y-w.y*d.x);g+=mix(c1,c2,.7)*smoothstep(.0065,.001,x1)*smoothstep(-.06,0.,y)*smoothstep(.006,0.,y)*clamp(1.4-k*1.7,0.,1.);}c+=g;}return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, G = FX.comp("Logo", L, L.dur), B = FX.logo(G, L.text, 394 * L.u * L.sc, L), W = FX.comp("Logo + vet sang", L, L.dur), a = W.layers.add(G), H = Math.min(B.h, 0.32 * k), X = B.w / 2 + 0.92 * H, s, m, i, b, g, l = [],
      U = "a=time*" + (0.6 + 0.4 * L.sp) + "; k=a-0.2; z=" + L.D + "-time; ", S = U + "s=k<0?3.2-2.2*Math.pow(a/0.2,2):1+" + (0.13 * L.am) + "*Math.exp(-k*7)*Math.sin(k*30+1.6)+0.012*Math.sin(k*5); if(z<0.25){s*=Math.max(0.001,z/0.25*(1+1.6*(1-z/0.25)))}; ",
      P = FX.x(U + "d=k<0?0:Math.exp(-k*9)*" + (0.016 * L.am * k) + "; [" + L.cx + "+Math.sin(k*71)*d," + L.cy + "-Math.cos(k*57)*d]"), Z = FX.x(S + "[s*100,s*100]"), C = [(3 * L.c1[0] + 7 * L.c2[0]) / 10, (3 * L.c1[1] + 7 * L.c2[1]) / 10, (3 * L.c1[2] + 7 * L.c2[2]) / 10];
    FX.sweep(W, a, L, H, "u=clamp((time/" + L.D + "-0.36)/0.3,0,1); [(u*2-1)*" + X + ",0]", [0.85 + 0.15 * L.c2[0], 0.85 + 0.15 * L.c2[1], 0.85 + 0.15 * L.c2[2]]);
    for (i = 0; i < 2; i++) {
      s = FX.shape(c, i ? "Vong xung" : "Quang vong xung", [{ size: FX.x(U + "r=k<0?0:(0.25+0.95*(1-Math.exp(-k*5)))*" + (2 * k) + "; [r,r/1.55]"), stroke: i ? C : L.c1, width: FX.x(U + "k<0?0:" + ((i ? 0.022 : 0.09) * k) + "*Math.exp(-k*5.5)+" + ((i ? 3 : 10) * L.u)) }]);
      FX.blur(s, (i ? 3 : 34) * L.u); FX.tr(s, { op: FX.x(U + "k<0?0:" + Math.min(100, i ? 100 : 100 * L.am) + "*Math.exp(-k*" + (i ? 5.5 : 4) + ")") }); FX.blend(s, "ADD");
    }
    for (i = 1; i <= 30; i++) {
      b = 2 * Math.PI * (i + L.rnd(i) * 0.8) / 30; g = (0.45 + 0.5 * L.rnd(i + 40)) * (0.6 + 0.4 * L.am) * k;
      l.push({ rect: true, size: [0.055 * k, 0.009 * k], round: 9, fill: C, pos: FX.x(U + "k=Math.max(0,k); e=1-Math.exp(-k*5); [" + (Math.cos(b) * B.w * 0.42) + "+e*" + (g * Math.cos(b)) + "," + (-Math.sin(b) * 0.62 * B.h * 0.5) + "-e*" + (g * Math.sin(b) * 0.62) + "+" + (0.35 * k) + "*k*k]"),
        rot: FX.x(U + "k=Math.max(0,k); f=Math.exp(-k*5)*3; radiansToDegrees(Math.atan2(" + (-Math.sin(b) * 0.62) + "*f+0.7*k," + Math.cos(b) + "*f))") });
    }
    s = FX.shape(c, "Tia lua", l); FX.tr(s, { op: FX.x(U + "k<0?0:100*clamp(1.4-k*1.7,0,1)") }); FX.glow(s, 40, 30 * L.u, 0.8 * L.am);
    s = c.layers.add(G); s.name = "Quang sau chu"; FX.add(s, "ADBE Fill", { "Color": L.c1 }); FX.blur(s, 34 * L.u); FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "k<0?0:Math.min(100," + (100 * L.am) + "*(Math.exp(-k*3)+0.18))") });
    s = c.layers.add(W); s.name = "Chu"; FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "100*clamp(a/0.12,0,1)") });
    s = c.layers.add(G); s.name = "Loe trang"; FX.add(s, "ADBE Fill", { "Color": [1, 1, 1] }); FX.tr(s, { pos: P, scale: Z, op: FX.x(U + "k<0?0:100*Math.exp(-k*11)") });
  } },

{ id: 'anticip', n: 'Reel hồi hộp', tags: ['frame', 'energy', 'light', 'win'], c: ['#ff5a1f', '#ffe48a'], D: 2, nat: true,
  d: 'Cột reel cuối chờ scatter: khung phập phồng như nhịp tim, vệt sáng phóng dọc lên và hai đốm chạy dọc mép. Đặt đè lên cột reel đang quay.',
  ln: 'Vệt sáng, đốm chạy và nhịp phập phồng đều có số lượt nguyên trong chu kỳ.',
  st: [['Khung cột', 'Rounded Rectangle cao, sáng theo nhịp tim'], ['Vệt sáng dọc', '40 nét mảnh bay lên, sáng ở hai mép và mờ dần vào giữa'], ['Đốm chạy mép', 'Hai mép trái phải, mỗi bên ba đốm'], ['Glow', 'Quầng tràn ra ngoài cột']],
  g: `vec2 B=vec2(.17,.44)*sc;float x,n=revs(4.)*2.,w=fract(T*(cyc>.5?n:n+.37)),hb=exp(-w*5.)+.6*exp(-fract(w+.75)*6.)*step(.25,w);BOX(p,B,.03*sc,x)float in0=smoothstep(.003,-.003,x),d=abs(x);vec3 c=c2*smoothstep(.0075*sc,.003*sc,d)*(.55+.45*hb)+c1*(exp(-d*30./sc)*.55+exp(-d*8./sc)*.28)*(.45+.8*hb)*am;ST(1,c)
float v=0.;for(int i=0;i<40;i++){float f=float(i)+1.,a=h(vec2(f,1.))*2.-1.;a=sign(a)*(1.-pow(abs(a),2.)*.9);float k=1.+floor(h(vec2(f,3.))*3.),u=fract(turn(4.)*k+h(vec2(f,5.))),l=.05+.13*h(vec2(f,7.));vec2 o=vec2(a*.155,mix(-.62,.62,u))*sc;vec2 q=abs(p-o);v+=smoothstep(.0035*sc,.0005,q.x)*smoothstep(l*sc,0.,q.y)*(.3+.7*abs(a));}c+=mix(c1,c2,.6)*v*in0*am;c+=c1*in0*(.07+.12*hb)*(.4+.6*pow(abs(p.x)/B.x,2.));ST(2,c)
for(int i=0;i<6;i++){float f=float(i),s=mod(f,2.)<.5?-1.:1.,u=fract(turn(4.)+floor(f/2.)/3.);vec2 o=vec2(s*B.x,mix(-1.,1.,u)*B.y*.94),q=p-o;float l=length(q),e=sin(u*PI);c+=e*(c2*exp(-l*l*5000.)*1.5+c2*exp(-abs(q.x)*160.)*smoothstep(-.2*sc,0.,q.y)*step(q.y,0.)*.9+c1*exp(-l*22.)*.6);}return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, n = 2 * L.revs(4) + (L.loop === "native" ? 0 : 0.37), U = "w=(time*" + (n / L.D) + ")%1; h=Math.exp(-w*5)+(w>0.25?0.6*Math.exp(-((w+0.75)%1)*6):0); ", i, a, l = [], s, H, m, e, C = [(6 * L.c1[0] + 4 * L.c2[0]) / 10, (6 * L.c1[1] + 4 * L.c2[1]) / 10, (6 * L.c1[2] + 4 * L.c2[2]) / 10], halo = function (n, w, b, o) { var q = FX.shape(c, n, [{ rect: true, size: [0.34 * k, 0.88 * k], round: 0.03 * k, stroke: L.c1, width: w * k }]); FX.blur(q, b * L.u); FX.tr(q, { op: FX.x(U + "Math.min(100," + (o * L.am) + "*(0.45+0.8*h))") }); FX.blend(q, "ADD"); }, box = { rect: true, size: [0.34 * k, 0.88 * k], round: 0.03 * k };
    s = FX.solid(c, "Sang trong cot", L.c1, 0.34 * k, 0.88 * k); FX.tr(s, { op: FX.x(U + "7+12*h") });
    for (i = 1; i <= 40; i++) {
      a = L.rnd(i) * 2 - 1; a = (a < 0 ? -1 : 1) * (1 - a * a * 0.9); H = FX.u(L, L.revs(4) / L.revs(1) * (1 + Math.floor(L.rnd(i + 50) * 3)), L.rnd(i + 100)); m = (0.05 + 0.13 * L.rnd(i + 150)) * k;
      l.push({ size: [0.0055 * k, 2 * m], fill: C, pos: FX.x(H + "[" + (a * 0.155 * k) + ",(0.62-1.24*u)*" + k + "]"), op: 30 + 70 * Math.abs(a) });
    }
    s = FX.shape(c, "Vet sang doc", l); FX.blur(s, 5 * L.u, 3); FX.tr(s, { op: Math.min(100, 85 * L.am) }); FX.blend(s, "ADD");
    m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path([[-0.17 * k, -0.44 * k], [0.17 * k, -0.44 * k], [0.17 * k, 0.44 * k], [-0.17 * k, 0.44 * k]]));
    halo("Quang rong", 0.12, 90, 45); halo("Quang sat vien", 0.04, 22, 85); box.stroke = [(L.c1[0] + 3 * L.c2[0]) / 4, (L.c1[1] + 3 * L.c2[1]) / 4, (L.c1[2] + 3 * L.c2[2]) / 4]; box.width = 0.01 * k; s = FX.shape(c, "Khung cot", [box]); FX.tr(s, { op: FX.x(U + "Math.min(100,55+45*h)") }); FX.blend(s, "ADD");
    for (i = 0, l = []; i < 6; i++) {
      H = FX.u(L, L.revs(4) / L.revs(1), Math.floor(i / 2) / 3); a = (i % 2 ? 1 : -1) * 0.17 * k; e = FX.x(H + "100*Math.sin(u*Math.PI)");
      l.push({ size: [0.03 * k, 0.03 * k], fill: L.c2, pos: FX.x(H + "[" + a + ",(1-2*u)*" + (0.4136 * k) + "]"), op: e }); l.push({ size: [0.012 * k, 0.24 * k], fill: C, pos: FX.x(H + "[" + a + ",(1-2*u)*" + (0.4136 * k) + "+" + (0.08 * k) + "]"), op: FX.x(H + "60*Math.pow(Math.sin(u*Math.PI),2)") });
    }
    s = FX.shape(c, "Dom chay mep", l); FX.glow(s, 35, 30 * L.u, 0.8 * L.am); FX.blend(s, "ADD");
  } },

{ id: 'pillar', n: 'Cột sáng triệu hồi', tags: ['magic', 'light', 'win'], c: ['#ff9d1e', '#fff4c2'], D: 3, nat: true,
  d: 'Cột sáng dựng từ mặt đất, vòng sáng bay lên theo cột, bụi vàng cuốn theo. Đặt sau Wild, Scatter hoặc nhân vật khi kích hoạt bonus.',
  ln: 'Vòng, vệt và bụi đều bay lên số lượt nguyên trong một chu kỳ.',
  st: [['Cột sáng', 'Solid có Ramp, mép mềm bằng blur ngang'], ['Vòng bay lên', 'Bốn ellipse dẹt nở ra khi lên cao và mờ dần'], ['Vệt và bụi', 'Nét mảnh bay nhanh, hạt bay chậm lượn nhẹ'], ['Loé chân cột + Glow', 'Ellipse sáng sát mặt đất']],
  g: `vec2 q=p/sc-vec2(0.,-.34);float w=.13+.045*q.y,x=abs(q.x)/w,up=smoothstep(-.015,.03,q.y),fa=pow(clamp(1.-q.y/.86,0.,1.),1.3),pu=.88+.12*sin(turn(4.)*6.2832);float b=(exp(-x*x*2.2)*.42+exp(-pow(abs(x-.93)*7.,2.))*.5+exp(-x*x*22.)*.4)*up*fa;vec3 c=tri(b*pu*1.15)*am+c1*exp(-x*1.4)*.16*up*fa*am;ST(1,c)
for(int i=0;i<4;i++){float u=fract(turn(2.)+float(i)/4.),W=.12+.17*sqrt(u),e=pow(sin(u*PI),.8)*(1.-u*.5);vec2 o=vec2(q.x,(q.y-u*.66)*4.6);float d=abs(length(o)-W),fr=.35+.65*smoothstep(.02,-.05,q.y-u*.66);c+=(c2*smoothstep(.02,.004,d)+c1*exp(-d*24.)*.55)*e*fr;}ST(2,c)
for(int i=0;i<44;i++){float f=float(i)+1.,z=h(vec2(f,1.)),ln=step(26.,f),k=1.+floor(h(vec2(f,2.))*2.99)+ln,u=fract(turn(1.)*k+h(vec2(f,3.)));vec2 o=vec2((z-.5)*mix(.5,.24,ln)*(1.+.35*u)+.02*sin(u*12.566+f)*(1.-ln),u*mix(.8,.95,ln)),v=q-o;float e=sin(u*PI),r=.0035+.005*h(vec2(f,4.));c+=ln>.5?mix(c1,c2,.7)*smoothstep(.003,.0005,abs(v.x))*smoothstep(.09,0.,abs(v.y))*e*.8:c2*(smoothstep(r,r*.3,length(v))+.3*exp(-length(v)*110.))*e*(.55+.45*sin(u*40.+f));}ST(3,c)
vec2 g=q*vec2(1.,4.4);float l=length(g);return c+(c2*exp(-l*l*55.)*1.1+c1*exp(-l*6.5)*.75+c2*smoothstep(.016,.003,abs(l-.25))*.7)*pu*am;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, y = L.cy + 0.34 * k, i, s, l = [], H, r, z, PU = "0.88+0.12*Math.sin(time*" + (6.28319 * L.turn(4)) + ")", C = [(3 * L.c1[0] + 7 * L.c2[0]) / 10, (3 * L.c1[1] + 7 * L.c2[1]) / 10, (3 * L.c1[2] + 7 * L.c2[2]) / 10],
      beam = function (n, w1, w2, col, bl, op, o) { o = L.cx + (o || 0) * k; var q = FX.solid(c, n, col), m = q.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path([[o - w1 * k, y], [o + w1 * k, y], [o + w2 * k, y - 0.88 * k], [o - w2 * k, y - 0.88 * k]])); FX.ramp(q, [L.cx, y - 0.02 * k], col, [L.cx, y - 0.82 * k], [0, 0, 0]); FX.blur(q, bl * k, 2); FX.tr(q, { op: FX.x(Math.min(100, op * L.am) + "*(" + PU + ")") }); FX.blend(q, "ADD"); };
    beam("Cot rong", 0.13, 0.17, L.c1, 0.03, 38); beam("Vach trai", 0.016, 0.02, L.c1, 0.014, 60, -0.12); beam("Vach phai", 0.016, 0.02, L.c1, 0.014, 60, 0.12); beam("Loi sang", 0.022, 0.03, C, 0.016, 62);
    for (i = 0; i < 4; i++) {
      H = FX.u(L, L.revs(2) / L.revs(1), i / 4);
      l.push({ size: FX.x(H + "w=" + (2 * k) + "*(0.12+0.17*Math.sqrt(u)); [w,w/4.6]"), stroke: C, width: 0.011 * k, pos: FX.x(H + "[0," + (0.34 * k) + "-u*" + (0.66 * k) + "]"), op: FX.x(H + "80*Math.pow(Math.sin(u*Math.PI),0.8)*(1-u*0.5)") });
    }
    FX.blend(FX.shape(c, "Vong bay len", l), "ADD");
    for (i = 1, l = []; i <= 44; i++) {
      z = L.rnd(i) - 0.5; r = i >= 26; H = FX.u(L, 1 + Math.floor(L.rnd(i + 50) * 2.99) + (r ? 1 : 0), L.rnd(i + 100)); s = (0.007 + 0.01 * L.rnd(i + 150)) * k;
      l.push({ size: r ? [0.005 * k, 0.15 * k] : [s, s], fill: r ? C : L.c2, pos: FX.x(H + "[" + (z * (r ? 0.24 : 0.5) * k) + "*(1+0.35*u)" + (r ? "" : "+" + (0.02 * k) + "*Math.sin(u*12.566+" + i + ")") + "," + (0.34 * k) + "-u*" + ((r ? 0.95 : 0.8) * k) + "]"), op: FX.x(H + (r ? 70 : 100) + "*Math.sin(u*Math.PI)" + (r ? "" : "*(0.55+0.45*Math.sin(u*40+" + i + "))")) });
    }
    FX.blend(FX.shape(c, "Vet va bui", l), "ADD");
    s = FX.solid(c, "Loe chan cot", L.c1); FX.ellMask(s, L.cx, y, 0.2 * k, 0.045 * k, 0.13 * k); FX.tr(s, { op: FX.x(Math.min(100, 90 * L.am) + "*(" + PU + ")") }); FX.blend(s, "ADD");
    s = FX.shape(c, "Vong chan cot", [{ size: [0.16 * k, 0.035 * k], fill: L.c2, pos: [0, 0.34 * k] }, { size: [0.5 * k, 0.5 * k / 4.4], stroke: L.c2, width: 0.007 * k, pos: [0, 0.34 * k], op: 70 }]); FX.blend(s, "ADD");
    s = FX.adj(c, "Glow"); FX.glow(s, 60, 50 * L.u, 0.45 * L.am);
  } },

{ id: 'gem', n: 'Đá quý lấp lánh', tags: ['magic', 'light', 'win'], c: ['#1450d8', '#9fe8ff'], D: 3, nat: true, alpha: true,
  d: 'Viên đá cắt giác nhìn từ trên, từng mặt đổi sáng như đang xoay dưới đèn, tia sao chớp ở góc cạnh. Dùng làm symbol hoặc icon jackpot.',
  ln: 'Độ sáng mỗi mặt chạy theo sin với số vòng nguyên nên khép tuyệt đối.',
  st: [['40 mặt cắt', 'Mỗi mặt là một path trong Shape Layer'], ['Màu theo expression', 'Mỗi mặt một pha, sáng tối như xoay dưới đèn'], ['Viền cạnh', 'Nét sáng mảnh ở gờ các mặt'], ['Sao chớp + Glow', 'Sao bốn cánh ở các góc, lần lượt loé']],
  g: `vec2 q=p/sc/.36;float a=atan(q.y,q.x),k=floor(a/.785398+.5),b=a-k*.785398,r=length(q);k=mod(k,8.);float n=r*cos(b),v=r*sin(b),ap=.92388;A=smoothstep(ap+.006,ap-.006,n);vec3 c=vec3(0.);if(r<1.05){float R1=ap*.74,R2=ap*.44,lv=n>R1?0.:n>R2?1.:2.,sd1=step(0.,v),id=k*2.+sd1+lv*16.,W=1.;float w0=lv<.5?abs(n-R1):lv<1.5?min(abs(n-R1),abs(n-R2)):abs(n-R2);
float ph=(k+sd1*.5)/8.*6.2832*(lv<.5?1.:lv<1.5?-2.:1.)+lv*2.1+h(vec2(id,4.))*1.3;float B=uS>.5&&uS<1.5?h(vec2(id,2.)):.5+.5*sin(turn(4.)*6.2832+ph);B=pow(B,1.6)*(lv<.5?.8:lv<1.5?.95:.62)+(lv>1.5?.2:.05);B+=.12*q.y;c=B<.5?mix(c1*.16,c1,clamp(B*2.,0.,1.)):mix(c1,mix(c2,vec3(1.),.35*smoothstep(.75,1.,B)),clamp(B*2.-1.,0.,1.));ST(2,c*A)
float ln=min(w0,min(abs(v),abs(abs(v)-n*.41421)*.924));if(lv<.5)ln=min(ln,abs(ap-n));c+=c2*smoothstep(.014,.002,ln)*.38;}c*=A;ST(3,c)
c+=c1*exp(-max(n-ap,0.)*9.)*.35*(1.-A)*am;for(int i=0;i<6;i++){float f=float(i),u=fract(turn(4.)+f/6.),e=pow(max(0.,1.-abs(u-.5)*5.),1.5);float g=(floor(h(vec2(f,8.))*8.)+.5)*.785398,R3=f<3.?.98:.74;vec2 o=q-vec2(cos(g),sin(g))*R3;vec2 z=abs(o);float l=length(o);c+=mix(c2,vec3(1.),.7)*e*(exp(-min(z.x,z.y)*75.)*exp(-l*5.5)+exp(-l*l*160.)+.25*exp(-l*7.))*am;}return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc * 0.36, R = [1, 0.74, 0.44, 0], ap = 0.92388, l = [], e = [], g = [], s, j, d, v, id, ph, A, Z, F, P = function (r, a) { return [r * k * Math.cos(a), -r * k * Math.sin(a)]; }, i, u, K = [0.8, 0.95, 0.62], O = [0.05, 0.05, 0.2], m = Math.PI / 8;
    for (v = 0; v < 3; v++) { for (s = 0; s < 8; s++) { for (j = 0; j < 2; j++) {
      id = s * 2 + j + v * 16; A = s * 2 * m; Z = A + (j ? m : -m);
      F = v < 2 ? [P(R[v] * ap, A), P(R[v], Z), P(R[v + 1], Z), P(R[v + 1] * ap, A)] : [P(R[2] * ap, A), P(R[2], Z), [0, 0]];
      ph = (s + j * 0.5) / 8 * 6.28319 * [1, -2, 1][v] + v * 2.1 + L.rnd(id) * 1.3; d = 0.12 * 0.7 * (R[v] + R[v + 1]) / 2 * Math.sin((A + Z) / 2);
      l.push({ path: F, fill: FX.x("b=Math.pow(0.5+0.5*Math.sin(time*" + (6.28319 * L.turn(4)) + "+" + ph + "),1.6)*" + K[v] + "+" + (O[v] + d) + "; a=[" + L.c1.join(",") + "]; z=[" + L.c2.join(",") + "]; w=0.35*linear(b,0.75,1,0,1); o=[]; for(i=0;i<3;i++){o[i]=b<0.5?a[i]*(0.16+0.84*Math.max(0,b*2)):a[i]+(z[i]+(1-z[i])*w-a[i])*Math.min(1,b*2-1)}; [o[0],o[1],o[2],1]") });
      if (v < 2) { e.push({ path: [P(R[v], Z), P(R[v + 1], Z)], open: true, stroke: L.c2, width: 0.01 * k, op: 40 }); } if (!j) { e.push({ path: [P(R[v] * ap, A), P(R[v + 1] * ap, A)], open: true, stroke: L.c2, width: 0.01 * k, op: 40 }); }
    } } }
    for (i = 0; i < 3; i++) { for (F = [], s = 0; s < 8; s++) { F.push(P(R[i], (2 * s + 1) * m)); } e.push({ path: F, stroke: L.c2, width: 0.012 * k, op: 45 }); if (!i) { u = FX.shape(c, "Quang vien da", [{ path: F, fill: L.c1 }]); FX.blur(u, 30 * L.u); FX.tr(u, { op: Math.min(100, 60 * L.am) }); } }
    FX.shape(c, "Cac mat cat", l); FX.shape(c, "Canh", e);
    for (i = 0; i < 6; i++) { s = P(i < 3 ? 0.98 : 0.74, (Math.floor(L.rnd(i + 80) * 8) * 2 + 1) * m); g.push({ star: [4, 0.42 * k, 0.022 * k], fill: [0.3 * L.c2[0] + 0.7, 0.3 * L.c2[1] + 0.7, 0.3 * L.c2[2] + 0.7], pos: s, scale: FX.x(FX.u(L, L.revs(4) / L.revs(1), i / 6) + "e=100*Math.pow(Math.max(0,1-Math.abs(u-0.5)*5),1.5); [e,e]") }); }
    s = FX.shape(c, "Sao chop", g); FX.glow(s, 30, 30 * L.u, 1.1 * L.am);
  } }
);
