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

{ id: 'hop', n: 'Chữ nhảy từng ký tự', tags: ['text', 'win'], c: ['#ffcf33', '#ff6a3d'], D: 2, nat: true, alpha: true, txt: true,
  d: 'Từng chữ cái nảy lên lần lượt như sóng, có bóng khối phía sau. Vui, hợp phụ đề và tiêu đề.',
  ln: 'Mỗi ký tự nảy một số lần nguyên trong D giây, lệch pha theo thứ tự.',
  st: [['Text Animator: Position', 'Khoảng nảy lên'], ['Expression Selector', 'Amount theo textIndex và thời gian'], ['Bản sao màu phụ', 'Lệch xuống tạo khối']],
  g: `vec2 q=p/sc;vec3 c=vec3(0.);A=0.;float w=turn(2.)*2.*PI,n=uTi.x;for(int j=4;j>-1;j--)for(int i=0;i<31;i++){if(float(i)>=n)break;float x0=uTc[i]-uTi.y*.5,x1=uTc[i+1]-uTi.y*.5;float f=float(j);vec2 k=q+vec2(-.0035,.0045)*f;if(k.x<x0||k.x>x1)continue;if(uS>1.5||uS<.5)k.y-=.13*am*pow(max(sin(w-float(i)*.7),0.),1.5);float a=tx(k).r;if(uS>.5&&uS<2.5&&j>0)a=0.;c=mix(c,j>0?c2*(j>2?.75:.9):own(k,c1),a);A=max(A,a);}ST(1,c) ST(2,c) return c;`.replace('for(int j=4;j>-1;j--)', 'for(int jj=0;jj<5;jj++)').replace(/\bj>/g, '4-jj>').replace('float(j)', 'float(4-jj)'),
  ae: function (c, L) {
    var u = L.u, i, t, e = "100*Math.pow(Math.max(0,Math.sin(time*" + (2 * Math.PI * L.turn(2)) + "-(textIndex-1)*0.7)),1.5)";
    for (i = 4; i >= 0; i--) {
      t = FX.text(c, L.text, 250 * u * L.sc, i ? [L.c2[0] * (i > 2 ? 0.75 : 0.9), L.c2[1] * (i > 2 ? 0.75 : 0.9), L.c2[2] * (i > 2 ? 0.75 : 0.9)] : L.c1, !i);
      t.name = i ? "Khoi " + i : "Chu chinh"; FX.hop(t, [0, -140 * u * L.am * L.sc], e);
      FX.tr(t, { pos: [L.cx + 3.8 * u * i * L.sc, L.cy + 4.9 * u * i * L.sc] });
    }
  } },

{ id: 'dust', n: 'Chữ tan thành bụi', tags: ['text', 'trans'], c: ['#ffd9a0', '#ff8a3c'], D: 5, nat: true, alpha: true, txt: true,
  d: 'Chữ rã thành hạt bụi từ trái sang phải, bụi bị gió cuốn bay đi.',
  ln: 'Tan rồi tụ lại theo cos. Chọn "Không loop" để chỉ tan một chiều.',
  st: [['Text + Linear Wipe', 'Phần chữ còn nguyên'], ['Bản sao trong dải hẹp', 'Hai Linear Wipe chỉ giữ vùng đang tan'], ['Scatter + Turbulent Displace', 'Rã thành hạt và cuốn theo gió']],
  g: `vec2 q=p/sc;float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float n=fbm(q*4.,.5);float W=uTi.y*.5+.15;float f=(k*1.55-.12)*2.*W-W;float d=clamp((f-q.x+(n-.5)*.3)/.55,0.,1.);float a=tx(q).r*step(d,.001+.12*h(floor(q*260.)));A=a;vec3 F=own(q,c1);ST(1,F*a) vec3 c=F*a,bc=vec3(0.);float b=0.;for(int i=1;i<9;i++){float e=float(i)/9.;vec2 o=vec2(.42*e*e,.2*e*e)*am+.16*e*(vec2(fbm(q*3.+7.,.5),fbm(q*3.+31.,.5))-.5);vec2 s=q-o;vec2 g=floor(s*240.);float D2=clamp((f-s.x+(fbm3(s*4.,.5)-.5)*.3)/.55,0.,1.);float w1=tx(s).r*step(abs(D2-e),.07)*step(.35+.6*e,h(g+float(i)))*(1.-e);b+=w1;bc+=own(s,c1)*w1;}bc/=max(b,.001);b=min(b,1.);A=max(a,b);ST(2,mix(c,IM>.5?bc:c2,b*(1.-a))) return mix(F*a,(IM>.5?bc:mix(c1,c2,.6))*b,step(a,.01));`,
  ae: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = 250 * u * L.sc, t = FX.text(c, L.text, s, L.c1, true), r = FX.box(t, L), a = (L.cx - r.width / 2) / L.w * 100 - 9, z = 118 - 2 * (a + 9) + 9, P = "k=" + k + "; p=" + a + "+k*" + z + "; ", i, b;
    t.name = "Chu nguyen"; FX.add(t, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p,0,100)"), "Wipe Angle": 90, "Feather": 90 * u });
    for (i = 0; i < 3; i++) {
      b = FX.text(c, L.text, s, [L.c1[0] + (L.c2[0] - L.c1[0]) * (0.3 + 0.3 * i), L.c1[1] + (L.c2[1] - L.c1[1]) * (0.3 + 0.3 * i), L.c1[2] + (L.c2[2] - L.c1[2]) * (0.3 + 0.3 * i)], true); b.name = "Bui " + (i + 1);
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p-" + (9 * (i + 1)) + ",0,100)"), "Wipe Angle": 90, "Feather": 160 * u });
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(100-p+" + (9 * i) + ",0,100)"), "Wipe Angle": 270, "Feather": 160 * u });
      FX.add(b, "ADBE Turbulent Displace", { "Displacement": 1, "Amount": (35 + 45 * i) * L.am, "Size": 90 * u, "Complexity": 3, "Random Seed": L.seed + i });
      FX.add(b, "ADBE Scatter", { "Scatter Amount": (30 + 75 * i) * u * L.am, "Grain": 1 });
      FX.tr(b, { pos: [L.cx + (25 + 75 * i) * u * L.am, L.cy - (8 + 36 * i) * u * L.am], op: 95 - 20 * i });
    }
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
  } },

