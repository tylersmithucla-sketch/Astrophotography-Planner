/* Thule: the night sky behind Sky view, drawn with WebGL.
   Real stars (Hipparcos, to magnitude 8) with their own colours, the real Milky Way, and each target's
   survey picture laid on the sky at its true place, size and tilt, with the picture's own background taken out. */
(function(){
const R=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let starData=null,mwImg=null;const PICS=new Map();
const load=async()=>{
  if(!starData)starData=fetch('sky-stars.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{
    const dv=new DataView(b),n=b.byteLength/6,a=new Float32Array(n*7);
    for(let i=0;i<n;i++){const ra=dv.getUint16(i*6,true)/65536*2*Math.PI,de=dv.getInt16(i*6+2,true)/32767*Math.PI/2,m=dv.getUint8(i*6+4)/25-2,bv=dv.getInt8(i*6+5)/50,c=bvRGB(bv);
      a.set([Math.cos(de)*Math.cos(ra),Math.cos(de)*Math.sin(ra),Math.sin(de),m,...c],i*7)}
    return {a,n}}).catch(()=>{starData=null;return null});
  if(!mwImg)mwImg=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{mwImg=null;ok(null)};i.src='sky-mw.jpg'});
  return Promise.all([starData,mwImg])};
// star colour from its B-V index, gently saturated the way eyes and cameras see them
function bvRGB(bv){const S=[[-.4,.62,.74,1],[0,.78,.86,1],[.3,.95,.96,1],[.6,1,.96,.88],[1,1,.86,.68],[1.5,1,.74,.5],[2.4,1,.6,.36]];
  for(let i=1;i<S.length;i++)if(bv<=S[i][0]){const p=S[i-1],q=S[i],t=clamp((bv-p[0])/(q[0]-p[0]),0,1);return [1,2,3].map(k=>p[k]+(q[k]-p[k])*t)}return S[S.length-1].slice(1)}

/* A survey picture made ready for the sky: its background (level and tint) removed so empty sky is exactly black, the
   bright parts eased back, and the frame faded out where there is nothing left to see. Returns two canvases: the
   picture itself, and a starless glow used while the object is small. */
