/* Đợt 3: kiểu Video Copilot và Trapcode. need = plugin phải có, alt = hiệu ứng thay bằng đồ có sẵn của AE.
   FX.plug ghi tham số bằng 4 số cuối của matchName (tên hiển thị của Saber/Trapcode bị trùng nhau). */
FXS.push(
/* ================= SABER ================= */
{ id: 'sabersword', n: 'Kiếm ánh sáng Saber', tags: ['vc', 'plug', 'energy', 'skill'], need: 'Saber', alt: 'laser', c: ['#1f7bff', '#aeb6c2'], D: 4, nat: true,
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

{ id: 'saberring', n: 'Vòng Saber chạy', tags: ['vc', 'plug', 'energy', 'hud'], need: 'Saber', alt: 'ering', c: ['#ff5a1f', '#2fa4ff'], D: 4, nat: true,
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

{ id: 'sabertext', n: 'Chữ Saber neon', tags: ['vc', 'plug', 'text', 'light'], need: 'Saber', alt: 'neon', c: ['#12a8ff', '#ffffff'], D: 4, nat: true, txt: true,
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

{ id: 'saberbolt', n: 'Dòng điện Saber', tags: ['vc', 'plug', 'energy', 'magic'], need: 'Saber', alt: 'lightning', c: ['#3a6bff', '#b44dff'], D: 3, nat: false,
  d: 'Luồng điện nối hai điểm, lõi rung và quầng cuộn như khói điện.',
  ln: 'Nhiễu của Saber trôi mãi nên dùng Crossfade.',
  st: [['Saber', 'Đường thẳng, lõi mảnh'], ['Core Distortion', 'Lõi bị nhiễu xé thành tia'], ['Glow Distortion', 'Quầng cuộn theo'], ['Bản thứ hai', 'Màu khác, seed khác, chế độ Add']],
  g: `vec3 c=vec3(0.);float n=uS>.5&&uS<3.5?1.:2.;for(int i=0;i<2;i++){float f=float(i);if(f>=n)break;float z=t*3.*sp+f*30.,e=smoothstep(.74,.55,abs(p.x)),j=uS>.5&&uS<1.5?0.:1.;float y=p.y-j*e*((fbm(vec2(p.x*5./sc+t*sp,f*9.),z)-.5)*.3+(fbm(vec2(p.x*22./sc,f*5.),z*1.7)-.5)*.09)*sc;float r=length(vec2(y,max(abs(p.x)-.7,0.)));float g=uS>.5&&uS<2.5?1.:.35+1.3*fbm(p*7./sc+vec2(t*sp,0.),z);vec3 k=f<.5?c1:c2;c+=vec3(smoothstep(.0055,.0015,r))+k*am*g*(.01/(r+.01)+.4*exp(-r*8.));}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, i, s;
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Saber dien " + (i + 1));
      FX.plug(s, "VIDEOCOPILOT LightSaber", { "0006": [L.cx - 756 * u, L.cy], "0007": [L.cx + 756 * u, L.cy], "0003": i ? L.c2 : L.c1, "0004": 40 * L.am, "0005": 3 * u, "0120": L.seed + 9 * i, "0018": 30, "0094": 60 * L.sc, "1094": (70 + 50 * i) * L.sc * u, "1085": Math.min(5, 1.6 * L.sp), "0085": Math.min(5, 1.2 * L.sp) });
      FX.displace(s, L, 60 + 45 * i, 95 - 30 * i, 3);
      FX.blend(s, "ADD");
    }
  } },

/* ================= PARTICULAR ================= */
{ id: 'porbit', n: 'Vệt hạt lượn Particular', tags: ['tc', 'plug', 'particle', 'magic'], need: 'Trapcode Particular', alt: 'sparkle', c: ['#2a8cff', '#ffd27a'], D: 5, nat: false, pre: 3,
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

{ id: 'pportal', n: 'Cổng tia lửa Particular', tags: ['tc', 'plug', 'magic', 'skill', 'fire'], need: 'Trapcode Particular', alt: 'portal', c: ['#ff8a1c', '#fff0c4'], D: 4, nat: false, pre: 2,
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

{ id: 'pburst', hit: 1, n: 'Nổ hạt cầu Particular', tags: ['tc', 'plug', 'particle', 'party'], need: 'Trapcode Particular', alt: 'firework', c: ['#ff4d6d', '#ffd75e'], D: 3, nat: true,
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

{ id: 'psmoke', n: 'Khói cuộn Particular', tags: ['tc', 'plug', 'fire', 'magic'], need: 'Trapcode Particular', alt: 'smoke', c: ['#6a3dff', '#ff9ad5'], D: 5, nat: false, pre: 4,
  d: 'Cột khói màu cuộn lên từ một điểm, dày ở gốc và tan dần khi lên cao.',
  ln: 'Dùng Crossfade. Khói mềm nên đoạn phủ gần như không thấy.',
  st: [['Hạt cầu rất mềm', 'Sphere Feather 100, Opacity thấp'], ['Direction hướng lên', 'Velocity vừa, Life dài'], ['Turbulence Field', 'Affect Position làm khói cuộn'], ['Tritone', 'Khói xám thành hai màu']],
  g: `float y=p.y+.46,w=(.03+.24*y)*sc;vec2 q=p;q.y-=t*.22*sp;if(uS<.5||uS>1.5)q+=0.;float b=fbm(q*vec2(4.,3.)/sc,t*.35*sp);if(uS<.5||uS>2.5)b=fbm(q*4.5/sc+(b-.5)*2.4,t*.4*sp);float x=p.x+(uS<.5||uS>1.5?(fbm3(vec2(q.y*2.2,3.),t*.3*sp)-.5)*.5*y:0.);float e=exp(-x*x/(w*w))*smoothstep(-.01,.05,y)*smoothstep(1.02,.35,y);float v=e*cn(b,2.4,.12)*am*(1.15-.5*y);ST(3,v) return tri(v);`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Khoi");
    FX.plug(s, "tc Particular", { "0146": 150, "0581": [L.cx, L.cy + 500 * u, 0], "0113": 2, "0112": 90, "0010": 9, "0011": 215 * u * L.sp, "0012": 25, "0002": 4 / L.sp, "0065": 25, "0029": 100, "0027": 74 * u * L.sc, "0074": 60, "0033": 9 * L.am, "0075": 50, "0070": [1, 1, 1], "0042": 260 * u * L.sc, "0045": 1.2, "0046": 5, "0047": 4, "0230": 100 * L.seed });
    FX.displace(s, L, 45, 70, 1); FX.tritone(s, L);
  } },

/* ================= TAO, SHINE, STARGLOW, 3D STROKE ================= */
{ id: 'taoribbon', n: 'Ruy băng xoắn Tao', tags: ['tc', 'plug', 'shape', 'bg'], need: 'Trapcode Tao', alt: 'helix', c: ['#ff3d8b', '#ffd9a8'], D: 6, nat: true,
  d: 'Dải băng 3D xoắn quanh một vòng tròn, mặt sáng mặt tối đổi liên tục.',
  ln: 'Độ xoắn trượt đúng số vòng nguyên. Dải khép kín nên không có đầu đuôi.',
  st: [['Path Generator: Circle', 'Đường tròn khép kín'], ['Segment dẹt', 'Size X rộng, Size Y mỏng'], ['Twist Z', 'Băng tự xoắn quanh đường'], ['Rotate Z', 'Expression quay liên tục']],
  g: `vec2 q=p/sc;float l=length(q),a=atan(q.y,q.x),R=.3;if(uS>.5&&uS<1.5)return vec3(smoothstep(.006,.002,abs(l-R)));float ph=(uS>.5&&uS<2.5)?.7:a*1.5+PI*turn(1.)*(uS>.5&&uS<3.5?0.:1.);float W=.115*am,cw=cos(ph),x=(l-R)/(W*max(abs(cw),.05));float m=smoothstep(1.,.96,abs(x));float s=.5+.5*sin(ph*2.+a+.6),e=.5+.5*x*sign(cw);vec3 c=mix(c1*.42,mix(c1,c2,s),.25+.75*pow(s,1.4));c*=.7+.4*e;c+=c2*.35*pow(s,8.);return c*m;`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Tao"), a;
    FX.plug(s, "tc Tao", { "0174": 1, "0153": 1, "0139": 72 * u * L.sc, "0141": [L.cx, L.cy, 0], "0118": 260, "0117": 100, "0006": 130 * u * L.sc * L.am, "0007": 5 * u, "0133": 60 * u, "0147": 540, "0066": FX.x("time*" + (180 * L.turn(1))), "0041": L.c1 });
    FX.tritone(s, L); a = FX.adj(c, "Glow"); FX.glow(a, 65, 50 * u, 0.4);
  } },

{ id: 'taolines', n: 'Dải sợi sáng Tao', tags: ['tc', 'plug', 'bg', 'energy'], need: 'Trapcode Tao', alt: 'dotwave', c: ['#1a6dff', '#3dffd2'], D: 8, nat: true,
  d: 'Hàng chục sợi mảnh uốn lượn cùng nhau như dải lụa ánh sáng. Hợp làm nền giới thiệu.',
  ln: 'Dùng Loop Evolution của Tao: nhiễu tự khép kín sau đúng một chu kỳ.',
  st: [['Shape: Line', 'Một sợi thẳng ngang màn hình'], ['Repeat Paths', 'Nhân thành 40 sợi xếp sát nhau'], ['Fractal Amplitude', 'Nhiễu uốn cả bó'], ['Lớp chuyển màu + Glow', 'Đổi màu từ trái sang phải']],
  g: `float v=0.,z=ev(.5);float n=uS>.5&&uS<1.5?1.:30.;for(int i=0;i<30;i++){float f=float(i);if(f>=n)break;float k=f/29.-.5,y=k*.1*sc;if(n<2.)y=0.;if(uS<.5||uS>2.5)y+=am*sc*((fbm3(vec2(p.x*1.3+4.,k*.9+5.),z)-.5)*.75+(fbm3(vec2(p.x*2.6,k*2.2+20.),z)-.5)*.3);v+=.0011/(abs(p.y-y)+.0011)*.4;}v*=smoothstep(.95,.5,abs(p.x));vec3 c=vec3(v);ST(3,c) return min(mix(c1,c2,smoothstep(-.6,.6,p.x))*v*1.3+pow(v,3.)*.12,1.);`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Tao soi"), g, k = L.revs(0.5) * 4;
    FX.plug(s, "tc Tao", { "0174": 1, "0153": 2, "0139": 2100 * u, "0141": [L.cx, L.cy, 0], "0118": 260, "0117": 100, "0006": 2.2 * u, "0007": 2.2 * u, "0133": 12 * u, "0196": 20, "0197": 1, "0205": 0, "0206": 3.6 * u * L.sc, "0207": 9 * u, "0013": 330 * u * L.sc * L.am, "0014": 170, "0015": FX.x("time*" + (k * 25 / L.D)), "0102": L.loop === "native" ? k * 25 : 0, "0030": 1, "0034": 2, "0041": [1, 1, 1], "0043": 45 });
    g = FX.solid(c, "Mau"); FX.ramp(g, [L.w * 0.15, 0], L.c1, [L.w * 0.85, 0], L.c2); FX.blend(g, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 30, 40 * u, 0.9 * L.am);
  } },

{ id: 'shinetext', n: 'Chữ tỏa tia Shine', tags: ['tc', 'plug', 'text', 'light'], need: 'Trapcode Shine', alt: 'godrays', c: ['#ff9a2e', '#fff4dc'], D: 5, nat: true, txt: true,
  d: 'Tia sáng phóng ra từ nét chữ, nguồn sáng lướt ngang phía sau. Kiểu tựa phim kinh điển.',
  ln: 'Source Point đi qua rồi về theo sin, khớp đúng một vòng.',
  st: [['Text Layer', 'Chữ sáng trên nền đen'], ['Shine', 'Ray Length kéo tia từ chữ'], ['Source Point', 'Expression sin quét ngang'], ['Chữ gốc phủ lên', 'Giữ nét chữ rõ']],
  g: `vec3 m=tx(p/sc);ST(1,c2*m.r) float u=turn(1.)*2.*PI;vec2 s=uS>.5&&uS<2.5?vec2(0.):vec2(.62*sin(u),.1*cos(u));float a=0.,w=1.;for(int i=0;i<44;i++){vec2 q=mix(p,s,float(i)/44.*.72);a+=tx(q/sc).r*w;w*=.965;}a=a/17.*am;vec3 c=tri(a*(.9-.35*length(p-s)));c+=c1*.3*exp(-length(p-s)*4.)*a;ST(3,c) return min(mix(c,c2,m.r),1.);`,
  ae: function (c, L) {
    var u = L.u, w = 2 * Math.PI * L.turn(1), t, a;
    FX.text(c, L.text, 330 * u * L.sc, [1, 1, 1]); t = FX.adj(c, "Shine");
    FX.plug(t, "tc Shine", { "0001": FX.x("[" + L.cx + "+Math.sin(time*" + w + ")*" + (670 * u) + "," + L.cy + "-Math.cos(time*" + w + ")*" + (108 * u) + "]"), "0002": 6, "0003": 2.2 * L.am, "0005": 1, "0015": 0 });
    FX.tritone(t, L); a = FX.text(c, L.text, 330 * u * L.sc, L.c2); a.name = "Chu goc";
  } },

{ id: 'starglow', n: 'Sao lấp lánh Starglow', tags: ['tc', 'plug', 'light', 'magic'], need: 'Trapcode Starglow', alt: 'sparkle', c: ['#4d8dff', '#ffc46b'], D: 4, nat: true,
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

{ id: 'strokeflower', n: 'Hoa xoắn 3D Stroke', tags: ['tc', 'plug', 'shape', 'hud'], need: 'Trapcode 3D Stroke', alt: 'helix', c: ['#12e6e6', '#8a5cff'], D: 6, nat: true,
  d: 'Một vệt sáng elip được Repeater nhân lên và xoay đều thành bông hoa, sáng chạy dọc từng cánh.',
  ln: 'Offset chạy đủ vòng, bật Loop trong 3D Stroke để vệt nối liền.',
  st: [['Mask elip + 3D Stroke', 'Vẽ theo đường mask'], ['Taper', 'Hai đầu nhọn'], ['Repeater', 'Nhân bản, mỗi bản xoay thêm'], ['Offset', 'Expression cho sáng chạy quanh']],
  g: `vec3 c=vec3(0.);float n=uS>.5&&uS<2.5?1.:9.;for(int i=0;i<9;i++){float f=float(i);if(f>=n)break;vec2 q=rot(f*PI/9.+(uS>.5&&uS<3.5?0.:PI*turn(1.)*.0))*p/sc;vec2 e=vec2(.42,.15);float g=length(q/e),d=abs(g-1.)*g/max(length(q/(e*e)),.001);float a=fract(atan(q.y/e.y,q.x/e.x)/(2.*PI)-(uS>.5&&uS<3.5?0.:turn(1.))+f/9.);float w=uS>.5&&uS<1.5?1.:sin(PI*a);w*=w;vec3 k=mix(c1,c2,f/8.);c+=k*(smoothstep(.0045*w+.0008,.0012*w,d)*step(.05,w)+am*w*.0022/(d+.004));}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "3D Stroke"), a;
    FX.ellMask(s, L.cx, L.cy, 454 * u * L.sc, 162 * u * L.sc, 0);
    FX.plug(s, "tc 3DStrokePath", { "0003": [1, 1, 1], "0004": 5 * u, "0005": 20, "0037": 0, "0038": 100, "0075": FX.x("time*" + (100 * L.turn(1))), "0078": 1, "0066": 1, "0068": 0, "0069": 0, "0070": 50, "0071": 50, "0015": 1, "0016": 1, "0017": 4, "0019": 0, "0020": 0, "0021": 0, "0022": 0, "0023": 0, "0024": 20 });
    a = FX.solid(c, "Mau"); FX.ramp(a, [L.cx - 420 * u, L.cy], L.c1, [L.cx + 420 * u, L.cy], L.c2); FX.blend(a, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 25, 34 * u, 1.1 * L.am);
  } },

{ id: 'strokeswoosh', n: 'Vệt sáng lượn 3D Stroke', tags: ['tc', 'plug', 'light', 'skill'], need: 'Trapcode 3D Stroke', alt: 'slash', c: ['#ff4fa3', '#fff0fa'], D: 2.5, nat: true,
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
  } },

/* ================= FORM, MIR ================= */
{ id: 'formcreature', n: 'Sinh vật ánh sáng Form', tags: ['tc', 'plug', 'magic', 'particle'], need: 'Trapcode Form', alt: 'aurora', c: ['#19c3ff', '#d7a2ff'], D: 6, nat: true,
  d: 'Chùm sợi hạt đối xứng hai bên, phập phồng như sứa phát sáng dưới nước.',
  ln: 'Bật Flow Loop và đặt Loop Time bằng độ dài chu kỳ.',
  st: [['Base Form: Box - Strings', 'Hơn trăm sợi xếp theo chiều sâu'], ['Disperse and Twist', 'Bung sợi và xoắn'], ['Fractal Field', 'Dời hạt, có Flow Loop'], ['Kaleidospace', 'Soi gương trái phải']],
  g: `vec2 q=p/sc;if(uS<.5||uS>3.5)q.x=abs(q.x);float v=0.,z=ev(.5),gl=0.;for(int i=0;i<34;i++){float f=float(i)/33.,a=f*2.6-.55;float am2=uS>.5&&uS<1.5?0.:1.,x0=.02+.44*(uS>.5&&uS<1.5?1.:sin(f*PI)*.75+.25);float s=clamp(q.x/x0,0.,1.);float y=(f-.5)*.12+am2*(s*(.42*cos(a+s*1.7))+.05*sin(s*9.+f*6.));if(uS<.5||uS>2.5)y+=am*s*(fbm3(vec2(s*2.2+3.,f*2.2),z)-.5)*.55;float d=abs(q.y-y),w=smoothstep(1.,.4,s)*step(0.,q.x)*step(q.x,x0);v+=w*.0016/(d+.0016)*(.55+.45*step(.45,fract(s*46.)));}v*=.42;return min(mix(c1,c2,smoothstep(0.,.42,length(q)))*v*1.4+pow(v,3.)*.2,1.);`,
  ae: function (c, L) {
    var u = L.u, k = u * L.sc, s = FX.solid(c, "Form");
    FX.plug(s, "tc Form", { "0003": 2, "0489": 2, "0004": 760 * k, "0005": 1, "0006": 260 * k, "0008": 1, "0009": 120, "0517": [L.cx, L.cy, 0], "0016": 14, "0033": 1.6 * u, "0035": 40, "0036": [1, 1, 1], "0037": 2, "0159": 22 * k, "0160": 8, "0165": 1, "0166": 260 * k * L.am, "0167": 260 * k * L.am, "0168": 260 * k * L.am, "0169": 900 * Math.max(1, L.sp) / L.D, "0172": 2 * L.sp * 10, "0180": 7, "0173": L.loop === "native" ? 1 : 0, "0174": L.D, "0187": 77, "0527": [L.cx, L.cy, 0], "0190": 200 * k, "0191": 100, "0204": 2 });
    FX.tritone(s, L); FX.glow(FX.adj(c, "Glow"), 20, 40 * u, 1 * L.am);
  } },

{ id: 'formsphere', n: 'Quả cầu hạt Form', tags: ['tc', 'plug', 'particle', 'hud'], need: 'Trapcode Form', alt: 'globe', c: ['#2f7dff', '#c9f3ff'], D: 6, nat: true,
  d: 'Quả cầu ghép từ lưới hạt, bề mặt lồi lõm theo nhiễu như đang thở.',
  ln: 'Quay đủ vòng, bật Flow Loop. Flow X phải khác 0 thì Flow Loop mới khép.',
  st: [['Base Form: Sphere - Layered', 'Lưới hạt trên mặt cầu'], ['World Rotation', 'Quay quanh trục dọc'], ['Fractal Field', 'Đẩy hạt ra vào'], ['Glow', 'Quầng sáng nhẹ']],
  g: `vec3 c=vec3(0.);float z=ev(.5),ro=uS>.5&&uS<1.5?0.:turn(1.);for(int j=0;j<13;j++){float la=(float(j)+.5)/13.*PI,sy=cos(la),sr=sin(la),M=floor(6.+40.*sr);for(int s=0;s<2;s++){float sg=s==0?1.:-1.,R=.32*sc;for(int k=0;k<1;k++){float x=p.x/(R*sr);if(abs(x)<1.25){float lo=asin(clamp(x,-1.,1.));if(sg<0.)lo=PI-lo;float g=floor((lo/(2.*PI)+ro)*M+.5),lg=(g/M-ro)*2.*PI;float n=uS<.5||uS>2.5?(fbm3(vec2(sin(g/M*2.*PI)*1.6+4.,cos(g/M*2.*PI)*1.6+sy*1.6+4.),z)-.5)*.75*am:0.;vec3 P=vec3(sr*sin(lg),sy,sr*cos(lg))*R*(1.+n);float d=length(p-P.xy),f=.5+.5*P.z/R;c+=mix(c1,c2,clamp(.45+n*2.2,0.,1.))*(.25+.9*f)*smoothstep(.0068,.0025,d);if(uS<.5||uS>3.5)c+=c1*f*.0007/(d+.004);}}}}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, k = u * L.sc, s = FX.solid(c, "Form cau");
    FX.plug(s, "tc Form", { "0003": 3, "0489": 2, "0004": 690 * k, "0005": 690 * k, "0006": 690 * k, "0007": 90, "0008": 46, "0009": 1, "0517": [L.cx, L.cy, 0], "0033": 3 * u, "0035": 80, "0036": [1, 1, 1], "0165": 1, "0166": 130 * k * L.am, "0167": 130 * k * L.am, "0168": 130 * k * L.am, "0169": 1500 * Math.max(1, L.sp) / L.D, "0180": 5, "0172": 20 * L.sp, "0173": L.loop === "native" ? 1 : 0, "0174": L.D, "0013": FX.x("time*" + (360 * L.turn(1))) });
    FX.tritone(s, L); FX.glow(FX.adj(c, "Glow"), 35, 34 * u, 0.8 * L.am);
  } },

{ id: 'mirmesh', n: 'Lưới đa giác Mir', tags: ['tc', 'plug', 'bg', 'shape'], need: 'Trapcode Mir', alt: 'hexa', c: ['#5a2dff', '#ff9d5c'], D: 8, nat: true, full: true,
  d: 'Mặt phẳng gấp khúc kiểu low poly nhấp nhô chậm, có nét lưới sáng trên cạnh.',
  ln: 'Dùng Loop Evolution của Mir để nhiễu khép kín.',
  st: [['Lưới ít đỉnh', 'Vertices X, Y thấp nên lộ mặt phẳng'], ['Fractal Amplitude', 'Nhô các đỉnh lên'], ['Flat Shading + Point Light', 'Mỗi mặt một độ sáng'], ['Second Pass: Wireframe', 'Nét lưới trên cạnh']],
  g: `vec2 q=p*5.2/sc;q.x+=q.y*.5;vec2 g=floor(q),f=fract(q);float up=step(1.,f.x+f.y),z=ev(.5);
#define HT(o) (fbm3((g+o)*.55+20.,z)-.5)
float a=HT(vec2(1.,0.)),b=HT(vec2(0.,1.)),d=up>.5?HT(vec2(1.,1.)):HT(vec2(0.));vec2 n=up>.5?vec2(d-b,d-a):vec2(a-d,b-d);float v=(uS>.5&&uS<1.5)?.5:.42+am*(n.x*1.5+n.y*1.1)+.35*(a+b+d);vec3 e3=up>.5?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f.x,f.y,1.-f.x-f.y);float e=min(e3.x,min(e3.y,e3.z));vec3 c=uS>.5&&uS<2.5?vec3(v):mix(c1*.18,mix(c1,c2,smoothstep(.45,1.,v)),smoothstep(0.,.8,v));if(uS<.5||uS>3.5||uS<1.5)c+=c2*.5*smoothstep(.022,.004,e);return c;`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Mir"), k = L.revs(0.5) * 25;
    FX.plug(s, "rg Mir", { "0006": 2700 * u, "0007": 1900 * u, "0151": [L.cx, L.cy, 0], "0004": Math.round(19 / L.sc), "0005": Math.round(13 / L.sc), "0013": 420 * u * L.am, "0014": 260, "0019": 2, "0015": FX.x("time*" + (k / L.D)), "0102": L.loop === "native" ? k : 0, "0041": [0.72, 0.72, 0.72], "0030": 3, "0093": 2, "0095": L.c2 });
    FX.tritone(s, L); s = c.layers.addLight("Den", [L.cx, L.cy]); s.lightType = LightType.POINT; FX.tr(s, { pos: [L.cx - 660 * u, L.cy - 440 * u, -500 * u] });
  } },

/* ================= KIỂU VIDEO COPILOT, CHỈ DÙNG ĐỒ CÓ SẴN ================= */
{ id: 'energy', n: 'Năng lượng điện', tags: ['vc', 'energy', 'magic'], c: ['#1e6bff', '#eaf6ff'], D: 4, nat: true,
  d: 'Luồng năng lượng mảnh như tơ điện chạy ngang màn hình, dựng hoàn toàn từ Fractal Noise.',
  ln: 'Mọi lớp nhiễu đều bật Cycle Evolution với số vòng nguyên.',
  st: [['Fractal Noise tương phản cực cao + Find Edges', 'Chỉ giữ đường viền nhiễu, thành sợi mảnh'], ['Mask bầu dục', 'Bó lại thành luồng ngang'], ['Turbulent Displace', 'Làm sợi cong và xoắn'], ['Hai bản lật + Tritone + Glow', 'Dày sợi, lên màu']],
  g: `float v=0.;float n=uS>.5&&uS<3.5?1.:3.;for(int i=0;i<3;i++){float f=float(i);if(f>=n)break;vec2 q=p;if(f>.5)q.y=-q.y;if(f>1.5)q.x=-q.x;if(uS<.5||uS>2.5)q=dsp(q,.3*sc,.13,ev(1.)+f*0.);float r=fbm(q*vec2(1.7,4.6)/sc+f*13.+5.,ev(1.));float l=.0045/(abs(r-.5)+.0045);float m=uS>.5&&uS<1.5?1.:exp(-pow(q.y/(.1+.05*f)/sc,2.))*smoothstep(.95,.45,abs(p.x));float k=.35+1.1*fbm3(q*3.+f*7.,ev(1.));v+=l*m*k*(1.-.22*f);}ST(3,v) v*=am;return min(tri(v*.85)+c1*.5*exp(-pow(p.y/.2/sc,2.))*smoothstep(1.,.4,abs(p.x))*am*.7,1.);`,
  ae: function (c, L) {
    var u = L.u, i, s;
    for (i = 0; i < 3; i++) {
      s = FX.solid(c, "Soi dien " + (i + 1)); FX.ellMask(s, L.cx, L.cy, 900 * u, (150 + 50 * i) * u * L.sc, 150 * u);
      FX.noise(s, L, { "Fractal Type": 1, "Noise Type": 3, "Contrast": 1500, "Brightness": 0, "Complexity": 2, W: 560, H: 130, "Random Seed": L.seed + 31 * i }, 1); FX.add(s, "ADBE Find Edges", { "Invert": 1 });
      FX.displace(s, L, 65, 170, 1); if (i) { FX.tr(s, { scale: i === 1 ? [100, -100] : [-100, 100], op: 100 - 20 * i }); } FX.blend(s, "ADD");
    }
    s = FX.adj(c, "Mau"); FX.add(s, "ADBE Tritone", { "Highlights": L.c2, "Midtones": L.c1, "Shadows": [0, 0, 0] }); FX.glow(s, 25, 60 * u, 1.3 * L.am);
  } },

{ id: 'muzzle', hit: 1, n: 'Chớp nòng súng', tags: ['vc', 'fire', 'skill'], c: ['#ff7a1a', '#fff3cf'], D: 1.5, nat: true,
  d: 'Loạt chớp lửa ngắn ở đầu nòng, mỗi phát một dáng, kèm khói mỏng. Đặt gốc lửa vào nòng rồi dùng Add.',
  ln: 'Ba phát mỗi chu kỳ, phát cuối tắt hết trước khi lặp.',
  st: [['Shape hình giọt', 'Lưỡi lửa chính và hai lưỡi phụ'], ['Turbulent Displace', 'Mỗi phát đổi Evolution một nấc'], ['Opacity expression', 'Chỉ sáng vài khung'], ['Glow + khói', 'Quầng cam và khói tan']],
  g: `float P=turn(3.),i=floor(P),u=fract(P),k=uS>.5&&uS<2.5?1.:exp(-u*11.);vec2 q=(p-vec2(-.42,0.))/sc;float s=h(i+2.);if(uS<.5||uS>1.5)q+=(vec2(fbm3(q*7.+i*9.,s*9.),fbm3(q*7.+i*9.+30.,s*9.))-.5)*.16*smoothstep(0.,.25,length(q));float v=0.;for(int j=0;j<5;j++){float f=float(j),a=f<.5?0.:(f<1.5?.85:f<2.5?-.85:f<3.5?.38:-.38),L=f<.5?.72:(f<2.5?.24:.4);L*=.75+.5*h(vec2(i,f));vec2 r=rot(-a)*q;r=vec2(dot(q,vec2(cos(a),sin(a))),dot(q,vec2(-sin(a),cos(a))));float x=r.x/L,w=.075*L/.4*sqrt(max(x,0.))*(1.-x)*2.;v=max(v,x>0.&&x<1.?smoothstep(w,w*.15,abs(r.y))*(1.15-x*.8):0.);}v+=.9*exp(-dot(q,q)*160.);ST(2,v) v*=k*1.3*am;ST(3,v) vec2 g=p-vec2(-.3,.02);float sm=fbm(vec2(p.x*4.-u*.6,p.y*4.-u*.3)+i*7.,u*1.5)*exp(-dot(g,g)*vec2(9.,9.).x)*.4*smoothstep(0.,.25,u)*(1.-u);return min(tri(v)+c1*k*am*.55*exp(-length(q)*4.)+vec3(sm),1.);`,
  ae: function (c, L) {
    var u = L.u, k = u * L.sc, f = L.turn(3), I = "Math.floor(time*" + f + ")", U = "u=(time*" + f + ")%1; ", x = L.cx - 454 * u, G = [], A = [[0, 780], [49, 260], [-49, 260], [22, 430], [-22, 430]], i, s, w;
    for (i = 0; i < 5; i++) { w = A[i][1] * 0.12; G.push({ path: [[0, 0, 0, w * 0.6, 0, -w * 0.6], [A[i][1] * 0.35, -w, -w, 0, w * 1.4, 0], [A[i][1], 0], [A[i][1] * 0.35, w, w * 1.4, 0, -w, 0]], rot: A[i][0], fill: [1, 1, 1] }); }
    s = FX.solid(c, "Khoi"); FX.ellMask(s, x + 160 * u, L.cy - 20 * u, 290 * u, 200 * u, 190 * u); FX.noise(s, L, { "Contrast": 130, "Brightness": -22, "Complexity": 5, W: 160, H: 130, "Random Seed": FX.x(I + "+" + L.seed) }, 1); FX.tr(s, { op: FX.x(U + "34*Math.min(1,u*4)*(1-u)") });
    for (i = 0; i < 2; i++) {
      s = FX.shape(c, i ? "Loi lua" : "Luoi lua", G); FX.tr(s, { pos: [x, L.cy], scale: FX.x("seedRandom(" + I + "%" + L.revs(3) + "+" + L.seed + ",true); s=" + (100 * k * (i ? 0.62 : 1)) + "*random(0.8,1.15); [s,s*random(0.75,1.2)]"), op: FX.x(U + "100*Math.min(1,1.25*Math.exp(-" + (i ? 14 : 10) + "*u))") });
      FX.add(s, "ADBE Turbulent Displace", { "Displacement": 1, "Amount": 48, "Size": 34 * k, "Complexity": 3, "Evolution": FX.x("(" + I + "%" + L.revs(3) + ")*137"), "Random Seed": L.seed });
      FX.add(s, "ADBE Fill", { "Color": i ? L.c2 : L.c1 }); FX.blur(s, (i ? 10 : 16) * u); FX.blend(s, "ADD");
    }
    s = FX.shape(c, "Quang", [{ size: [420 * k, 340 * k], fill: L.c1 }]); FX.blur(s, 150 * u); FX.tr(s, { pos: [x + 60 * u, L.cy], op: FX.x(U + "80*Math.exp(-11*u)") }); FX.blend(s, "ADD");
    FX.glow(FX.adj(c, "Glow"), 55, 40 * u, 0.7 * L.am);
  } },

{ id: 'smoketrail', hit: 1, n: 'Vệt khói tên lửa', tags: ['vc', 'fire', 'skill'], c: ['#ff8a2b', '#e9edf2'], D: 4, nat: true,
  d: 'Đầu lửa bay vọt theo đường cong, kéo theo vệt khói nở to và tan dần.',
  ln: 'Tên lửa bay khỏi khung, khói tan hết ở cuối chu kỳ.',
  st: [['Shape Layer + Trim Paths', 'Đường bay, đầu chạy trước'], ['Ba nét dày dần', 'Khói càng cũ càng to và mờ'], ['Turbulent Displace + Blur', 'Rìa khói xù'], ['Đầu lửa', 'Điểm sáng chạy theo đường, Add']],
  g: `float u=fract(turn(1.)),H=u*2.6;float z=ev(1.);vec2 q=p;vec2 w=(vec2(fbm3(p*5.,z),fbm3(p*5.+20.,z))-.5);float s0=(p.x+1.05)/2.1;q+=(uS>.5&&uS<2.5?0.:1.)*w*.14*sc*smoothstep(0.,.8,H-s0);float x=(q.x+1.05)/2.1,y=-.42+.78*pow(clamp(x,0.,1.2),1.7),sl=.78*1.7*pow(clamp(x,.001,1.2),.7)/2.1,d=abs(q.y-y)/sqrt(1.+sl*sl),a=H-x;float W=(.008+(uS>.5&&uS<1.5?0.:.075)*sqrt(max(a,0.)))*sc*am;float n=uS>.5&&uS<2.5?.5:fbm(q*8./sc,z);float v=a>0.?smoothstep(W,W*.25,d+(.5-n)*.05)*exp(-a*1.7)*smoothstep(1.,.75,u)*(.5+.8*n):0.;vec3 c=c2*v;ST(3,c) vec2 h1=vec2(H*2.1-1.05,-.42+.78*pow(min(H,1.4),1.7));float r=length(p-h1);c+=c1*(.02/(r+.01)+.6*exp(-r*12.))*step(H,1.3)*.8+vec3(1.)*smoothstep(.02,.006,r);c+=c1*exp(-max(a,0.)*13.)*step(0.,a)*smoothstep(.05,.0,d);return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, U = "u=(time*" + L.turn(1) + ")%1; H=u*2.6; ", X = L.w * 1.1 / 1.18, i, s, P = [], j, x, h = 1080 * u, a;
    function Y(t) { return -(-0.42 + 0.78 * Math.pow(t, 1.7)) * h; }
    for (j = 0; j <= 10; j++) { x = j / 10 * 1.2; P.push([(x * 2.1 - 1.05) * h, Y(x)]); }
    for (i = 2; i >= 0; i--) {
      s = FX.shape(c, "Khoi " + (3 - i), [{ path: P, open: true, stroke: L.c2, width: (32 + 62 * i) * u * L.sc * L.am, cap: 2, trim: [FX.x(U + "Math.max(0,Math.min(100,(H-" + (0.34 + 0.4 * i) + ")/1.2*100))"), FX.x(U + "Math.max(0,Math.min(100,(H-" + (0.02 + 0.2 * i) + ")/1.2*100))")] }]);
      FX.blur(s, (9 + 13 * i) * u); FX.displace(s, L, 38 + 32 * i, 80 + 22 * i, 1); FX.tr(s, { op: FX.x(U + (82 - 22 * i) + "*Math.max(0,Math.min(1,(1-u)*3.5))") });
    }
    a = FX.adj(c, "Van khoi"); FX.blend(a, "MULTIPLY"); a.adjustmentLayer = false; FX.noise(a, L, { "Contrast": 130, "Brightness": 22, "Complexity": 5, W: 130, H: 130 }, 1);
    s = FX.shape(c, "Dau lua", [{ size: [30 * u, 30 * u], fill: [1, 1, 1] }, { size: [80 * u, 80 * u], fill: L.c1 }]); FX.blur(s, 14 * u); FX.blend(s, "ADD");
    FX.tr(s, { pos: FX.x(U + "[" + L.cx + "+(H*2.1-1.05)*" + h + "," + L.cy + "-(-0.42+0.78*Math.pow(Math.min(H,1.4),1.7))*" + h + "]") });
    s = FX.shape(c, "Duoi lua", [{ path: P, open: true, stroke: L.c1, width: 26 * u * L.sc, cap: 2, trim: [FX.x(U + "Math.max(0,Math.min(100,(H-0.2)/1.2*100))"), FX.x(U + "Math.max(0,Math.min(100,H/1.2*100))")] }]); FX.blur(s, 16 * u); FX.blend(s, "ADD"); FX.tr(s, { op: 85 });
    s = FX.shape(c, "Quang", [{ size: [170 * u, 170 * u], fill: L.c1 }]); FX.blur(s, 110 * u); FX.blend(s, "ADD"); FX.tr(s, { pos: FX.x(U + "[" + L.cx + "+(H*2.1-1.05)*" + h + "," + L.cy + "-(-0.42+0.78*Math.pow(Math.min(H,1.4),1.7))*" + h + "]") });
  } },

