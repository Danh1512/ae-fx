/* Đợt 2, phần 2: glitch, chữ, anime, lễ hội, HUD, nền, chuyển cảnh */
FXS.push(
/* ================= GLITCH ================= */
{ id: 'bars', n: 'Vạch nhiễu số', tags: ['glitch', 'hud'], c: ['#00e5ff', '#ff2d6f'], D: 3, nat: true,
  d: 'Các khối chữ nhật màu nhảy loạn theo từng cơn như lỗi giải mã video. Phủ Add hoặc dùng làm Displacement Map.',
  ln: 'Nhiễu nhảy theo bước 12 fps, chu kỳ lặp đúng số bước nên khớp tuyệt đối.',
  st: [['Fractal Noise kiểu Block', 'Ô chữ nhật dẹt'], ['Evolution nhảy bước', '12 lần mỗi giây'], ['Threshold', 'Chỉ giữ ô sáng nhất'], ['Opacity theo cơn', 'Lúc có lúc không']],
  g: `vec3 c=vec3(0.);float s=uS>1.5?stp(12.):3.;for(int i=0;i<3;i++){float f=float(i);vec2 k=vec2(2.+2.5*f,12.+15.*f)/sc;vec2 id=floor(p*k+vec2(h(vec2(s,f))*7.,f*3.));float r=h(id+vec2(s*.37,f*11.));float v=uS>2.5?step(1.-.13*am,r):r*.4;if(uS>3.5)v*=step(.3,h(vec2(s,f+20.)));c+=mix(c1,c2,step(.5,h(id+f+5.)))*v*(.45+.55*h(id+9.+s));}ST(1,c) ST(2,c) ST(3,c) return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, st = L.step(12), i, s, col;
    FX.solid(c, "Nen den");
    for (i = 0; i < 4; i++) {
      col = i % 2 ? L.c2 : L.c1; s = FX.solid(c, "Khoi nhieu " + (i + 1));
      FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 100, "Brightness": 0, "Complexity": 1, "Uniform Scaling": 0, "Scale Width": (330 - 70 * i) * u * L.sc, "Scale Height": (62 - 14 * i) * u * L.sc, "Random Seed": L.seed + 17 * i, "Evolution": FX.x("(" + st + ")*" + (137 + 40 * i)), "Offset Turbulence": FX.x("seedRandom(" + st + "+" + (i * 31) + ",true); [random(" + L.w + "),random(" + L.h + ")]") });
      FX.threshold(s, 1 - 0.1 * Math.min(4, L.am)); FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": col }); FX.blend(s, "ADD");
      FX.tr(s, { op: FX.x("seedRandom(" + st + "+" + (i * 77 + L.seed) + ",true); random()>0.3?random(50,100):0") });
    }
  } },

{ id: 'static', n: 'Nhiễu mất sóng', tags: ['glitch', 'bg'], c: ['#20242c', '#e8eef5'], D: 2, nat: true, full: true,
  d: 'Màn hình tivi mất tín hiệu: hạt nhiễu li ti, sọc ngang và vệt sáng trôi.',
  ln: 'Hạt nhiễu đổi theo bước 24 fps có chu kỳ, vệt sáng trôi đúng một lượt mỗi chu kỳ.',
  st: [['Fractal Noise hạt nhỏ', 'Block, Evolution nhảy từng khung'], ['Vệt sáng ngang', 'Trôi dọc màn hình'], ['Sọc quét', 'Venetian Blinds mảnh'], ['Tint', 'Đen và trắng thành hai màu']],
  g: `float s=stp(24.);vec2 q=p/sc;float n=h(floor(q*vec2(190.,250.))+s*7.31);n=mix(n,h(floor(q*vec2(48.,250.))+s*3.1+40.),.4);ST(1,n) float y=p.y+.5;float b=fract(y+turn(1.));n=n*(.62+.75*am*exp(-pow((b-.5)*7.,2.)))+.1*fbm(vec2(p.y*7.,s*.2),s);ST(2,n) n*=.74+.26*sin(p.y*820.);ST(3,n) return mix(c1,c2,clamp(n,0.,1.));`,
  ae: function (c, L) {
    var u = L.u, st = L.step(24), s, a, H = L.h;
    s = FX.solid(c, "Hat nhieu");
    FX.add(s, "ADBE Fractal Noise", { "Fractal Type": 1, "Noise Type": 1, "Contrast": 170, "Brightness": -6, "Complexity": 2, "Uniform Scaling": 0, "Scale Width": 9 * u * L.sc, "Scale Height": 4 * u * L.sc, "Random Seed": L.seed, "Evolution": FX.x("(" + st + ")*137"), "Offset Turbulence": FX.x("seedRandom(" + st + ",true); [random(" + L.w + "),random(" + L.h + ")]") });
    s = FX.shape(c, "Vet sang troi", [{ rect: true, size: [L.w * 1.1, H * 0.16], fill: [1, 1, 1] }]); FX.blur(s, 90 * u); FX.blend(s, "ADD");
    FX.tr(s, { op: Math.min(90, 38 * L.am), pos: FX.x("u=(time*" + L.turn(1) + ")%1; [" + L.cx + "," + (-0.25 * H) + "+u*" + (1.5 * H) + "]") });
    a = FX.solid(c, "Soc quet", [0, 0, 0]); FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 6 * u), "Feather": 1 }); FX.tr(a, { op: 45 });
    FX.add(FX.adj(c, "Hai mau"), "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2 });
  } },

{ id: 'tvbars', n: 'Sọc màu TV cũ', tags: ['glitch', 'bg', 'hud'], c: ['#ff3b6b', '#1de0ff'], D: 3, nat: true, full: true,
  d: 'Bảng sọc màu thử tín hiệu, có sọc quét CRT và những dải bị xô lệch ngang.',
  ln: 'Dải xô lệch nhảy theo bước 12 fps có chu kỳ.',
  st: [['Shape Layer', 'Bảy sọc màu và hàng sọc phụ'], ['Wave Warp kiểu Noise', 'Xô ngang từng dải'], ['Venetian Blinds + CC Vignette', 'Sọc quét, góc tối']],
  g: `float s=stp(12.);vec2 q=p;if(uS>1.5){float g=step(.45,h(s+.5));q.x+=(h(vec2(floor(p.y*13.+h(s)*9.),s))-.5)*.12*am*g*step(.62,h(vec2(floor(p.y*13.+h(s)*9.),s+3.)));}float x=clamp(q.x/1.7778+.5,0.,.9999)*7.,i=floor(x);
#define CB(k) (.08+.7*vec3(step(mod(k,4.),1.5)*step(k,6.5),step(k,3.5),step(mod(k,2.),.5)))
vec3 c=CB(i);if(q.y<-.2)c=mod(i,2.)<.5?mix(c1,c2,i/6.)*.85:vec3(.07);if(q.y<-.28)c=vec3(i<2.?.05:i<4.?.88:.1+.02*i);ST(1,c) ST(2,c) c*=.8+.2*sin(p.y*700.);c*=1.-.5*dot(p,p);return c*(1.02-.05*h(s+4.));`,
  ae: function (c, L) {
    var W = L.w / 7, H = L.h, i, list = [], cs = [[0.78, 0.78, 0.78], [0.78, 0.78, 0.08], [0.08, 0.78, 0.78], [0.08, 0.78, 0.08], [0.78, 0.08, 0.78], [0.78, 0.08, 0.08], [0.08, 0.08, 0.78]], s, a, u = L.u, t, st = L.step(12);
    for (i = 0; i < 7; i++) {
      t = i / 6;
      list.push({ rect: true, size: [W + 1, H * 0.23], pos: [(i - 3) * W, H * 0.395], fill: i < 2 ? [0.05, 0.05, 0.05] : i < 4 ? [0.88, 0.88, 0.88] : [0.1 + 0.02 * i, 0.1 + 0.02 * i, 0.1 + 0.02 * i] });
      list.push({ rect: true, size: [W + 1, H * 0.085], pos: [(i - 3) * W, H * 0.24], fill: i % 2 ? [0.07, 0.07, 0.07] : [(L.c1[0] + (L.c2[0] - L.c1[0]) * t) * 0.85, (L.c1[1] + (L.c2[1] - L.c1[1]) * t) * 0.85, (L.c1[2] + (L.c2[2] - L.c1[2]) * t) * 0.85] });
      list.push({ rect: true, size: [W + 1, H * 0.71], pos: [(i - 3) * W, -H * 0.15], fill: cs[i] });
    }
    s = FX.shape(c, "Soc mau", list); FX.solid(c, "Nen den").moveToEnd();
    a = FX.adj(c, "Xo ngang"); FX.add(a, "ADBE Tile", { "Output Width": 120, "Output Height": 100, "Mirror Edges": 1 });
    FX.add(a, "ADBE Wave Warp", { "Wave Type": 8, "Wave Height": FX.x("seedRandom(" + st + "+5,true); random()>0.45?random(20," + (110 * u * L.am) + "):0"), "Wave Width": 90 * u * L.sc, "Direction": 0, "Wave Speed": 0, "Phase": FX.x("(" + st + ")*97") });
    a = FX.solid(c, "Soc quet", [0, 0, 0]); FX.add(a, "ADBE Venetian Blinds", { "Transition Completion": 50, "Direction": 90, "Width": Math.max(2, 7 * u), "Feather": 1 }); FX.tr(a, { op: 30 });
    FX.add(FX.adj(c, "Goc toi"), "CC Vignette", { "Amount": 70 });
  } },

/* ================= CHỮ ================= */
{ id: 'typing', n: 'Gõ máy chữ', tags: ['text', 'hud'], c: ['#46f08c', '#eafff2'], D: 4, nat: true, alpha: true, txt: true,
  d: 'Chữ hiện từng ký tự kèm con trỏ nhấp nháy, giữ một lúc rồi xóa ngược.',
  ln: 'Gõ, giữ, xóa hết trong một chu kỳ. Đầu và cuối đều là dòng trống có con trỏ.',
  st: [['Source Text expression', 'Cắt chuỗi bằng substr theo thời gian'], ['Con trỏ', 'Shape bám mép phải của chữ'], ['Glow nhẹ', 'Màu màn hình cũ']],
  g: `float u=fract(turn(1.));float n=uTi.x,k=uS>1.5||uS<.5?floor(n*clamp(min(u/.45,(.95-u)/.15),0.,1.)+.001):n;if(uS<1.5&&uS>.5)k=floor(n*clamp(min(u/.45,(.95-u)/.15),0.,1.)+.001);float x=0.;for(int i=0;i<32;i++)if(float(i)<=k)x=uTc[i];vec2 q=p/sc;float e=-uTi.y*.5+x;vec3 m=tx(q);float v=m.r*step(q.x,e);A=v;ST(1,c2*v) float b=(u>.45&&u<.8||u<.02)?step(fract(turn(1.)*8.),.5):1.;float w=step(abs(q.x-e-.03),.011*(.6+.4*am))*step(abs(q.y),.115)*b;v=max(v,w);A=v;ST(2,mix(c2,c1,w)*v) float g=m.g*step(q.x,e+.02)*.5*am;A=clamp(v+g*.7,0.,1.);return mix(c2,c1,w)*v+c1*g;`,
  ae: function (c, L) {
    var u = L.u, n = L.text.length, K = "u=(time*" + L.turn(1) + ")%1; k=Math.floor(" + n + "*Math.max(0,Math.min(1,Math.min(u/0.45,(0.95-u)/0.15)))+0.001); ", s = 250 * u * L.sc, t = FX.text(c, L.text, s, L.c2), x;
    t.name = "Chu go may"; x = FX.typing(c, t, L.text, K);
    FX.tr(FX.shape(c, "Con tro", [{ rect: true, size: [s * 0.095 * (0.6 + 0.4 * L.am), s], fill: L.c1 }]), { pos: FX.x(K + "r=thisComp.layer(\"Chu go may\").sourceRectAtTime(time,false); [" + (x + s * 0.13) + "+(k>0?r.width:0)," + L.cy + "]"), op: FX.x("u=(time*" + L.turn(1) + ")%1; (u>0.45&&u<0.8||u<0.02)?((time*" + L.turn(8) + ")%1<0.5?100:0):100") });
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Based On": 2, "Glow Radius": 40 * u, "Glow Intensity": 0.5 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } },

{ id: 'chrome', n: 'Chữ kim loại', tags: ['text', 'light'], c: ['#2b6fd6', '#ffb45a'], D: 4, nat: true, alpha: true, txt: true,
  d: 'Chữ chrome kiểu thập niên 80: nửa trên phản chiếu trời, nửa dưới phản chiếu đất, có vệt sáng lướt qua.',
  ln: 'Vệt sáng lướt trọn một lượt rồi nghỉ ngoài khung chữ.',
  st: [['Text + Ramp', 'Nửa trên: màu trời tới trắng'], ['Bản sao + Linear Wipe', 'Nửa dưới: nâu đậm tới màu đất'], ['Bevel Alpha', 'Vát cạnh sáng'], ['CC Light Sweep', 'Vệt sáng lướt']],
  g: `vec2 q=p/sc;vec3 m=tx(q);float a=m.r;A=a;float y=clamp(q.y/.2+.5,0.,1.);if(uS>2.5||uS<.5)y=clamp(y+(m.g-.6)*.16,0.,1.);vec3 sk=mix(vec3(1.),mix(c1,c1*.35,smoothstep(.75,1.,y)),smoothstep(.5,.8,y)),gr=mix(c2,mix(c2*.16,vec3(.05),.4),smoothstep(.05,.5,y));ST(1,sk*a) vec3 c=y>.5?sk:gr;ST(2,c*a) float e=1.-smoothstep(.55,.95,tx(q+vec2(.004,-.006)).g);float b=a-tx(q+vec2(-.005,.007)).r;c=mix(c,vec3(1.),clamp(b,0.,1.)*.85);c*=1.-.55*clamp(a-tx(q+vec2(.005,-.007)).r,0.,1.);ST(3,c*a) float x=q.x+q.y*.45-mix(-1.4,1.4,fract(turn(1.)));c+=exp(-x*x*220.)*.9*am;return min(c,1.2)*a;`,
  ae: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, h = s * 0.37, n = FX.comp("Chu hai nua", L, c.duration), t = FX.text(n, L.text, s, [1, 1, 1]), b, l, d = [L.c2[0] * 0.13 + 0.02, L.c2[1] * 0.13 + 0.02, L.c2[2] * 0.13 + 0.02];
    t.name = "Nua troi"; FX.ramp(t, [L.cx, L.cy], [1, 1, 1], [L.cx, L.cy - h], [L.c1[0] * 0.6, L.c1[1] * 0.6, L.c1[2] * 0.6]);
    b = FX.text(n, L.text, s, [1, 1, 1]); b.name = "Nua dat"; FX.ramp(b, [L.cx, L.cy], d, [L.cx, L.cy + h], L.c2);
    FX.add(b, "ADBE Linear Wipe", { "Transition Completion": 50, "Wipe Angle": 180, "Feather": 0 });
    l = c.layers.add(n);
    FX.add(l, "ADBE Bevel Alpha", { "Edge Thickness": 5 * u * L.sc, "Light Angle": -60, "Light Color": [1, 1, 1], "Light Intensity": 0.75 });
    FX.add(l, "CC Light Sweep", { "Center": FX.x("[" + (-0.2 * L.w) + "+((time*" + L.turn(1) + ")%1)*" + (1.4 * L.w) + "," + L.cy + "]"), "Direction": -25, "Width": 90 * u, "Sweep Intensity": 85 * L.am, "Edge Intensity": 60 });
  } },

{ id: 'echo', n: 'Chữ viền xếp lớp', tags: ['text', 'shape'], c: ['#ff4f8b', '#ffd23f'], D: 4, nat: true, alpha: true, txt: true,
  d: 'Nhiều bản chữ viền xếp chồng và lượn theo nhau. Hợp mở đầu video, poster động.',
  ln: 'Mỗi lớp đi theo sin một vòng trọn, lệch pha theo thứ tự.',
  st: [['Text chỉ có Stroke ×8', 'Xếp chồng, đổi màu dần'], ['Position expression', 'Lượn theo sin, lệch pha'], ['Text đặc', 'Lớp trên cùng']],
  g: `vec2 q=p/sc;float w=turn(1.)*2.*PI;vec3 c=vec3(0.);A=0.;for(int i=8;i>0;i--){float f=float(i);vec2 o=vec2(0.,uS>1.5||uS<.5?.052*f*am*sin(w-f*.32):.04*f);vec2 k=q-o;float r=.0045;float a=max(max(tx(k+vec2(r,0.)).r,tx(k-vec2(r,0.)).r),max(tx(k+vec2(0.,r)).r,tx(k-vec2(0.,r)).r))-min(min(tx(k+vec2(r,0.)).r,tx(k-vec2(r,0.)).r),min(tx(k+vec2(0.,r)).r,tx(k-vec2(0.,r)).r));a*=1.-f*.085;c=mix(c,mix(c2,c1,f/8.),a);A=max(A,a);}ST(1,c) ST(2,c) float a=tx(q).r;A=max(A,a);return mix(c,c2,a);`.replace('for(int i=8;i>0;i--){float f=float(i);', 'for(int i=0;i<8;i++){float f=8.-float(i);'),
  ae: function (c, L) {
    var u = L.u, i, t, q;
    for (i = 8; i > 0; i--) {
      q = i / 8; t = FX.outline(FX.text(c, L.text, 250 * u * L.sc, [1, 1, 1]), [L.c2[0] + (L.c1[0] - L.c2[0]) * q, L.c2[1] + (L.c1[1] - L.c2[1]) * q, L.c2[2] + (L.c1[2] - L.c2[2]) * q], 4 * u);
      t.name = "Vien " + i; FX.tr(t, { op: 100 - 8.5 * i, pos: FX.x("[" + L.cx + "," + L.cy + "-" + (56 * u * i * L.am * L.sc) + "*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + "-" + (i * 0.32) + ")]") });
    }
    FX.text(c, L.text, 250 * u * L.sc, L.c2).name = "Chu chinh";
  } },

{ id: 'hop', n: 'Chữ nhảy từng ký tự', tags: ['text', 'anime', 'party'], c: ['#ffcf33', '#ff6a3d'], D: 2, nat: true, alpha: true, txt: true,
  d: 'Từng chữ cái nảy lên lần lượt như sóng, có bóng khối phía sau. Vui, hợp phụ đề và tiêu đề.',
  ln: 'Mỗi ký tự nảy một số lần nguyên trong D giây, lệch pha theo thứ tự.',
  st: [['Text Animator: Position', 'Khoảng nảy lên'], ['Expression Selector', 'Amount theo textIndex và thời gian'], ['Bản sao màu phụ', 'Lệch xuống tạo khối']],
  g: `vec2 q=p/sc;vec3 c=vec3(0.);A=0.;float w=turn(2.)*2.*PI,n=uTi.x;for(int j=4;j>-1;j--)for(int i=0;i<31;i++){if(float(i)>=n)break;float x0=uTc[i]-uTi.y*.5,x1=uTc[i+1]-uTi.y*.5;float f=float(j);vec2 k=q+vec2(-.0035,.0045)*f;if(k.x<x0||k.x>x1)continue;if(uS>1.5||uS<.5)k.y-=.13*am*pow(max(sin(w-float(i)*.7),0.),1.5);float a=tx(k).r;if(uS>.5&&uS<2.5&&j>0)a=0.;c=mix(c,j>0?c2*(j>2?.75:.9):c1,a);A=max(A,a);}ST(1,c) ST(2,c) return c;`.replace('for(int j=4;j>-1;j--)', 'for(int jj=0;jj<5;jj++)').replace(/\bj>/g, '4-jj>').replace('float(j)', 'float(4-jj)'),
  ae: function (c, L) {
    var u = L.u, i, t, e = "100*Math.pow(Math.max(0,Math.sin(time*" + (2 * Math.PI * L.turn(2)) + "-(textIndex-1)*0.7)),1.5)";
    for (i = 4; i >= 0; i--) {
      t = FX.text(c, L.text, 250 * u * L.sc, i ? [L.c2[0] * (i > 2 ? 0.75 : 0.9), L.c2[1] * (i > 2 ? 0.75 : 0.9), L.c2[2] * (i > 2 ? 0.75 : 0.9)] : L.c1);
      t.name = i ? "Khoi " + i : "Chu chinh"; FX.hop(t, [0, -140 * u * L.am * L.sc], e);
      FX.tr(t, { pos: [L.cx + 3.8 * u * i * L.sc, L.cy + 4.9 * u * i * L.sc] });
    }
  } },

{ id: 'dust', n: 'Chữ tan thành bụi', tags: ['vc', 'text', 'particle', 'magic'], c: ['#ffd9a0', '#ff8a3c'], D: 5, nat: true, alpha: true, txt: true,
  d: 'Chữ rã thành hạt bụi từ trái sang phải, bụi bị gió cuốn bay đi.',
  ln: 'Tan rồi tụ lại theo cos. Chọn "Không loop" để chỉ tan một chiều.',
  st: [['Text + Linear Wipe', 'Phần chữ còn nguyên'], ['Bản sao trong dải hẹp', 'Hai Linear Wipe chỉ giữ vùng đang tan'], ['Scatter + Turbulent Displace', 'Rã thành hạt và cuốn theo gió']],
  g: `vec2 q=p/sc;float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float n=fbm(q*4.,.5);float W=uTi.y*.5+.15;float f=(k*1.55-.12)*2.*W-W;float d=clamp((f-q.x+(n-.5)*.3)/.55,0.,1.);float a=tx(q).r*step(d,.001+.12*h(floor(q*260.)));A=a;ST(1,c1*a) vec3 c=c1*a;float b=0.;for(int i=1;i<9;i++){float e=float(i)/9.;vec2 o=vec2(.42*e*e,.2*e*e)*am+.16*e*(vec2(fbm(q*3.+7.,.5),fbm(q*3.+31.,.5))-.5);vec2 s=q-o;vec2 g=floor(s*240.);float D2=clamp((f-s.x+(fbm3(s*4.,.5)-.5)*.3)/.55,0.,1.);b+=tx(s).r*step(abs(D2-e),.07)*step(.35+.6*e,h(g+float(i)))*(1.-e);}b=min(b,1.);A=max(a,b);ST(2,mix(c,c2,b*(1.-a))) return mix(c1*a,mix(c1,c2,.6)*b,step(a,.01));`,
  ae: function (c, L) {
    var u = L.u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s = 250 * u * L.sc, t = FX.text(c, L.text, s, L.c1), r = t.sourceRectAtTime(0, false), a = (L.cx - r.width / 2) / L.w * 100 - 9, z = 118 - 2 * (a + 9) + 9, P = "k=" + k + "; p=" + a + "+k*" + z + "; ", i, b;
    t.name = "Chu nguyen"; FX.add(t, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p,0,100)"), "Wipe Angle": 90, "Feather": 90 * u });
    for (i = 0; i < 3; i++) {
      b = FX.text(c, L.text, s, [L.c1[0] + (L.c2[0] - L.c1[0]) * (0.3 + 0.3 * i), L.c1[1] + (L.c2[1] - L.c1[1]) * (0.3 + 0.3 * i), L.c1[2] + (L.c2[2] - L.c1[2]) * (0.3 + 0.3 * i)]); b.name = "Bui " + (i + 1);
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(p-" + (9 * (i + 1)) + ",0,100)"), "Wipe Angle": 90, "Feather": 160 * u });
      FX.add(b, "ADBE Linear Wipe", { "Transition Completion": FX.x(P + "clamp(100-p+" + (9 * i) + ",0,100)"), "Wipe Angle": 270, "Feather": 160 * u });
      FX.add(b, "ADBE Turbulent Displace", { "Displacement": 1, "Amount": (35 + 45 * i) * L.am, "Size": 90 * u, "Complexity": 3, "Random Seed": L.seed + i });
      FX.add(b, "ADBE Scatter", { "Scatter Amount": (30 + 75 * i) * u * L.am, "Grain": 1 });
      FX.tr(b, { pos: [L.cx + (25 + 75 * i) * u * L.am, L.cy - (8 + 36 * i) * u * L.am], op: 95 - 20 * i });
    }
  } },

{ id: 'runline', n: 'Chữ viền chạy sáng', tags: ['text', 'light', 'hud'], c: ['#7a3cff', '#e9dcff'], D: 3, nat: true, txt: true,
  d: 'Chữ rỗng, ánh sáng chạy vòng quanh theo nét viền.',
  ln: 'Dải sáng quay trọn số vòng nguyên quanh tâm chữ.',
  st: [['Text chỉ có Stroke', 'Viền mờ làm nền'], ['Dải sáng quay (Multiply)', 'Hai hình quạt mờ xoay quanh tâm'], ['Glow', 'Quầng màu chính']],
  g: `vec2 q=p/sc;float r=.005;float a=max(max(tx(q+vec2(r,0.)).r,tx(q-vec2(r,0.)).r),max(tx(q+vec2(0.,r)).r,tx(q-vec2(0.,r)).r))-min(min(tx(q+vec2(r,0.)).r,tx(q-vec2(r,0.)).r),min(tx(q+vec2(0.,r)).r,tx(q-vec2(0.,r)).r));ST(1,c1*a) float an=atan(q.y*3.2,q.x);float s=pow(.5+.5*cos(2.*an+turn(2.)*2.*PI),5.);ST(2,(c1*.3+c2*s)*a) return (c1*.35+c2*s*1.2)*a+c1*tx(q).b*s*1.1*am;`,
  ae: function (c, L) {
    var u = L.u, s = 250 * u * L.sc, n = FX.comp("Vien sang", L, c.duration), q = FX.comp("Dai quay", { w: L.w, h: L.w, fps: L.fps }, c.duration), l, W = L.w, a;
    FX.solid(c, "Nen den"); FX.tr(FX.outline(FX.text(c, L.text, s, [1, 1, 1]), L.c1, 6 * u), { op: 40 });
    FX.solid(n, "Nen den"); FX.outline(FX.text(n, L.text, s, [1, 1, 1]), L.c2, 7 * u);
    FX.solid(q, "Nen den"); l = FX.shape(q, "Hai hinh quat", [{ path: [[0, 0], [W, -0.55 * W], [W, 0.55 * W]], fill: [1, 1, 1] }, { path: [[0, 0], [-W, -0.55 * W], [-W, 0.55 * W]], fill: [1, 1, 1] }]);
    FX.tr(l, { rot: FX.x("time*" + (360 * L.turn(1))) }); FX.blur(l, 60 * u);
    l = FX.blend(n.layers.add(q), "MULTIPLY"); FX.tr(l, { scale: [110, 40] });
    l = FX.blend(c.layers.add(n), "ADD");
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 26 * u, "Glow Intensity": 1.6 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
    FX.add(l, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 95 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } },

/* ================= ANIME & LỄ HỘI ================= */
{ id: 'pop', n: 'Nổ chữ truyện tranh', tags: ['anime', 'text', 'shape'], c: ['#ffd21f', '#f0342c'], D: 2, nat: true, alpha: true, txt: true,
  d: 'Bong bóng răng cưa BÙM bật ra kiểu truyện tranh, viền đen dày. Đổi chữ tùy ý.',
  ln: 'Bật ra và thu lại trong một chu kỳ, đầu cuối đều trống.',
  st: [['Polystar 14 cánh ×3', 'Đen, màu phụ, màu chính lồng nhau'], ['Text có viền đen', 'Nghiêng nhẹ'], ['Scale expression', 'Bật quá tay rồi rung về chỗ']],
  g: `float u=fract(turn(1.));float e=uS<.5||uS>2.5?(u<.8?1.-exp(-u*13.)*cos(u*26.):max(0.,1.-pow((u-.8)*6.,2.))):1.;e=max(e,.0001);vec2 q=rot(-.1)*p/(sc*e);A=0.;vec3 c=vec3(0.);vec2 a=pol(rot(.12*sin(turn(1.)*2.*PI))*q*vec2(.68,1.));float z=abs(fract(a.x*14.)-.5)*2.;float w=.3+.11*am*(z-.5)+.03*h(floor(a.x*14.+.5))*0.;float d=a.y-w;float o=smoothstep(.028,.022,d);c=vec3(.03);A=o;c=mix(c,c2,smoothstep(.004,-.002,d));vec2 dt=fract(rot(.6)*q*24.)-.5;vec3 y=mix(c1,mix(c1,c2,.45),smoothstep(.04,-.02,length(dt)-.42*smoothstep(.1,-.32,q.y)));c=mix(c,y,smoothstep(-.036,-.042,d));ST(1,c*A) vec2 k=q*1.25;float s=0.;for(int i=0;i<12;i++){float f=float(i)*PI/6.;s=max(s,tx(k+.018*vec2(cos(f),sin(f))).r);}c=mix(c,vec3(.03),s);c=mix(c,vec3(1.),tx(k).r);A=max(A,s);ST(2,c*A) return e<.01?vec3(0.):c*A;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, n = FX.comp("Bong bong no", L, c.duration), R = 0.355 * k, r = (0.355 - 0.11 * L.am) * k, l, t, s, f = 200 * u * L.sc, w = 1 / 0.68;
    s = FX.shape(n, "Rang cua", [{ star: [14, R - 0.05 * k, r - 0.036 * k], fill: L.c1, scale: [100 * w, 100] }, { star: [14, R, r], fill: L.c2, scale: [100 * w, 100] }, { star: [14, R + 0.035 * k, r + 0.028 * k], fill: [0.03, 0.03, 0.03], scale: [100 * w, 100] }]);
    FX.tr(s, { rot: FX.x("5*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + ")") });
    t = FX.outline(FX.text(n, L.text, f, [1, 1, 1]), [0.03, 0.03, 0.03], 40 * u * L.sc); t.name = "Vien den"; FX.text(n, L.text, f, [1, 1, 1]);
    l = c.layers.add(n); FX.tr(l, { rot: -5.7, scale: FX.x(FX.u(L, 1, 0) + "e=u<0.8?1-Math.exp(-u*13)*Math.cos(u*26):Math.max(0,1-Math.pow((u-0.8)*6,2)); [e*100,e*100]") });
  } },

{ id: 'puff', n: 'Khói hoạt hình', tags: ['anime', 'fire', 'shape', 'skill'], c: ['#b9c6d8', '#ffffff'], D: 1.5, nat: true, alpha: true,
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

{ id: 'confetti', n: 'Pháo giấy', tags: ['party', 'particle', 'shape'], c: ['#ff3d71', '#ffd23f'], D: 5, nat: true, alpha: true,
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

{ id: 'firework', n: 'Pháo hoa', tags: ['party', 'particle', 'light', 'fire'], c: ['#ff4d6d', '#ffd98a'], D: 4, nat: true,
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
  } },

{ id: 'hearts', n: 'Tim bay', tags: ['party', 'particle', 'anime'], c: ['#ff3b6f', '#ffb3c9'], D: 5, nat: true, alpha: true,
  d: 'Trái tim nổi lên và lắc lư như thả tim khi livestream.',
  ln: 'Mỗi trái bay số lượt nguyên, vào lại từ mép dưới.',
  st: [['Shape Layer ×22', 'Trái tim vẽ bằng Path'], ['Position expression', 'Bay lên bằng phép chia dư, lắc theo sin'], ['Scale và Opacity expression', 'Phồng lên khi xuất hiện, mờ khi lên cao']],
  g: `vec3 c=vec3(0.);A=0.;for(int i=0;i<22;i++){float f=float(i)+1.;float k=1.+floor(h(vec2(f,4.))*2.);float u=uS<.5||uS>1.5?fract(turn(1.)*k+h(vec2(f,3.))):h(vec2(f,3.));float l=uS<.5||uS>2.5?1.:0.;float r=(.028+.05*h(vec2(f,5.)))*sc*(l>.5?min(1.,u*5.)*(1.+.06*sin(u*37.7)):1.)+1e-4;vec2 o=vec2((h(vec2(f,1.))-.5)*1.7+.05*am*sin(u*9.42+f),-.58+1.14*u);vec2 q=rot(.3*sin(u*9.42+f*2.))*(p-o)/r;if(dot(q,q)<3.){float d=length(vec2(q.x,1.15*q.y+.12-.62*sqrt(abs(q.x)+.004)))-.86;float v=smoothstep(.05,-.03,d)*(l>.5?smoothstep(1.,.65,u):1.);vec3 g=mix(c1,c2,h(vec2(f,7.))*.8);g=mix(g,vec3(1.),.55*smoothstep(.2,.1,length((q-vec2(-.42,.42))*vec2(1.,1.4))));c=mix(c,g,v);A=max(A,v);}}ST(1,c) ST(2,c) return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u, i, r, t, U, col, s;
    for (i = 1; i <= 22; i++) {
      r = (0.028 + 0.05 * L.rnd(i)) * k * L.sc; U = FX.u(L, 1 + Math.floor(L.rnd(i + 30) * 2), L.rnd(i + 60)); t = L.rnd(i + 90) * 0.8; col = [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t];
      s = FX.shape(c, "Tim " + i, [{ size: [r * 0.34, r * 0.24], pos: [-0.42 * r, -0.42 * r], rot: -35, fill: [1, 1, 1], op: 55 },
        { path: [[0, 0.9 * r, 0, 0, -0.25 * r, -0.25 * r], [-0.92 * r, -0.22 * r, 0, 0.42 * r, 0, -0.62 * r], [0, -0.42 * r, -0.12 * r, -0.62 * r, 0.12 * r, -0.62 * r], [0.92 * r, -0.22 * r, 0, -0.62 * r, 0, 0.42 * r]], fill: col }]);
      FX.tr(s, { pos: FX.x(U + "[" + (L.cx + (L.rnd(i + 120) - 0.5) * L.w * 0.95) + "+Math.sin(u*9.42+" + i + ")*" + (0.05 * k * L.am) + "," + (L.cy + 0.58 * k) + "-u*" + (1.14 * k) + "]"), rot: FX.x(U + "17*Math.sin(u*9.42+" + (i * 2) + ")"), scale: FX.x(U + "k=100*Math.min(1,u*5)*(1+0.06*Math.sin(u*37.7)); [k,k]"), op: FX.x(U + "100*Math.min(1,(1-u)/0.35)") });
    }
  } },

/* ================= HUD ================= */
{ id: 'audio', n: 'Phổ âm thanh', tags: ['hud', 'party', 'shape'], c: ['#7b2dff', '#2de2ff'], D: 4, nat: true,
  d: 'Cột sóng nhạc nhảy đối xứng qua trục ngang. Muốn ăn theo nhạc thật: thay expression bằng Audio Amplitude.',
  ln: 'Chiều cao mỗi cột là tổng hai sin có số vòng nguyên.',
  st: [['Shape Layer ×48', 'Cột bo tròn, đổi màu dần'], ['Size expression', 'Chiều cao theo sin, giữa cao hơn mép'], ['Glow', 'Quầng màu']],
  g: `vec2 q=p/sc;float N=48.,W=1.5,x=(q.x/W+.5)*N,id=floor(x);float w=turn(1.)*2.*PI,e=.25+.75*exp(-pow((id-23.5)/13.,2.));float hh=uS<.5||uS>1.5?.012+.34*e*am*pow(.5+.3*sin(w*(1.+mod(id*7.,4.))+id*1.7)+.2*sin(w*(2.+mod(id*5.,3.))+id*.9),1.7):.12;vec2 d=vec2(abs(fract(x)-.5)*W/N,abs(q.y));float r=.0095;float v=length(max(d-vec2(0.,hh-r),0.))-r;float m=step(0.,id)*step(id,N-1.);vec3 g=mix(c1,c2,id/47.);vec3 c=g*smoothstep(.0015,-.0015,v)*m;ST(1,c) ST(2,c) return c*(1.+.5*smoothstep(.0,.3,abs(q.y)))+g*.0045*am/(max(v,0.)+.014)*m*.8;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, w = 2 * Math.PI * L.turn(1), i, e, t, list = [], s;
    for (i = 0; i < 48; i++) {
      e = 0.25 + 0.75 * Math.exp(-Math.pow((i - 23.5) / 13, 2)); t = i / 47;
      list.push({ rect: true, round: 0.0095 * k, pos: [(i - 23.5) * 1.5 / 48 * k, 0], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t],
        size: FX.x("w=time*" + w + "; a=0.5+0.3*Math.sin(w*" + (1 + i * 7 % 4) + "+" + (i * 1.7) + ")+0.2*Math.sin(w*" + (2 + i * 5 % 3) + "+" + (i * 0.9) + "); [" + (0.019 * k) + "," + (0.024 * k) + "+" + (0.68 * k * e * L.am) + "*Math.pow(Math.max(0,a),1.7)]") });
    }
    s = FX.shape(c, "Cot am thanh", list); FX.add(s, "ADBE Glo2", { "Glow Based On": 2, "Glow Threshold": 40, "Glow Radius": 40 * u, "Glow Intensity": 0.7 * L.am, "Glow Colors": 1 });
    FX.solid(c, "Nen den").moveToEnd();
  } },

{ id: 'radar', n: 'Radar quét', tags: ['hud', 'energy'], c: ['#19e08a', '#d9ffee'], D: 4, nat: true,
  d: 'Kim radar quét vòng, để lại đuôi mờ và làm sáng các mục tiêu nó đi qua.',
  ln: 'Kim quay số vòng nguyên. Mục tiêu sáng lên theo góc kim nên cũng khớp.',
  st: [['Shape Layer', 'Vòng tròn, trục chữ thập, vạch chia'], ['Đuôi quét ×30', 'Tam giác mảnh, mờ dần, quay chung'], ['Opacity expression', 'Mục tiêu sáng khi kim quét qua rồi tắt dần'], ['Glow', 'Quầng xanh']],
  g: `vec2 q=p/sc;float r=length(q);vec3 c=vec3(0.);float R0=.44;for(int i=1;i<5;i++)c+=c1*smoothstep(.0035,.001,abs(r-R0*float(i)/4.))*(i==4?1.:.4);float I=step(r,R0);c+=c1*.35*I*smoothstep(.0025,.001,min(abs(q.x),abs(q.y)));vec2 a=pol(q);c+=c1*.8*step(R0,r)*step(r,R0+.018)*step(abs(fract(a.x*60.)-.5),.09);ST(1,c) float s=fract(a.x*sign(1.)-turn(1.));s=fract(atan(q.x,q.y)/6.2832-turn(1.));float g=1.-s;float tl=pow(clamp(1.-g/.34,0.,1.),1.6);c+=c1*tl*.55*I*am;c+=c2*I*smoothstep(.006,.001,min(g,s)*6.283*r)*.9;ST(2,c) for(int i=0;i<7;i++){float f=float(i)+1.;float an=h(vec2(f,1.)),d=(.12+.8*h(vec2(f,2.)))*R0;vec2 o=d*vec2(sin(an*6.2832),cos(an*6.2832));float k=fract(turn(1.)-an);float e=length(q-o),b=exp(-k*4.);c+=(c2*smoothstep(.012,.007,e)+c1*smoothstep(.003,.001,abs(e-.012-.03*k)))*b;c+=c1*.002/(e+.01)*b;}ST(3,c) return c+c1*.05*I;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, R = 0.44 * k, i, a, d, list = [], s, tr = L.turn(1), al;
    FX.solid(c, "Nen den");
    for (i = 4; i > 0; i--) { list.push({ size: [2 * R * i / 4, 2 * R * i / 4], stroke: L.c1, width: 4 * u, op: i === 4 ? 100 : 40 }); }
    list.push({ rect: true, size: [2 * R, 3 * u], fill: L.c1, op: 35 }); list.push({ rect: true, size: [3 * u, 2 * R], fill: L.c1, op: 35 });
    for (i = 0; i < 60; i++) { a = i * Math.PI / 30; list.push({ rect: true, size: [5 * u, 0.018 * k], rot: i * 6, pos: [Math.sin(a) * (R + 0.012 * k), -Math.cos(a) * (R + 0.012 * k)], fill: L.c1, op: 80 }); }
    list.push({ size: [2 * R, 2 * R], fill: L.c1, op: 5 });
    FX.shape(c, "Mat radar", list);
    list = [{ rect: true, size: [5 * u, R], pos: [0, -R / 2], fill: L.c2 }]; al = 2 * Math.PI * 0.34 / 30;
    for (i = 0; i < 30; i++) { list.push({ path: [[0, 0], [-Math.sin(i * al) * R, -Math.cos(i * al) * R], [-Math.sin((i + 1) * al) * R, -Math.cos((i + 1) * al) * R]], fill: L.c1, op: Math.min(100, 55 * L.am * Math.pow(1 - i / 30, 1.6)) }); }
    s = FX.shape(c, "Kim quet", list); FX.tr(s, { rot: FX.x("time*" + (360 * tr)) }); FX.blend(s, "ADD");
    list = [];
    for (i = 1; i <= 7; i++) {
      a = L.rnd(i); d = (0.12 + 0.8 * L.rnd(i + 20)) * R;
      list.push({ size: [0.021 * k, 0.021 * k], fill: L.c2, pos: [d * Math.sin(a * 2 * Math.PI), -d * Math.cos(a * 2 * Math.PI)], op: FX.x("100*Math.exp(-4*((time*" + tr + "+" + (1 - a) + ")%1))") });
      list.push({ size: FX.x("d=" + (0.024 * k) + "+" + (0.06 * k) + "*((time*" + tr + "+" + (1 - a) + ")%1); [d,d]"), stroke: L.c1, width: 4 * u, pos: [d * Math.sin(a * 2 * Math.PI), -d * Math.cos(a * 2 * Math.PI)], op: FX.x("100*Math.exp(-4*((time*" + tr + "+" + (1 - a) + ")%1))") });
    }
    FX.shape(c, "Muc tieu", list);
    FX.glow(FX.adj(c, "Glow"), 50, 26 * u, 0.7 * L.am);
  } },

{ id: 'globe', n: 'Quả cầu dữ liệu', tags: ['hud', 'shape', 'energy'], c: ['#1c8cff', '#d6f1ff'], D: 8, nat: true,
  d: 'Quả cầu lưới kinh vĩ tuyến quay chậm, mép sáng. Dùng cho chủ đề mạng lưới, toàn cầu, dữ liệu.',
  ln: 'Lưới có 18 ô quanh cầu, nút sáng lặp lại sau mỗi 6 ô. Quay đúng 6 ô là cả lưới lẫn nút đều khớp.',
  st: [['Grid', 'Lưới ô vuông phẳng'], ['CC Sphere', 'Bọc lưới thành cầu, lộ cả mặt sau'], ['Rotation Y expression', 'Quay đều; độ nghiêng đặt ở Rotation của layer, không đặt trong CC Sphere'], ['Vòng mép + Glow', 'Mép khí quyển sáng']],
  g: `vec2 q=rot(-.35)*p/sc;float R0=.4,r=length(q);vec3 c=vec3(0.);if(r<R0){float z=sqrt(R0*R0-r*r);for(int s=0;s<2;s++){float g=s==0?1.:-1.;vec3 n=vec3(q,z*g)/R0;float la=asin(clamp(n.y,-1.,1.))/PI*9.,lo=atan(n.x,n.z)/6.2832*18.+turn(1.)*6.;vec2 e=abs(fract(vec2(lo,la)+.5)-.5);float cw=max(sqrt(1.-n.y*n.y),.05);vec2 px=vec2(cw*abs(n.z)+.12,sqrt(max(1.-n.y*n.y,0.))*.9+.1);vec2 l=smoothstep(vec2(.04),vec2(.012),e*vec2(.35*cw,.35)/1.);float v=max(l.x,l.y);float d=length(e*vec2(cw,1.));float o=smoothstep(.13,.07,d);float b=h(vec2(mod(floor(lo+.5),6.),floor(la+.5)));c+=(c1*v*.6+c2*o*step(.45,b)*(.6+.4*sin(turn(1.+floor(b*3.))*6.283+b*40.)))*(s==0?1.:.22)*am;}}ST(1,c) ST(2,c) ST(3,c) c+=c1*(smoothstep(R0-.13,R0,r)*step(r,R0)*.75+.011/(abs(r-R0)+.02)*step(R0,r))+c2*smoothstep(.004,.001,abs(r-R0))*.8;return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, W = 1080, n = FX.comp("Luoi phang", { w: 2 * W, h: W, fps: L.fps }, c.duration), s, l, R = 0.4 * k, i, j, list = [], q = W / 9;
    s = FX.solid(n, "Luoi"); FX.add(s, "ADBE Grid", { "Size From": 2, "Width": q, "Border": 7, "Color": L.c1, "Anchor": [q, q / 2 + q * 4] });
    for (i = 0; i < 18; i++) { for (j = 1; j < 9; j++) { if (L.rnd(i % 6 * 9 + j) > 0.45) { list.push({ size: [30, 30], fill: L.c2, pos: [(i - 9 + 0.0) * q + 0, (j - 4.5) * q], op: FX.x("60+40*Math.sin(time*" + (2 * Math.PI * L.turn(1 + i % 3)) + "+" + (i % 6 * 7 + j) + ")") }); } } }
    FX.shape(n, "Diem nut", list);
    FX.solid(c, "Nen den");
    for (i = 1; i >= 0; i--) {
      l = FX.blend(c.layers.add(n), "ADD"); l.name = i ? "Mat sau" : "Mat truoc";
      FX.add(l, "CC Sphere", { "Rotation Y": FX.x("time*" + (120 * L.turn(1))), "Radius": R, "Render": i ? 3 : 2, "Offset": [W, W / 2], "Light Intensity": 0, "Ambient": 100 });
      FX.tr(l, { rot: 20, op: i ? 25 : Math.min(100, 95 * L.am) });
    }
    s = FX.solid(c, "Mep sang", L.c1); FX.ellMask(s, L.cx, L.cy, R, R, 0); FX.ellMask(s, L.cx, L.cy, R * 0.8, R * 0.8, 0.3 * k, "SUBTRACT"); FX.blend(s, "ADD"); FX.tr(s, { op: 70 });
    s = FX.shape(c, "Vong mep", [{ size: [2 * R, 2 * R], stroke: L.c2, width: 4 * u }]);
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 34 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } },

{ id: 'loader', n: 'Vòng tải', tags: ['hud', 'shape'], c: ['#ff5b3a', '#ffd0a8'], D: 3, nat: true,
  d: 'Ba cung tròn đuổi nhau co giãn, kiểu màn hình chờ. Nhỏ lại đặt góc màn hình.',
  ln: 'Mỗi cung quay số vòng nguyên, độ dài cung co giãn theo sin một vòng trọn.',
  st: [['Shape Layer ×3', 'Đường tròn có Stroke đầu tròn'], ['Trim Paths expression', 'Độ dài cung co giãn'], ['Rotation expression', 'Quay ngược chiều, khác tốc độ'], ['Glow', 'Quầng ấm']],
  g: `vec2 q=p/sc;vec3 c=vec3(0.);for(int i=0;i<3;i++){float f=float(i),R0=.3-.075*f,w=.013;float d=abs(length(q)-R0)-w;c+=mix(c1,c2,f*.5)*smoothstep(.002,-.002,d)*.13;float g=mod(f,2.)<.5?1.:-1.;float len=uS<.5||uS>1.5?.38+.3*sin(turn(1.)*6.2832+f*2.1):.4;float a=uS<.5||uS>2.5?turn(1.+f*.0+(f<.5?1.:0.))*g:0.;float x=fract((atan(q.x,q.y)/6.2832-a)*g);x=(x-.5)*6.2832;float hl=len*PI;float dx=max(abs(x)-hl,0.)*R0;float e=length(vec2(dx,length(q)-R0))-w;vec3 m=mix(c1,c2,f*.5);c+=m*smoothstep(.002,-.002,e)*(.35+.75*smoothstep(-hl,hl,x))+m*.0022*am/(max(e,0.)+.009)*.8;}ST(1,c) ST(2,c) ST(3,c) return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, r, m, s, g, E;
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      r = (0.3 - 0.075 * i) * 2 * k; g = i % 2 ? -1 : 1; m = [L.c1[0] + (L.c2[0] - L.c1[0]) * i / 2, L.c1[1] + (L.c2[1] - L.c1[1]) * i / 2, L.c1[2] + (L.c2[2] - L.c1[2]) * i / 2];
      E = "l=19+15*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + "+" + (i * 2.1) + "); ";
      FX.shape(c, "Ranh " + (i + 1), [{ size: [r, r], stroke: m, width: 0.026 * k, op: 13 }]);
      s = FX.shape(c, "Cung " + (i + 1), [{ size: [r, r], stroke: m, width: 0.026 * k, cap: 2, trim: [FX.x(E + "50-l"), FX.x(E + "50+l")] }]);
      FX.tr(s, { rot: FX.x("time*" + (360 * g * L.turn(i ? 1 : 2))) });
    }
    FX.add(FX.adj(c, "Glow"), "ADBE Glo2", { "Glow Threshold": 90, "Glow Radius": 36 * u, "Glow Intensity": 0.8 * L.am, "Glow Colors": 1 });
  } },

/* ================= NỀN & HÌNH KHỐI ================= */
{ id: 'hills', n: 'Sóng xếp lớp', tags: ['bg', 'shape', 'weather'], c: ['#101a4a', '#3fd0c9'], D: 6, nat: true, full: true,
  d: 'Các lớp sóng phẳng chồng nhau trôi ngược chiều. Nền gọn cho tiêu đề, trang giới thiệu.',
  ln: 'Wave Speed bằng số sóng nguyên chia D nên sóng về đúng chỗ.',
  st: [['Shape Layer ×6', 'Mảng phẳng, màu chuyển dần'], ['Wave Warp', 'Mỗi lớp một bước sóng và chiều trôi'], ['Drop Shadow', 'Tách lớp']],
  g: `vec3 c=c1*.55;float w=turn(1.)*2.*PI;for(int i=0;i<6;i++){float f=float(i),g=mod(f,2.)<.5?1.:-1.;float y=.27-.14*f+(uS<.5||uS>1.5?.045*am*sin(p.x*(5.2-.45*f)/sc-g*w+f*1.7):0.);float d=y-p.y;if(uS<.5||uS>2.5)c*=1.-.38*exp(-max(-d,0.)*26.)*step(d,0.);c=mix(c,mix(c1,c2,(f+.6)/6.),smoothstep(-.0012,.0012,d));}ST(1,c) ST(2,c) return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u, i, t, s, W = L.w * 1.3, H = L.h * 1.3;
    FX.solid(c, "Nen dam", [L.c1[0] * 0.55, L.c1[1] * 0.55, L.c1[2] * 0.55]);
    for (i = 0; i < 6; i++) {
      t = (i + 0.6) / 6;
      s = FX.slab(c, "Song " + (i + 1), [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t], Math.round(W), Math.round(H));
      FX.tr(s, { pos: [L.cx, L.cy + (-0.27 + 0.14 * i) * k] });
      FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 48 * u * L.am, "Wave Width": 6.2832 / (5.2 - 0.45 * i) * k * L.sc, "Direction": 90, "Wave Speed": (i % 2 ? -1 : 1) * L.turn(1), "Phase": i * 97 });
      FX.add(s, "ADBE Drop Shadow", { "Opacity": 95, "Direction": 0, "Distance": 10 * u, "Softness": 70 * u });
    }
  } },

