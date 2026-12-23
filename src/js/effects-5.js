/* Đợt 3: kiểu Video Copilot và Trapcode. need = plugin phải có, alt = hiệu ứng thay bằng đồ có sẵn của AE.
   FX.plug ghi tham số bằng 4 số cuối của matchName (tên hiển thị của Saber/Trapcode bị trùng nhau). */
FXS.push(
/* ================= SABER ================= */
{ id: 'sabersword', n: 'Kiếm ánh sáng Saber', tags: ['plug', 'energy'], need: 'Saber', alt: 'laser', c: ['#1f7bff', '#aeb6c2'], D: 4, nat: true,
  d: 'Lưỡi kiếm bật lên từ chuôi, vung qua lại rồi thu về. Màu 1 là màu quầng, màu 2 là chuôi.',
  ln: 'Kiếm tắt hẳn ở đầu và cuối chu kỳ, góc vung chạy theo một vòng sin.',
  st: [['Saber', 'Core Type: Saber, hai điểm Core Start và Core End'], ['Glow Intensity + Glow Spread', 'Quầng màu quanh lõi trắng'], ['Expression cho Core End', 'Bật lên, vung, thu về'], ['Shape Layer', 'Chuôi kiếm xoay cùng góc']],
  g: `float u=fract(turn(1.)),k=smoothstep(.03,.16,u)*(1.-smoothstep(.84,.96,u)),a=.6*sin(u*2.*PI);if(uS>.5&&uS<2.5){k=1.;a=0.;}vec2 d=vec2(sin(a),cos(a)),q=p/sc-vec2(0.,-.3);float x=dot(q,d),r=length(q-d*clamp(x,0.,.68*k)),o=step(.001,k);vec3 c=vec3(smoothstep(.0085,.004,r))*o;ST(1,c) c+=c1*am*o*(.011/(r+.008)+.35*exp(-r*9.));ST(2,c) ST(3,c) float y=abs(dot(q,vec2(d.y,-d.x)));float m=smoothstep(.0125,.0105,y)*step(x,-.012)*step(-.13,x);return mix(c,c2*(.55+.45*cos(y*110.))*(.6+.4*step(.4,fract(x*45.))),m);`,
  ae: function (c, L) {
    var u = L.u, K = "u=(time*" + L.turn(1) + ")%1; k=ease(u,0.03,0.16,0,1)*ease(u,0.84,0.96,1,0); a=0.6*Math.sin(u*2*Math.PI); ", y = L.cy + 324 * u * L.sc, R = 734 * u * L.sc, s = FX.solid(c, "Saber"), h, i, list = [];
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0003": L.c1, "0004": 50 * L.am, "0005": 3.4 * u * L.sc, "0006": [L.cx, y], "0007": FX.x(K + "[" + L.cx + "+Math.sin(a)*k*" + R + "," + y + "-Math.cos(a)*k*" + R + "]"), "0018": 0 });
    FX.tr(s, { op: FX.x(K + "k>0.002?100:0") });
    for (i = 0; i < 5; i++) { list.push({ rect: true, size: [25 * u * L.sc, 5 * u * L.sc], pos: [0, (30 + 22 * i) * u * L.sc], fill: [0.12, 0.13, 0.15] }); }
    list.push({ rect: true, size: [25 * u * L.sc, 128 * u * L.sc], round: 4 * u, pos: [0, 77 * u * L.sc], fill: L.c2 });
    h = FX.shape(c, "Chuoi kiem", list); FX.tr(h, { pos: [L.cx, y], rot: FX.x(K + "a*180/Math.PI") });
  } },

{ id: 'saberring', n: 'Vòng Saber chạy', tags: ['plug', 'energy', 'frame'], need: 'Saber', alt: 'frame', c: ['#ff5a1f', '#2fa4ff'], D: 4, nat: true,
  d: 'Hai cung sáng đuôi nhọn chạy ngược chiều trên hai vòng tròn. Hợp làm khung logo hoặc vòng tải.',
  ln: 'Mask Evolution quay đúng số vòng nguyên nên khớp tuyệt đối.',
  st: [['Mask tròn + Saber', 'Core Type: Layer Masks'], ['Start / End Offset', 'Chỉ giữ một phần đường, End Size 0 cho đuôi nhọn'], ['Mask Evolution', 'Cung sáng chạy quanh mask'], ['Bản thứ hai', 'Vòng nhỏ hơn, chạy ngược']],
  g: `vec3 c=vec3(0.);float n=uS>.5&&uS<3.5?1.:2.;for(int i=0;i<2;i++){float f=float(i);if(f>=n)break;float R=(.34-.09*f)*sc,s=f<.5?1.:-1.,l=length(p),a=fract(s*(atan(p.x,p.y)/(2.*PI)-(uS>.5&&uS<2.5?0.:s*turn(1.))));float on=uS>.5&&uS<1.5?1.:step(.3,a),w=uS>.5&&uS<1.5?1.:(a-.3)/.7;vec2 e=R*vec2(cos(.0),0.);float r=abs(l-R);if(a<.3){float da=min(a,.3-a)*2.*PI;r=sqrt(max(l*l+R*R-2.*l*R*cos(da),0.));w=smoothstep(.3,0.,a);}c+=vec3(smoothstep(.007*w+.001,.002*w,r))*on+(f<.5?c1:c2)*am*w*(.009/(r+.008)+.25*exp(-r*11.));}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, i, s, R;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber vong " + (i + 1)); R = (367 - 97 * i) * u * L.sc; FX.ellMask(s, L.cx, L.cy, R, R, 0);
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 2, "0003": i ? L.c2 : L.c1, "0004": 42 * L.am, "0005": 3.2 * u, "0111": 0, "0008": 70, "0010": i ? 100 : 0, "0011": i ? 0 : 100, "0119": FX.x("time*" + (360 * L.turn(1) * (i ? -1 : 1))), "0018": 0 }); FX.blend(s, "ADD");
    }
  } },

{ id: 'sabertext', noimg: true, n: 'Chữ Saber neon', tags: ['plug', 'text'], need: 'Saber', alt: 'neon', c: ['#12a8ff', '#ffffff'], D: 4, nat: true, txt: true,
  d: 'Viền chữ phát sáng, chập chờn như bóng neon sắp cháy rồi sáng ổn định.',
  ln: 'Nhịp chập chờn lấy theo bước có chu kỳ, phần sáng ổn định thở theo sin.',
  st: [['Text Layer', 'Chữ nguồn, tắt mắt hiển thị'], ['Saber', 'Core Type: Text Layer, chọn lớp chữ'], ['Glow Intensity', 'Quầng xanh tỏa rộng'], ['Expression', 'Chập chờn 12 bước mỗi giây']],
  g: `vec3 m=tx(p/sc);ST(1,c2*m.r) float o=smoothstep(.06,.5,m.g)*(1.-smoothstep(.5,.94,m.g));o=pow(o,.8)*2.;vec3 c=c2*clamp(o*o,0.,1.);ST(2,c) c+=c1*am*(m.g*.55+m.b*1.25+o*.45);ST(3,c) float s=stp(12.),u=T,f=u<.3?mix(.12,1.,step(.45,h(s+3.))):.92+.08*sin(turn(4.)*2.*PI);return c*f;`,
  ae: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 430 * u * L.sc, [1, 1, 1]), s = FX.solid(c, "Saber"), st = L.step(12);
    FX.plug(s, "VIDEOCOPILOT LightSaber", { "0109": 3, "0132": t.index, "0003": L.c1, "0004": 45 * L.am, "0005": 2 * u, "0018": 0 });
    t.enabled = false;
    if (Math.min(L.c2[0], L.c2[1], L.c2[2]) < 0.99) { FX.add(s, "ADBE Tint", { "Map White To": L.c2, "Amount to Tint": 25 }); }
    FX.tr(s, { op: FX.x("u=(time%" + L.D + ")/" + L.D + "; seedRandom(" + st + "+" + L.seed + ",true); u<0.3?(random()>0.45?100:12):92+8*Math.sin(time*" + (2 * Math.PI * L.turn(4)) + ")") });
  } },

/* ================= PARTICULAR ================= */
{ id: 'porbit', n: 'Vệt hạt lượn Particular', tags: ['plug', 'magic'], need: 'Trapcode Particular', alt: 'sparkle', c: ['#2a8cff', '#ffd27a'], D: 5, nat: false, pre: 3,
  d: 'Nguồn phát bay theo hình số 8, thả lại hàng nghìn hạt li ti bị gió xoáy kéo thành dải.',
  ln: 'Hạt sinh ngẫu nhiên nên dùng Crossfade. Có 3 giây chạy trước để dải hạt đã đầy từ khung đầu.',
  st: [['Emitter Position', 'Expression sin / cos cho nguồn phát bay'], ['Particles/sec cao, Velocity thấp', 'Hạt rơi lại thành vệt'], ['Air Turbulence', 'Affect Position làm vệt xoắn'], ['Hệ thứ hai', 'Ít hạt hơn, to hơn, màu 2']],
  g: `vec3 c=vec3(0.);float N=46.*sp;for(int i=0;i<110;i++){float b=floor((t+9.)*N)-float(i),bt=b/N,a=(t+9.-bt)*sp/2.4;if(a>1.)break;float x=bt*1.35*sp;vec2 q=vec2(.6*sin(x),.23*sin(2.*x))*sc;vec2 r=vec2(h(vec2(b,1.)),h(vec2(b,2.)))-.5;if(uS>1.5||uS<.5)q+=r*(.02+.16*a);if(uS>2.5||uS<.5)q+=(vec2(fbm3(q*3.,bt*.6+a),fbm3(q*3.+9.,bt*.6+a))-.5)*.5*a;float w=h(vec2(b,3.)),z=(uS<.5||uS>3.5)&&w>.86?1.:0.;float d=length(p-q);c+=(z>.5?c2:c1)*am*(1.-a)*(z>.5?.0055:.0038)/(d+.002)*smoothstep(.12,.0,d);}return min(c+c*c*.4,1.);`,
  ae: function (c, L) {
    var u = L.u, i, s, P = FX.x("a=(time+9)*" + (1.35 * L.sp) + "; [" + L.cx + "+Math.sin(a)*" + (648 * u * L.sc) + "," + L.cy + "-Math.sin(2*a)*" + (248 * u * L.sc) + ",Math.cos(a)*" + (250 * u * L.sc) + "]");
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Hat to" : "Vet hat");
      FX.plug(s, "tc Particular", { "0146": (i ? 260 : 5200) * L.am, "0581": P, "0011": (i ? 60 : 22) * u, "0012": 60, "0013": 4, "0002": 2.4 / L.sp, "0065": 40, "0027": (i ? 7 : 2.6) * u, "0074": 60, "0033": i ? 90 : 75, "0075": 60, "0070": i ? L.c2 : L.c1, "0069": 2, "0711": 130 * u * L.sc, "0230": 100 * L.seed + i });
      FX.blend(s, "ADD");
    }
    FX.glow(FX.adj(c, "Glow"), 25, 45 * u, 0.9 * L.am);
  } },

{ id: 'pportal', n: 'Cổng tia lửa Particular', tags: ['plug', 'magic', 'win'], need: 'Trapcode Particular', alt: 'portal', c: ['#ff8a1c', '#fff0c4'], D: 4, nat: false, pre: 2,
  d: 'Vòng tia lửa quay tít mở ra cổng dịch chuyển, tàn lửa văng theo tiếp tuyến rồi rơi.',
  ln: 'Dùng Crossfade. Hạt sống dưới một giây nên đoạn phủ rất khó thấy.',
  st: [['Emitter Position', 'Chạy vòng tròn hai vòng mỗi giây'], ['Velocity from Motion', 'Hạt văng theo hướng quay'], ['Gravity', 'Tàn lửa rơi xuống'], ['Vòng lõi + Glow', 'Viền sáng nối liền các tia']],
  g: `vec3 c=vec3(0.);float R=.31*sc,l=length(p),an=atan(p.y,p.x);for(int i=0;i<120;i++){float N=130.*sp,b=floor((t+5.)*N)-float(i),bt=b/N,a=(t+5.-bt)*sp/.95;if(a>1.)break;float g=-bt*12.6*sp+h(vec2(b,5.))*.5;vec2 e=vec2(cos(g),sin(g)),v=vec2(e.y,-e.x);float k=h(vec2(b,1.));vec2 q=e*R*(1.+.03*(h(vec2(b,2.))-.5)),V=v*(.1+.5*k)+e*(.02+.22*h(vec2(b,4.)));if(uS>.5&&uS<1.5)V*=0.;float gr=uS<.5||uS>2.5?.42:0.;vec2 P=q+V*a*.8*sc-vec2(0.,gr*a*a)*sc;V-=vec2(0.,gr*2.*a);V=normalize(V+vec2(1e-4));vec2 w=p-P;float s=dot(w,V),d=length(w-V*clamp(s,-.035*(1.-a)*sc,0.));c+=mix(c2,c1,smoothstep(0.,.35,a))*am*(1.-a)*.0024/(d+.0016)*smoothstep(.07,0.,d);}if(uS<.5||uS>3.5){float n=rdg(vec2(an*2.,l*9.-t*2.),t*3.*sp);float r=abs(l-R-.012*(n-.5));c+=c1*am*(.004/(r+.004)+.18*exp(-r*18.))+c2*smoothstep(.006,.001,r)*.8;}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, R = 335 * u * L.sc, i, s, r;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Tan lua xa" : "Tia lua");
      FX.plug(s, "tc Particular", { "0146": (i ? 1500 : 7000) * L.am, "0581": FX.x("a=time*" + (4 * Math.PI * L.sp) + "+" + i * Math.PI + "; [" + L.cx + "+Math.cos(a)*" + R + "," + L.cy + "+Math.sin(a)*" + R + ",0]"), "0011": (i ? 150 : 55) * u, "0012": 90, "0013": i ? 14 : 6, "0002": (i ? 1.1 : 0.7) / L.sp, "0065": 70, "0027": (i ? 3.6 : 2.6) * u, "0074": 70, "0070": i ? L.c1 : [(L.c1[0] + L.c2[0]) / 2, (L.c1[1] + L.c2[1]) / 2, (L.c1[2] + L.c2[2]) / 2], "0069": 2, "0017": 260 * u, "0230": 100 * L.seed + i });
      FX.blend(s, "ADD");
    }
    r = FX.shape(c, "Vong loi", [{ size: [2 * R, 2 * R], stroke: L.c2, width: 5 * u }]); FX.displace(r, L, 9 * L.am, 24, 3); FX.blend(r, "ADD");
    r = FX.shape(c, "Quang", [{ size: [2 * R, 2 * R], stroke: L.c1, width: 26 * u }]); FX.blur(r, 26 * u); FX.blend(r, "ADD"); FX.tr(r, { op: 60 });
    FX.glow(FX.adj(c, "Glow"), 30, 40 * u, 0.9 * L.am);
  } },