{ id: 'shatter', n: 'Chữ vỡ như kính', tags: ['vc', 'text', 'skill'], c: ['#9fd4ff', '#ffffff'], D: 3, nat: true, alpha: true, txt: true,
  d: 'Chữ hiện lên, đứng một nhịp rồi vỡ thành mảnh, văng ra và rơi khỏi khung.',
  ln: 'Mảnh rơi hết khỏi khung, vòng sau chữ hiện lại từ đầu.',
  st: [['Text', 'Chữ có chuyển màu'], ['Shatter', 'View: Rendered, Pattern: Glass'], ['Force 1 > Radius', 'Expression từ 0 lên để bắt đầu vỡ'], ['Gravity', 'Mảnh rơi xuống']],
  g: `float u=T,b=max(0.,(u-.3)/.7)*D/3.;vec2 q=p/sc;if(uS>.5&&uS<1.5){vec3 m=tx(q);A=m.r;return mix(c1,c2,.5+q.y*3.)*m.r;}float al=0.;vec3 c=vec3(0.);for(int i=0;i<60;i++){float f=float(i);vec2 id=vec2(mod(f,12.),floor(f/12.)),o=(id+.5+.6*(vec2(h(id+1.),h(id+9.))-.5))/vec2(12.,5.)*vec2(uTi.y+.1,.34)-vec2(uTi.y+.1,.34)*.5;vec2 v=(normalize(o+vec2(.001))*(.35+.6*h(id+5.))+vec2(0.,.25))*am;vec2 P=o+v*b*1.3-vec2(0.,uS>.5&&uS<3.5?0.:2.1)*b*b;float a=(h(id+3.)-.5)*13.*b,sx=cos((h(id+4.)-.5)*16.*b);vec2 l=rot(-a)*(q-P);l.x/=max(abs(sx),.12);vec2 g=l+o;if(max(abs(l.x),abs(l.y))>.09)continue;float d0=length(l),near=1.;for(int k=0;k<9;k++){vec2 n=vec2(mod(float(k),3.)-1.,floor(float(k)/3.)-1.);if(dot(n,n)<.5)continue;vec2 j=id+n,oo=(j+.5+.6*(vec2(h(j+1.),h(j+9.))-.5))/vec2(12.,5.)*vec2(uTi.y+.1,.34)-vec2(uTi.y+.1,.34)*.5;if(length(g-oo)<d0)near=0.;}float m=tx(g).r*near;if(m>al){al=m;c=mix(c1,c2,clamp(.5+g.y*3.,0.,1.))*(.55+.45*abs(sx));}}float f=smoothstep(0.,.08,u);A=al*f;return c*al*f;`,
  ae: function (c, L) {
    var u = L.u, t = FX.text(c, L.text, 330 * u * L.sc, L.c2), a = FX.adj(c, "Shatter"), T0 = L.D * 0.3;
    FX.ramp(t, [L.cx, L.cy - 130 * u * L.sc], L.c2, [L.cx, L.cy + 130 * u * L.sc], L.c1);
    a = FX.add(a, "APC Shatter", { "View": 1, "Pattern": 5, "Repetitions": 16 / L.sc, "Origin": [L.cx, L.cy], "Extrusion Depth": 0.08, "Gravity": 2.4, "Rotation Speed": 0.5, "Randomness": 0.4, "Viscosity": 0.02 });
    if (a) {                                /* Force 1 và Force 2 trùng tên tham số nên gọi theo số thứ tự */
      FX.set(a.property(13), [L.cx, L.cy], "Force 1 > Position"); FX.set(a.property(15), FX.x("time<" + T0 + "?0:1"), "Force 1 > Radius"); FX.set(a.property(16), 2.4 * L.am, "Force 1 > Strength");
    }
    FX.tr(t, { op: FX.x("ease(time,0," + (L.D * 0.08) + ",0,100)") });
  } },

