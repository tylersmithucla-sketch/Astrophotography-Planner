'use strict';
// A turning planet: a real spacecraft map (or a drawn one, where no true-colour map exists) on a lit globe, with Saturn's rings
(()=>{
// flat: squash at the poles. air: glow colour at the rim. rough: 1 for bare rock (even brightness), 0 for cloud (darkens to the edge)
const B={Earth:{gain:1.1,rough:.35,air:[.42,.66,1,.42]},Moon:{gain:1.25,rough:1,amb:.012},Mercury:{gain:1.1,rough:1},Venus:{gain:1.2,air:[1,.96,.86,.35]},Mars:{gain:1.3,rough:.6,air:[.95,.78,.62,.14]},Jupiter:{gain:1.15,flat:.935},Saturn:{gain:1.1,flat:.902,ring:1},Uranus:{gain:1.05,flat:.977,air:[.7,.95,1,.3]},Neptune:{gain:1.05,flat:.983,air:[.62,.82,1,.28]}};
const R=(a,b,t)=>a+(b-a)*t,H=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y,w)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),m=n=>((n%w)+w)%w;return R(R(H(m(i),j),H(m(i+1),j),u),R(H(m(i),j+1),H(m(i+1),j+1),u),v)};
const fbm=(x,y,w)=>vn(x,y,w)*.55+vn(x*2,y*2+9,w*2)*.28+vn(x*4,y*4+5,w*4)*.17;
const pal=(P,t)=>{for(let i=1;i<P.length;i++)if(t<=P[i][0]){const a=P[i-1],b=P[i],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k);return [1,2,3].map(c=>R(a[c],b[c],s))}return P[P.length-1].slice(1)};
const SAT=[[0,128,132,120],[.06,150,146,122],[.16,186,168,126],[.24,206,184,136],[.3,190,164,116],[.36,222,200,150],[.42,204,176,124],[.47,238,220,174],[.53,240,224,180],[.58,206,178,128],[.65,220,196,146],[.72,194,168,120],[.82,200,180,136],[.93,166,156,126],[1,140,138,120]];
const URA=[[0,214,234,236],[.2,202,228,232],[.45,184,218,226],[.7,176,212,222],[1,170,206,218]];
function drawn(n){const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h,k=(j*w+i)*4;let q;
    if(n==='Saturn'){const wob=(fbm(u*12,v*46,12)-.5)*.007;q=pal(SAT,v+wob);q=q.map((z,c)=>R([206,188,152][c],z,.72));const s=1+(vn(3,v*150,99)-.5)*.045+(fbm(u*10,v*90,10)-.5)*.03;q=q.map(z=>z*s)}
    else if(n==='Uranus'){q=pal(URA,v);const s=1+(vn(3,v*22,99)-.5)*.025;q=q.map(z=>z*s)}
    else{const a=Math.abs(v-.5),t=u*8+a*7,f=fbm(t,v*13+fbm(t*2,v*8,16)*1.6,8),s=.965+f*.05;q=[240*s,231*s,206*(s-.01)]}
    d.data[k]=q[0];d.data[k+1]=q[1];d.data[k+2]=q[2];d.data[k+3]=255}
  x.putImageData(d,0,0);return c}