{ id: 'firework', n: 'Pháo hoa', tags: ['win'], c: ['#ff4d6d', '#ffd98a'], D: 4, nat: true, hit: 1,
  d: 'Ba chùm pháo hoa nổ lệch nhịp, tia rơi nhẹ rồi tắt.',
  ln: 'Mỗi chùm nổ đúng một lần trong chu kỳ và tắt hẳn trước khi nổ lại.',
  st: [['Shape Layer ×3', 'Mỗi chùm hai vòng tia'], ['Position và Size expression', 'Văng ra nhanh rồi chậm, tia ngắn dần'], ['Position của layer', 'Cả chùm rơi nhẹ'], ['Glow', 'Quầng màu']],
  g: `vec3 c=vec3(0.);for(int j=0;j<3;j++){float g=float(j);float u=uS<.5||uS>1.5?fract(turn(1.)+g*.37)*1.25:.4;if(u>1.)continue;float e=1.-pow(1.-u,3.);vec2 o=vec2(-.45+.45*g,.08+.12*mod(g,2.));vec2 q=(p-o)/sc;if(uS<.5||uS>2.5)q.y+=.13*u*u;vec3 m=j==0?c1:j==1?c2:mix(c1,vec3(.35,.6,1.),.75);for(int k=0;k<2;k++){float N=k==0?28.:16.;vec2 a=pol(q);float id=floor(a.x*N);float an=(fract(a.x*N)-.5)/N*6.283*a.y;float R0=(k==0?.33:.19)*e*(.9+.2*h(vec2(id,g+float(k)*5.)));float l=.10*(1.-u)*am*(k==0?1.:.6)+.004;float y=a.y-clamp(a.y,R0-l,R0);float d=length(vec2(an,y));float tw=u>.55?.45+.55*h(vec2(id+g*40.,floor(u*22.))):1.;float f=1.15*pow(1.-u,.5)*tw*smoothstep(0.,.02,u);c+=(mix(m,vec3(1.),.55*(1.-u))*smoothstep(.0045,.001,d)*1.3+m*.0016/(d+.005))*f;}c+=(m+.5)*exp(-dot(q,q)*90.)*exp(-u*22.)*1.6;}ST(1,c) ST(2,c) ST(3,c) return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, K = 1080 * u, j, i, r, n, a, list, s, U, P, R, m, w, cs = [L.c1, L.c2, [L.c1[0] * 0.25 + 0.26, L.c1[1] * 0.25 + 0.45, L.c1[2] * 0.25 + 0.75]];
    FX.solid(c, "Nen den");
    for (j = 0; j < 3; j++) {
      list = []; U = FX.u(L, 1, j * 0.37) + "u=Math.min(1,u*1.25); "; m = cs[j];
      for (r = 0; r < 2; r++) {
        n = r ? 16 : 28;
        for (i = 0; i < n; i++) {
          a = (i + 0.5) / n * 2 * Math.PI; R = (r ? 0.19 : 0.33) * k * (0.9 + 0.2 * L.rnd(i + 40 * r + 90 * j)); w = 6 * u;
          P = U + "e=1-Math.pow(1-u,3); l=" + (0.1 * k * L.am * (r ? 0.6 : 1)) + "*(1-u)+" + w + "; ";
          list.push({ rect: true, round: w, size: FX.x(P + "[" + w + ",l]"), rot: a * 180 / Math.PI, pos: FX.x(P + "r=" + R + "*e-l/2; [" + Math.sin(a) + "*r," + (-Math.cos(a)) + "*r]"), fill: i % 3 ? m : [m[0] * 0.5 + 0.5, m[1] * 0.5 + 0.5, m[2] * 0.5 + 0.5] });
        }
      }
      list.push({ size: FX.x(U + "d=" + (0.16 * k) + "*Math.exp(-u*14); [d,d]"), fill: [1, 1, 1] });
      s = FX.shape(c, "Chum phao " + (j + 1), list); FX.blend(s, "ADD");
      FX.tr(s, { pos: FX.x(U + "[" + (L.cx + (-0.45 + 0.45 * j) * K) + "," + (L.cy - (0.08 + 0.12 * (j % 2)) * K) + "+u*u*" + (0.13 * k) + "]"), op: FX.x(U + "f=100*Math.pow(1-u,0.5); if(u>0.55){seedRandom(Math.floor(u*22)+" + (j * 9) + ",true); f=f*random(0.55,1);} u<0.005?0:f") });
      FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 34 * u, "Glow Intensity": 1.7 * L.am, "Glow Colors": 2, "Color A": m, "Color B": m });
    }
  } }

);