{ id: 'vegas', n: 'Viền chữ chạy đèn', tags: ['vc', 'text', 'hud'], c: ['#00e0ff', '#ff3df0'], D: 4, nat: true, txt: true,
  d: 'Các đoạn sáng đuổi nhau quanh viền chữ bằng effect Vegas, chữ gốc chỉ còn bóng mờ.',
  ln: 'Rotation của Vegas quay trọn vòng.',
  st: [['Text Layer', 'Chữ nguồn để dò viền'], ['Vegas > Image Contours', 'Vẽ nét theo viền chữ'], ['Rotation', 'Expression cho đoạn sáng chạy'], ['Bản màu 2 + Glow', 'Lệch nửa vòng, phát sáng']],
  g: `vec2 q=p/sc;vec3 m=tx(q);ST(1,vec3(m.r)) float o=smoothstep(.06,.5,m.g)*(1.-smoothstep(.5,.94,m.g));o=pow(o,.7)*2.2;o=min(o*o,1.);float ph=uS>.5&&uS<2.5?0.:turn(1.),i=floor(q.x*uTi.x/uTi.y+20.),x=fract(q.x*uTi.x/uTi.y+20.)-.5,a=atan(q.y,x*uTi.y/uTi.x)/(2.*PI)+h(i);float w=pow(fract(a*2.+ph*2.),1.6),w2=pow(fract(a*2.+ph*2.+.5),1.6);vec3 c=c1*w*(o+m.b*.8*am);if(uS<.5||uS>3.5)c+=c2*w2*(o+m.b*.8*am)+mix(c1,c2,.5)*m.r*.1;return min(c+o*pow(max(w,w2),4.)*.5,1.);`,
  ae: function (c, L) {
    var u = L.u, sz = 330 * u * L.sc, t = FX.text(c, L.text, sz, [(L.c1[0] + L.c2[0]) * 0.05, (L.c1[1] + L.c2[1]) * 0.05, (L.c1[2] + L.c2[2]) * 0.05]), i, s, v;
    t.name = "Chu mo"; t = FX.text(c, L.text, sz, [1, 1, 1]); t.name = "Chu nguon";
    for (i = 0; i < 2; i++) {
      s = FX.solid(c, "Vegas " + (i + 1));
      v = FX.add(s, "APC Vegas", { "Stroke": 1, "Input Layer": t.index, "Length": 0.7, "Rotation": FX.x("-time*" + (360 * L.turn(1)) + "+" + (90 * i)), "Blend Mode": 1, "Color": i ? L.c2 : L.c1, "Width": 6 * u, "Hardness": 0.5, "Start Opacity": 0, "Mid-point Opacity": 0.5, "End Opacity": 1 });
      if (v) { FX.set(v.property(18), 2, "Vegas > Segments"); }   /* tên "Segments" trùng với nhóm chứa nó */
      FX.blend(s, "ADD");
    }
    t.enabled = false; FX.glow(FX.adj(c, "Glow"), 20, 36 * u, 1.4 * L.am);
  } },