const VS='attribute vec2 a;varying vec2 p;uniform vec2 ext;void main(){p=a*ext;gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 p;uniform sampler2D map;uniform float amb,spin,tilt,roll,flatt,gain,rough,ring,px,bump;uniform vec3 sun;uniform vec4 air;
float h1(float x){return fract(sin(x*91.7)*4375.85);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
// Saturn's rings by distance in planet radii: C, B, the Cassini gap, A with the Encke gap. x brightness, y how solid
vec2 rings(float r){float e=px*1.5,g=.8+.2*n1(r*90.)+.12*(n1(r*260.)-.5);
 #define IN(a,b) (smoothstep(a-e,a+e,r)*(1.-smoothstep(b-e,b+e,r)))
 float c=IN(1.239,1.527),b=IN(1.527,1.951),d=IN(1.951,2.027),a=IN(2.027,2.269)*(1.-.8*IN(2.212,2.217));
 return vec2(c*.42+b*(.82+.2*smoothstep(1.55,1.75,r))+d*.3+a*.72,c*.28+b*.95+d*.14+a*.72)*vec2(g,1.);}
vec3 bod(vec3 v){float c=cos(roll),s=sin(roll);v=vec3(c*v.x+s*v.y,-s*v.x+c*v.y,v.z);c=cos(tilt);s=sin(tilt);return vec3(v.x,c*v.y+s*v.z,-s*v.y+c*v.z);}
void main(){vec3 o=bod(vec3(p,6.)),d=bod(vec3(0.,0.,-1.)),l=bod(normalize(sun)),q=vec3(1.,1./flatt,1.),O=o*q,D=d*q,L=l*q;
 float a=dot(D,D),b=dot(O,D),c=dot(O,O)-1.,k=b*b-a*c,t=1e3;vec4 col=vec4(0.);
 float rad=length(vec2(p.x,p.y)),edge=sqrt(max(0.,dot(O,O)-b*b/a)),cov=1.-smoothstep(1.-px*1.2,1.+px*.4,edge);
 if(cov>0.){t=(-b-sqrt(max(k,0.)))/a;vec3 P=O+D*t,N=normalize(P*q);vec3 V=-d;
  float lat=asin(clamp(P.y,-1.,1.)),lon=atan(P.x,P.z)+spin;vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.14159265);
  vec3 m=texture2D(map,uv).rgb;float nl=dot(N,l),nv=max(dot(N,V),0.),lit=max(nl,0.);
  if(bump>0.){float s1=dot(texture2D(map,uv+vec2(.0009,0.)).rgb-texture2D(map,uv-vec2(.0009,0.)).rgb,vec3(.33));nl+=s1*bump;lit=max(nl,0.)*smoothstep(-.02,.06,dot(N,l));}
  float cloud=lit*mix(.62,1.,pow(nv,.55)),rock=mix(lit,2.*lit/(lit+nv+.05),.55),sh=mix(cloud,rock,rough);
  if(ring>0.&&l.y*P.y<0.){float s=-(P.y/q.y)/l.y;vec3 h=P/q+l*s;sh*=1.-.72*rings(length(h.xz)).y;}
  vec3 lin=pow(m,vec3(1.7))*gain*sh+pow(m,vec3(1.7))*amb;
  float rim=pow(1.-nv,3.2)*smoothstep(-.12,.35,dot(N,l));lin+=air.rgb*air.a*rim;
  col=vec4(pow(lin/(1.+lin*.18),vec3(.62)),1.)*cov;}
 if(air.a>0.){float g=exp(-max(edge-1.,0.)*26.)*(1.-cov),s=smoothstep(-.3,.6,dot(normalize(vec3(p,.25)),normalize(sun)));col.rgb+=air.rgb*air.a*.7*g*s;}
 if(ring>0.&&abs(d.y)>.001){float s=-o.y/d.y;vec3 h=o+d*s;vec2 g=rings(length(h.xz));if(g.y>0.&&s<t){vec3 H=h*q;float bb=dot(H,L),aa=dot(L,L),cc=dot(H,H)-1.,kk=bb*bb-aa*cc,shade=(bb<0.)?1.-smoothstep(-.02,.05,kk):1.;
   float same=l.y*-d.y>0.?1.:.35;vec3 rc=mix(vec3(.80,.70,.54),vec3(.96,.89,.76),g.x)*g.x*(.05+.95*shade)*same;col=mix(col,vec4(rc,1.),g.y);}}
 gl_FragColor=col;}`;
// Rule: natural colour, as seen from a spaceship window. No enhanced, false-colour or ultraviolet maps
window.makeGlobe=(cv)=>{const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const T=new Map(),U=n=>gl.getUniformLocation(P,n),tex=(key,src)=>{if(T.has(key))return T.get(key);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);T.set(key,t);return t};
  // R: globe radius in canvas pixels
  return {draw(n,o){const q=B[n],w=cv.width,h=cv.height,r=o.R;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,tex(o.key||n,o.src||(T.has(n)?null:drawn(n))));
    gl.uniform2f(U('ext'),w/2/r,h/2/r);for(const [k,v] of Object.entries({spin:o.spin||0,tilt:o.tilt||0,roll:o.roll||0,flatt:q.flat||1,gain:q.gain*(o.gain||1),rough:q.rough||0,amb:q.amb||.006,ring:o.bare?0:q.ring||0,px:1/r,bump:o.bump||0}))gl.uniform1f(U(k),v);
    gl.uniform3f(U('sun'),...(o.sun||[.5,.25,.83]));gl.uniform4f(U('air'),...(q.air||[0,0,0,0]));gl.drawArrays(gl.TRIANGLES,0,3)},free(){const e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext()}}};
})();
// One shared globe for the whole app: Sky view, the planet list and the planet pages
window.Planets=(()=>{let G=null,cv=null;const maps=new Map(),wait=new Map(),DR=['Venus','Saturn','Uranus'];
  const map=(b,cb)=>{if(DR.includes(b))return {drawn:true,t0:1};let i=maps.get(b);if(!i){i=new Image();maps.set(b,i);wait.set(b,[]);i.onload=()=>{i.t0=performance.now();wait.get(b).splice(0).forEach(f=>f())};i.onerror=()=>{maps.delete(b);wait.get(b).splice(0)};i.src=`planets/${b.toLowerCase()}.jpg`}if(cb&&!i.t0)wait.get(b).push(cb);return i};
  const get=()=>{if(G===null){try{cv=document.createElement('canvas');cv.addEventListener('webglcontextlost',()=>{G=null});G=makeGlobe(cv)||false}catch(e){G=false}}return G};
  // a square picture of the planet, S pixels wide with a globe of radius r; s is seconds of circling, ph the Moon's phase angle
  const shot=(b,S,r,s,ph,sun)=>{const m=map(b),g=get();if(!g||!m.t0)return null;if(cv.width!==S)cv.width=cv.height=S;const K=Math.PI/180;
    g.draw(b,{src:m.drawn?null:m,R:r,spin:({Mars:1,Jupiter:-1}[b]||0)+s*.13,tilt:(b==='Saturn'?.36:.12)+Math.sin(s/7)*.12,roll:b==='Saturn'?-.22:.08,sun:sun||(b==='Moon'&&ph!=null?[Math.sin(ph*K),0,-Math.cos(ph*K)]:[.45,.25,.85])});return cv};
  // one still picture, with the real tilt and sunlight
  const still=(b,S,r,o)=>{const m=map(b),g=get();if(!g||!m.t0)return null;if(cv.width!==S)cv.width=cv.height=S;g.draw(b,{src:m.drawn?null:m,R:r,...o});return cv};
  // fill a canvas on the page; turn: keep it turning while it is shown
  const paint=(c,b,ph,turn)=>{const t0=performance.now(),go=()=>{if(!c.isConnected)return;const o=shot(b,c.width,c.width*(b==='Saturn'?.212:.485),turn?(performance.now()-t0)/1000:0,ph);if(!o)return;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.width);x.drawImage(o,0,0);if(turn)requestAnimationFrame(go)};
    if(map(b,go).t0)go()};
  // the Moon as it hangs in the sky: v is {sun, roll}. A little brighter than the planet pages, since that is how it looks against the night
  const moon=(c,v)=>{c._v=v;const go=()=>{if(!c.isConnected)return;const g=get(),m=map('Moon'),S=c.width;if(!g||!m.t0)return;if(cv.width!==S)cv.width=cv.height=S;g.draw('Moon',{src:m,R:S*.48,spin:0,tilt:0,roll:v.roll,gain:1.6,sun:v.sun});
      const x=c.getContext('2d');x.clearRect(0,0,S,S);x.fillStyle='#12141f';x.beginPath();x.arc(S/2,S/2,S*.475,0,7);x.fill();x.globalCompositeOperation='lighter';x.drawImage(cv,0,0);x.globalCompositeOperation='source-over';if(v.after)v.after(x,S);if(document.documentElement.classList.contains('red')){x.globalCompositeOperation='multiply';x.fillStyle='#d0140c';x.beginPath();x.arc(S/2,S/2,S*.48,0,7);x.fill()}x.globalCompositeOperation='source-over'};if(map('Moon',go).t0)go()};
  return {map,shot,still,paint,moon,ok:()=>!!get()}})();
