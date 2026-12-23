/* Engine preview: 1 WebGL context dùng chung, vẽ xong chép sang canvas 2D của từng thẻ. */
var MODES = ['none', 'native', 'cross', 'pingpong', 'echo', 'saber'];
var GLSL_HEAD = `precision highp float;
uniform vec2 R; uniform float uT,D,uMode,uS,sp,sc,am,sd,uBg,uBlend,uOut,uAlpha,uOp,uScl,uRot; uniform vec2 uOff,uTi; uniform float uTc[32];
uniform vec3 c1,c2; uniform sampler2D uTx,uIm; uniform float uIs,uIh;
// uIs: 0 = hình mẫu của hiệu ứng, 1 = chữ, 2 = hình người dùng. uIh = chiều cao nội dung
#define IM step(1.5,uIs)
#define PI 3.14159265
#define ST(n,e) if(uS<float(n)+.5) return vec3(e);
float t,T,cyc,A,PX=1e4,PZ=1e4;
float hh(vec3 p){p=fract((p+sd*7.)*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float h(vec2 p){return hh(vec3(p,3.));}
float h(float x){return hh(vec3(x,7.,11.));}
// value noise: tuần hoàn theo x (PX) và theo evolution (PZ) = "Cycle Evolution" của AE
float ns(vec2 p,float z){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float k=floor(z),w=fract(z);w=w*w*(3.-2.*w);
 float x0=mod(i.x,PX),x1=mod(i.x+1.,PX),z0=mod(k,PZ),z1=mod(k+1.,PZ);
 return mix(mix(mix(hh(vec3(x0,i.y,z0)),hh(vec3(x1,i.y,z0)),f.x),mix(hh(vec3(x0,i.y+1.,z0)),hh(vec3(x1,i.y+1.,z0)),f.x),f.y),
            mix(mix(hh(vec3(x0,i.y,z1)),hh(vec3(x1,i.y,z1)),f.x),mix(hh(vec3(x0,i.y+1.,z1)),hh(vec3(x1,i.y+1.,z1)),f.x),f.y),w);}
float fbm(vec2 p,float z){float s=PX,a=.5,v=0.;for(int i=0;i<5;i++){v+=a*ns(p,z);p=p*2.+vec2(0.,17.);PX*=2.;a*=.5;}PX=s;return v*1.032;}
float fbm3(vec2 p,float z){float s=PX,a=.5,v=0.;for(int i=0;i<3;i++){v+=a*ns(p,z);p=p*2.+vec2(0.,17.);PX*=2.;a*=.5;}PX=s;return v*1.143;}
// ridge = |noise| đảo lại, giống Turbulent Sharp + Invert
float rdg(vec2 p,float z){float s=PX,a=.5,v=0.;for(int i=0;i<4;i++){v+=a*(1.-abs(2.*ns(p,z)-1.));p=p*2.+vec2(0.,17.);PX*=2.;a*=.5;}PX=s;return v*1.067;}
float revs(float k){return max(1.,floor(k*sp*D/4.+.5));}
float ev(float k){float K=revs(k)*2.;PZ=cyc>.5?K:1e4;return T*K;}
float turn(float k){return T*(revs(k)+(cyc>.5?0.:.37));}
float stp(float f){return floor(mod(t,D)*f+.001);}
vec2 dsp(vec2 p,float size,float a,float z){return p+a*(vec2(fbm3(p/size,z),fbm3(p/size+vec2(31.,9.),z))-.5)*2.;}
float cn(float n,float c,float b){return clamp((n-.5)*c+.5+b,0.,1.);}
vec3 tri(float v){v=clamp(v,0.,1.);return v<.5?c1*v*2.:mix(c1,c2,v*2.-1.);}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec2 pol(vec2 p){return vec2(atan(p.x,p.y)/(2.*PI)+.5,length(p));}
float vor(vec2 p,float ph,out float edge){vec2 n=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(h(n+g),h(n+g+57.));o=.5+.45*sin(ph*2.*PI*(cyc>.5?1.+floor(o.yx*2.):1.+o.yx*2.)+o*6.2832);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}edge=b-a;return a;}
vec3 tx(vec2 p){vec2 u=p/vec2(16./9.,1.)+.5;return(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec3(0.):texture2D(uTx,u).rgb;}
// màu gốc của hình (đã nhân alpha, đen nếu đang dùng chữ); own = màu hình, hoặc màu c khi là chữ
vec3 pic(vec2 p){vec2 u=p/vec2(16./9.,1.)+.5;return(uIs<1.5||u.x<0.||u.x>1.||u.y<0.||u.y>1.)?vec3(0.):texture2D(uIm,u).rgb;}
vec3 own(vec2 p,vec3 c){return uIs<1.5?c:min(pic(p)/max(tx(p).r,.02),1.);}
// light sweep: vệt trắng nghiêng, bị kênh đỏ của hình đẩy ngang và kênh lục đẩy dọc (Displacement Map để mặc định), chỉ hiện trong hình
float swp(vec2 q,float x,float H){vec3 m=own(q,vec3(.5));vec2 v=q+vec2((m.r-.5)*.54,(.5-m.g)*.74)*H*am;return smoothstep(H*.125+.002,H*.125-.002,abs(v.x-.584*v.y-x))*tx(q).r;}
// symbol mẫu 0..5, q theo cạnh ô (-.5...5). Trả về màu đã nhân alpha + alpha
vec4 sym(vec2 q,float id){float d=length(q),s;vec3 a;if(id<1.){s=d-.33;a=c1;}else if(id<2.){s=abs(q.x)*1.15+abs(q.y)-.38;a=c2;}else if(id<3.){s=max(abs(q.x),abs(q.y))-.28;a=vec3(.16,.42,.9);}else if(id<4.){s=max(abs(q.x)*.87+q.y*.5,-q.y)-.2;a=vec3(.2,.72,.3);}else if(id<5.){s=d-.3+.07*cos(atan(q.y,q.x)*5.);a=vec3(.86,.16,.2);}else{s=min(abs(q.x),abs(q.y))*1.6+d*.55-.21;a=vec3(.62,.25,.85);}
 a*=.62+.5*clamp(q.y*1.6+.5,0.,1.);a+=.35*smoothstep(.012,-.012,length((q-vec2(0.,.11))*vec2(.7,1.))-.1)*step(s,-.05);float A1=smoothstep(.02,.0,s);return vec4(mix(vec3(1.,.93,.72),a,smoothstep(-.025,-.05,s))*A1,A1);}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}
// vị trí 0..1 quanh khung, khoảng cách tới khung bo góc
#define PERI(p,B,S) {vec2 q0=p/B;float P0=4.*(B.x+B.y);if(abs(p.y)-B.y>abs(p.x)-B.x)S=p.y>0.?(clamp(p.x,-B.x,B.x)+B.x)/P0:(3.*B.x+2.*B.y-clamp(p.x,-B.x,B.x))/P0;else S=p.x>0.?(2.*B.x+B.y-clamp(p.y,-B.y,B.y))/P0:(4.*B.x+3.*B.y+clamp(p.y,-B.y,B.y))/P0;}
#define PPT(S,B,r,Q) {float l0=fract(S)*4.*(B.x+B.y);Q=l0<2.*B.x?vec2(l0-B.x,B.y):l0<2.*(B.x+B.y)?vec2(B.x,B.y-(l0-2.*B.x)):l0<4.*B.x+2.*B.y?vec2(B.x-(l0-2.*B.x-2.*B.y),-B.y):vec2(-B.x,l0-4.*B.x-2.*B.y-B.y);vec2 i0=clamp(Q,-(B-r),B-r),d0=Q-i0;Q=i0+d0/max(length(d0),1e-4)*min(length(d0),r);}
#define BOX(p,B,r,X) {vec2 b0=abs(p)-B+r;X=length(max(b0,0.))+min(max(b0.x,b0.y),0.)-r;}
`;
var GLSL_TAIL = `
vec4 at(vec2 p,float time){t=time;T=t/D;A=0.;PX=1e4;PZ=1e4;vec3 c=clamp(fx(p),0.,1.);float a=uAlpha>.5?clamp(max(A,mx(c)),0.,1.):1.;return vec4(c,a);}
vec3 bgc(vec2 p){
 if(uBg<.5)return vec3(0.);
 if(uBg<1.5){vec2 g=floor(p*18.);return vec3(mix(.36,.52,mod(g.x+g.y,2.)));}
 if(uBg>2.5)return vec3(.94);
 vec3 s=mix(vec3(.98,.62,.42),vec3(.16,.27,.55),smoothstep(-.25,.5,p.y));
 s=mix(s,vec3(1.,.9,.68),smoothstep(.1,.09,length(p-vec2(.35,-.02))));
 float m=-.12+.1*sin(p.x*5.+1.)+.04*sin(p.x*13.);s=mix(s,vec3(.27,.24,.42),smoothstep(m+.004,m,p.y));
 m=-.25+.06*sin(p.x*7.+4.)+.02*sin(p.x*21.);return mix(s,vec3(.12,.13,.24),smoothstep(m+.004,m,p.y));}
void main(){
 vec2 p0=(gl_FragCoord.xy-.5*R)/R.y,p=rot(-uRot)*(p0-uOff)/uScl;cyc=uMode>.5&&uMode<1.5?1.:0.;vec4 c;
 c=at(p,uT);
 if(uOut>.5){gl_FragColor=uOut>1.5?c*uOp:vec4(c.rgb*uOp,uOp*c.a);return;}
 vec3 b=bgc(p0),o;
 if(uAlpha>.5)o=c.rgb+b*(1.-c.a);
 else if(uBlend<.5)o=c.rgb;
 else if(uBlend<1.5)o=1.-(1.-c.rgb)*(1.-b);
 else if(uBlend<2.5)o=c.rgb+b;
 else if(uBlend<3.5)o=c.rgb+b*(1.-max(mx(c.rgb),IM*tx(p/sc).r));
 else{float l=dot(c.rgb,vec3(.299,.587,.114));o=min(c.rgb/max(l,.001),1.)*l+b*(1.-l);}
 gl_FragColor=vec4(o,1.);}
`;

