/* Đợt 2, phần 2: glitch, chữ, anime, lễ hội, HUD, nền, chuyển cảnh */
FXS.push(
/* ================= CHỮ ================= */
{ id: 'chrome', n: 'Chữ kim loại', tags: ['text'], c: ['#2b6fd6', '#ffb45a'], D: 4, nat: true, alpha: true, txt: true,
  d: 'Chữ chrome kiểu thập niên 80: nửa trên phản chiếu trời, nửa dưới phản chiếu đất, có vệt sáng lướt qua.',
  ln: 'Vệt sáng lướt trọn một lượt rồi nghỉ ngoài khung chữ.',
  st: [['Text + Ramp', 'Nửa trên: màu trời tới trắng'], ['Bản sao + Linear Wipe', 'Nửa dưới: nâu đậm tới màu đất'], ['Bevel Alpha', 'Vát cạnh sáng'], ['CC Light Sweep', 'Vệt sáng lướt']],
  g: `vec2 q=p/sc;vec3 m=tx(q);float a=m.r;A=a;float y=clamp(q.y/uIh+.5,0.,1.);if(uS>2.5||uS<.5)y=clamp(y+(m.g-.6)*.16,0.,1.);vec3 sk=mix(vec3(1.),mix(c1,c1*.35,smoothstep(.75,1.,y)),smoothstep(.5,.8,y)),gr=mix(c2,mix(c2*.16,vec3(.05),.4),smoothstep(.05,.5,y));ST(1,sk*a) vec3 c=y>.5?sk:gr;ST(2,c*a) float e=1.-smoothstep(.55,.95,tx(q+vec2(.004,-.006)).g);float b=a-tx(q+vec2(-.005,.007)).r;c=mix(c,vec3(1.),clamp(b,0.,1.)*.85);c*=1.-.55*clamp(a-tx(q+vec2(.005,-.007)).r,0.,1.);ST(3,c*a) float x=q.x+q.y*.45-mix(-1.4,1.4,fract(turn(1.)));c+=exp(-x*x*220.)*.9*am;return min(c,1.2)*a;`,
  ae: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, h = FX.pic ? L.ph / 2 : s * 0.37, n = FX.comp("Chu hai nua", L, c.duration), t = FX.text(n, L.text, s, [1, 1, 1]), b, l, d = [L.c2[0] * 0.13 + 0.02, L.c2[1] * 0.13 + 0.02, L.c2[2] * 0.13 + 0.02];
    t.name = "Nua troi"; FX.ramp(t, [L.cx, L.cy], [1, 1, 1], [L.cx, L.cy - h], [L.c1[0] * 0.6, L.c1[1] * 0.6, L.c1[2] * 0.6]);
    b = FX.text(n, L.text, s, [1, 1, 1]); b.name = "Nua dat"; FX.ramp(b, [L.cx, L.cy], d, [L.cx, L.cy + h], L.c2);
    FX.add(b, "ADBE Linear Wipe", { "Transition Completion": 50, "Wipe Angle": 180, "Feather": 0 });
    l = c.layers.add(n);
    FX.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 5 * u * L.sc, "Light Angle": -60, "Light Color": [1, 1, 1], "Light Intensity": 0.75 });
    FX.add(l, "CC Light Sweep", { "Center": FX.x("[" + (-0.2 * L.w) + "+((time*" + L.turn(1) + ")%1)*" + (1.4 * L.w) + "," + L.cy + "]"), "Direction": -25, "Width": 90 * u, "Sweep Intensity": 85 * L.am, "Edge Intensity": 60 });
  } },