function prep(img,W,H,tone){
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W,H);
  const id=x.getImageData(0,0,W,H),d=id.data,N=W*H; // throws when the picture may not be read
  // colour: SDSS puts the hydrogen-red band in green, so move it back to red; DSS2 shows hydrogen as orange, so deepen it
  if(tone==='ori')for(let i=0;i<d.length;i+=4){const r=d[i+1],b=d[i+2];d[i]=r;d[i+1]=.5*b+.26*r;d[i+2]=b+Math.max(0,r-b)*.24}
  else if(tone==='gal'||tone==='gc')for(let i=0;i<d.length;i+=4){const e=d[i+1]-Math.max(d[i],d[i+2]);if(e>0){d[i+1]-=e;d[i]+=e*.5}} // hydrogen shows green in SDSS: make it red
  else if(tone==='ha')for(let i=0;i<d.length;i+=4){const q=d[i]-d[i+2];if(q>0){d[i+1]-=q*.36;d[i+2]+=q*.16}}
  // background: per channel, the darker part of the outer frame
  const e=Math.round(H*.1),bg=[0,0,0],hist=[0,1,2].map(()=>new Uint32Array(256));let bn=0;
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){if(y>=e&&y<H-e&&X>=e&&X<W-e){X=W-e-1;continue}const q=(y*W+X)*4;for(let k=0;k<3;k++)hist[k][d[q+k]]++;bn++}
  const sig=[0,0,0];for(let k=0;k<3;k++){let a=0,p20=0,p50=0;for(let v=0;v<256;v++){a+=hist[k][v];if(!p20&&a>=bn*.2)p20=v;if(a>=bn*.5){p50=v;break}}bg[k]=p50;sig[k]=Math.max(1.5,(p50-p20)/.84)}
  const f=new Float32Array(N*3),lum=new Float32Array(N);
  for(let i=0;i<N;i++){let m=0;for(let k=0;k<3;k++){const v=Math.max(0,d[i*4+k]-bg[k]-sig[k]*.6)/(255-bg[k]);f[i*3+k]=v;m=Math.max(m,v)}lum[i]=m}
  // white point from the brightest thousandth
  const lh=new Uint32Array(1024);for(let i=0;i<N;i++)lh[Math.min(1023,lum[i]*1023|0)]++;let a=0,hi=1;for(let v=1023;v>0;v--){a+=lh[v];if(a>=N*.004){hi=v/1023;break}}hi=Math.max(hi,.25);
  const fade=(X,y,w=W,h=H)=>{const u=(X+.5)/w*2-1,v=(y+.5)/h*2-1,r=Math.sqrt(u*u+v*v);return 1-ss(.42,.98,r)};
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=y*W+X,m=lum[i],t=m/hi,g=t>0?Math.pow(t,1.12)/(1+.5*t)*1.36:0,s=m>0?g/m*fade(X,y):0;for(let k=0;k<3;k++)d[i*4+k]=clamp(f[i*3+k]*s*235,0,255);d[i*4+3]=255}
  x.putImageData(id,0,0);
  // the glow: stars removed (a small opening), a brighter heart, and a wide halo that thins out to nothing. It covers twice the picture's width, so it never meets an edge
  const gw=128,gh=80,iw=gw/2,ih=gh/2,g=document.createElement('canvas');g.width=gw;g.height=gh;const gx=g.getContext('2d',{willReadFrequently:true});gx.imageSmoothingQuality='high';gx.fillStyle='#000';gx.fillRect(0,0,gw,gh);
  {const mid=document.createElement('canvas');mid.width=iw*4;mid.height=ih*4;const mx=mid.getContext('2d');mx.imageSmoothingQuality='high';mx.drawImage(c,0,0,mid.width,mid.height);gx.drawImage(mid,iw/2,ih/2,iw,ih)}
  const gi=gx.getImageData(0,0,gw,gh),gd=gi.data,clu=tone==='oc'||tone==='gc';let A=new Float32Array(gw*gh*3);for(let i=0;i<gw*gh;i++)for(let k=0;k<3;k++)A[i*3+k]=gd[i*4+k];
  const pass=(src,fn,init)=>{const o=new Float32Array(src.length);for(let y=0;y<gh;y++)for(let X=0;X<gw;X++)for(let k=0;k<3;k++){let v=init;for(let j=-1;j<=1;j++)for(let h=-1;h<=1;h++)v=fn(v,src[(clamp(y+j,0,gh-1)*gw+clamp(X+h,0,gw-1))*3+k]);o[(y*gw+X)*3+k]=v}return o};
  const blur=(src,s)=>{const r=Math.ceil(s*2.6),K=[];let sum=0;for(let j=-r;j<=r;j++){const v=Math.exp(-j*j/(2*s*s));K.push(v);sum+=v}
    const go=(a,dx,dy)=>{const o=new Float32Array(a.length);for(let y=0;y<gh;y++)for(let X=0;X<gw;X++){const t=(y*gw+X)*3;for(let j=-r;j<=r;j++){const xx=X+j*dx,yy=y+j*dy;if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const w=K[j+r]/sum,f=(yy*gw+xx)*3;o[t]+=a[f]*w;o[t+1]+=a[f+1]*w;o[t+2]+=a[f+2]*w}}return o};return go(go(src,1,0),0,1)};
  if(!clu)A=pass(pass(A,Math.min,1e9),Math.max,0);
  const core=blur(A,1.3),mid=blur(A,3.4),far=blur(A,8);let pk=1;for(let i=0;i<A.length;i++)pk=Math.max(pk,core[i]);
  const neb=tone==='ha'||tone==='ori',gain=Math.min(4,(neb?112:150)/pk),[c0,c1,cm,cf]=neb?[.08,.34,.42,.95]:[.2,.6,.38,.42];
  for(let y=0;y<gh;y++)for(let X=0;X<gw;X++){const i=y*gw+X,u=(X+.5)/gw*2-1,v=(y+.5)/gh*2-1,q=gain*(1-ss(.55,1,Math.sqrt(u*u+v*v)));
    const m=Math.max(core[i*3],core[i*3+1],core[i*3+2])/pk,h=c0+c1*m; // the heart keeps its detail, the rest leans on the soft layers
    for(let k=0;k<3;k++)gd[i*4+k]=clamp((core[i*3+k]*h+mid[i*3+k]*cm+far[i*3+k]*cf)*q,0,255);gd[i*4+3]=255}
  gx.putImageData(gi,0,0);return {pic:c,glow:g}}

