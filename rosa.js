// La rosa eterna: escena 3D propia, se crea solo al abrir la pestaña.
import * as THREE from 'three';

export function crearRosa(canvas, {lite=false}={}){
 const RN=new THREE.WebGLRenderer({canvas,antialias:!lite,alpha:false,powerPreference:'high-performance'});
 RN.setPixelRatio(Math.min(devicePixelRatio,lite?1.25:2));
 RN.toneMapping=THREE.ACESFilmicToneMapping;RN.toneMappingExposure=.95;
 RN.outputColorSpace=THREE.SRGBColorSpace;RN.setClearColor(0x06030a);
 const scene=new THREE.Scene();
 const cam=new THREE.PerspectiveCamera(34,1,.1,50);cam.position.set(0,1.75,6.4);
 const target=new THREE.Vector3(0,1.45,0);cam.lookAt(target);

 /* entorno para reflejos (generado, sin archivos) */
 {const env=new THREE.Scene();
  const sky=new THREE.Mesh(new THREE.SphereGeometry(10,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,
   vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 p;void main(){vec3 c=mix(vec3(.02,.01,.03),vec3(.35,.12,.18),smoothstep(-.2,1.,p.y));c+=vec3(1.,.8,.6)*pow(max(p.y,0.),24.)*3.;gl_FragColor=vec4(c,1.);}'}));
  env.add(sky);
  const panel=(x,y,z,w,h,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  panel(-6,3,3,2,5,0xfff0e0);panel(6,2,-2,1.5,4,0xffc0d0);panel(0,8,0,4,4,0xffffff);
  const pm=new THREE.PMREMGenerator(RN);scene.environment=pm.fromScene(env,.04).texture;pm.dispose();}

 /* luces */
 scene.add(new THREE.HemisphereLight(0x8a5a70,0x0a0508,.35));
 const key=new THREE.SpotLight(0xffe2c8,9,14,.42,.6,1.6);key.position.set(1.2,6.5,2.5);key.target.position.copy(target);scene.add(key,key.target);
 const rim=new THREE.DirectionalLight(0xff7090,1.4);rim.position.set(-3,2.5,-3);scene.add(rim);
 const glow=new THREE.PointLight(0xff3050,3,3.5,1.8);glow.position.set(0,2.3,1.4);scene.add(glow);

 const world=new THREE.Group();scene.add(world);

 /* ---------- pétalo ---------- */
 function petalo({h,w,cup,curl,bend,seed}){
  const g=new THREE.PlaneGeometry(1,1,lite?8:14,lite?10:18),p=g.attributes.position,col=[];
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i)+.5;                 // u: -.5..5   v: 0..1
   const prof=Math.pow(Math.sin(Math.PI*(.07+v*.78)),.7)*(.3+.7*Math.sqrt(v));
   const n=Math.sin(u*9+seed)*.012+Math.sin(v*13+seed*2)*.01;  // ondas naturales del borde
   const x=u*w*prof*(1+n*4);
   let y=v*h;
   let z=-cup*(x*x)/(w*.6)+bend*v*v*h+curl*Math.pow(Math.max(0,v-.6),2)*h*3*(1-Math.abs(u)*.8);
   z+=Math.abs(u)>.38?Math.sin(v*20+seed)*.008:0;
   y-=Math.pow(Math.abs(u)*2,2.2)*.16*h*v*v;             // bordes redondeados arriba
   p.setXYZ(i,x,y,z);
   const edge=Math.pow(Math.abs(u)*2,4)*.25, base=Math.pow(1-v,2.2);
   const c=new THREE.Color().setRGB(Math.max(.03,.42-base*.36-edge*.12+.06*v),.008+.01*v,Math.max(.01,.03+.015*v-base*.02));
   col.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
 }
 const petMat=lite?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:2,emissive:0x120002,envMapIntensity:.5})
  :new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.48,side:2,sheen:.35,sheenRoughness:.6,sheenColor:new THREE.Color(0xc02040),emissive:0x120002,envMapIntensity:.6,clearcoat:.15,clearcoatRoughness:.6});

 const flor=new THREE.Group();flor.position.set(0,1.55,0);const FS=1.45;world.add(flor);
 const N=lite?22:30,GA=2.39996;const petalos=[];
 for(let i=0;i<N;i++){
  const t=i/(N-1);
  const g=petalo({h:.22+.34*Math.pow(t,.8),w:.2+.42*t,cup:1.5-.8*t,curl:.05+.5*t*t,bend:-.08+.18*t,seed:i*1.7});
  const m=new THREE.Mesh(g,petMat);
  const piv=new THREE.Group();piv.rotation.y=i*GA;
  m.position.set(0,-.06*t,.012+.075*Math.pow(t,1.1));
  m.rotation.x=-(.06+1.05*Math.pow(t,1.5));            // se abre hacia afuera
  piv.add(m);flor.add(piv);petalos.push(m);
 }
 // sépalos y cáliz
 const verde=new THREE.MeshStandardMaterial({color:0x16351a,roughness:.55,side:2,envMapIntensity:.5});
 const caliz=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),verde);caliz.scale.set(1,.8,1);caliz.position.y=-.09;flor.add(caliz);
 for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.03,.15,6),verde);const p=new THREE.Group();p.rotation.y=i*1.2566;
  s.position.set(0,-.12,.11);s.rotation.x=2.1;p.add(s);flor.add(p)}

 /* tallo, hojas y espinas */
 const curva=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.42,0),new THREE.Vector3(.05,.75,.02),new THREE.Vector3(-.04,1.1,-.02),new THREE.Vector3(0,1.4,0)]);
 const tallo=new THREE.Mesh(new THREE.TubeGeometry(curva,40,.024,8),verde);world.add(tallo);
 const espMat=new THREE.MeshStandardMaterial({color:0x5a3020,roughness:.5});
 [[.25,0],[.45,2.2],[.62,4.1],[.8,1.1]].forEach(([u,a])=>{const p=curva.getPoint(u),e=new THREE.Mesh(new THREE.ConeGeometry(.012,.05,5),espMat);
  e.position.copy(p).add(new THREE.Vector3(Math.cos(a)*.024,0,Math.sin(a)*.024));e.lookAt(p.x+Math.cos(a),p.y+.4,p.z+Math.sin(a));e.rotateX(Math.PI/2);world.add(e)});
 function hoja(s){const g=new THREE.PlaneGeometry(1,1,8,10),p=g.attributes.position,col=[];
  for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5,prof=Math.sin(Math.PI*v)*(1-v*.3);
   const x=u*.5*prof*s,y=v*s,z=-Math.abs(x)*.6+Math.sin(v*Math.PI)*.05*s+(Math.abs(u)>.4?Math.sin(v*40)*.004:0);p.setXYZ(i,x,y,z);
   const vena=Math.abs(u)<.06?.06:0;col.push(.03+vena*.4,.12+vena,.025)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
 const hojaMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:2,envMapIntensity:.5});
 [[.38,.6,.32],[.66,3.4,.27]].forEach(([u,a,s])=>{const p=curva.getPoint(u),h=new THREE.Mesh(hoja(s),hojaMat);h.position.copy(p);h.rotation.set(0,a,0);h.rotateX(-1.05);world.add(h)});

 /* base de madera y oro */
 const madera=new THREE.MeshPhysicalMaterial({color:0x3b170c,roughness:.38,clearcoat:.7,clearcoatRoughness:.25,envMapIntensity:.7});
 const oro=new THREE.MeshStandardMaterial({color:0xd8a85a,metalness:1,roughness:.28,envMapIntensity:1.4});
 const lat=(pts,mat)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),lite?40:72),mat);world.add(m);return m};
 lat([[0,-.25],[1.45,-.25],[1.5,-.18],[1.42,-.05],[1.3,0],[1.18,.06],[1.15,.14],[0,.14]],madera);
 lat([[1.16,.13],[1.2,.15],[1.2,.19],[1.12,.21]],oro);
 lat([[0,.2],[.5,.2],[.46,.32],[.18,.36],[.12,.44],[0,.44]],madera);
 lat([[.47,.2],[.52,.22],[.5,.25],[.46,.26]],oro);

 /* cúpula de cristal (fresnel + brillos, barata para el celular) */
 const domo=new THREE.Mesh(new THREE.LatheGeometry((()=>{const a=[];for(let i=0;i<=12;i++)a.push(new THREE.Vector2(1.08-(i?0:-.02),.18+i*.135));
  for(let i=1;i<=20;i++){const t=i/20*Math.PI/2;a.push(new THREE.Vector2(Math.cos(t)*1.08,1.8+Math.sin(t)*1.0))}return a})(),lite?48:96),
  new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},
  vertexShader:'varying vec3 n,vp;varying float y;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vp=m.xyz;n=normalize(normalMatrix*normal);y=position.y;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform float t;varying vec3 n,vp;varying float y;void main(){vec3 v=normalize(-vp);float f=pow(1.-abs(dot(n,v)),3.2);
   float sx=n.x;float s1=smoothstep(.06,0.,abs(sx-.55))*smoothstep(.3,1.2,y)*.55;float s2=smoothstep(.03,0.,abs(sx+.42))*.25*smoothstep(.4,1.6,y);
   float top=pow(max(n.y,0.),30.)*.6;float sh=smoothstep(.02,0.,abs(fract(y*.08-t*.04)-.5)-.48)*.06;
   vec3 c=vec3(.75,.85,1.)*(f*.38+.015)+vec3(1.,.95,.9)*(s1+s2+top)+vec3(1.,.7,.8)*sh;gl_FragColor=vec4(c,1.);}`}));
 domo.renderOrder=5;world.add(domo);
 const perilla=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0,transmission:0,transparent:true,opacity:.35,envMapIntensity:2}));perilla.position.y=2.86;world.add(perilla);

 /* destellos que flotan dentro de la cúpula */
 const NP=lite?90:180,pp=new Float32Array(NP*3),ps=new Float32Array(NP);
 for(let i=0;i<NP;i++){const r=Math.sqrt(Math.random())*.95,a=Math.random()*6.283;pp.set([Math.cos(a)*r,.3+Math.random()*2.3,Math.sin(a)*r],i*3);ps[i]=Math.random()}
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('s',new THREE.BufferAttribute(ps,1));
 const pmat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},px:{value:RN.getPixelRatio()},boost:{value:0}},
  vertexShader:'uniform float t,px,boost;attribute float s;varying float a;void main(){vec3 p=position;p.y=.25+mod(p.y-.25+t*(.05+s*.06),2.4);p.x+=sin(t*.6+s*20.)*.05;p.z+=cos(t*.5+s*17.)*.05;'+
   'vec4 m=modelViewMatrix*vec4(p,1.);a=(.35+.65*sin(t*2.+s*40.)*.5+.5)*smoothstep(.25,.6,p.y)*smoothstep(2.65,2.2,p.y)*(1.+boost);gl_PointSize=(2.+s*4.)*px*(4./-m.z);gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.82,.55)*a*smoothstep(.5,0.,d),1.);}'});
 world.add(new THREE.Points(pg,pmat));

 /* halo suave detrás de la rosa y cono de luz */
 const halo=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:.5}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float k;varying vec2 u;void main(){float d=length(u-.5);gl_FragColor=vec4(vec3(.9,.12,.22)*pow(smoothstep(.5,0.,d),2.6)*k*.6,1.);}'}));
 halo.position.set(0,1.5,-.4);scene.add(halo);
 const cono=new THREE.Mesh(new THREE.CylinderGeometry(.25,1.9,7,40,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,
  vertexShader:'varying float h;varying vec3 n,vp;void main(){h=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);vp=m.xyz;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying float h;varying vec3 n,vp;void main(){float f=pow(abs(dot(n,normalize(-vp))),2.);gl_FragColor=vec4(vec3(1.,.85,.75)*f*h*h*.05,1.);}'}));
 cono.position.set(0,3.4,0);scene.add(cono);
 // suelo oscuro con sombra suave falsa
 const suelo=new THREE.Mesh(new THREE.CircleGeometry(6,48),new THREE.ShaderMaterial({transparent:true,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(vec3(.16,.06,.09)*smoothstep(1.,0.,d)*.6,1.);}'}));
 suelo.rotation.x=-Math.PI/2;suelo.position.y=-.251;scene.add(suelo);

 /* un pétalo que cae y renace: es eterna */
 const caida=new THREE.Mesh(petalos[N-2].geometry,petMat);caida.visible=false;world.add(caida);
 let tc=6;

 /* interacción: arrastrar para girar, tocar para que brille */
 let rotY=0,vel=.12,drag=false,px0=0,pulso=0;
 canvas.addEventListener('pointerdown',e=>{drag=true;px0=e.clientX;vel=0});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-px0;px0=e.clientX;rotY+=dx*.008;vel=dx*.25});
 let mov=0;canvas.addEventListener('pointerdown',()=>mov=0);addEventListener('pointermove',e=>{if(drag)mov+=Math.abs(e.movementX||0)});
 addEventListener('pointerup',()=>{if(drag&&mov<6){pulso=1;canvas.dispatchEvent(new Event('rosatap'))}drag=false;if(Math.abs(vel)<.05)vel=.12});

 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w)return;RN.setSize(w,h,false);cam.aspect=w/h;
  cam.fov=w/h<.6?40:34;cam.position.z=w/h<.6?7.2:6.4;cam.updateProjectionMatrix()}
 addEventListener('resize',size);

 let on=false,raf=0,last=0;const clock=new THREE.Clock();
 function frame(now){raf=requestAnimationFrame(frame);if(lite&&now-last<30)return;last=now;
  const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
  if(!drag){rotY+=vel*dt;vel+=(.12-vel)*dt*.8}
  world.rotation.y=rotY;halo.rotation.y=0;
  pulso*=Math.pow(.25,dt);
  const lat=.5+.5*Math.sin(t*1.1);                       // late como un corazón lento
  glow.intensity=1.5+lat*1.2+pulso*8;halo.material.uniforms.k.value=.35+lat*.2+pulso*.8;
  petMat.emissive.setRGB(.05+lat*.03+pulso*.35,.0,.01);
  flor.rotation.z=Math.sin(t*.7)*.015;flor.scale.setScalar(FS*(1+lat*.012+pulso*.04));
  pmat.uniforms.t.value=t;pmat.uniforms.boost.value=pulso*2;domo.material.uniforms.t.value=t;
  // pétalo que cae
  tc-=dt;if(tc<=0&&!caida.visible){caida.visible=true;caida.userData={t:0,a:Math.random()*6.28};}
  if(caida.visible){const d=caida.userData;d.t+=dt;const k=d.t/7;
   caida.position.set(Math.cos(d.a)*(.35+Math.sin(d.t*1.3)*.15),1.5-k*1.15,Math.sin(d.a)*(.35+Math.cos(d.t*1.1)*.15));
   caida.rotation.set(d.t*.9,d.t*1.3,Math.sin(d.t*2)*.8);caida.scale.setScalar(Math.max(0,1-Math.max(0,k-.75)*4));
   if(k>=1){caida.visible=false;tc=14+Math.random()*8}}
  RN.render(scene,cam)}
 return{
  start(){if(on)return;on=true;size();clock.getDelta();raf=requestAnimationFrame(frame)},
  stop(){on=false;cancelAnimationFrame(raf)},
  brillar(){pulso=1}
 };
}