{ id: 'runline', n: 'Chữ viền chạy sáng', tags: ['frame', 'light'], c: ['#7a3cff', '#e9dcff'], D: 3, nat: true, txt: true,
  d: 'Chữ rỗng, ánh sáng chạy vòng quanh theo nét viền.',
  ln: 'Dải sáng quay trọn số vòng nguyên quanh tâm chữ.',
  st: [['Text chỉ có Stroke', 'Viền mờ làm nền'], ['Dải sáng quay (Multiply)', 'Hai hình quạt mờ xoay quanh tâm'], ['Glow', 'Quầng màu chính']],
  g: `vec2 q=p/sc;float r=.005;float a=max(max(tx(q+vec2(r,0.)).r,tx(q-vec2(r,0.)).r),max(tx(q+vec2(0.,r)).r,tx(q-vec2(0.,r)).r))-min(min(tx(q+vec2(r,0.)).r,tx(q-vec2(r,0.)).r),min(tx(q+vec2(0.,r)).r,tx(q-vec2(0.,r)).r));ST(1,pic(q)+c1*a) float an=atan(q.y*3.2,q.x);float s=pow(.5+.5*cos(2.*an+turn(1.)*4.*PI),5.);ST(2,pic(q)+(c1*.3+c2*s)*a) return pic(q)+(c1*.35+c2*s*1.2)*a+c1*tx(q).b*s*1.1*am*(1.-IM*tx(q).r);`,
  ae: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, n = FX.comp("Vien sang", L, c.duration), q = FX.comp("Dai quay", { w: L.w, h: L.w, fps: L.fps }, c.duration), l, W = L.w, a;
    FX.solid(c, "Nen den"); if (FX.pic) { FX.text(c, "", 0, null, true); }
    FX.tr(FX.outline(FX.text(c, L.text, s, [1, 1, 1]), L.c1, 6 * u), { op: 40 });
    FX.solid(n, "Nen den"); FX.outline(FX.text(n, L.text, s, [1, 1, 1]), L.c2, 7 * u);
    FX.solid(q, "Nen den"); l = FX.shape(q, "Hai hinh quat", [{ path: [[0, 0], [W, -0.55 * W], [W, 0.55 * W]], fill: [1, 1, 1] }, { path: [[0, 0], [-W, -0.55 * W], [-W, 0.55 * W]], fill: [1, 1, 1] }]);
    FX.tr(l, { rot: FX.x("time*" + (360 * L.turn(1))) }); FX.blur(l, 60 * u);
    l = FX.blend(n.layers.add(q), "MULTIPLY"); FX.tr(l, { scale: [110, 40] });
    l = FX.blend(c.layers.add(n), "ADD");
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 26 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 95 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } },

/* ================= ANIME & LỄ HỘI ================= */
{ id: 'puff', n: 'Khói hoạt hình', tags: ['fire'], c: ['#b9c6d8', '#ffffff'], D: 1.5, nat: true, alpha: true,
  d: 'Cụm khói tròn bung ra khi tiếp đất, phanh gấp hoặc biến mất. Hai tông màu phẳng.',
  ln: 'Mỗi chu kỳ một lần bung, khói thu nhỏ về không trước khi lặp.',
  st: [['Shape Layer ×18 (bóng)', 'Hình tròn màu tối'], ['Shape Layer ×18 (sáng)', 'Hình tròn nhỏ hơn, lệch lên trên'], ['Position và Size expression', 'Văng ra nhanh rồi chậm, teo dần']],
  g: `float u=uS<.5||uS>2.5?fract(turn(1.)):.25;vec3 c=vec3(0.);A=0.;float e=1.-pow(1.-u,3.);for(int j=0;j<2;j++){if(uS>.5&&uS<1.5&&j>0)break;for(int i=0;i<18;i++){float f=float(i)+1.;float a=f*.698+h(vec2(f,1.))*.5;float r=(.07+.09*h(vec2(f,2.)))*sc*max(0.,1.-pow(u*1.06,2.2))*min(1.,u*14.);vec2 o=vec2(cos(a),sin(a)*.62)*(.08+.34*h(vec2(f,3.)))*e*sc*(.5+.5*am)+vec2(0.,.07*u);if(j>0){o+=vec2(-.18,.24)*r;r*=.8;}float v=smoothstep(.003,-.003,length(p-o)-r)*step(.002,r);c=mix(c,j>0?c2:c1,v);A=max(A,v);}}ST(1,c) ST(2,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, j, a, r, d, P, list = [];
    for (j = 0; j < 2; j++) {
      for (i = 1; i <= 18; i++) {
        a = i * 0.698 + L.rnd(i) * 0.5; r = (0.07 + 0.09 * L.rnd(i + 30)) * k * L.sc; d = (0.08 + 0.34 * L.rnd(i + 60)) * k * L.sc * (0.5 + 0.5 * L.am);
        P = FX.u(L, 1, 0) + "e=1-Math.pow(1-u,3); r=" + r + "*Math.max(0,1-Math.pow(u*1.06,2.2))*Math.min(1,u*14); ";
        list.push({ size: FX.x(P + "r=r*" + (j ? 2 : 1.6) + "; [r,r]"), fill: j ? L.c1 : L.c2, pos: FX.x(P + "[" + (Math.cos(a) * d) + "*e" + (j ? "" : "-0.18*r") + "," + (-Math.sin(a) * 0.62 * d) + "*e-" + (0.07 * k) + "*u" + (j ? "" : "-0.24*r") + "]") });
      }
    }
    FX.shape(c, "Cum khoi", list);
  } },

{ id: 'confetti', n: 'Pháo giấy', tags: ['win', 'coin'], c: ['#ff3d71', '#ffd23f'], D: 5, nat: true, alpha: true,
  d: 'Giấy màu rơi lả tả, lật qua lật lại. Dùng cho chúc mừng, trúng thưởng, sinh nhật.',
  ln: 'Mỗi mảnh rơi số lượt nguyên rồi vào lại từ mép trên.',
  st: [['Shape Layer ×64', 'Chữ nhật nhỏ nhiều màu'], ['Position expression', 'Rơi bằng phép chia dư, chao theo sin'], ['Rotation và Scale expression', 'Xoay và lật mảnh giấy']],
  g: `vec3 c=vec3(0.);A=0.;for(int i=0;i<64;i++){float f=float(i)+1.;float k=1.+floor(h(vec2(f,4.))*2.);float u=uS<.5||uS>1.5?fract(turn(1.)*k+h(vec2(f,3.))):h(vec2(f,3.));vec2 o=vec2((h(vec2(f,1.))-.5)*1.9+.04*am*sin(u*12.57+f),.55-1.1*u);vec2 q=p-o;if(dot(q,q)<.003*sc*sc){float l=uS<.5||uS>2.5?1.:0.;q=rot(f+l*u*6.283*(1.+floor(h(vec2(f,6.))*3.)))*q/sc;float fl=l>.5?cos(u*25.13+f*2.):1.;q.y/=max(abs(fl),.08);float v=smoothstep(.002,-.001,max(abs(q.x)-.011-.006*h(vec2(f,8.)),abs(q.y)-.019));float m=mod(f,4.);vec3 g=m<.5?c1:m<1.5?c2:m<2.5?mix(c1.brg,vec3(.2,.7,1.),.5):vec3(.95);c=mix(c,g*(fl<0.?.72:1.),v);A=max(A,v);}}ST(1,c) ST(2,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, U, list = [], cs = [L.c1, L.c2, [(L.c1[2] + 0.2) / 2, (L.c1[0] + 0.7) / 2, (L.c1[1] + 1) / 2], [0.95, 0.95, 0.95]], q;
    for (i = 1; i <= 64; i++) {
      U = FX.u(L, 1 + Math.floor(L.rnd(i) * 2), L.rnd(i + 70)); q = cs[i % 4];
      list.push({ rect: true, size: [(0.022 + 0.012 * L.rnd(i + 140)) * k * L.sc, 0.038 * k * L.sc], fill: FX.x(U + "f=Math.cos(u*25.133+" + (i * 2) + ")<0?0.72:1; [" + q[0] + "*f," + q[1] + "*f," + q[2] + "*f,1]"),
        pos: FX.x(U + "[" + ((L.rnd(i + 210) - 0.5) * L.w * 1.05) + "+Math.sin(u*12.566+" + i + ")*" + (0.04 * k * L.am) + ",(u*1.1-0.55)*" + k + "]"), rot: FX.x(U + "u*360*" + (1 + Math.floor(L.rnd(i + 280) * 3)) + "+" + (i * 57)), scale: FX.x(U + "[100,8+92*Math.abs(Math.cos(u*25.133+" + (i * 2) + "))]") });
    }
    FX.shape(c, "Giay mau", list);
  } }

);