{ id: 'dotwave', n: 'Lưới chấm lượn', tags: ['bg', 'shape', 'hud'], c: ['#4a54ff', '#ff7ad9'], D: 5, nat: true,
  d: 'Lưới chấm tròn to nhỏ theo sóng chạy qua. Nền công nghệ, phủ lên ảnh cũng đẹp.',
  ln: 'Kích thước chấm là sin theo vị trí và thời gian, đi số vòng nguyên.',
  st: [['Shape Layer', 'Lưới 22 × 12 chấm'], ['Size expression', 'To nhỏ theo hai sóng chéo'], ['Màu', 'Chuyển dần theo cột']],
  g: `float S=.083*sc;vec2 id=floor(p/S),q=(p/S-id-.5)*S;vec2 o=(id+.5)*S;float w=turn(1.)*2.*PI;float v=uS<.5||uS>1.5?.5+.28*sin(o.x*6.+o.y*4.-w)+.22*sin(length(o-vec2(.3,-.1))*11.-w*2.):.4;float r=S*(.05+.4*v*v*sqrt(am));vec3 g=mix(c1,c2,clamp(o.x*.55+.5+.25*(v-.5),0.,1.));return g*smoothstep(.0018,-.0018,length(q)-r)*(.35+.75*v);`,
  ae: function (c, L) {
    var k = 1080 * L.u, S = 0.083 * k * L.sc, nx = Math.min(16, Math.ceil(L.w / S / 2)), ny = Math.min(9, Math.ceil(L.h / S / 2)), i, j, x, y, t, r, list, w = 2 * Math.PI * L.turn(1);
    for (j = -ny; j < ny; j++) {
      list = [];
      for (i = -nx; i < nx; i++) {
        x = (i + 0.5) * S; y = (j + 0.5) * S; t = Math.max(0, Math.min(1, x / k * 0.55 + 0.5)); r = Math.sqrt(Math.pow(x / k - 0.3, 2) + Math.pow(-y / k + 0.1, 2));
        list.push({ size: FX.x("w=time*" + w + "; v=0.5+0.28*Math.sin(" + (x / k * 6 - y / k * 4) + "-w)+0.22*Math.sin(" + (r * 11) + "-w*2); d=" + (2 * S) + "*(0.05+" + (0.4 * Math.sqrt(L.am)) + "*v*v); [d,d]"), pos: [x, y], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t] });
      }
      FX.shape(c, "Hang " + (j + ny + 1), list);
    }
  } },