var Engine = (function () {
  var cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  var progs = {}, cache = [], cur = null, E = { canvas: cv, ok: !!gl, errors: [] };
  if (!gl) return E;
  cv.width = 960; cv.height = 540;
  var par = gl.getExtension('KHR_parallel_shader_compile');
  function init() {
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  function upload(c) {
  var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); return tex;
  }
  init();
  // GPU có thể thu hồi context (máy yếu, driver khởi động lại): dựng lại từ đầu thay vì để màn hình đen
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); progs = {}; cache = []; cur = null; });
  cv.addEventListener('webglcontextrestored', function () { par = gl.getExtension('KHR_parallel_shader_compile'); init(); });

  function kind(fx, s) { return s.src === 'img' && s.img && !fx.noimg ? 2 : fx.mau && s.src !== 'text' ? 0 : 1; }
  /* Nội dung (chữ hoặc hình) vẽ thành texture: R = nét, G = blur nhỏ, B = blur lớn. Giữ sẵn vài cái để mỗi lớp trộn có nội dung riêng */
  function content(fx, s) {
    var k = kind(fx, s), str = s.text || 'AE FX', g = k === 1 && fx.gold, key = k === 2 ? 'i' + s.img.id : g ? 'g' + g + s.c1 + s.c2 + str : 't' + str, i;
    for (i = 0; i < cache.length; i++) if (cache[i].key === key) { cur = cache[i]; cache.splice(i, 1); cache.push(cur); break; }
    if (i > cache.length - 1 && (!cur || cur.key !== key || cache.indexOf(cur) < 0)) {
      if (cache.length > 15) { var o = cache.shift(); gl.deleteTexture(o.m); if (o.p) gl.deleteTexture(o.p); }
      cur = k === 2 ? drawImg(s.img) : g ? drawGold(str, rgb(s.c1), rgb(s.c2), g === 'num') : drawText(str); cur.key = key; cache.push(cur);
    }
    cur.k = g ? 2 : k;   // chữ vàng đã có sẵn màu nên shader coi như hình
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cur.p || cur.m); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur.m);
  }
  /* số tiền lấy từ chữ người dùng gõ, tối đa 7 chữ số (FX.amount trong ae-lib.js phải giống) */
  function amount(s) { return +(String(s).replace(/[^0-9]/g, '').slice(0, 7)) || 1250000; }
  function sheet() { var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 576; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 576); return g; }
  function masks(g, put) { // put(dx): vẽ nội dung lệch dx, chỉ lấy bóng của nó làm bản blur
    [['#0f0', 16], ['#00f', 70]].forEach(function (a) { g.shadowColor = a[0]; g.shadowBlur = a[1]; g.shadowOffsetX = 3000; put(-3000); });
  }
  function drawText(s) {
    var g = sheet(), tc = new Float32Array(32), fs = 210; g.globalCompositeOperation = 'lighter';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 ' + fs + 'px "Arial Black",Arial'; fs = Math.min(210, fs * 860 / Math.max(1, g.measureText(s).width));
    g.font = '900 ' + fs + 'px "Arial Black",Arial';
    for (var i = 0; i < 32; i++) tc[i] = g.measureText(s.slice(0, i)).width / 576;
    g.fillStyle = '#f00'; g.fillText(s, 512, 295); g.fillStyle = '#fff'; masks(g, function (d) { g.fillText(s, 512 + d, 295); });
    return { m: upload(g.canvas), n: Math.max(1, Math.min(31, s.length)), w: g.measureText(s).width / 576, h: .2, tc: tc };
  }
  /* Chữ khối vàng của logo slot: viền tối, vành vàng vát cạnh, rãnh tối, mặt chữ vát cạnh. Giống FX.logo trong ae-lib.js.
     num: thay vì chữ thì xếp 0-9 và dấu phẩy thành 2 hàng 6 ô cho hiệu ứng số chạy, uTi.x = số cuối */
  function drawGold(s, c1, c2, num) {
    var W = 1024, H = 576, g = document.createElement('canvas').getContext('2d'), out = new ImageData(W, H), O = out.data, fs = 210, tc = new Float32Array(32), L, w, x0 = W, x1 = 0, y0 = H, y1 = 0, i;
    g.canvas.width = W; g.canvas.height = H; g.textAlign = 'center'; g.lineJoin = 'miter'; g.miterLimit = 4;
    function font() { g.font = '900 ' + fs + 'px "Arial Black",Arial'; }
    font(); if (num) { fs = 200; font(); } else { fs = Math.min(210, fs * 860 / Math.max(1, g.measureText(s).width)); font(); }
    w = g.measureText(s).width; L = num ? '0123456789,'.split('').map(function (c, i) { return [c, (i % 6 + .5) * W / 6, (i < 6 ? 144 : 432) + .358 * fs]; }) : [[s, W / 2, H / 2 + .358 * fs]];
    L.forEach(function (a) { var m = g.measureText(a[0]), e = .1 * fs + 3; x0 = Math.min(x0, a[1] - m.width / 2 - e); x1 = Math.max(x1, a[1] + m.width / 2 + e); y0 = Math.min(y0, a[2] - m.actualBoundingBoxAscent - e); y1 = Math.max(y1, a[2] + m.actualBoundingBoxDescent + e); });
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); var bw = x1 - x0, bh = y1 - y0;
    function mask(st) { g.clearRect(0, 0, W, H); g.lineWidth = st * fs; L.forEach(function (a) { g.fillText(a[0], a[1], a[2]); if (st) g.strokeText(a[0], a[1], a[2]); }); return g.getImageData(x0, y0, bw, bh).data; }
    // lớp: mặt nạ nở st, màu theo chiều cao (0 = đỉnh chữ), vát cạnh rộng bev
    function lay(st, col, bev, pow) {
      var a = mask(st), d = bev ? edt(a, bw, bh) : null, x, y, i, o, k, C, l, gx, gy, n, v, z, b = bev * fs;
      for (y = 0; y < bh; y++) { k = num ? ((y + y0) % 288 - 144) / (.716 * fs) + .5 : (y + y0 - H / 2) / (.716 * fs) + .5; C = col(Math.max(0, Math.min(1, k)));
        for (x = 0; x < bw; x++) {
          i = y * bw + x; v = a[i * 4 + 3] / 255; if (!v) continue; l = 0;
          if (b && d[i] < b && x > 1 && y > 1 && x < bw - 2 && y < bh - 2) { gx = d[i + 2] - d[i - 2]; gy = d[i + 2 * bw] - d[i - 2 * bw]; n = Math.hypot(gx, gy) || 1; l = (gx * .6 + gy * .8) / n * pow * Math.min(1, (b - d[i]) / 1.5) * Math.min(1, n / 3); }
          o = ((y + y0) * W + x + x0) * 4;
          for (n = 0; n < 3; n++) { z = C[n]; z = l > 0 ? z + (1 - z) * l : z * (1 + l); O[o + n] = O[o + n] * (1 - v) + z * 255 * v; }
          O[o + 3] = Math.max(O[o + 3], v * 255);
        } }
    }
    function mul(c, k) { return c.map(function (v) { return Math.min(1, v * k); }); }
    function lerp(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
    lay(.17, function () { return mul(c1, .16); }, 0);
    lay(.115, function (k) { return lerp(c2, mul(c1, .8), k); }, .026, .75);
    lay(.035, function () { return mul(c1, .22); }, 0);
    lay(0, function (k) { return k < .55 ? lerp(c2, mul(c1, .8), k / .55) : mul(c1, .8).map(function (v, i) { return Math.min(1, v + c2[i] * .55 * (k - .55) / .45); }); }, .04, .7);
    var p = document.createElement('canvas'), q = sheet(), m = sheet(), t = document.createElement('canvas'), r = t.getContext('2d');
    p.width = t.width = W; p.height = t.height = H; p.getContext('2d').putImageData(out, 0, 0); q.drawImage(p, 0, 0);
    r.drawImage(p, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#f00'; r.fillRect(0, 0, W, H);
    m.globalCompositeOperation = 'lighter'; m.drawImage(t, 0, 0); masks(m, function (d) { m.drawImage(t, d, 0); });
    for (i = 1; i < 32; i++) tc[i] = w / 576;
    return { m: upload(m.canvas), p: upload(q.canvas), n: num ? amount(s) : 1, w: (w + .17 * fs) / 576, h: .886 * fs / 576, tc: tc };
  }
  /* khoảng cách tới mép (Euclid, Felzenszwalb): cho mặt vát phẳng có sống sắc như Bevel Alpha */
  function edt(a, w, h) {
    var N = Math.max(w, h), d = new Float32Array(w * h), f = new Float32Array(N), v = new Int32Array(N), z = new Float32Array(N + 1), x, y, i;
    for (i = 0; i < w * h; i++) d[i] = a[i * 4 + 3] > 127 ? 1e9 : 0;
    function run(n, at, st) {
      var q, k = 0, s; for (q = 0; q < n; q++) f[q] = d[at + q * st]; v[0] = 0; z[0] = -1e12; z[1] = 1e12;
      for (q = 1; q < n; q++) { do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e12; }
      for (q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; d[at + q * st] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    }
    for (x = 0; x < w; x++) run(h, x, w); for (y = 0; y < h; y++) run(w, y * w, 1);
    for (i = 0; i < w * h; i++) d[i] = Math.sqrt(d[i]); return d;
  }
  function drawImg(im) { // vừa khung 1.3H x 0.5H, giống FX.photo trong ae-lib.js
    var k = Math.min(1.3 * 576 / im.w, .5 * 576 / im.h), w = im.w * k, h = im.h * k, x = 512 - w / 2, y = 288 - h / 2, g = sheet(), p = sheet(), q = document.createElement('canvas'), r = q.getContext('2d'), tc = new Float32Array(32);
    p.drawImage(im.cv, x, y, w, h);
    q.width = 1024; q.height = 576; r.drawImage(im.cv, x, y, w, h); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#f00'; r.fillRect(0, 0, 1024, 576);
    g.globalCompositeOperation = 'lighter'; g.drawImage(q, 0, 0); masks(g, function (d) { g.drawImage(q, d, 0); });
    for (var i = 1; i < 32; i++) tc[i] = w / 576;
    return { m: upload(g.canvas), p: upload(p.canvas), n: 1, w: w / 576, h: h / 576, tc: tc };
  }
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  // Biên dịch chạy nền: start() nộp shader, poll() hỏi xong chưa, prog() thì chờ cho bằng xong
  function start(fx) {
    if (progs[fx.id] !== undefined || gl.isContextLost()) return progs[fx.id];
    var p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, GLSL_HEAD + 'vec3 fx(vec2 p){' + fx.g + '}' + GLSL_TAIL);
    gl.attachShader(p, v); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return progs[fx.id] = { p: p, f: f, u: null };
  }
  function prog(fx) {
    var P = start(fx); if (!P || P.u) return P;
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return null;
      var e = gl.getShaderInfoLog(P.f) || gl.getProgramInfoLog(P.p); E.errors.push(fx.id + ': ' + e); console.error(fx.id, e); return progs[fx.id] = null;
    }
    var n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); P.u = {};
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(P.p, i).name; P.u[nm] = gl.getUniformLocation(P.p, nm); }
    return P;
  }
  function poll(fx) {
    var P = start(fx); if (!P) return P === null; if (P.u) return true;
    if (par && !gl.getProgramParameter(P.p, par.COMPLETION_STATUS_KHR)) return false;
    prog(fx); return true;
  }
  function rgb(x) { return [1, 3, 5].map(function (i) { return parseInt(x.substr(i, 2), 16) / 255; }); }
  var BG = { black: 0, checker: 1, scene: 2, white: 3 }, BL = { normal: 0, screen: 1, add: 2, unmult: 3, luma: 4 };

  // s: {t,D,loop,sp,sc,am,sd,c1,c2,text,src,img,step,bg,blend}, tr: transform khi trộn
  function draw(fx, s, w, h, out, tr) {
    var t = ((s.t % s.D) + s.D) % s.D, x = s.loop === 'echo' ? s.D : Math.min(s.D * .5, 2), k = t / x;
    if (s.loop === 'pingpong') t = t < s.D * .5 ? t : s.D - t;
    if (s.loop !== 'cross' && s.loop !== 'echo' && s.loop !== 'saber' || k >= 1) return pass(fx, s, w, h, out, tr, t, 1);
    // crossfade: đoạn dư (t + D) mờ dần, đoạn đầu hiện dần
    if (out) { pass(fx, s, w, h, out, tr, t + s.D, 1 - k); return pass(fx, s, w, h, out, tr, t, k); }
    if (!pass(fx, s, w, h, out, tr, t + s.D, 1)) return false;
    gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    pass(fx, s, w, h, out, tr, t, 1); gl.disable(gl.BLEND); return true;
  }
  function pass(fx, s, w, h, out, tr, time, k) {
    var P = prog(fx); if (!P) return false;
    var u = P.u, f = function (n, v) { if (u[n]) gl.uniform1f(u[n], v); };
    gl.viewport(0, 0, w, h); gl.useProgram(P.p);
    if (u.R) gl.uniform2f(u.R, w, h); if (u.uTi) gl.uniform2f(u.uTi, cur.n, cur.w); if (u['uTc[0]']) gl.uniform1fv(u['uTc[0]'], cur.tc);
    if (u.uTx) gl.uniform1i(u.uTx, 0); if (u.uIm) gl.uniform1i(u.uIm, 1); f('uIs', cur.k); f('uIh', cur.h);
    f('uT', time); f('D', s.D); f('uMode', s.loop === 'saber' ? 1 : MODES.indexOf(s.loop)); f('uS', s.step || 99);
    f('sp', s.sp); f('sc', s.sc); f('am', s.am); f('sd', s.sd); f('uBg', BG[s.bg] || 0); f('uBlend', BL[s.blend] || 0);
    f('uAlpha', fx.alpha ? 1 : 0); f('uOut', out || 0);
    tr = tr || { op: 100, scale: 100, rot: 0, x: 0, y: 0 };
    f('uOp', tr.op / 100 * k); f('uScl', tr.scale / 100); f('uRot', -(tr.rot || 0) * Math.PI / 180); if (u.uOff) gl.uniform2f(u.uOff, tr.x, tr.y);
    if (u.c1) gl.uniform3fv(u.c1, rgb(s.c1)); if (u.c2) gl.uniform3fv(u.c2, rgb(s.c2));
    gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  }
  function size(w, h) { if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h; }
  function blit(dst, w, h) { var c = dst.getContext('2d'); c.drawImage(cv, 0, cv.height - h, w, h, 0, 0, dst.width, dst.height); }

  E.ready = poll;
  E.compile = start;
  E.render = function (dst, fx, s) {
    var w = dst.width, h = dst.height; size(w, h); content(fx, s); gl.disable(gl.BLEND);
    if (draw(fx, s, w, h, 0)) blit(dst, w, h);
  };
  var BGFX = { id: '__bg', g: 'return vec3(0.);' };
  E.mix = function (dst, items, base) {
    var w = dst.width, h = dst.height; size(w, h); content(BGFX, base); gl.disable(gl.BLEND);
    var b = Object.assign({}, items[0] ? items[0].s : { sp: 1, sc: 1, am: 1, sd: 1, c1: '#000000', c2: '#000000' }, base, { blend: 'add', loop: 'none' });
    draw(BGFX, b, w, h, 0); gl.enable(gl.BLEND);
    items.forEach(function (it) {
      if (it.off) return;
      if (it.fx.alpha || it.blend === 'NORMAL') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      else if (it.blend === 'SCREEN') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      else if (it.blend === 'MULTIPLY') gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      else gl.blendFunc(gl.ONE, gl.ONE);
      content(it.fx, it.s); draw(it.fx, Object.assign({}, it.s, { t: base.t, D: base.D }), w, h, 1, it);
    });
    gl.disable(gl.BLEND); blit(dst, w, h);
  };
  // sai lệch trung bình giữa 2 thời điểm (0..255), dùng để đo "vết nối" của loop
  E.diff = function (fx, s, ta, tb) {
    var w = 160, h = 90, a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4), d = 0, i;
    content(fx, s); gl.disable(gl.BLEND); s = Object.assign({}, s, { bg: 'black', blend: 'normal' });
    draw(fx, Object.assign({}, s, { t: ta }), w, h, 0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
    draw(fx, Object.assign({}, s, { t: tb }), w, h, 0); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b);
    for (i = 0; i < a.length; i++) if (i % 4 < 3) d += Math.abs(a[i] - b[i]);
    return d / (w * h * 3);
  };
  return E;
})();
