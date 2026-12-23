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

{ id: 'smoke', n: 'Khói bốc', tags: ['fire', 'amb'], c: ['#1b1f27', '#cfd6df'], D: 6, nat: false, alpha: true,
  d: 'Cột khói dày cuộn từng cụm, có mặt sáng mặt tối nên nhìn ra khối. Nền trong suốt thật nên khói tối vẫn đè được lên cảnh sáng.',
  ln: 'Khói vừa cuộn vừa bốc lên nên không tự khép. Dùng Echo hoặc Crossfade, cuộn khói mềm nên gần như không thấy chỗ hòa.',
  st: [['Fractal Noise', 'Dynamic, Complexity 10, trôi lên. Đây là độ dày của khói'], ['Cột khói + Turbulent Displace', 'Loe dần lên trên, mép bị xé thành từng cụm'], ['Emboss + Tint', 'Lấy độ dày làm địa hình rồi rọi sáng từ góc trên'], ['Set Matte', 'Dùng độ dày làm độ trong suốt']],
  g: `float z=ev(1.),y=p.y/sc+.5,V[2],w=.13+.32*pow(clamp(y,0.,1.),.8),N=0.;
for(int i=0;i<2;i++){vec2 o=(p+float(i)*vec2(-.022,.03))/sc,q=vec2(o.x/(.55+.75*clamp(y,0.,1.3)),o.y-t*sp*.2);vec2 k=vec2(fbm3(q*4.2,z),fbm3(q*4.2+vec2(9.,3.),z))-.5;float n=fbm(q*4.6+k*2.4*am,z);if(i==0)N=n;
float b=fbm3(q*3.+k*1.2+7.,z);float e=abs(o.x+(k.x*.16+.05*sin(o.y*5.+z))*y)/w+(b-.5)*1.7;V[i]=smoothstep(1.05,.25,e)*(.35+1.15*n);}
ST(1,cn(N,2.,0.)) float d=smoothstep(.08,.95,V[0])*smoothstep(1.03,.5,y)*smoothstep(-.02,.1,y);ST(2,d)
float l=clamp(.42+(V[0]-V[1])*1.9+(N-.5)*.45,0.,1.);ST(3,l) A=d*.96;return mix(c1,c2,l)*A;`,
  ae: function (c, L) {
    var u = L.u, k = 1080 * u * L.sc, up = FX.x("[" + L.cx + "," + L.cy + "-time*" + (216 * u * L.sp) + "]"), m = FX.comp("Do day khoi", L, L.dur), s, a, d;
    s = FX.solid(m, "Cum khoi"); FX.noise(s, L, { "Fractal Type": 1, "Contrast": 165, "Brightness": 14, "Complexity": 9, "Sub Influence (%)": 80, "Sub Scaling": 58, W: 170, H: 185, "Offset Turbulence": up }, 1); d = FX.displace(s, L, 40 * L.am, 130, 1); if (d) { FX.set(d.property("Offset (Turbulence)"), up, "Offset"); }
    a = FX.blend(FX.shape(m, "Cot khoi", [{ path: [[-0.1 * k, 0.56 * k, 0, 0, -0.05 * k, -0.3 * k], [-0.36 * k, -0.44 * k, 0.02 * k, 0.4 * k, 0.1 * k, -0.18 * k], [0.36 * k, -0.44 * k, -0.1 * k, -0.18 * k, -0.02 * k, 0.4 * k], [0.1 * k, 0.56 * k, 0.05 * k, -0.3 * k, 0, 0]], fill: [1, 1, 1] }]), "MULTIPLY");
    FX.solid(m, "Nen den").moveToEnd();
    FX.blur(a, 38 * u * L.sc); d = FX.displace(a, L, 65 * L.am, 130, 1, 1); if (d) { FX.set(d.property("Offset (Turbulence)"), up, "Offset"); }
    /* cột là nét trắng trên nền trong suốt nên phải nhân bằng nền đen riêng */
    a.blendingMode = BlendingMode.NORMAL; a.moveAfter(s); FX.blend(s, "MULTIPLY");
    a = FX.adj(m, "Tach cum"); FX.add(a, "ADBE Easy Levels2", { "Input Black": 0.08, "Input White": 0.8 });
    a = FX.adj(m, "Tan o dinh"); a.adjustmentLayer = false; FX.blend(a, "MULTIPLY"); FX.ramp(a, [L.cx, L.h * 0.75], [1, 1, 1], [L.cx, 0], [0, 0, 0]);
    d = c.layers.add(m); d.name = "Do day (matte)"; d.enabled = false;
    s = c.layers.add(m); s.name = "Than khoi"; FX.add(s, "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2, "Amount to Tint": FX.pct(100) }); FX.matte(s, d, 5);
    s = FX.blend(c.layers.add(m), "OVERLAY"); s.name = "Anh sang xien"; FX.blur(s, 7 * u); FX.add(s, "ADBE Emboss", { "Direction": 325, "Relief": 16 * u * L.sc, "Contrast": 135 }); FX.blur(s, 6 * u); FX.matte(s, d, 5); FX.tr(s, { op: 75 });
  } },

{ id: 'fog', n: 'Sương mù', tags: ['amb', 'fire'], c: ['#3b4a58', '#e4edf2'], D: 8, nat: false, alpha: true,
  d: 'Ba lớp sương trôi lệch tốc độ: lớp xa mờ mịn, lớp gần to và nhanh. Dày sát đất, tan dần lên trên, đặt đè lên cảnh hay chân nhân vật đều được.',
  ln: 'Sương trôi ngang mãi về một phía, nên hòa hai đầu bằng Echo hoặc Crossfade.',
  st: [['Lớp xa', 'Fractal Noise nhỏ, trôi chậm'], ['Lớp giữa', 'To hơn, trôi nhanh hơn, bị Turbulent Displace kéo thành dải'], ['Lớp gần', 'Rất to và mờ, trôi nhanh nhất, tạo chiều sâu'], ['Tint + Ramp', 'Lên màu, tan dần theo chiều cao']],
  g: `float z=ev(1.),d=0.,l=0.;vec2 q=p/sc;for(int i=0;i<3;i++){float f=float(i),s=1.-.3*f;vec2 o=vec2(q.x*2.1*s-t*sp*(.05+.06*f)+f*7.3,q.y*5.4*s+f*3.1);vec2 k=vec2(fbm3(o*1.1,z),fbm3(o*1.1+5.,z))-.5;float n=fbm(o+k*vec2(1.9,1.2),z);
float top=.36-.17*f+(k.y*.35);float m=smoothstep(top,top-.55,p.y);float v=smoothstep(.36-.05*f,.8,n)*m*(.8-.12*f);l=mix(l,clamp(.25+n*.75+k.x*.7,0.,1.),v);d=d+v*(1.-d);ST(i+1,d)}
d=clamp(d*1.12*am,0.,1.);A=d;return mix(c1,c2,l)*d;`,
  ae: function (c, L) {
    var u = L.u, i, s, m, k, N = ["Suong xa", "Suong giua", "Suong gan"];
    for (i = 0; i < 3; i++) {
      k = 1 / (1 - 0.3 * i); m = FX.comp("Do day " + N[i], L, L.dur);
      s = FX.solid(m, N[i]);
      FX.noise(s, L, { "Fractal Type": 1, "Contrast": 170 - 20 * i, "Brightness": 2 + 6 * i, "Complexity": 8, "Sub Influence (%)": 72, "Sub Scaling": 55, "Random Seed": L.seed + 11 * i, W: 400 * k, H: 150 * k, "Offset Turbulence": FX.x("[" + L.cx + "+time*" + ((54 + 65 * i) * k * 0.8 * u * L.sp) + "," + L.cy + "]") }, 1);
      FX.displace(s, L, 30, 210 * k, 1);
      if (i) { FX.blur(s, 7 * i * u); }
      s = FX.blend(FX.solid(m, "Dam o duoi"), "MULTIPLY"); FX.ramp(s, [L.cx, L.h * (0.72 + 0.1 * i)], [1, 1, 1], [L.cx, L.h * (0.12 + 0.17 * i)], [0, 0, 0]); FX.displace(s, L, 60, 260, 1);
      s = c.layers.add(m); s.name = N[i] + " (matte)"; s.enabled = false;
      m = c.layers.add(m); m.name = N[i]; FX.add(m, "ADBE Tint", { "Map Black To": L.c1, "Map White To": L.c2, "Amount to Tint": FX.pct(100) }); FX.matte(m, s, 5);
      FX.tr(m, { op: Math.min(100, (92 - 10 * i) * L.am) });
    }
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
{ id: 'rain', n: 'Mưa', tags: ['amb'], c: ['#8fb3d1', '#e6f3ff'], D: 3, nat: false,
  d: 'Mưa nhiều lớp gần xa, hơi xiên theo gió.',
  ln: 'CC Rainfall không có tham số chu kỳ. Hạt rơi quá nhanh nên crossfade ngắn là mắt không nhận ra.',
  st: [['CC Rainfall', 'Drops, Scene Depth, Speed, Wind'], ['Tint', 'Nhuộm màu mưa']],
  g: `float d=0.;for(int i=0;i<5;i++){float f=float(i);vec2 q=p;q.x+=q.y*.12;q.x*=(16.+f*13.)/sc;q.y*=(1.3+f*.45)/sc;float k=floor(q.x);q.y+=t*sp*(3.4-f*.25)+h(vec2(k,f))*9.;float r=h(vec2(k,floor(q.y)+f*31.)),y=fract(q.y),x=fract(q.x)-.25-.5*r;d+=step(1.-.55*am,h(vec2(k+9.,floor(q.y)+f)))*smoothstep(.09,0.,abs(x))*smoothstep(0.,.25,y)*smoothstep(.36,.27,y)*(1.-f*.16)*.75;}ST(1,d) return mix(c1,c2,d)*d;`,
  ae: function (c, L) {
    var s = FX.solid(c, "Mua");
    FX.add(s, "CC Rainfall", { "Drops": 2500 * L.am * Math.min(1.5, Math.max(0.4, L.fps / 30)), "Size": 4 * L.sc, "Scene Depth": 5000, "Speed": 4000 * L.sp, "Wind": 500, "Variation % (Wind)": 10, "Opacity": 70, "Influence %": 0, "Transfer Mode": 2, "Random Seed": L.seed });
    FX.add(s, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 });
  } },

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

{ id: 'caustics', n: 'Vân nước', tags: ['amb', 'light'], c: ['#0a7f9c', '#d8fff6'], D: 6, nat: true,
  d: 'Ánh sáng khúc xạ dưới đáy hồ. Chồng Add lên cảnh dưới nước hoặc hắt lên tường.',
  ln: 'Chỉ có Evolution chạy, bật Cycle Evolution ở cả noise và displace với cùng số vòng.',
  st: [['Fractal Noise', 'Turbulent Sharp + Invert: ra đường gân sáng'], ['Turbulent Displace', 'Amount 40: gân uốn mềm'], ['Tritone', 'Xanh nước'], ['Glow', 'Radius 30']],
  g: `float z=ev(2.);vec2 q=p/sc*4.;float n=pow(rdg(q,z),3.);ST(1,n*1.3)
q=dsp(p/sc,.3,.09,z)*4.;n=pow(rdg(q,z),7.)*1.5*am+pow(rdg(q*1.7+5.,z),9.)*.7;ST(2,n)
vec3 c=tri(n);ST(3,c) return c+c1*.18+c2*pow(min(n,1.),3.)*.3;`,
  ae: function (c, L) {
    var s = FX.solid(c, "Gan sang"), a;
    FX.noise(s, L, { "Fractal Type": 4, "Invert": 1, "Contrast": 200, "Brightness": -10 + 10 * L.am, "Complexity": 3, W: 230, H: 230 }, 2);
    FX.displace(s, L, 40, 130, 2);
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 50, 30 * L.u, 0.9);
  } },

{ id: 'lightning', n: 'Tia sét', tags: ['energy'], c: ['#4f7dff', '#eef4ff'], D: 2, nat: true,
  d: 'Tia sét giật liên tục từ trên xuống, có nhánh và quầng sáng.',
  ln: 'Mỗi bước 12 fps lấy một dáng mới theo time % D, hết D giây thì dãy dáng lặp lại y hệt.',
  st: [['Advanced Lightning', 'Lõi trắng, Conductivity State nhảy theo expression'], ['Glow Settings', 'Quầng xanh của chính effect'], ['Opacity expression', 'Chớp sáng ngẫu nhiên, lặp theo D']],
  g: `float s=stp(12.);float v=0.,gl=0.;for(int i=0;i<4;i++){float f=float(i);float br=f<.5?1.:.42;vec2 q=p;float o=h(vec2(s,f+3.));float y0=f<.5?.5:mix(.35,-.15,o);if(q.y>y0)continue;float x=(fbm(vec2(q.y*3.2/sc+s*7.3,2.),1.)-.5)*.62+(fbm(vec2(q.y*13./sc+s*3.1,9.),1.)-.5)*.1;if(f>.5){float k=(y0-q.y);x+=k*(h(vec2(s,f+20.))-.5)*2.6;br*=smoothstep(.42,0.,k);x+=(fbm(vec2(q.y*9.+f*9.,s),1.)-.5)*.2*smoothstep(0.,.12,k);}float d=abs(q.x-x);v+=br*smoothstep(.0065*am,.001,d);gl+=br*.011*am/(d+.012);}ST(1,v)
vec3 c=c2*v+c1*gl;ST(2,c) return c*(.35+.9*h(vec2(s,77.)));`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Set"), st = L.step(12);
    FX.add(s, "ADBE Lightning 2", { "Lightning Type": 2, "Origin": [L.cx, -20 * u], "ADBE Lightning 2-0003": FX.x("seedRandom(" + st + "+" + L.seed + ",true); [" + L.cx + "+random(-1,1)*" + (L.w * 0.18) + "," + (L.h * 1.05) + "]"), "Conductivity State": FX.x(st + "*7.3+" + L.seed), "Core Radius": 3.5 * u * L.am, "Core Color": L.c2, "Glow Radius": 30 * u * L.am, "Glow Opacity": 20, "Glow Color": L.c1, "Turbulence": 1.3, "Forking": 0.28, "Decay": 0.35 });
    FX.tr(s, { op: FX.x("seedRandom(" + st + "+99,true); random(35,100)") });
    FX.glow(FX.adj(c, "Glow"), 30, 60 * u, 1);
  } },

