// La rosa eterna: la imagen con profundidad (parallax), brillo que late, chispas y pétalos.
export function crearRosa(canvas,{lite=false}={}){
 const x=canvas.getContext('2d');
 const img=new Image();img.src='img/rosa.webp';const dimg=new Image();dimg.src='img/rosa-depth.png';
 /* capa 3D: WebGL con mapa de profundidad (la imagen se desplaza por capas como una foto 3D) */
 const gc=document.createElement('canvas');gc.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:none';
 canvas.parentNode.insertBefore(gc,canvas);
 const gl=gc.getContext('webgl',{antialias:false,alpha:false});let prog,uni={},tex=[];
 function initGL(){if(!gl||prog)return;const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D im,dp;uniform vec2 sc,of,tl;uniform float zm;
   void main(){vec2 uv=v*sc+of;vec2 c=vec2(.5,.45);uv=c+(uv-c)/zm;vec2 q=uv;
    for(int i=0;i<${lite?5:8};i++){float d=texture2D(dp,q).r;q=uv+tl*(d-.35);}
    vec3 col=texture2D(im,clamp(q,.001,.999)).rgb;float d=texture2D(dp,q).r;col*=.82+.3*d;gl_FragColor=vec4(col,1.);}`));
  gl.linkProgram(prog);gl.useProgram(prog);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  ['im','dp','sc','of','tl','zm'].forEach(k=>uni[k]=gl.getUniformLocation(prog,k));
  [img,dimg].forEach((m,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});
  gl.uniform1i(uni.im,0);gl.uniform1i(uni.dp,1)}
 const RX=.512,RY=.30;                       // dónde está la rosa en la imagen
 let W=0,H=0,dpr=1,on=false,raf=0,last=0,t0=performance.now(),pulso=0;
 let tx=0,ty=0,cx=0,cy=0;                    // inclinación objetivo / actual
 const NS=lite?45:90,S=[],P=[];
 for(let i=0;i<NS;i++)S.push({a:Math.random()*6.28,r:.03+Math.random()*.2,y:Math.random(),v:.02+Math.random()*.05,s:Math.random(),z:Math.random()});
 function petalo(){return{x:.28+Math.random()*.44,y:.2+Math.random()*.1,vx:(Math.random()-.5)*.02,r:Math.random()*6,vr:(Math.random()-.5)*2,s:.6+Math.random()*.6,t:0,ph:Math.random()*6}}
 for(let i=0;i<(lite?2:3);i++){const p=petalo();p.t=Math.random()*9;p.y+=p.t*.05;P.push(p)}

 function size(){dpr=Math.min(devicePixelRatio,lite?1.5:2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;gc.width=W*dpr;gc.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
 addEventListener('resize',()=>on&&size());
 // inclinación: giroscopio en el celular, mouse en la compu
 addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=Math.max(-1,Math.min(1,e.gamma/25));ty=Math.max(-1,Math.min(1,(e.beta-45)/25))});
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2});
 canvas.addEventListener('click',()=>{pulso=1;canvas.dispatchEvent(new Event('rosatap'));
  if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{})});

 // geometría de la imagen en pantalla (cover, un poco más grande para el parallax)
 function caja(t){const k=1.06+Math.sin(t*.25)*.012;const sc=Math.max(W/img.width,H/img.height)*k;
  const w=img.width*sc,h=img.height*sc;return{w,h,X:(W-w)/2,Y:(H-h)/2+H*.03}}

 function frame(now){raf=requestAnimationFrame(frame);if(lite&&now-last<32)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const t=(now-t0)/1000;cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;pulso*=Math.pow(.3,dt);
  x.clearRect(0,0,W,H);if(!img.complete||!img.width||!dimg.complete)return;
  // movimiento automático lento (como una cámara orbitando) + inclinación del celular
  const ox=cx+Math.sin(t*.45)*.55,oy=cy+Math.cos(t*.33)*.35;
  const b=caja(t),px=(u)=>b.X+u*b.w,py=(v)=>b.Y+v*b.h;
  if(gl){initGL();gl.viewport(0,0,gc.width,gc.height);
   gl.uniform2f(uni.sc,W/b.w,H/b.h);gl.uniform2f(uni.of,-b.X/b.w,-b.Y/b.h);
   gl.uniform2f(uni.tl,-ox*.045,-oy*.03);gl.uniform1f(uni.zm,1+pulso*.03);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  else x.drawImage(img,b.X,b.Y,b.w,b.h);

  // la rosa late: halo cálido
  const hx=px(RX)+ox*b.w*.029,hy=py(RY)+oy*b.h*.02,lat=.5+.5*Math.sin(t*1.3),R=b.w*(.2+lat*.03+pulso*.08);
  x.globalCompositeOperation='screen';
  let g=x.createRadialGradient(hx,hy,0,hx,hy,R);
  g.addColorStop(0,`rgba(255,120,90,${.22+lat*.12+pulso*.4})`);g.addColorStop(.5,`rgba(255,60,60,${.08+lat*.05+pulso*.2})`);g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,W,H);

  // reflejo de luz que recorre la cúpula
  const sx=px(.25+((t*.06)%1.4)*.5-ox*.06);
  g=x.createLinearGradient(sx-b.w*.06,0,sx+b.w*.06,0);g.addColorStop(0,'rgba(255,240,220,0)');g.addColorStop(.5,'rgba(255,240,220,.10)');g.addColorStop(1,'rgba(255,240,220,0)');
  x.save();x.beginPath();x.ellipse(px(.5),py(.47),b.w*.29,b.h*.36,0,0,6.29);x.clip();x.fillStyle=g;x.fillRect(0,py(.1),W,b.h*.65);x.restore();

  // chispas doradas en espiral alrededor del tallo (las de adelante se mueven más)
  for(const s of S){s.y-=s.v*dt;if(s.y<0){s.y=1;s.a=Math.random()*6.28}
   const ang=s.a+t*(.4+s.s*.5)+s.y*5,rr=s.r*(.6+s.y*.6);
   const u=.5+Math.cos(ang)*rr-ox*.03*(s.z+.4),v=.12+s.y*.58-oy*.02*(s.z+.4);
   const tw=.4+.6*Math.abs(Math.sin(t*3+s.s*30)),a=tw*Math.min(1,s.y*4)*Math.min(1,(1-s.y)*5)*(1+pulso*1.5);
   const rad=(1+s.z*2.2)*(1+pulso*.6);
   g=x.createRadialGradient(px(u),py(v),0,px(u),py(v),rad*3);g.addColorStop(0,`rgba(255,225,150,${Math.min(1,a)})`);g.addColorStop(1,'rgba(255,180,80,0)');
   x.fillStyle=g;x.fillRect(px(u)-rad*3,py(v)-rad*3,rad*6,rad*6)}

  // pétalos que caen flotando y se desvanecen sobre la base
  x.globalCompositeOperation='source-over';
  for(const p of P){p.t+=dt;p.y+=dt*.035;p.x+=p.vx*dt+Math.sin(p.t*1.4+p.ph)*.0012;p.r+=p.vr*dt;
   if(p.y>.7)Object.assign(p,petalo());
   const a=Math.max(0,Math.min(1,p.t*.8)*Math.min(1,(.7-p.y)*10)),sz=b.w*.022*p.s;
   x.save();x.translate(px(p.x)-ox*W*.05,py(p.y)-oy*H*.025);x.rotate(p.r);x.scale(1,.55+.45*Math.sin(p.t*2+p.ph));x.globalAlpha=a*.95;
   g=x.createLinearGradient(-sz,0,sz,0);g.addColorStop(0,'#7a0612');g.addColorStop(.5,'#d8202e');g.addColorStop(1,'#ff6a5a');
   x.fillStyle=g;x.beginPath();x.moveTo(-sz,0);x.bezierCurveTo(-sz*.4,-sz*.9,sz*.7,-sz*.7,sz,0);x.bezierCurveTo(sz*.6,sz*.5,-sz*.5,sz*.6,-sz,0);x.fill();x.restore()}
  x.globalAlpha=1;
  // viñeta: profundidad y que el texto se lea
  g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(5,2,8,.75)');g.addColorStop(.2,'rgba(5,2,8,0)');g.addColorStop(.72,'rgba(5,2,8,0)');g.addColorStop(1,'rgba(5,2,8,.85)');
  x.fillStyle=g;x.fillRect(0,0,W,H)}

 return{start(){if(on)return;on=true;gc.style.display='block';size();last=0;raf=requestAnimationFrame(frame)},stop(){on=false;gc.style.display='none';cancelAnimationFrame(raf)},brillar(){pulso=1}};
}