{ id: 'radiowave', n: 'Sóng sao Radio Waves', tags: ['bg', 'shape', 'hud'], c: ['#ff2f92', '#ffe066'], D: 4, nat: true,
  d: 'Các vòng ngôi sao nối tiếp nở ra từ tâm, vừa nở vừa xoắn như đường hầm neon.',
  ln: 'Số sóng phát ra trong một chu kỳ là số nguyên, có đoạn chạy trước bằng tuổi thọ của sóng.', pre: 4,
  st: [['Radio Waves > Polygon', 'Năm cạnh, bật Star'], ['Expansion', 'Sóng nở dần'], ['Spin', 'Sóng xoắn khi nở'], ['Tô màu theo khoảng cách + Glow', 'Màu 2 ở tâm, màu 1 ở ngoài']],
  g: `vec3 c=vec3(0.);float N=revs(10.),l=length(p),n=uS>.5&&uS<1.5?1.:14.;for(int i=0;i<14;i++){float a=(float(i)+fract(turn(10.)))/N*D/4.;if(float(i)>=n)break;if(a>1.)break;float R=a*1.25*sc;if(uS>.5&&uS<1.5)R=.3;float g=atan(p.x,p.y)-(uS>.5&&uS<2.5?0.:a*2.2*am);float s=abs(mod(g/(2.*PI)*5.,1.)-.5)*2.;float d=abs(l-R*mix(.62,1.,s*s*.5+s*.5));float w=smoothstep(0.,.08,a)*(1.-smoothstep(.6,1.,a));if(uS>.5&&uS<1.5)w=1.;c+=mix(c2,c1,smoothstep(0.,.55,a))*w*(smoothstep(.006,.002,d)+am*.004/(d+.006));}return min(c,1.);`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Radio Waves"), g;
    FX.add(s, "APC Radio Waves", { "Producer Point": [L.cx, L.cy], "Wave Type": 1, "Sides": 5, "Star": 1, "Star Depth": -0.38, "Frequency": L.turn(10), "Expansion": 8 * L.sc, "Spin": 32 * L.am, "Lifespan (sec) ": 4, "Color": [1, 1, 1], "Fade-in Time": 0.3, "Fade-out Time": 1.5, "Start Width": 5 * u, "End Width": 7 * u });
    g = FX.solid(c, "Mau"); FX.ramp(g, [L.cx, L.cy], L.c2, [L.cx + 700 * u, L.cy], L.c1, true); FX.blend(g, "MULTIPLY");
    FX.glow(FX.adj(c, "Glow"), 25, 36 * u, 1.1 * L.am);
  } }
);