{ id: 'starwarp', n: 'Bay xuyên sao', tags: ['amb', 'trans'], c: ['#7f9cff', '#ffffff'], D: 5, nat: false,
  d: 'Bay nhanh qua trường sao như vào siêu không gian.',
  ln: 'CC Star Burst không có chu kỳ. Crossfade là cách sạch nhất vì sao luôn chuyển động nhanh.',
  st: [['CC Star Burst', 'Scatter 300, Speed âm để bay về phía mình'], ['CC Radial Fast Blur', 'Amount 80, Zoom Brightest: kéo sao thành vệt'], ['Tint + Glow', 'Màu và quầng']],
  g: `vec3 c=vec3(0.);for(int i=0;i<14;i++){float f=float(i);float w=f/14.+t*sp*.07;float k=floor(w),z=1.-fract(w);vec2 q=p*(z*7.+.12)/sc+f*3.1;vec2 g=floor(q),u=fract(q)-.5;float r=h(g+vec2(f,k)*7.);vec2 o=(vec2(h(g+k+4.),h(g+k+6.))-.5)*.7;vec2 e=u-o;float L=uS>1.5?.12*(1.-z)+.02:0.;vec2 dir=normalize(p+1e-4);float a=clamp(dot(e,dir),-L,L);float d=length(e-dir*a);float s=.035;float v=step(.55-.3*am,r)*smoothstep(s,0.,d)*smoothstep(1.,.6,z)*smoothstep(0.,.08,z);c+=uS>2.5?mix(c1,c2,v)*v*1.2:vec3(v);}return c;`,
  ae: function (c, L) {
    var u = L.u, s = FX.solid(c, "Sao", [1, 1, 1]), a;
    FX.add(s, "CC Star Burst", { "Scatter": 300, "Speed": -0.7 * L.sp, "Phase": L.seed * 30, "Grid Spacing": Math.max(2, 10 * u / L.am), "Size": 80 * u * L.sc, "Blend w. Original": 0 });
    FX.add(s, "CC Radial Fast Blur", { "Center": [L.cx, L.cy], "Amount": 80, "Zoom": 2 });
    a = FX.adj(c, "Mau + Glow"); FX.add(a, "ADBE Tint", { "Map Black To": [0, 0, 0], "Map White To": L.c2 }); FX.glow(a, 20, 8 * u, 3);
    FX.solid(c, "Nen den").moveToEnd();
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

{ id: 'orb', n: 'Cầu plasma', tags: ['energy', 'magic'], c: ['#8a2bff', '#d9f3ff'], D: 4, nat: true,
  d: 'Quả cầu năng lượng với gân điện chạy trên mặt. Dùng cho chiêu thức hoặc lõi năng lượng.',
  ln: 'Mặt cầu đứng yên, chỉ gân điện đổi hình bằng Evolution có cycle.',
  st: [['Fractal Noise', 'Turbulent Sharp + Invert: gân điện'], ['CC Sphere', 'Bọc noise lên mặt cầu'], ['Tritone', 'Tím sang trắng xanh'], ['Glow ×2', 'Quầng gần và quầng xa']],
  g: `float z=ev(3.);float v=pow(rdg(p/sc*5.,z),4.)*1.4;ST(1,v)
float R0=.3*sc,r=length(p);float k=clamp(1.-r*r/(R0*R0),0.,1.);vec2 q=p/R0/(1.+.9*sqrt(k));v=(pow(rdg(q*3.2+4.,z),4.)*1.6*am+pow(1.-sqrt(k),3.)*.75+.1)*step(r,R0);ST(2,v)
vec3 c=tri(v);ST(3,c) float g=max(r-R0,0.);return c+c1*(.55*exp(-g*9.)*step(R0,r)+.18*step(r,R0))*am;`,
  ae: function (c, L) {
    var u = L.u, s, a;
    FX.solid(c, "Nen den");
    s = FX.solid(c, "Mat cau");
    FX.noise(s, L, { "Fractal Type": 5, "Invert": 1, "Contrast": 220, "Brightness": 60 + 30 * L.am, "Complexity": 4, W: 120, H: 120 }, 3);
    FX.add(s, "CC Sphere", { "Radius": 320 * u * L.sc, "Offset": [L.cx, L.cy], "Light Intensity": 150, "Light Height": 100, "Ambient": 100, "Diffuse": 60, "Specular": 0 });
    a = FX.adj(c, "Mau + Glow"); FX.tritone(a, L); FX.glow(a, 40, 25 * u, 1); FX.glow(a, 30, 140 * u, 0.9);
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

{ id: 'ering', n: 'Vòng điện', tags: ['energy', 'frame'], c: ['#00b7ff', '#f0fdff'], D: 3, nat: true,
  d: 'Ba sợi điện quấn quanh một vòng tròn. Viền avatar, vòng nạp chiêu.',
  ln: 'Ba vòng tròn giữ nguyên chỗ, chỉ Turbulent Displace đổi hình với Cycle Evolution.',
  st: [['Shape Layer ×3', 'Elip chỉ có Stroke mảnh'], ['Turbulent Displace', 'Mỗi vòng một Random Seed'], ['Glow', 'Quầng xanh điện']],
  g: `vec2 a=pol(p);float R0=.32*sc,v=0.,g=0.;for(int i=0;i<3;i++){float f=float(i);float z=ev(3.)+f*5.;PX=7.;float n=uS>1.5?(fbm(vec2(a.x*7.,f*9.),z)-.5)*.24*am:0.;float d=abs(a.y-R0+n);v+=smoothstep(.0055,.0015,d);g+=.0065/(d+.01);}ST(1,v) ST(2,v) return c2*v+c1*g*am;`,
  ae: function (c, L) {
    var u = L.u, i, s, a, d = 690 * u * L.sc;
    FX.solid(c, "Nen den");
    for (i = 0; i < 3; i++) {
      s = FX.shape(c, "Soi " + (i + 1), [{ size: [d, d], stroke: L.c2, width: 5 * u }]);
      FX.blend(s, "ADD");
      FX.add(s, "ADBE Turbulent Displace", FX.cycle({ "Amount": 85 * L.am, "Size": 55 * u, "Complexity": 4, "Random Seed": L.seed + i * 17 }, L, 3));
    }
    a = FX.adj(c, "Glow"); FX.add(a, "ADBE Glo2", { "Glow Radius": 45 * u, "Glow Intensity": 2 * L.am, "Glow Colors": 2, "Color A": L.c2, "Color B": L.c1 });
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

{ id: 'bokeh', n: 'Bokeh', tags: ['light', 'amb'], c: ['#ff8a5c', '#ffe3b0'], D: 6, nat: true,
  d: 'Đốm sáng tròn mờ trôi lơ lửng. Nền cho chữ, thiệp, cảnh đêm thành phố.',
  ln: 'Mỗi đốm đi theo sin/cos với số vòng nguyên nên tự quay về chỗ cũ sau D giây.',
  st: [['Shape Layer ×26', 'Elip, vị trí lấy từ seedRandom'], ['Expression sin/cos', 'Trôi theo quỹ đạo kín, độ mờ nhấp nháy'], ['Fast Box Blur', 'Làm mềm mép']],
  g: `vec3 c=vec3(0.);for(int i=0;i<26;i++){float f=float(i)+1.;vec2 o=(vec2(h(vec2(f,1.)),h(vec2(f,2.)))-.5)*vec2(1.9,1.1);float ph=h(vec2(f,3.))*6.283,w=(turn(1.)*(1.+floor(h(vec2(f,4.))*2.)))*2.*PI;if(uS>1.5)o+=vec2(sin(w+ph),cos(w+ph))*.07;float r=(.03+.085*h(vec2(f,5.)))*sc,d=length(p-o);float s=uS>2.5?.25:.04;float v=smoothstep(r,r*(1.-s),d)*(.55+.45*smoothstep(r*.55,r,d));float b=uS>1.5?.5+.5*sin(w+ph*3.):1.;c+=mix(c1,c2,h(vec2(f,6.)))*v*(.12+.4*b)*am;}return c;`,
  ae: function (c, L) {
    var i, s, w = 2 * Math.PI * L.turn(1), hd;
    FX.solid(c, "Nen den");
    for (i = 1; i <= 26; i++) {
      hd = "seedRandom(" + (i + L.seed * 100) + ",true); k=1+Math.floor(random(2)); ph=random(6.283); w=time*" + w + "*k+ph; ";
      s = FX.shape(c, "Dom " + i, [{ size: FX.x("seedRandom(" + (i + 500 + L.seed * 100) + ",true); d=random(" + (65 * L.u * L.sc) + "," + (250 * L.u * L.sc) + "); [d,d]"), fill: i % 2 ? L.c1 : L.c2 }]);
      FX.tr(s, { pos: FX.x(hd + "[random(" + L.w + ")+Math.sin(w)*" + (75 * L.u) + ",random(" + L.h + ")+Math.cos(w)*" + (75 * L.u) + "]"), op: FX.x(hd + "clamp((12+20*(1+Math.sin(w+ph*2)))*" + L.am + ",0,100)") });
      FX.blur(s, 7 * L.u); FX.blend(s, "ADD");
    }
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

{ id: 'sweep', n: 'Light sweep theo hình', tags: ['light', 'text', 'frame', 'win'], c: ['#d98a1e', '#fff6d2'], D: 2, nat: true, alpha: true, txt: true, art: true,
  d: 'Vệt sáng mảnh lướt qua logo và bị uốn theo khối nổi của hình, nên nhìn như phản chiếu thật. Trong AE, chọn sẵn layer logo rồi chạy script là vệt sáng ăn thẳng vào hình của bạn.',
  ln: 'Vệt sáng vào từ ngoài mép trái và ra khỏi mép phải, nên frame đầu và frame cuối đều chỉ có hình gốc.',
  st: [['Hình gốc', 'Logo hoặc chữ có khối sáng tối'], ['Vệt trắng nghiêng', 'Shape Layer mảnh, chạy đều từ trái qua phải'], ['Displacement Map', 'Bản xám tăng tương phản của hình bẻ cong vệt sáng'], ['Set Matte + Glow', 'Vệt chỉ hiện trong hình, blend Add']],
  g: `vec2 q=p/sc;vec3 q0=tx(q);A=q0.r;vec2 e=vec2(.007,0.);float gx=tx(q+e.xy).g-tx(q-e.xy).g,gy=tx(q+e.yx).g-tx(q-e.yx).g;float bv=clamp((gy-gx)*1.1,-1.,1.),L=clamp(.5+bv*.62+(q.y)*.9,0.,1.);
vec3 base=mix(c1*.42,c1*1.12,smoothstep(0.,.55,L));base=mix(base,mix(c1,c2,.75),smoothstep(.62,1.,L));base*=q0.r;if(uIs>1.5)base=pic(q);ST(1,base)
float n=revs(1.),u=fract(T*(cyc>.5?n:n+.37)),x=mix(-1.25,1.25,u);float d0=p.x-p.y*.58-x;float w=.03*sc;ST(2,max(base*.35,vec3(smoothstep(w,w*.7,abs(d0)))))
float d=d0+(L-.5)*.16*am;float s=smoothstep(w,w*.55,abs(d))+.5*smoothstep(w*.35,w*.1,abs(d+w*1.9));ST(3,max(base*.35,vec3(s)))
s*=q0.r;return base+c2*s*.95+c2*(exp(-abs(d)*16.)*.28*q0.r+exp(-abs(d)*13.)*.35*q0.g*(1.-q0.r))*am;`,
  ae: function (c, L) {
    var u = L.u, k = u * L.sc, art = FX.art(L, function (a) {
      var t = FX.text(a, L.text, 380 * k, L.c1), r = 190 * k;
      FX.ramp(t, [L.cx, L.cy - r], [L.c1[0] * 0.5 + L.c2[0] * 0.5, L.c1[1] * 0.5 + L.c2[1] * 0.5, L.c1[2] * 0.5 + L.c2[2] * 0.5], [L.cx, L.cy + r], [L.c1[0] * 0.55, L.c1[1] * 0.55, L.c1[2] * 0.55]);
      FX.add(t, "ADBE Bevel Alpha", { "Edge Thickness": 9 * k, "Light Angle": -45, "Light Intensity": 0.6 });
    }), a = c.layers.add(art), m = FX.comp("Ban do khoi noi", L, L.dur), s, x = "u=(time*" + L.turn(1) + ")%1; [linear(u,0,1," + (-0.72 * L.w) + "," + (0.72 * L.w) + "),0]", y = 0.62 * L.h, d = y * 0.58, w = 32 * k;
    a.name = "Hinh goc";
    s = m.layers.add(art); FX.add(s, "ADBE Tint", { "Amount to Tint": FX.pct(100) }); FX.add(s, "ADBE Easy Levels2", { "Input Black": 0.15, "Input White": 0.8 }); FX.blur(s, 2 * u);
    s = FX.solid(m, "Nen xam", [0.5, 0.5, 0.5]); s.moveToEnd();
    m = c.layers.add(m); m.name = "Ban do khoi noi"; m.enabled = false;
    s = FX.shape(c, "Vet sang", [{ path: [[d - w, -y], [d + w, -y], [-d + w, y], [-d - w, y]], fill: L.c2, pos: FX.x(x) }, { path: [[d - 3 * w, -y], [d - 2.5 * w, -y], [-d - 2.5 * w, y], [-d - 3 * w, y]], fill: L.c2, pos: FX.x(x), op: 50 }]);
    FX.add(s, "ADBE Displacement Map", { "Displacement Map Layer": m.index, "Use For Horizontal Displacement": 5, "Max Horizontal Displacement": 82 * k * L.am, "Use For Vertical Displacement": 5, "Max Vertical Displacement": 60 * k * L.am });
    FX.blur(s, 2 * u); FX.glow(s, 40, 40 * u, 0.7 * L.am); FX.matte(s, a, 4); FX.blend(s, "ADD");
  } }
];