{ id: 'pburst', hit: 1, n: 'Nổ hạt cầu Particular', tags: ['plug', 'win', 'coin'], need: 'Trapcode Particular', alt: 'firework', c: ['#ff4d6d', '#ffd75e'], D: 3, nat: true,
  d: 'Hai lớp cầu hạt bung ra, bị không khí hãm lại, trôi rối rồi rơi và tắt.',
  ln: 'Mỗi chu kỳ một cú nổ, hạt tắt hết trước khi vòng mới bắt đầu.',
  st: [['Particles/sec', 'Expression bật vài khung rồi về 0'], ['Velocity + Air Resistance', 'Bung nhanh, hãm gấp'], ['Gravity + Turbulence', 'Rơi và rối nhẹ'], ['Lớp thứ hai', 'Chậm hơn, nằm trong, màu 2']],
  g: `float u=fract(turn(1.));vec3 c=vec3(0.);for(int i=0;i<130;i++){float f=float(i),z=2.*h(vec2(f,1.))-1.,g=h(vec2(f,2.))*2.*PI,in2=step(.6,h(vec2(f,3.)));if(uS>.5&&uS<3.5)in2=0.;float l=.55+.4*h(vec2(f,4.)),a=u/l;if(a>1.)continue;float R=mix(.4,.22,in2)*(.94+.1*h(vec2(f,6.)))*(uS>.5&&uS<1.5?u*1.6:1.-exp(-7.*u))*sc;vec2 q=R*vec2(sqrt(1.-z*z)*cos(g),z);if(uS<.5||uS>2.5){q.y-=.24*u*u*sc;q+=(vec2(fbm3(q*4.,u*2.),fbm3(q*4.+7.,u*2.))-.5)*.22*u;}float d=length(p-q);c+=mix(c1,c2,in2)*am*(1.-a)*(.75+.5*sin(f*7.+u*70.))*.0052/(d+.0025)*smoothstep(.14,0.,d);}c+=c2*exp(-length(p)*9.)*exp(-u*26.)*1.6;return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, P = 1 / L.turn(1), i, s;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, i ? "Lop trong" : "Lop ngoai");
      FX.plug(s, "tc Particular", { "0146": FX.x("time%" + P + "<0.1?" + ((i ? 9000 : 16000) * L.am) + ":0"), "0581": [L.cx, L.cy, 0], "0011": (i ? 640 : 1150) * u * L.sc, "0012": i ? 35 : 8, "0018": 2.2, "0017": 55 * u, "0002": P * 0.92, "0065": 45, "0027": (i ? 5 : 4) * u, "0074": 50, "0070": i ? L.c2 : L.c1, "0069": 2, "0042": 60 * u, "0230": 100 * L.seed + i });
      FX.tr(s, { op: FX.x("u=(time%" + P + ")/" + P + "; ease(u,0.35,0.93,100,0)") }); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Chop", [{ size: [260 * u, 260 * u], fill: L.c2 }]); FX.blur(s, 90 * u); FX.blend(s, "ADD"); FX.tr(s, { op: FX.x("100*Math.exp(-26*(time%" + P + ")/" + P + ")") });
    FX.glow(FX.adj(c, "Glow"), 25, 50 * u, 1 * L.am);
  } },

{ id: 'psmoke', n: 'Khói cuộn Particular', tags: ['plug', 'fire'], need: 'Trapcode Particular', alt: 'puff', c: ['#6a3dff', '#ff9ad5'], D: 5, nat: false, pre: 4,
  d: 'Cột khói màu cuộn lên từ một điểm, dày ở gốc và tan dần khi lên cao.',
  ln: 'Dùng Crossfade. Khói mềm nên đoạn phủ gần như không thấy.',
  st: [['Hạt cầu rất mềm', 'Sphere Feather 100, Opacity thấp'], ['Direction hướng lên', 'Velocity vừa, Life dài'], ['Turbulence Field', 'Affect Position làm khói cuộn'], ['Tritone', 'Khói xám thành hai màu']],
  g: `float y=p.y+.46,w=(.03+.24*y)*sc;vec2 q=p;q.y-=t*.22*sp;if(uS<.5||uS>1.5)q+=0.;float b=fbm(q*vec2(4.,3.)/sc,t*.35*sp);if(uS<.5||uS>2.5)b=fbm(q*4.5/sc+(b-.5)*2.4,t*.4*sp);float x=p.x+(uS<.5||uS>1.5?(fbm3(vec2(q.y*2.2,3.),t*.3*sp)-.5)*.5*y:0.);float e=exp(-x*x/(w*w))*smoothstep(-.01,.05,y)*smoothstep(1.02,.35,y);float v=e*cn(b,2.4,.12)*am*(1.15-.5*y);ST(3,v) return tri(v);`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Khoi");
    FX.plug(s, "tc Particular", { "0146": 150, "0581": [L.cx, L.cy + 500 * u, 0], "0113": 2, "0112": 90, "0010": 9, "0011": 215 * u * L.sp, "0012": 25, "0002": 4 / L.sp, "0065": 25, "0029": 100, "0027": 74 * u * L.sc, "0074": 60, "0033": 7 * L.am, "0075": 50, "0070": [1, 1, 1], "0042": 520 * u * L.sc, "0045": 1.2, "0046": 5, "0047": 4, "0230": 100 * L.seed });
    FX.add(s, "ADBE Corner Pin", { "Upper Left": [-0.9 * L.w, -0.45 * L.h], "Upper Right": [1.9 * L.w, -0.45 * L.h], "Lower Left": [0.1 * L.w, L.h], "Lower Right": [0.9 * L.w, L.h] }); FX.displace(s, L, 70, 90, 1);
    FX.solid(c, "Nen den").moveToEnd();
    s = FX.adj(c, "Van khoi + mau"); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 190, "Brightness": 22, "Complexity": 7, W: 190, H: 230, "Offset Turbulence": FX.x("[" + L.cx + "," + L.cy + "-time*" + (230 * u * L.sp) + "]"), "Blending Mode": 5 }, 1);
    FX.tritone(s, L);
  } },

/* ================= TAO, SHINE, STARGLOW, 3D STROKE ================= */
{ id: 'starglow', n: 'Sao lấp lánh Starglow', tags: ['plug', 'light', 'coin'], need: 'Trapcode Starglow', alt: 'sparkle', c: ['#4d8dff', '#ffc46b'], D: 4, nat: true,
  d: 'Những điểm sáng nhỏ bung thành ngôi sao tám cánh, cánh dọc ngang và cánh chéo khác màu.',
  ln: 'Mỗi điểm chớp theo số nhịp nguyên trong chu kỳ.',
  st: [['Shape Layer', 'Các điểm tròn nhỏ, to nhỏ theo expression'], ['Starglow', 'Streak Length kéo tám cánh'], ['Hai bản + Tint', 'Cánh thẳng màu 1, cánh chéo màu 2']],
  g: `vec3 c=vec3(0.);for(int i=0;i<16;i++){float f=float(i);vec2 o=vec2(h(vec2(f,1.))-.5,h(vec2(f,2.))-.5)*vec2(1.6,.86);float k=pow(max(0.,sin(PI*2.*fract(turn(1.+floor(h(vec2(f,3.))*2.9))+h(vec2(f,4.))))),2.)*(.45+.55*h(vec2(f,5.)));vec2 d=abs(p-o)/sc;float r=length(d);c+=vec3(smoothstep(.011*k,.004*k,r));if(uS>.5&&uS<1.5)continue;float L=.17*k*am+.001,A1=smoothstep(L,0.,max(d.x,d.y))*.0016/(min(d.x,d.y)+.0016);vec2 e=vec2(d.x+d.y,abs(d.x-d.y))*.7071;float B=smoothstep(L*.6,0.,e.x)*.0013/(e.y+.0013);c+=c1*A1*k*1.5+(uS>.5&&uS<2.5?c1:c2)*B*k*1.2+c1*.12*k*exp(-r*22.);}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, i, s = [], a, r;
    for (i = 0; i < 16; i++) {
      r = (15 + 15 * L.rnd(i + 40)) * u;
      s.push({ size: [r, r], fill: [1, 1, 1], pos: [(L.rnd(i) - 0.5) * L.w * 0.9, (L.rnd(i + 20) - 0.5) * L.h * 0.86], scale: FX.x("k=Math.pow(Math.max(0,Math.sin(2*Math.PI*(time*" + L.turn(1 + Math.floor(L.rnd(i + 60) * 2.9)) + "+" + L.rnd(i + 80) + "))),2); [100*k,100*k]") });
    }
    for (i = 0; i < 2; i++) {                 /* preset 9 = cánh trắng hình chữ thập, sau đó chỉnh độ dài từng hướng */
      a = FX.shape(c, i ? "Canh cheo" : "Canh thang", s);
      FX.plug(a, "tc Starglow", { "0059": 9, "0003": 40, "0010": (i ? 44 : 80) * L.sc, "0021": 7 * L.am, "0012": i ? 0 : 1, "0013": i ? 0 : 1, "0014": i ? 0 : 1, "0015": i ? 0 : 1, "0016": i, "0017": i, "0018": i, "0019": i });
      FX.add(a, "ADBE Tint", { "Map White To": i ? L.c2 : L.c1, "Amount to Tint": 100 }); FX.blend(a, "ADD");
    }
    FX.blend(FX.shape(c, "Loi trang", s), "ADD"); FX.glow(FX.adj(c, "Glow"), 40, 40 * u, 0.8 * L.am);
  } },