TAGS.push(['vc', 'Kiểu Video Copilot', '#37c6ff'], ['tc', 'Trapcode', '#ff7ab8'], ['plug', 'Cần plugin ngoài', '#b9bec8']);

RECIPES.push(
  { n: 'Đấu kiếm ánh sáng', d: 'Hai lưỡi kiếm xanh đỏ, tia điện ở giữa, tàn lửa bay lên. Cần Saber.', D: 4, l: [['smoke', 'SCREEN', 22, 100, 0, 0, { c1: '#20304a', c2: '#7f8ea8' }], ['sabersword', 'ADD', 100, 90, -.38, 0], ['sabersword', 'ADD', 100, 90, .38, 0, { c1: '#ff2a1c' }], ['embers', 'ADD', 60, 100, 0, 0]] },
  { n: 'Mở cổng không gian', d: 'Vòng tia lửa bao quanh lốc xoáy, tàn lửa rơi. Cần Particular.', D: 4, l: [['vortex', 'ADD', 55, 58, 0, 0, { c1: '#ff7a1a', c2: '#ffe2a8' }], ['pportal', 'ADD', 100, 100, 0, 0], ['embers', 'ADD', 55, 100, 0, 0]] },
  { n: 'Logo điện', d: 'Luồng điện chạy sau chữ, viền chữ đuổi sáng. Chỉ dùng effect có sẵn.', D: 4, l: [['energy', 'ADD', 80, 110, 0, 0], ['vegas', 'ADD', 100, 100, 0, 0, { c1: '#39a0ff', c2: '#dff2ff' }]] },
  { n: 'Giao tranh', d: 'Chớp nòng liên thanh, sóng xung kích và khói nền. Chỉ dùng effect có sẵn.', D: 1.5, l: [['smoke', 'SCREEN', 25, 100, 0, 0], ['muzzle', 'ADD', 100, 90, -.2, 0], ['shock', 'ADD', 35, 60, .55, 0, { c1: '#ff9a4d', c2: '#fff1d6' }]] }
);
