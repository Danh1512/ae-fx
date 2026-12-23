/* Đợt 5: chữ thắng, số tiền, đường thắng, vòng quay và các khoảnh khắc của máy slot */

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

{ id: 'count', n: 'Số tiền thắng chạy', tags: ['win', 'text', 'coin'], c: ['#e0620c', '#ffe27a'], D: 3, nat: true, alpha: true, txt: true, noimg: true, hit: true, gold: 'num', say: '1,250,000',
  d: 'Số tiền chạy từ 0 lên số thắng, chậm dần rồi chốt: số nảy lên, loé sáng. Gõ số tiền của bạn vào ô nội dung.',
  ln: 'Chạy một lượt rồi đứng lại ở số cuối, lặp lại thì đếm từ 0. Hợp để Không loop rồi kéo dài frame cuối.',
  st: [['Số vàng', 'Bốn lớp chữ như logo, cùng một Source Text'], ['Source Text expression', 'Số cuối nhân đường cong chậm dần, tự chèn dấu phẩy'], ['Chốt số', 'Nảy lên và loé trắng khi tới số cuối'], ['Tia lấp lánh', 'Sao bốn cánh chớp quanh số']],
  g: `float u=uS>.5&&uS<1.5?1.:clamp(t/D/.72*(.7+.3*sp),0.,1.),N=uTi.x,V=floor(N*(1.-pow(1.-u,3.))+.001),k=(u<1.||uS>.5&&uS<2.5)?-1.:t-D*.72/(.7+.3*sp);float s=k<0.?1.+.012*sin(t*40.)*step(u,.99)*step(1.5,uS):1.+.16*am*exp(-k*6.)*cos(k*17.);
float n=1.;for(int i=0;i<6;i++)if(V>=pow(10.,float(i)+1.)-.5)n+=1.;float M=1.;for(int i=0;i<6;i++)if(N>=pow(10.,float(i)+1.)-.5)M+=1.;float dw=.667,cw=.333,W=n*dw+floor((n-1.)/3.)*cw,Wm=M*dw+floor((M-1.)/3.)*cw,fs=min(.3646,1.493/Wm);
vec2 q=p/sc/s/fs;q.x+=W*.5;float x=W,g=0.;vec3 c=vec3(0.);A=0.;for(int i=0;i<9;i++){float f=float(i);if(f>=n)break;if(i==3||i==6){x-=cw;vec2 o=q-vec2(x+cw*.5,0.);if(abs(o.x)<.4&&abs(o.y)<.7){vec2 w=vec2((4.5/6.-.5)*16./9.,-.25)+o*.3472;c+=pic(w)*(1.-A);A=max(A,tx(w).r);}}
x-=dw;vec2 o=q-vec2(x+dw*.5,0.);if(abs(o.x)<.42&&abs(o.y)<.7){float d=mod(floor((V+.5)/pow(10.,f)),10.),r=floor(d/6.);vec2 w=vec2(((d-r*6.+.5)/6.-.5)*16./9.,.25-.5*r)+o*.3472;c+=pic(w)*(1.-A);A=max(A,tx(w).r);}}ST(2,c)
if(k>=0.)c=mix(c,vec3(A),exp(-k*7.)*.9);ST(3,c) vec2 e=p/sc;float d=length(max(abs(e)-vec2(W*fs*.5-.07,.05),0.));c+=c1*(exp(-d*d*110.)*.7+exp(-d*9.)*.3)*(1.-A)*(.3*u+(k<0.?0.:.8*exp(-k*4.)))*am;
for(int i=0;i<9;i++){float f=float(i)+1.,z=fract(t*1.3*max(.5,sp)+h(vec2(f,2.))),l=floor(t*1.3*max(.5,sp)+h(vec2(f,2.)));vec2 o=(vec2(h(vec2(f,l+3.)),h(vec2(f,l+9.)))-.5)*vec2(W*fs*1.02,fs*.8);vec2 v=abs(e-o);float r=length(v);c+=mix(c2,vec3(1.),.6)*sin(z*PI)*sin(z*PI)*(exp(-min(v.x,v.y)*420.)*exp(-r*42.)+exp(-r*r*9000.))*am*step(.1,u);}return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, N = FX.amount(L.text), F = String(N).replace(/\B(?=(\d{3})+$)/g, ","), v = 0.7 + 0.3 * L.sp, U = "u=clamp(time/" + (L.D * 0.72) + "*" + v + ",0,1); k=time-" + (L.D * 0.72 / v) + "; ", G = FX.comp("So tien", L, L.dur), B, s, i, l = [], S, P = Math.max(0.5, L.sp) * 1.3;
    B = FX.logo(G, F, 394 * L.u * L.sc, L, U + "n=String(Math.floor(" + N + "*(1-Math.pow(1-u,3))+0.001)); r=''; for(i=0;i<n.length;i++){if(i>0&&(n.length-i)%3==0){r+=','}; r+=n.charAt(i)}; r");
    S = FX.x(U + "s=u<1?1+0.012*Math.sin(time*40):1+" + (0.16 * L.am) + "*Math.exp(-k*6)*Math.cos(k*17); [s*100,s*100]");
    s = c.layers.add(G); s.name = "Quang sau so"; FX.add(s, "ADBE Fill", { "Color": L.c1 }); FX.blur(s, 40 * L.u); FX.tr(s, { scale: S, op: FX.x(U + "Math.min(100," + (100 * L.am) + "*(0.35*u+(u<1?0:Math.exp(-k*4))))") });
    s = c.layers.add(G); s.name = "So tien"; FX.tr(s, { scale: S });
    s = c.layers.add(G); s.name = "Loe trang"; FX.add(s, "ADBE Fill", { "Color": [1, 1, 1] }); FX.tr(s, { scale: S, op: FX.x(U + "u<1?0:90*Math.exp(-k*7)") });
    for (i = 1; i <= 9; i++) {
      U = "p=time*" + P + "+" + L.rnd(i) + "; n=Math.floor(p); z=p-n; ";
      l.push({ star: [4, 0.075 * k, 0.005 * k], fill: [0.4 * L.c2[0] + 0.6, 0.4 * L.c2[1] + 0.6, 0.4 * L.c2[2] + 0.6], pos: FX.x(U + "seedRandom(n*31+" + (i * 7 + L.seed) + ",true); [(random()-0.5)*" + (B.w * 1.02) + ",(random()-0.5)*" + (B.h * 0.9) + "]"), scale: FX.x(U + "k=Math.pow(Math.sin(z*Math.PI),2)*" + (100 * L.am) + "; [k,k]") });
    }
    s = FX.shape(c, "Lap lanh", l); FX.glow(s, 40, 20 * L.u, 0.8 * L.am);
  } },

{ id: 'payline', n: 'Đường thắng', tags: ['win', 'frame', 'light'], c: ['#ff8a1c', '#fff2b0'], D: 2.4, nat: true, hit: true,
  d: 'Tia sáng chạy theo đường thắng qua 5 cột, tới ô nào ô đó bật khung sáng, xong cả đường nhấp nháy. Kéo path trong AE theo đúng payline của game.',
  ln: 'Đường vẽ xong, nháy rồi tắt hẳn trước frame cuối nên nối thẳng sang đường thắng kế tiếp.',
  st: [['Path zigzag', 'Đi qua tâm các ô, sửa điểm theo payline'], ['Trim Paths', 'End chạy 0 tới 100, đầu tia sáng nhất'], ['Khung từng ô', 'Opacity bật lên đúng lúc đầu tia chạm ô'], ['Nháy + Glow', 'Cả đường nhấp nháy ba nhịp rồi tắt']],
  g: `float G=.27*sc,u=clamp(T*2.4*(.7+.3*sp),0.,1.),k=max(0.,T-1./(2.4*(.7+.3*sp))),fd=smoothstep(1.,.88,T),bl=u<1.?1.:.62+.38*cos(k*D*11.);if(uS>.5&&uS<1.5)u=1.;float X=mix(-2.,2.,u)*G,d=9.,dh=9.;vec2 a=vec2(-2.,0.)*G,b;
for(int i=1;i<5;i++){float f=float(i);b=vec2(f-2.,f==1.?1.:f==3.?-1.:0.)*G;vec2 z=b-a;float w=clamp(dot(p-a,z)/dot(z,z),0.,1.),m=clamp((X-a.x)/G,0.,1.);if(m>0.)d=min(d,length(p-a-z*min(w,m)));if(X>=a.x&&X<=b.x+1e-4)dh=length(p-a-z*m);a=b;}
ST(1,vec3(smoothstep(.012,.007,d))) vec3 c=(c2*smoothstep(.011*sc,.005*sc,d)+c1*exp(-d*24./sc)*.75*am+c1*exp(-d*7./sc)*.16*am)*bl;float hd=step(u,.999);c+=(c2*exp(-dh*dh*2600.)*1.5+c2*exp(-dh*26.)*.7)*hd;ST(2,c*fd)
for(int i=0;i<5;i++){float f=float(i),x,e=max(0.,(u-f/4.)*D/(2.4*(.7+.3*sp)));if(u<f/4.)continue;vec2 o=vec2(f-2.,f==1.?1.:f==3.?-1.:0.)*G;float pu=1.+.16*exp(-e*9.)*cos(e*20.);if(u>=1.)e+=k*D;BOX((p-o)/pu,vec2(.115*sc),.02*sc,x)float in0=smoothstep(.004,-.004,x);x=abs(x);c=mix(c,c*.35,in0*.6);c+=(c2*smoothstep(.006*sc,.002*sc,x)+c1*exp(-x*34./sc)*.6*am)*bl+(c1*.16*bl+c2*exp(-e*7.)*.75)*in0;}return c*fd;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, G = 0.27 * k, v = 2.4 * (0.7 + 0.3 * L.sp), Y = [0, -1, 0, 1, 0], P = [], i, s, l = [], g = [], h = [], q, W = FX.comp("Duong thang (sua path o day)", L, L.dur),
      U = "T=time/" + L.D + "; u=clamp(T*" + v + ",0,1); k=Math.max(0,T-" + (1 / v) + ")*" + L.D + "; b=u<1?1:0.62+0.38*Math.cos(k*11); f=linear(T,0.88,1,1,0); ";
    for (i = 0; i < 5; i++) { P.push([(i - 2) * G, Y[i] * G]); }
    FX.shape(W, "Duong thang", [{ path: P, open: true, stroke: L.c2, width: 0.012 * k, cap: 2, trim: [0, FX.x(U + "u*100")] }, { path: P, open: true, stroke: L.c1, width: 0.024 * k, cap: 2, trim: [0, FX.x(U + "u*100")], op: 45 }]);
    q = FX.shape(W, "Quang duong", [{ path: P, open: true, stroke: L.c1, width: 0.06 * k, cap: 2, trim: [0, FX.x(U + "u*100")] }]); FX.blur(q, 34 * L.u); FX.tr(q, { op: Math.min(100, 90 * L.am) }); FX.blend(q, "ADD");
    for (i = 0; i < 5; i++) {
      s = U + "e=Math.max(0,(u-" + (i / 4) + ")*" + (L.D / v) + ")+k; ";
      l.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, stroke: L.c2, width: 0.009 * k, pos: P[i], scale: FX.x(s + "z=100+16*Math.exp(-e*9)*Math.cos(e*20); [z,z]"), op: FX.x(s + "u<" + (i / 4) + "?0:100") });
      g.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, fill: [L.c1[0] * 0.4 + L.c2[0] * 0.6, L.c1[1] * 0.4 + L.c2[1] * 0.6, L.c1[2] * 0.4 + L.c2[2] * 0.6], pos: P[i], op: FX.x(s + "u<" + (i / 4) + "?0:7+60*Math.exp(-e*7)") });
      h.push({ rect: true, size: [0.23 * k, 0.23 * k], round: 0.02 * k, stroke: L.c1, width: 0.03 * k, pos: P[i], op: FX.x(s + "u<" + (i / 4) + "?0:100") });
    }
    FX.blend(FX.shape(W, "Loe trong o", g), "ADD"); q = FX.shape(W, "Quang o", h); FX.blur(q, 20 * L.u); FX.tr(q, { op: Math.min(100, 80 * L.am) }); FX.blend(q, "ADD"); FX.shape(W, "Khung o", l);
    s = U + "x=(u*4-2)*" + G + "; n=Math.min(3,Math.floor(u*4)); w=u*4-n; y=[0,-1,0,1,0]; [x,(y[n]+(y[n+1]-y[n])*w)*" + G + "]";
    s = FX.shape(W, "Dau tia", [{ size: [0.045 * k, 0.045 * k], fill: L.c2, pos: FX.x(s) }]); FX.tr(s, { op: FX.x(U + "u<1?100:0") }); FX.blend(s, "ADD");
    FX.glow(s, 35, 40 * L.u, 1.1 * L.am);
    s = c.layers.add(W); s.name = "Nhay va tat"; FX.tr(s, { op: FX.x(U + "100*b*f") });
  } },