{ id: 'strokeswoosh', n: 'Vệt sáng lượn 3D Stroke', tags: ['plug', 'light', 'energy'], need: 'Trapcode 3D Stroke', alt: 'trail', c: ['#ff4fa3', '#fff0fa'], D: 2.5, nat: true,
  d: 'Vài dải sáng thuôn hai đầu lướt cong qua màn hình. Dùng để dẫn mắt vào logo hoặc chuyển cảnh.',
  ln: 'Vệt chạy vào rồi ra khỏi đường vẽ trong một chu kỳ, đầu cuối đều trống.',
  st: [['Mask mở uốn cong', 'Đường bay của vệt sáng'], ['Taper', 'Thuôn hai đầu'], ['Start / End', 'Đầu chạy trước, đuôi đuổi theo'], ['Bản lệch pha + Glow', 'Ba dải nối đuôi nhau']],
  g: `vec3 c=vec3(0.);float n=uS>.5&&uS<3.5?1.:3.;for(int i=0;i<3;i++){float f=float(i);if(f>=n)break;float u=clamp(fract(turn(1.))*1.35-f*.1,0.,1.),h1=smoothstep(0.,.72,u),h0=smoothstep(.22,1.,u);if(uS>.5&&uS<2.5){h0=0.;h1=1.;}float x=(p.x/sc+.85)/1.7;float y=(.25*sin(x*4.6+.4+f*.22)-.1+f*.035)*sc,sl=.25*4.6/1.7*cos(x*4.6+.4+f*.22);float d=abs(p.y-y)/sqrt(1.+sl*sl);float a=(x-h0)/max(h1-h0,.001),w=a>0.&&a<1.?sin(PI*a):0.;if(uS>.5&&uS<1.5)w=1.;w*=step(.004,h1-h0);c+=c2*smoothstep(.011*w,.003*w,d)*step(.02,w)+c1*am*w*(.008/(d+.009)+.3*exp(-d*16.));}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, i, j, s, m, P, x, k = u * L.sc;
    for (i = 0; i < 3; i++) {
      s = FX.solid(c, "Vet " + (i + 1)); P = [];
      for (j = 0; j <= 8; j++) { x = j / 8; P.push([L.cx + (x * 1.7 - 0.85) * 1080 * k, L.cy - (0.25 * Math.sin(x * 4.6 + 0.4 + i * 0.22) - 0.1 + i * 0.035) * 1080 * k]); }
      for (j = 0; j <= 8; j++) { x = 0.25 * 4.6 * Math.cos(j / 8 * 4.6 + 0.4 + i * 0.22) * 1080 * k / 24; m = 1.7 * 1080 * k / 24; P[j] = [P[j][0], P[j][1], -m, x, m, -x]; }
      m = s.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); m.property("ADBE Mask Shape").setValue(FX.path(P, true));
      x = "u=Math.max(0,Math.min(1,((time*" + L.turn(1) + ")%1)*1.35-" + (i * 0.1) + ")); ";
      FX.plug(s, "tc 3DStrokePath", { "0003": L.c2, "0004": (13 - 3 * i) * u, "0005": 40, "0037": FX.x(x + "ease(u,0.22,1,0,100)"), "0038": FX.x(x + "ease(u,0,0.72,0,100)"), "0066": 1, "0068": 0, "0069": 0, "0070": 50, "0071": 50 });
      FX.blend(s, "ADD");
    }
    FX.add(FX.adj(c, "Glow mau"), "ADBE Glo2", { "Glow Based On": 2, "Glow Threshold": 20, "Glow Radius": 60 * u, "Glow Intensity": 1.3 * L.am, "Glow Colors": 2, "Color A": L.c1, "Color B": L.c1 });
  } }


);

