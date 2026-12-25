// 360°-Betrachter: wischen, zoomen, Pfeiltasten
function Pano(c,opt={}){

const gl=c.getContext('webgl',{preserveDrawingBuffer:true});
let setImage,yaw=opt.yaw||0,pitch=-.08,fov=1.25,vx=0,vy=0,touched=false,ready=false,last=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!gl)throw new Error('Dieses Gerät kann das Foto nicht anzeigen (kein WebGL).');
{
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)};
const p=gl.createProgram();
sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}');
sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform vec2 s;uniform vec2 r;uniform sampler2D t;
void main(){vec3 d=normalize(vec3(v*s,1.));float cp=cos(r.y),sp=sin(r.y);
d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);
float lon=atan(d.x,d.z)+r.x;float lat=asin(clamp(d.y,-1.,1.));
gl_FragColor=texture2D(t,vec2(fract(lon/6.2831853+.5),.5-lat/3.14159265));}`);
gl.linkProgram(p);gl.useProgram(p);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);
gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const S=gl.getUniformLocation(p,'s'),R=gl.getUniformLocation(p,'r');
const tex=gl.createTexture();
setImage=img=>{
 let src=img;const m=gl.getParameter(gl.MAX_TEXTURE_SIZE);
 if(img.width>m){src=document.createElement('canvas');src.width=m;src.height=m/2;src.getContext('2d').drawImage(img,0,0,m,m/2)}
 gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);ready=true};
const frame=now=>{
 const dt=Math.min(50,now-last);last=now;
 if(ready){
  const q=Math.min(2,devicePixelRatio||1),w=Math.round(c.clientWidth*q),h=Math.round(c.clientHeight*q);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
  if(!touched&&!calm&&opt.spin)yaw+=dt*.00012;
  if(!pts.size){yaw+=vx*dt;pitch+=vy*dt;const k=Math.exp(-dt/260);vx*=k;vy*=k}
  pitch=Math.max(-1.5,Math.min(1.5,pitch));
  const f=Math.tan(fov/2),a=w/h;
  gl.uniform2f(S,a>1?f:f*a,a>1?f/a:f);gl.uniform2f(R,yaw,pitch);gl.drawArrays(gl.TRIANGLES,0,3)}
 requestAnimationFrame(frame)};
const pts=new Map();
const zoom=k=>{fov=Math.max(.5,Math.min(1.9,fov*k))};
const start=()=>{touched=true;if(opt.onTouch)opt.onTouch()};
c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});vx=vy=0;start()});
c.addEventListener('pointermove',e=>{
 const o=pts.get(e.pointerId);if(!o)return;
 const n={x:e.clientX,y:e.clientY,t:e.timeStamp};
 if(pts.size===2){const b=[...pts].find(([i])=>i!==e.pointerId)[1];
  const d=Math.hypot(o.x-b.x,o.y-b.y),g=Math.hypot(n.x-b.x,n.y-b.y);if(g>10)zoom(d/g)}
 else if(pts.size===1){const k=2*Math.tan(fov/2)/Math.max(c.clientWidth,c.clientHeight),dx=-(n.x-o.x)*k,dy=(n.y-o.y)*k,t=Math.max(8,n.t-o.t);
  yaw+=dx;pitch+=dy;vx=dx/t;vy=dy/t}
 pts.set(e.pointerId,n)});
for(const x of ['pointerup','pointercancel'])c.addEventListener(x,e=>{const o=pts.get(e.pointerId);if(o&&e.timeStamp-o.t>80||pts.size>1||calm)vx=vy=0;pts.delete(e.pointerId)});
c.addEventListener('wheel',e=>{e.preventDefault();start();zoom(Math.exp(e.deltaY*.001))},{passive:false});
c.addEventListener('keydown',e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
 if(k){e.preventDefault();start();yaw+=k[0];pitch+=k[1]}else if(e.key==='+')zoom(.9);else if(e.key==='-')zoom(1.1)});
requestAnimationFrame(frame);
}

return{setImage:i=>setImage(i),setYaw:y=>{yaw=y;pitch=-.08;fov=1.25;vx=vy=0},yawDeg:()=>((Math.round(yaw*180/Math.PI)%360)+360)%360};
}