const VQ='attribute vec2 p;varying vec2 n;void main(){n=p;gl_Position=vec4(p,0.,1.);}';
const HEAD='precision highp float;uniform vec3 fw,rt,up,rE,rN,rU;uniform vec2 tn;';
const FBG=HEAD+`varying vec2 n;uniform sampler2D mw;uniform float mwOn;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 d=normalize(fw+rt*n.x*tn.x+up*n.y*tn.y);float s=dot(d,rU);
 vec3 c=mix(vec3(.030,.040,.078),vec3(.010,.014,.034),smoothstep(-.05,.75,s));
 c+=vec3(.060,.062,.074)*exp(-max(s,0.)*7.);
 float ext=smoothstep(-.02,.42,s);
 vec2 uv=vec2(fract(.5-atan(d.y,d.x)/6.2831853),.5-asin(clamp(d.z,-1.,1.))/3.14159265);
 vec3 m=texture2D(mw,uv).rgb;c+=m*mwOn*(.25+.75*ext);
 c+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}`;
const VST=HEAD+`attribute vec3 p;attribute float m;attribute vec3 c;uniform float lim,dpr;varying vec3 col;varying float a,big;
void main(){float z=dot(p,fw),s=dot(p,rU);gl_Position=vec4(dot(p,rt)/tn.x,dot(p,up)/tn.y,0.,z);
 float mm=m+.55*exp(-max(s,0.)*9.),f=lim-mm;a=clamp(f*.34,0.,1.);
 big=clamp((2.6-mm)/4.,0.,1.);float sz=1.5+clamp(f,0.,7.)*.34+pow(big,1.3)*17.;col=mix(vec3(1.),c,.85);
 gl_PointSize=sz*dpr;if(a<=0.||s<-.03)gl_Position=vec4(2.,2.,2.,1.);}`;
const FST=`precision highp float;varying vec3 col;varying float a,big;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
 float k=mix(2.2,26.,big),core=exp(-r*r*k),halo=big*.42*pow(1.-r,3.);vec3 c=mix(col,vec3(1.),core*.55)*core+col*halo;gl_FragColor=vec4(c*a,1.);}`;
const VPI=HEAD+'attribute vec3 p;attribute vec2 t;varying vec2 uv;varying vec3 dir;varying float s;void main(){uv=t;dir=p;s=dot(normalize(p),rU);gl_Position=vec4(dot(p,rt)/tn.x,dot(p,up)/tn.y,0.,dot(p,fw));}';
// soft: how much of a glow this is. A glow sits in the Milky Way: dimmed where dust crosses it, and (wisp) its thin outer parts broken up like cloud
const FPI=`precision highp float;varying vec2 uv;varying vec3 dir;varying float s;uniform sampler2D im,mw;uniform float al,soft,wisp,mwOn;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 c=texture2D(im,uv).rgb*al*smoothstep(-.02,.2,s);
 if(soft>0.){vec3 d=normalize(dir);vec2 q=vec2(fract(.5-atan(d.y,d.x)/6.2831853),.5-asin(clamp(d.z,-1.,1.))/3.14159265);
  float m=dot(texture2D(mw,q).rgb,vec3(.33)),k=mix(1.,.72+1.5*m,mwOn);c*=min(k,1.15);
  vec2 w=uv*vec2(16.,10.);float n=vn(w)*.55+vn(w*2.1+7.)*.3+vn(w*4.3+3.)*.15,b=max(c.r,max(c.g,c.b));
  c*=mix(1.,smoothstep(.2,.75,n)*1.1+.4,wisp*(1.-smoothstep(.08,.5,b)));}
 gl_FragColor=vec4(c,1.);}`;
const FGR=HEAD+`varying vec2 n;uniform sampler2D hz;uniform float px;float H(float x){vec2 q=texture2D(hz,vec2(x,.5)).rg*255.;return (q.x*256.+q.y)/65535.*90.;}void main(){vec3 d=normalize(fw+rt*n.x*tn.x+up*n.y*tn.y);float al=asin(clamp(dot(d,rU),-1.,1.))*57.29578;
 float az=atan(dot(d,rE),dot(d,rN))/6.2831853;float X=fract(az)*1024.-.5,F=fract(X),I=floor(X);float t=mix(H((I+.5)/1024.),H((I+1.5)/1024.),F);
 float k=1.-smoothstep(t-px,t+px,al);vec3 c=mix(vec3(.012,.015,.026),vec3(.004,.005,.009),smoothstep(0.,14.,t-al));gl_FragColor=vec4(c*k,k);}`;