{ id: 'squares', n: 'Khung lồng xoáy', tags: ['bg', 'shape', 'hud'], c: ['#ff2f7d', '#30d5ff'], D: 4, nat: true,
  d: 'Các khung vuông lồng nhau lao ra và xoắn dần, tạo cảm giác bay xuyên hầm vuông.',
  ln: 'Khung lớn dần đúng một nấc rồi nấc sau thế chỗ nấc trước, nên lặp vô hạn.',
  st: [['Shape Layer ×14', 'Khung vuông có Stroke'], ['Scale expression', 'Phóng theo hàm mũ, liền nấc'], ['Rotation', 'Xoắn theo kích thước'], ['Glow', 'Viền neon']],
  g: `vec3 c=vec3(0.);float k=uS<.5||uS>1.5?fract(turn(2.)):0.;for(int i=0;i<14;i++){float f=(float(i)+k)/14.;float s=.012*pow(110.,f)*sc;vec2 q=rot(uS<.5||uS>2.5?f*2.4+.25*sin(turn(1.)*6.2832):0.)*p;float d=abs(max(abs(q.x),abs(q.y))-s);float w=.0012+.008*f*f;float a=smoothstep(0.,.25,f);vec3 g=mix(c2,c1,f);c+=(g*smoothstep(w,w*.4,d)+g*.0022*am/(d+.007)*(.3+f))*a;}ST(1,c) ST(2,c) ST(3,c) return c;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, i, s, F0, t = "((time*" + L.turn(2) + ")%1)";
    FX.solid(c, "Nen den");
    for (i = 0; i < 14; i++) {
      F0 = "f=(" + i + "+" + t + ")/14; ";
      FX.shape(c, "Khung " + (i + 1), [{ rect: true, size: FX.x(F0 + "s=" + (0.024 * k) + "*Math.pow(110,f); [s,s]"), width: FX.x(F0 + (2.4 * u) + "+" + (16 * u) + "*f*f"), stroke: FX.x(F0 + "[" + L.c2[0] + "+f*" + (L.c1[0] - L.c2[0]) + "," + L.c2[1] + "+f*" + (L.c1[1] - L.c2[1]) + "," + L.c2[2] + "+f*" + (L.c1[2] - L.c2[2]) + ",1]"), rot: FX.x(F0 + "f*137.5+14.3*Math.sin(time*" + (2 * Math.PI * L.turn(1)) + ")"), op: FX.x(F0 + "100*Math.min(1,f*4)") }]);
    }
    s = FX.adj(c, "Glow"); FX.add(s, "ADBE Glo2", { "Glow Threshold": 60, "Glow Radius": 30 * u, "Glow Intensity": 0.9 * L.am, "Glow Colors": 1 });
  } },

/* ================= CHUYỂN CẢNH ================= */
{ id: 'dotwipe', n: 'Chấm bi lan', tags: ['trans', 'shape', 'anime'], c: ['#ffffff', '#ffffff'], D: 2, nat: true, matte: true,
  d: 'Chấm tròn nở dần từ trái sang phải tới khi phủ kín. Chuyển cảnh kiểu truyện tranh.',
  ln: 'Độ phủ đi 0 → 100 → 0 theo cos. Chọn "Không loop" để lấy một chiều.',
  st: [['Shape Layer', 'Lưới chấm tròn'], ['Size expression', 'Cột bên trái nở trước, cột phải nở sau']],
  g: `float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float S=.11*sc;vec2 id=floor(p/S);vec2 q=(p/S-id-.5);float x=(id.x+.5)*S/1.7778+.5;float W=.35+.45*am;float r=.76*clamp(k*(1.+W)/W-x/W,0.,1.);if(uS>.5&&uS<1.5)r=.3;return c1*smoothstep(.02,-.02,length(q)-r)*step(.005,r);`,
  ae: function (c, L) {
    var k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", S = Math.max(0.11 * 1080 * L.u * L.sc, L.w / 24), nx = Math.ceil(L.w / S / 2), ny = Math.ceil(L.h / S / 2), W = 0.35 + 0.45 * L.am, i, j, list;
    for (j = -ny; j < ny; j++) {
      list = [];
      for (i = -nx; i < nx; i++) { list.push({ size: FX.x("d=" + (1.52 * S) + "*Math.max(0,Math.min(1," + k + "*" + ((1 + W) / W) + "-(" + (((i + 0.5) * S / L.w + 0.5) / W) + "))); [d,d]"), pos: [(i + 0.5) * S, (j + 0.5) * S], fill: L.c1 }); }
      FX.shape(c, "Hang " + (j + ny + 1), list);
    }
    FX.solid(c, "Nen den").moveToEnd();
  } },

{ id: 'liquid', n: 'Chất lỏng dâng', tags: ['trans', 'weather', 'anime'], c: ['#ffffff', '#ffffff'], D: 3, nat: true, matte: true,
  d: 'Mặt sóng dâng từ dưới lên phủ kín màn hình. Dùng làm Luma Matte để chuyển cảnh.',
  ln: 'Dâng lên rồi rút xuống theo cos, sóng chạy số vòng nguyên.',
  st: [['Solid trắng', 'Khối chất lỏng'], ['Position expression', 'Dâng theo thời gian'], ['Wave Warp ×2', 'Mặt sóng gợn, hai bước sóng']],
  g: `float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float w=turn(2.)*2.*PI;float y=mix(-.68,.68,k);if(uS<.5||uS>2.5)y+=am*(.06*sin(p.x*5./sc-w)+.032*sin(p.x*11./sc+w));if(uS>.5&&uS<1.5)y=0.;return c1*smoothstep(.002,-.002,p.y-y);`,
  ae: function (c, L) {
    var u = L.u, K = 1080 * u, k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", s, H = L.h * 1.6, m = 0.5 * L.h + 0.18 * K * L.am;
    s = FX.slab(c, "Chat long", L.c1, Math.round(L.w * 1.3), Math.round(H));
    FX.tr(s, { pos: FX.x("[" + L.cx + "," + (L.cy + m) + "-" + (2 * m) + "*" + k + "]") });
    FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 65 * u * L.am, "Wave Width": 1.2566 * K * L.sc, "Direction": 90, "Wave Speed": L.turn(2) });
    FX.add(s, "ADBE Wave Warp", { "Wave Type": 1, "Wave Height": 35 * u * L.am, "Wave Width": 0.5712 * K * L.sc, "Direction": 90, "Wave Speed": -L.turn(2) });
    FX.solid(c, "Nen den").moveToEnd();
  } },

{ id: 'panels', n: 'Dải màu lướt', tags: ['trans', 'shape', 'anime'], c: ['#ff4f5e', '#2f4bff'], D: 2, nat: true, alpha: true,
  d: 'Năm dải màu chéo lướt qua, phủ kín màn hình ở giữa. Đặt điểm cắt cảnh đúng lúc phủ kín (giữa chu kỳ).',
  ln: 'Đầu và cuối chu kỳ dải đều ở ngoài khung nên lặp là khớp.',
  st: [['Shape Layer ×5', 'Hình bình hành lớn, màu chuyển dần'], ['Position expression', 'Vào nhanh, dừng giữa, ra nhanh, lệch nhịp']],
  g: `float u=fract(turn(1.));vec3 c=vec3(0.);A=0.;float x=p.x+p.y*.32;for(int i=0;i<5;i++){float f=float(i);float a=clamp((u-.045*f*(.5+.5*am))/.36,0.,1.),b=clamp((u-.52-.045*(4.-f)*(.5+.5*am))/.28,0.,1.);a=1.-pow(1.-a,3.);b=b*b*b;if(uS>.5&&uS<1.5){a=.5+.09*(4.-f);b=0.;}float l=-1.1+2.2*b,r=-1.1+2.2*a;float v=smoothstep(-.0015,.0015,x-l)*smoothstep(.0015,-.0015,x-r);c=mix(c,mix(c1,c2,f/4.),v);A=max(A,v);}ST(1,c) return c;`,
  ae: function (c, L) {
    var i, t, s, k = 0.5 + 0.5 * L.am, W = L.w * 0.5 + L.h * 0.2, H = L.h * 0.55, P, sk = 0.32 * H;
    for (i = 0; i < 5; i++) {
      t = i / 4; s = FX.shape(c, "Dai " + (i + 1), [{ path: [[-W + sk - W * 0.0, H], [W + sk, H], [W - sk, -H], [-W - sk, -H]], fill: [L.c1[0] + (L.c2[0] - L.c1[0]) * t, L.c1[1] + (L.c2[1] - L.c1[1]) * t, L.c1[2] + (L.c2[2] - L.c1[2]) * t] }]);
      P = FX.u(L, 1, 0) + "a=clamp((u-" + (0.045 * i * k) + ")/0.36,0,1); b=clamp((u-" + (0.52 + 0.045 * (4 - i) * k) + ")/0.28,0,1); a=1-Math.pow(1-a,3); b=b*b*b; ";
      FX.tr(s, { pos: FX.x(P + "[" + L.cx + "+" + (2.05 * W) + "*(a-1+b)," + L.cy + "]") });
    }
  } },

{ id: 'starwipe', n: 'Mở hình sao', tags: ['trans', 'shape', 'party'], c: ['#ffffff', '#ffffff'], D: 2, nat: true, matte: true,
  d: 'Ngôi sao xoay và lớn dần tới khi phủ kín khung hình. Chuyển cảnh kiểu hoạt hình cũ.',
  ln: 'Lớn lên rồi thu lại theo cos. Chọn "Không loop" để lấy một chiều.',
  st: [['Polystar 5 cánh', 'Hình sao trắng'], ['Scale expression', 'Lớn dần tới khi phủ kín'], ['Rotation expression', 'Xoay theo độ mở']],
  g: `float k=cyc>.5?.5-.5*cos(turn(1.)*2.*PI):min(T,1.);float r=uS>.5&&uS<1.5?.35:2.75*k*k*sc;vec2 q=rot(uS<.5||uS>2.5?-k*1.2566*am:0.)*p;vec2 a=pol(q);float an=mod(atan(q.x,q.y)+PI/5.,2.*PI/5.)-PI/5.;an=abs(an);vec2 s=a.y*vec2(sin(an),cos(an));vec2 A0=vec2(0.,r),B=.5*r*vec2(sin(PI/5.),cos(PI/5.));vec2 e=B-A0;float d=(s.x-A0.x)*e.y-(s.y-A0.y)*e.x;d/=max(length(e),1e-4);return c1*(r<.001?0.:smoothstep(-.0015,.0015,d));`,
  ae: function (c, L) {
    var k = L.loop === "native" ? "(0.5-0.5*Math.cos(time*" + (2 * Math.PI * L.turn(1)) + "))" : "Math.min(time/" + L.D + ",1)", R = Math.sqrt(L.w * L.w + L.h * L.h) * 1.25 * Math.max(1, L.sc);
    FX.tr(FX.shape(c, "Ngoi sao", [{ star: [5, R, R / 2], fill: L.c1 }]), { scale: FX.x("k=" + k + "; s=100*k*k; [s,s]"), rot: FX.x("72*" + L.am + "*" + k) });
    FX.solid(c, "Nen den").moveToEnd();
  } }
);

TAGS.push(['skill', 'Chiêu thức', '#d95fd0'], ['party', 'Lễ hội', '#f2c14e']);

RECIPES.push(
  { n: 'Triệu hồi', d: 'Trận pháp xoay dưới nền, năng lượng hút vào tâm, hào quang bốc lên.', D: 4, l: [['mcircle', 'ADD', 90, 100, 0, 0, { c1: '#8a4dff', c2: '#efe2ff' }], ['charge', 'ADD', 85, 75, 0, 0, { c1: '#b06bff', c2: '#ffffff' }], ['aura', 'ADD', 60, 80, 0, .05, { c1: '#6a3dff', c2: '#e8d9ff' }]] },
  { n: 'Đêm hội', d: 'Pháo hoa trên nền trời sao, giấy màu rơi phía trước.', D: 5, l: [['stars', 'ADD', 70, 100, 0, 0], ['firework', 'ADD', 100, 100, 0, .05], ['confetti', 'NORMAL', 100, 100, 0, 0]] },
  { n: 'Cú nổ điện ảnh', d: 'Cầu lửa, sóng xung kích và tàn lửa bay lên trong khói.', D: 3, l: [['smoke', 'SCREEN', 35, 100, 0, 0], ['boom', 'ADD', 100, 100, 0, 0], ['shock', 'ADD', 70, 110, 0, 0, { c1: '#ff9a4d', c2: '#fff1d6' }], ['embers', 'ADD', 90, 100, 0, 0]] },
  { n: 'Đêm phương Bắc', d: 'Cực quang trên trời sao, sao băng xẹt ngang, tuyết rơi nhẹ.', D: 8, l: [['stars', 'ADD', 80, 100, 0, 0], ['aurora', 'ADD', 90, 100, 0, .05], ['meteor', 'ADD', 80, 100, 0, 0], ['snow', 'SCREEN', 55, 100, 0, 0]] },
  { n: 'Trung tâm điều khiển', d: 'Quả cầu dữ liệu, radar góc trái, vòng tải góc phải, phổ âm dưới đáy.', D: 8, l: [['dotwave', 'SCREEN', 14, 100, 0, 0], ['globe', 'ADD', 100, 80, 0, .06], ['radar', 'ADD', 85, 38, -.62, .05], ['loader', 'ADD', 85, 42, .62, .05, { c1: '#19b8ff', c2: '#d6f1ff' }], ['audio', 'ADD', 70, 45, 0, -.4, { c1: '#1c8cff', c2: '#2de2ff' }]] },
  { n: 'Mùa hoa anh đào', d: 'Tia nắng xiên, cánh hoa rơi, đốm lấp lánh.', D: 6, l: [['godrays', 'SCREEN', 55, 100, 0, 0, { c1: '#ffb27a', c2: '#fff3dc' }], ['petals', 'NORMAL', 100, 100, 0, 0], ['sparkle', 'ADD', 60, 100, 0, 0]] },
  { n: 'Kiếm khí', d: 'Nhát chém xanh, tia điện và vụ sóng nhỏ ở điểm trúng.', D: 1.5, l: [['slash', 'ADD', 100, 100, 0, 0], ['shock', 'ADD', 55, 60, 0, 0, { c1: '#3f9dff', c2: '#ffffff' }], ['lightning', 'ADD', 50, 90, 0, 0]] }
);
