// La rosa eterna: la imagen con profundidad (parallax), brillo que late, chispas y pétalos.
export function crearRosa(canvas,{lite=false}={}){
 const x=canvas.getContext('2d');
 const img=new Image();img.src='img/rosa.webp';
 const RX=.512,RY=.30;                       // dónde está la rosa en la imagen
 let W=0,H=0,dpr=1,on=false,raf=0,last=0,t0=performance.now(),pulso=0;
 let tx=0,ty=0,cx=0,cy=0;                    // inclinación objetivo / actual
 const NS=lite?45:90,S=[],P=[];
 for(let i=0;i<NS;i++)S.push({a:Math.random()*6.28,r:.03+Math.random()*.2,y:Math.random(),v:.02+Math.random()*.05,s:Math.random(),z:Math.random()});
 function petalo(){return{x:.28+Math.random()*.44,y:.2+Math.random()*.1,vx:(Math.random()-.5)*.02,r:Math.random()*6,vr:(Math.random()-.5)*2,s:.6+Math.random()*.6,t:0,ph:Math.random()*6}}
 for(let i=0;i<(lite?2:3);i++){const p=petalo();p.t=Math.random()*9;p.y+=p.t*.05;P.push(p)}

 function size(){dpr=Math.min(devicePixelRatio,lite?1.5:2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
 addEventListener('resize',()=>on&&size());
 // inclinación: giroscopio en el celular, mouse en la compu
 addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=Math.max(-1,Math.min(1,e.gamma/25));ty=Math.max(-1,Math.min(1,(e.beta-45)/25))});
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2});
 canvas.addEventListener('click',()=>{pulso=1;canvas.dispatchEvent(new Event('rosatap'));
  if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{})});

 // geometría de la imagen en pantalla (cover, un poco más grande para el parallax)
 function caja(t){const k=1.06+Math.sin(t*.25)*.012;const sc=Math.max(W/img.width,H/img.height)*k;
  const w=img.width*sc,h=img.height*sc;return{w,h,X:(W-w)/2-cx*W*.025,Y:(H-h)/2+H*.03-cy*H*.018}}

 function frame(now){raf=requestAnimationFrame(frame);if(lite&&now-last<32)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const t=(now-t0)/1000;cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;pulso*=Math.pow(.3,dt);
  x.clearRect(0,0,W,H);if(!img.complete||!img.width)return;
  const b=caja(t),px=(u)=>b.X+u*b.w,py=(v)=>b.Y+v*b.h;
  x.drawImage(img,b.X,b.Y,b.w,b.h);

  // la rosa late: halo cálido
  const lat=.5+.5*Math.sin(t*1.3),R=b.w*(.2+lat*.03+pulso*.08);
  x.globalCompositeOperation='screen';
  let g=x.createRadialGradient(px(RX),py(RY),0,px(RX),py(RY),R);
  g.addColorStop(0,`rgba(255,120,90,${.22+lat*.12+pulso*.4})`);g.addColorStop(.5,`rgba(255,60,60,${.08+lat*.05+pulso*.2})`);g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,W,H);

  // reflejo de luz que recorre la cúpula
  const sx=px(.25+((t*.06)%1.4)*.5+cx*.05);
  g=x.createLinearGradient(sx-b.w*.06,0,sx+b.w*.06,0);g.addColorStop(0,'rgba(255,240,220,0)');g.addColorStop(.5,'rgba(255,240,220,.10)');g.addColorStop(1,'rgba(255,240,220,0)');
  x.save();x.beginPath();x.ellipse(px(.5),py(.47),b.w*.29,b.h*.36,0,0,6.29);x.clip();x.fillStyle=g;x.fillRect(0,py(.1),W,b.h*.65);x.restore();

  // chispas doradas en espiral alrededor del tallo (las de adelante se mueven más)
  for(const s of S){s.y-=s.v*dt;if(s.y<0){s.y=1;s.a=Math.random()*6.28}
   const ang=s.a+t*(.4+s.s*.5)+s.y*5,rr=s.r*(.6+s.y*.6);
   const u=.5+Math.cos(ang)*rr+cx*.012*(s.z+.5),v=.12+s.y*.58+cy*.01*(s.z+.5);
   const tw=.4+.6*Math.abs(Math.sin(t*3+s.s*30)),a=tw*Math.min(1,s.y*4)*Math.min(1,(1-s.y)*5)*(1+pulso*1.5);
   const rad=(1+s.z*2.2)*(1+pulso*.6);
   g=x.createRadialGradient(px(u),py(v),0,px(u),py(v),rad*3);g.addColorStop(0,`rgba(255,225,150,${Math.min(1,a)})`);g.addColorStop(1,'rgba(255,180,80,0)');
   x.fillStyle=g;x.fillRect(px(u)-rad*3,py(v)-rad*3,rad*6,rad*6)}

  // pétalos que caen flotando y se desvanecen sobre la base
  x.globalCompositeOperation='source-over';
  for(const p of P){p.t+=dt;p.y+=dt*.035;p.x+=p.vx*dt+Math.sin(p.t*1.4+p.ph)*.0012;p.r+=p.vr*dt;
   if(p.y>.7)Object.assign(p,petalo());
   const a=Math.max(0,Math.min(1,p.t*.8)*Math.min(1,(.7-p.y)*10)),sz=b.w*.022*p.s;
   x.save();x.translate(px(p.x)+cx*W*.02,py(p.y)+cy*H*.012);x.rotate(p.r);x.scale(1,.55+.45*Math.sin(p.t*2+p.ph));x.globalAlpha=a*.95;
   g=x.createLinearGradient(-sz,0,sz,0);g.addColorStop(0,'#7a0612');g.addColorStop(.5,'#d8202e');g.addColorStop(1,'#ff6a5a');
   x.fillStyle=g;x.beginPath();x.moveTo(-sz,0);x.bezierCurveTo(-sz*.4,-sz*.9,sz*.7,-sz*.7,sz,0);x.bezierCurveTo(sz*.6,sz*.5,-sz*.5,sz*.6,-sz,0);x.fill();x.restore()}
  x.globalAlpha=1;
  // viñeta: profundidad y que el texto se lea
  g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(5,2,8,.75)');g.addColorStop(.2,'rgba(5,2,8,0)');g.addColorStop(.72,'rgba(5,2,8,0)');g.addColorStop(1,'rgba(5,2,8,.85)');
  x.fillStyle=g;x.fillRect(0,0,W,H)}

 return{start(){if(on)return;on=true;size();last=0;raf=requestAnimationFrame(frame)},stop(){on=false;cancelAnimationFrame(raf)},brillar(){pulso=1}};
}