window.ThuleSky={load,prep,create(cv,opt){
  const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const L={};return {p,u:n=>n in L?L[n]:L[n]=gl.getUniformLocation(p,n),a:n=>gl.getAttribLocation(p,n)}};
  let bg,stp,pip,grp;try{bg=prog(VQ,FBG);stp=prog(VST,FST);pip=prog(VPI,FPI);grp=prog(VQ,FGR)}catch(e){console.warn('Sky view: no WebGL sky',e);return null}
  const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b},quad=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),pbuf=buf();
  const tex=(src,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(src instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,src.length/4,1,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t};
  // the skyline: the owner's measured one, or low hills
  const ground=az=>{const h=opt.horizon?opt.horizon(az):1.6+1.1*Math.sin(az*R*3+1)+.7*Math.sin(az*R*7+2.3)+.35*Math.sin(az*R*17);const rough=.16*Math.sin(az*R*61)+.12*Math.sin(az*R*113+1);return Math.max(.2,h+rough)};
  const hzT=(()=>{const d=new Uint8Array(1024*4);for(let i=0;i<1024;i++){const q=Math.round(clamp(ground(i/1024*360)/90,0,1)*65535);d[i*4]=q>>8;d[i*4+1]=q&255;d[i*4+3]=255}return d})();
  const hzTex=tex(hzT,true);let sb=null,sn=0,mwT=tex(new Uint8Array([0,0,0,255]),true),mwOn=0;const tx=new Map();
  load().then(([s,m])=>{if(gl.isContextLost())return;if(s){sb=buf(s.a);sn=s.n}if(m){gl.deleteTexture(mwT);mwT=tex(m,true);mwOn=1}opt.redraw()});
  const common=(g,v)=>{gl.useProgram(g.p);for(const k of ['fw','rt','up','rE','rN','rU'])gl.uniform3fv(g.u(k),v[k]);gl.uniform2f(g.u('tn'),v.tx,v.ty)};
  const full=g=>{gl.bindBuffer(gl.ARRAY_BUFFER,quad);const a=g.a('p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const bind=(g,t,n)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(g.u(n),0)};
  return {ground,
    // pics: [{key,canvas,ra(h),dec,w(deg),h(deg),al}]
    draw(v,vp,pics,showGround){gl.viewport(...vp);gl.disable(gl.BLEND);
      common(bg,v);bind(bg,mwT,'mw');gl.uniform1f(bg.u('mwOn'),mwOn*(v.mw==null?1:v.mw));full(bg);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
      if(pics.length){common(pip,v);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mwT);gl.uniform1i(pip.u('mw'),1);gl.uniform1f(pip.u('mwOn'),mwOn);const ap=pip.a('p'),at=pip.a('t');for(const q of pics){let t=tx.get(q.key);if(!t){t=tex(q.canvas);tx.set(q.key,t)}
        const ra=q.ra*15*R,de=q.dec*R,c=[Math.cos(de)*Math.cos(ra),Math.cos(de)*Math.sin(ra),Math.sin(de)],E=[-Math.sin(ra),Math.cos(ra),0],Nn=[-Math.sin(de)*Math.cos(ra),-Math.sin(de)*Math.sin(ra),Math.cos(de)],hw=Math.tan(q.w/2*R),hh=Math.tan(q.h/2*R),b=[];
        for(const [i,j] of [[0,1],[1,1],[0,0],[1,0]]){const e=(1-2*i)*hw,n=(1-2*j)*hh;b.push(...c.map((x,k)=>x+E[k]*e+Nn[k]*n),i,j)} // east is left, north is up
        gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b),gl.STREAM_DRAW);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,20,12);
        bind(pip,t,'im');gl.uniform1f(pip.u('al'),q.al);gl.uniform1f(pip.u('soft'),q.soft?1:0);gl.uniform1f(pip.u('wisp'),q.wisp||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
        gl.disableVertexAttribArray(at);gl.blendFunc(gl.ONE,gl.ONE)}
      if(sb){common(stp,v);gl.uniform1f(stp.u('lim'),v.lim);gl.uniform1f(stp.u('dpr'),v.dpr);gl.bindBuffer(gl.ARRAY_BUFFER,sb);const L=[['p',3,0],['m',1,12],['c',3,16]];for(const [n,s,o] of L){const a=stp.a(n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,s,gl.FLOAT,false,28,o)}
        gl.drawArrays(gl.POINTS,0,sn);for(const [n] of L)gl.disableVertexAttribArray(stp.a(n))}
      if(showGround){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);common(grp,v);bind(grp,hzTex,'hz');gl.uniform1f(grp.u('px'),v.degPx*.8);full(grp)}},
    free(){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}},
  // prepared pictures are kept between visits
  pic(key,img,W,H,tone){let p=PICS.get(key);if(p===undefined){try{p=prep(img,W,H,tone)}catch(e){p=null}PICS.set(key,p)}return p},ss};
})();