{ id: 'wheel', n: 'Vòng quay may mắn', tags: ['win', 'frame', 'light'], c: ['#b3121f', '#ffd257'], D: 4, nat: true, alpha: true,
  d: 'Vòng quay thưởng 12 ô, tăng tốc rồi chậm dần, kim dừng đúng ô thắng và ô đó loé sáng. Đèn trên vành chạy đuổi.',
  ln: 'Tổng góc quay là số vòng nguyên, vận tốc bằng 0 ở hai đầu nên khép tuyệt đối.',
  st: [['12 ô màu', 'Hình tam giác xoay quanh tâm, xen kẽ ba màu'], ['Rotation expression', 'Nhanh dần rồi chậm dần, bật Motion Blur'], ['Vành + bóng đèn', 'Vành vàng, 24 bóng sáng đuổi nhau'], ['Kim, tâm, loé ô thắng', 'Đứng yên phía trên. Ô dưới kim nháy khi dừng']],
  g: `float r=length(p)/sc,R0=.4,px=.003;vec3 c=vec3(0.);A=smoothstep(R0+.052,R0+.049,r);if(r>.62)return c;vec2 q=p/sc;float N=revs(4.)+2.;
for(int i=0;i<6;i++){float w=clamp(fract(T)/.8+(float(i)-2.5)/6./(24.*D*.8),0.,1.),e=w<.25?w*w*2.2857:1.-pow((1.-w)/.75,3.)*.857143;if(uS>.5&&uS<1.5)e=0.;float a=atan(q.x,q.y)+6.2832*N*e,s=a/6.2832*12.+.5,id=mod(floor(s),12.),x=(fract(s)-.5)*6.2832/12.;vec3 k=mod(id,3.)<.5?c1:mod(id,3.)<1.5?mix(c1*.28,vec3(.10,.04,.16),.5):mix(c2,vec3(1.,.96,.85),.35);k*=.6+.55*r/R0;
float y=r*sin((fract(s)-.5)*6.2832/12.),z=r*cos(x);vec2 o=vec2(y,z-.29);float st=length(o)-.032+.009*cos(atan(o.x,o.y)*5.+PI);k=mix(k,mod(id,3.)<1.5?c2:c1,smoothstep(.004,-.002,st));k=mix(c2*.8,k,smoothstep(.002,.006,abs(abs(x)-3.14159/12.)*r));c+=k/6.;}
float hold=smoothstep(.8,.82,T),bk=hold*(.5-.5*cos((T-.8)/.2*6.2832*3.));float wx=abs(atan(q.x,q.y));c+=c2*.6*bk*step(wx,.2618)*step(0.,q.y)*am;if(uS>2.5||uS<.5){float g=clamp(.5+.5*q.y/R0-.25*q.x/R0,0.,1.);float m=smoothstep(R0-.002,R0+.001,r);c=mix(c*(1.-.5*smoothstep(R0-.03,R0,r)),mix(c2*.35,mix(c2,vec3(1.),.25),g)*(1.-.35*smoothstep(.018,.026,abs(r-R0-.025))),m);
float f=atan(q.x,q.y)/6.2832*24.+.5,id=mod(floor(f),24.),w=(fract(f)-.5)*6.2832/24.;float l=length(vec2(r*sin(w),r*cos(w)-R0-.025)),kk=mod(id-floor(T*revs(4.)*24.+.001),3.),on=kk<.5?1.:.12;c=mix(c,mix(c1*.5,vec3(1.,.97,.82),on),smoothstep(.0125,.0095,l));c+=c2*on*exp(-l*60.)*.7*am*step(.002,l);}else A=smoothstep(R0+px,R0-px,r);ST(3,c*A)
float hb=smoothstep(.078,.075,r);c=mix(c,mix(c2*.35,mix(c2,vec3(1.),.3),clamp(.5+q.y*7.,0.,1.)),hb);c=mix(c,mix(c1*.4,c1*1.25,clamp(.5-q.y*8.,0.,1.)),smoothstep(.057,.054,r));c*=A;
vec2 v=q-vec2(0.,.375);float pn=max(abs(v.x)*1.05-v.y*.42,v.y-.115);c=mix(c,mix(c2*.4,mix(c2,vec3(1.),.35),clamp(.5+v.x*9.,0.,1.)),smoothstep(.002,-.002,pn));c=mix(c,mix(c1*.6,c1*1.3,clamp(.5-v.x*9.,0.,1.)),smoothstep(.002,-.002,pn+.013));A=max(A,smoothstep(.002,-.002,pn));return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, R = 0.4 * k, W = FX.comp("Mat vong quay (thay hinh o day)", L, L.dur), i, a, l = [], m = [], b = [], N = L.revs(4) + 2, t = Math.PI / 12, C, s, M = function (x, y, q) { return [x[0] + (y[0] - x[0]) * q, x[1] + (y[1] - x[1]) * q, x[2] + (y[2] - x[2]) * q]; }, w = [1, 1, 1],
      dark = M([L.c1[0] * 0.28, L.c1[1] * 0.28, L.c1[2] * 0.28], [0.1, 0.04, 0.16], 0.5), D2 = [L.c2[0] * 0.35, L.c2[1] * 0.35, L.c2[2] * 0.35], O = R * 1.045;
    for (i = 0; i < 12; i++) {
      C = [L.c1, dark, M(L.c2, [1, 0.96, 0.85], 0.35)][i % 3]; a = -30 * i;
      m.push({ star: [5, 0.041 * k, 0.023 * k], fill: i % 3 < 2 ? L.c2 : L.c1, pos: [0.29 * k * Math.sin(a * Math.PI / 180), -0.29 * k * Math.cos(a * Math.PI / 180)], rot: a });
      l.push({ path: [[0, 0], [-O * Math.sin(t), -O * Math.cos(t)], [0, -O * 1.03], [O * Math.sin(t), -O * Math.cos(t)]], fill: C, stroke: [L.c2[0] * 0.8, L.c2[1] * 0.8, L.c2[2] * 0.8], width: 0.007 * k, rot: a });
    }
    FX.shape(W, "12 o mau", m.concat(l)); s = FX.solid(W, "Toi o tam", w); FX.ramp(s, [L.cx, L.cy], [0.6, 0.6, 0.6], [L.cx, L.cy + R], w, true); FX.blend(s, "MULTIPLY"); FX.ellMask(s, L.cx, L.cy, R, R, 0);
    s = c.layers.add(W); s.name = "Vong quay"; FX.ellMask(s, L.cx, L.cy, R, R, 0); s.motionBlur = true; c.motionBlur = true; c.shutterAngle = Math.min(720, Math.round(15 * L.fps)); c.shutterPhase = -Math.round(Math.min(720, 15 * L.fps) / 2);
    FX.tr(s, { rot: FX.x("w=Math.min(1,(time%" + L.D + ")/" + (0.8 * L.D) + "); e=w<0.25?w*w*2.285714:1-Math.pow((1-w)/0.75,3)*0.857143; " + (-360 * N) + "*e") });
    s = FX.shape(c, "Loe o thang", [{ path: [[0, 0], [-R * Math.sin(t), -R * Math.cos(t)], [0, -R], [R * Math.sin(t), -R * Math.cos(t)]], fill: L.c2 }]); FX.tr(s, { op: FX.x("T=(time%" + L.D + ")/" + L.D + "; T<0.8?0:" + Math.min(100, 60 * L.am) + "*(0.5-0.5*Math.cos((T-0.8)/0.2*6.28319*3))") }); FX.blend(s, "ADD");
    s = FX.solid(c, "Vanh vang", L.c2); FX.ellMask(s, L.cx, L.cy, 0.45 * k, 0.45 * k, 0); FX.ellMask(s, L.cx, L.cy, R, R, 0, "SUBTRACT"); FX.ramp(s, [L.cx - 0.1 * k, L.cy - R], M(L.c2, w, 0.25), [L.cx + 0.1 * k, L.cy + R], D2); FX.add(s, "ADBE Bevel Alpha", { "Edge Thickness": 0.01 * k, "Light Angle": -30, "Light Intensity": 0.35 });
    for (i = 0; i < 24; i++) {
      a = 2 * Math.PI * i / 24; C = [0.425 * k * Math.sin(a), -0.425 * k * Math.cos(a)];
      b.push({ size: [0.022 * k, 0.022 * k], pos: C, fill: [1, 0.97, 0.82], op: FX.x("n=" + i + "-Math.floor((time%" + L.D + ")*" + (24 * L.revs(4) / L.D) + "+0.001); ((n%3)+3)%3<0.5?100:12") });
    }
    for (i = 0, l = []; i < 24; i++) { a = 2 * Math.PI * i / 24; l.push({ size: [0.022 * k, 0.022 * k], pos: [0.425 * k * Math.sin(a), -0.425 * k * Math.cos(a)], fill: [L.c1[0] * 0.5, L.c1[1] * 0.5, L.c1[2] * 0.5] }); }
    FX.shape(c, "Bong tat", l); s = FX.shape(c, "Bong sang", b); FX.glow(s, 40, 18 * L.u, 0.9 * L.am);
    s = FX.solid(c, "Tam vang", L.c2); FX.ellMask(s, L.cx, L.cy, 0.077 * k, 0.077 * k, 0); FX.ramp(s, [L.cx, L.cy - 0.07 * k], M(L.c2, w, 0.3), [L.cx, L.cy + 0.07 * k], D2);
    s = FX.solid(c, "Tam do", L.c1); FX.ellMask(s, L.cx, L.cy, 0.056 * k, 0.056 * k, 0); FX.ramp(s, [L.cx, L.cy - 0.06 * k], [L.c1[0] * 0.4, L.c1[1] * 0.4, L.c1[2] * 0.4], [L.cx, L.cy + 0.06 * k], M(L.c1, w, 0.12));
    a = [[-0.046 * k, -0.49 * k], [0.046 * k, -0.49 * k], [0, -0.375 * k]];
    FX.shape(c, "Kim", [{ path: [[-0.03 * k, -0.477 * k], [0.03 * k, -0.477 * k], [0, -0.402 * k]], fill: L.c1 }, { path: a, fill: M(L.c2, w, 0.2), stroke: D2, width: 0.003 * k }]);
  } },

{ id: 'tumble', n: 'Symbol rơi nảy', tags: ['win', 'frame'], c: ['#e8a21c', '#38c8f0'], D: 2.4, nat: true, alpha: true, hit: true,
  d: 'Bộ symbol mới rơi xuống từng cột, chạm đáy thì lún rồi nảy, cuối cùng rớt khỏi khung. Kiểu cascade / tumble thay cho reel quay.',
  ln: 'Đầu và cuối chu kỳ khung đều trống nên nối tuyệt đối.',
  st: [['Symbol mẫu', 'Shape Layer, thay bằng symbol của game'], ['Position expression', 'Rơi nhanh dần, cột sau trễ hơn cột trước'], ['Scale expression', 'Lún xuống khi chạm rồi nảy lại, neo ở đáy ô'], ['Rơi ra', 'Cuối chu kỳ rớt khỏi khung theo thứ tự cột']],
  g: `float G=.29*sc;vec3 c=vec3(0.);A=0.;float C=floor(p.x/G+.5);if(abs(C)>2.)return c;for(int i=0;i<3;i++){float j=float(i),f=(C+2.)*3.+j+1.;float v=.75+.25*sp,a=t*v-(C+2.)*.09-j*.07,b=(D-t)-.02-(2.-C)*.05-j*.03,y=(j-1.)*G,q0=0.,sx=1.;float F=.36;if(uS>.5&&uS<1.5){a=9.;b=9.;}
if(a<F){float w=max(a,0.)/F;y+=1.25*sc*(1.-w*w);sx=1.-.08*w;}else{float w=a-F;q0=exp(-w*8.)*am;y+=uS>.5&&uS<2.5?0.:abs(sin(w*11.))*.055*q0*sc;sx=uS>.5&&uS<2.5?1.:1.+.2*q0*cos(w*22.);}float O=.36;if(b<O&&(uS>3.5||uS<.5)){float w=1.-max(b,0.)/O;y-=1.3*sc*w*w;}
vec2 q=(p-vec2(C*G,y))/G;q.y=(q.y+.5)*sx-.5*1.;q.y=q.y/(sx*sx);q.y=((p.y-y)/G+.4)/(2.-sx)-.4;q.x/=sx;if(abs(q.x)>.5||abs(q.y)>.5)continue;float id=floor(h(vec2(f,4.))*5.99);vec4 s=sym(q,id);c=mix(c,s.rgb/max(s.a,.001),s.a);A=max(A,s.a);}return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, G = 0.29 * k, i, j, s, U, v = 0.75 + 0.25 * L.sp;
    for (i = 0; i < 5; i++) { for (j = 0; j < 3; j++) {
      s = FX.shape(c, "Symbol cot " + (i + 1) + " hang " + (3 - j), FX.sym(Math.floor(L.rnd(i * 3 + j + 1) * 5.99), G, L));
      U = "a=time*" + v + "-" + (i * 0.09 + j * 0.07) + "; b=" + (L.D - 0.02 - (4 - i) * 0.05 - j * 0.03) + "-time; w=a-0.36; q=w<0?0:Math.exp(-w*8)*" + L.am + "; ";
      FX.tr(s, { anchor: [0, 0.4 * G], pos: FX.x(U + "y=" + (L.cy - (j - 1.4) * G) + "; if(w<0){m=Math.max(a,0)/0.36; y-=" + (1.25 * k) + "*(1-m*m)}else{y-=Math.abs(Math.sin(w*11))*" + (0.055 * k) + "*q}; if(b<0.36){m=1-Math.max(b,0)/0.36; y+=" + (1.3 * k) + "*m*m}; [" + (L.cx + (i - 2) * G) + ",y]"),
        scale: FX.x(U + "s=w<0?1-0.08*Math.max(a,0)/0.36:1+0.2*q*Math.cos(w*22); [s*100,(2-s)*100]") });
    } }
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

{ id: 'spinbtn', n: 'Nút Spin', tags: ['frame', 'light'], c: ['#12a04a', '#ffe08a'], D: 2, nat: true, alpha: true,
  d: 'Nút Spin tròn: vành vàng, mặt cong bóng, mũi tên xoay, đốm sáng chạy quanh vành và vệt loé lướt qua mời bấm.',
  ln: 'Mũi tên và đốm sáng quay số vòng nguyên, vệt loé vào ra ngoài nút.',
  st: [['Vành và mặt nút', 'Solid tròn + Ramp: vành vàng, rãnh tối, mặt cong'], ['Mũi tên', 'Hai cung tròn + Trim Paths, đầu tam giác, xoay theo expression'], ['Đốm chạy quanh vành', 'Nét cung nhiều lớp mờ dần, blend Add'], ['Vệt loé', 'Vạch trắng nghiêng lướt qua, cắt trong mặt nút']],
  g: `vec2 q=p/sc/(1.+.02*sin(turn(4.)*6.2832)*step(1.5,uS));float r=length(q),px=.0025,y=q.y;vec3 w=vec3(1.),c;A=smoothstep(.34+px,.34-px,r);c=mix(c2*.32,mix(c2,w,.35),clamp(.5+y*1.45,0.,1.));c=mix(c,mix(c2*.4,mix(c2,w,.2),clamp(.5-y*1.6,0.,1.)),smoothstep(.318+px,.318-px,r));c=mix(c,c1*.14,smoothstep(.29+px,.29-px,r));
vec3 f=mix(c1*.5,mix(c1,w,.12),smoothstep(-.27,.27,y));f+=c1*.7*smoothstep(.28,0.,length(q-vec2(0.,-.16)))*.6;float gl=smoothstep(.004,-.004,length((q-vec2(0.,.125))*vec2(.62,1.))-.125);f=mix(f,mix(f,w,.12+1.6*max(0.,y-.06)),gl);float m=smoothstep(.275+px,.275-px,r);c=mix(c,f,m);ST(1,c*A)
float a=-turn(2.)*6.2832,ar=0.,sh=0.;for(int i=0;i<2;i++){for(int j=0;j<2;j++){vec2 v=rot(-(a+float(i)*PI))*(q+vec2(0.,.008)*float(j));float g=atan(v.y,v.x),l=length(v),s=smoothstep(.021,.018,abs(l-.135))*step(.25,g)*step(g,2.75);vec2 z=v-vec2(.135,.045);float hd=smoothstep(.002,-.002,max(abs(z.x)*1.0-(z.y+.055)*.72,z.y-.03));s=max(s,hd);if(j==0)ar=max(ar,s);else sh=max(sh,s);}}c=mix(c,c1*.12,sh*.6*(1.-ar));c=mix(c,mix(mix(c2,w,.25),w,clamp(.5+y*3.,0.,1.)),ar);ST(2,c*A)
float s=atan(q.x,q.y)/6.2832;vec3 e=vec3(0.);for(int i=0;i<2;i++){float k=fract(turn(2.)+float(i)*.5-s),n=pow(clamp(1.-k/.3,0.,1.),1.8),d=abs(r-.329);float th=6.2832*(turn(2.)+float(i)*.5);vec2 o=vec2(sin(th),cos(th))*.329;float l=length(q-o);e+=(mix(c2,w,.7)*smoothstep(.011,.003,d)+c2*exp(-d*38.)*.55)*n+c2*(exp(-l*l*2600.)+.4*exp(-l*24.));}c=c*A+e*am;ST(3,c)
float x=mix(-.75,.75,clamp(fract(T*(cyc>.5?revs(4.):1.37))*1.7,0.,1.)),d=q.x-q.y*.45-x;c+=w*(smoothstep(.05,.035,abs(d))*.5+smoothstep(.014,.008,abs(d+.085))*.4)*m*(1.-ar*.4);return c;`,
  ae: function (c, L) {
    var k = 1080 * L.u * L.sc, w = [1, 1, 1], M = function (a, b, q) { return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; }, X = function (a, q) { return [Math.min(1, a[0] * q), Math.min(1, a[1] * q), Math.min(1, a[2] * q)]; }, s, l = [], i, j, b = FX.comp("Nut", L, L.dur), f, m, t = 360 * L.turn(2),
      disc = function (n, r, top, bot) { var q = FX.solid(b, n, top), g = r * k; FX.ellMask(q, L.cx, L.cy, g, g, 0); if (bot) { FX.ramp(q, [L.cx, L.cy - g], top, [L.cx, L.cy + g], bot); } return q; };
    disc("Vanh ngoai", 0.34, M(L.c2, w, 0.35), X(L.c2, 0.32)); disc("Vanh trong", 0.318, X(L.c2, 0.4), M(L.c2, w, 0.2)); disc("Ranh toi", 0.29, X(L.c1, 0.14)); disc("Mat nut", 0.275, M(L.c1, w, 0.12), X(L.c1, 0.5));
    s = FX.solid(b, "Hat sang duoi", L.c1); FX.ellMask(s, L.cx, L.cy + 0.15 * k, 0.12 * k, 0.09 * k, 0.12 * k); FX.tr(s, { op: 55 }); FX.blend(s, "ADD");
    s = FX.solid(b, "Bong kinh", w); FX.ellMask(s, L.cx, L.cy - 0.125 * k, 0.2 * k, 0.125 * k, 0); FX.add(s, "ADBE Linear Wipe", { "Transition Completion": 45, "Wipe Angle": 0, "Feather": 190 * L.u * L.sc }); FX.tr(s, { op: 42 });
    for (j = 0; j < 2; j++) {
      f = j ? M(L.c2, w, 0.7) : X(L.c1, 0.12);
      s = FX.shape(b, j ? "Mui ten" : "Bong mui ten", [
        { path: [[0.074 * k, -0.075 * k], [0.196 * k, -0.075 * k], [0.135 * k, 0.012 * k]], fill: f }, { path: [[-0.074 * k, 0.075 * k], [-0.196 * k, 0.075 * k], [-0.135 * k, -0.012 * k]], fill: f },
        { size: [0.27 * k, 0.27 * k], stroke: f, width: 0.04 * k, trim: [0, 40, -67] }, { size: [0.27 * k, 0.27 * k], stroke: f, width: 0.04 * k, trim: [0, 40, 113] }]);
      FX.tr(s, { rot: FX.x("time*" + t), op: j ? 100 : 60, pos: [L.cx, L.cy + (j ? 0 : 0.008 * k)] });
    }
    m = FX.comp("Vet loe", L, L.dur); s = FX.shape(m, "Vet loe", [{ rect: true, size: [0.085 * k, 0.9 * k], fill: w, op: 50 }, { rect: true, size: [0.022 * k, 0.9 * k], pos: [-0.078 * k, 0], fill: w, op: 40 }]);
    FX.tr(s, { rot: 24, pos: FX.x("u=Math.min(1,((time*" + ((L.loop === "native" ? L.revs(4) : 1.37) / L.D) + ")%1)*1.7); [" + L.cx + "+(u*1.5-0.75)*" + k + "," + L.cy + "]") });
    s = b.layers.add(m); FX.ellMask(s, L.cx, L.cy, 0.275 * k, 0.275 * k, 0);
    s = c.layers.add(b); s.name = "Nut"; f = FX.x("s=100+2*Math.sin(time*" + (6.28319 * L.turn(4)) + "); [s,s]"); FX.tr(s, { scale: f });
    for (j = 0; j < 2; j++) { for (i = 0; i < 6; i++) { l.push({ size: [0.658 * k, 0.658 * k], stroke: i > 3 ? M(L.c2, w, 0.7) : L.c2, width: (0.012 + 0.002 * i) * k, cap: 2, trim: [50 * j + 4.8 * i, 50 * j + 30, FX.x("time*" + t + "-108")], op: 14 + 14 * i }); } }
    s = FX.shape(c, "Dom chay quanh vanh", l); FX.tr(s, { scale: f, op: Math.min(100, 100 * L.am) }); FX.glow(s, 35, 24 * L.u, 1 * L.am); FX.blend(s, "ADD");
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
