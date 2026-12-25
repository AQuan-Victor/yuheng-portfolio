(async()=>{
const canvas=document.querySelector('#mechanism'),button=document.querySelector('#motion'),T=window.THREE;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}
catch{button.hidden=true;function fallback(){const w=canvas.clientWidth,h=canvas.clientHeight,m=w<=700,size=m?Math.max(w*2.14,h*1.07):Math.max(w*1.64,h*1.95);canvas.style.background='url(fast/sky.webp) '+(w*(m?.814:.863)-size/2)+'px '+(h*(m?.29:.55)-size/2)+'px / '+size+'px no-repeat'}fallback();window.addEventListener('resize',fallback);return}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,60);
cam.position.z=10;
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight,m=w<=700;
const size=m?Math.max(w*2.14,h*1.07):Math.max(w*1.64,h*1.95);
const x=w*(m?.814:.863),y=h*(m?.29:.55);
cam.setViewOffset(size,size,size/2-x,size/2-y,w,h);
canvas.style.backgroundSize=size+'px '+size+'px';
canvas.style.backgroundPosition=(x-size/2)+'px '+(y-size/2)+'px';
renderer.setPixelRatio(Math.min(1.45,1960/w,devicePixelRatio*1.2));renderer.setSize(w,h,false)}
resize();
const tau=Math.PI*2;
// Original orbital foundry. One procedural plating atlas shared by all levels.
let seed=80317;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rnd()*a.length)];
function surface(){
 const make=()=>{const t=document.createElement('canvas');t.width=2048;t.height=512;return t.getContext('2d')};
 const c=make(),e=make();
 const fill=(ctx,x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const box=(...a)=>fill(c,...a);
 box(0,0,2048,512,'#111317');fill(e,0,0,2048,512,'black');
 const alloys=['#605f5d','#34393d','#222733','#494d50','#747776','#555452','#91795e','#404246','#353539'];
 function plate(x,y,w,h,level){
  if(level&&w>28&&h>21){
   let s=.26+rnd()*.48;
   if(w>h*(.6+rnd())){let b=w*s;plate(x,y,b,h,level-1);plate(x+b,y,w-b,h,level-1)}
   else{let b=h*s;plate(x,y,w,b,level-1);plate(x,y+b,w,h-b,level-1)}
   return
  }
  box(x,y,w-1,h-1,'#121417');box(x+1,y+1,w-4,h-4,pick(alloys));
  box(x+1,y+1,w-4,1,'#dbd9ca99');box(x+1,y+1,1,h-4,'#f9e1bd66');
  if(rnd()<.48){for(let j=4;j<h-5;j+=4)box(x+3,j+y,w-8,2,'#141920b3')}
  else if(w>19){
   box(x+4,y+4,w*.58,3,'#191a1b');box(x+4,y+7,w*.58,1,'#cbb496');
   if(rnd()<.28)for(let k=5;k<w-6;k+=6)fill(e,x+k,y+4,3,2,pick(['#d48329','#5e462c','#ffa950','#829ab1']))
  }
 }
 for(let i=0;i<16;i++)for(let j=0;j<4;j++)plate(i*128,j*128,128,128,5);
 for(let y of [0,48,194,234,278,450,500]){
  box(0,y,2048,12,'#0c1012');box(0,y,2048,1,'#a79982');
  for(let i=0;i<2048;i+=8){
   box(i,y+2,1,10,'#82684d');
   if(rnd()<.34)fill(e,i+2,y+4,4,2,pick(['#ffcca0','#e28927','#593919','#ef9742']))
  }
 }
 for(let i=0;i<2048;i+=64){
  box(i,276,3,173,'#141414');box(i+3,276,2,173,'#acab9a');
  if(rnd()<.38){box(i+5,300,56,120,'#161818');for(let k=0;k<9;k++)box(i+7,304+k*13,49,3,'#787066')}
 }
 const pixels=c.getImageData(0,0,2048,512),data=pixels.data;
 for(let i=0;i<data.length;i+=4){
  const x=(i/4)%2048,y=Math.floor(i/8192);
  const factor=.86+.14*Math.sin(.046*x+Math.sin(y*.12))+.08*Math.sin(.18*x+.04*y)+.32*(rnd()-.5);
  for(let j=0;j<3;j++)data[i+j]*=factor;
 }
 c.putImageData(pixels,0,0);
 return [c,e].map(ctx=>{let tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex})
}
const yieldUI=()=>window.scheduler?.yield?window.scheduler.yield():new Promise(resolve=>setTimeout(resolve,0));
const [plate,lights]=surface();
await yieldUI();
const hull=new T.MeshStandardMaterial({map:plate,bumpMap:plate,bumpScale:.006,roughness:.64,metalness:.47,emissiveMap:lights,emissive:0xffd6b0,emissiveIntensity:5,side:T.DoubleSide});

function facade(color,scale,intensity){
 const M=plate.clone(),E=lights.clone();
 for(const tex of [M,E]){tex.repeat.set(scale*.25,scale);tex.needsUpdate=true}
 const paint=new T.MeshStandardMaterial({color,map:M,metalness:.44,roughness:.62,bumpMap:M,bumpScale:.002,emissiveMap:E,emissive:0xffbe80,emissiveIntensity:intensity});
 paint.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vec2 shift=fract(instanceMatrix[3].xy*73.379);
   vMapUv+=shift;vEmissiveMapUv+=shift;vBumpMapUv+=shift;
  `)
 };
 return paint
}
const steel=facade(0xfde7c9,.45,2.1),gold=facade(0xffb562,.24,1.4),iron=facade(0x978675,.30,1.4);
const gild=new T.MeshStandardMaterial({color:0x98683d,roughness:.48,metalness:.56});
const trim=new T.MeshStandardMaterial({color:0x776658,roughness:.46,metalness:.58});
const dot=new T.MeshBasicMaterial({color:0xffeabe,fog:false});
const all=new T.Group(),rings=[];scene.add(all);
scene.fog=new T.Fog(0x352d25,6.3,15);
const key=new T.DirectionalLight(0xffe2bc,4.9);
key.position.set(-4,6,2);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.1,far:16});
key.shadow.camera.updateProjectionMatrix();const shadowSize=1536;key.shadow.mapSize.set(shadowSize,shadowSize);
key.shadow.bias=-.00034;key.shadow.normalBias=.004;
scene.add(key);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const skyLight=new T.DirectionalLight(0xe2cda7,1.7);skyLight.position.set(3,1,-3);scene.add(skyLight);
scene.add(new T.HemisphereLight(0xb8cbdf,0x685347,.32));
const backLight=new T.PointLight(0xffc580,9,4.7);backLight.position.set(-.89,.89,.16);scene.add(backLight);
function add(group,geo,mat){
 const ob=new T.Mesh(geo,mat);ob.receiveShadow=ob.castShadow=true;group.add(ob);return ob
}
// Recessed decks and broad shoulders share the same mechanical axis.
function shell(g,r,w,d,z,mat,repeats){
 for(let sign of [-1,1]){
  const face=new T.RingGeometry(r-w,r,320,1),uv=face.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(i%321)/320*repeats,Math.floor(i/321));
  add(g,face,mat).position.z=z+sign*d;
  const side=new T.CylinderGeometry(sign>0?r:r-w,sign>0?r:r-w,d*2,320,1,true),st=side.attributes.uv;
  for(let i=0;i<st.count;i++)st.setX(i,st.getX(i)*repeats);
  const panel=add(g,side,mat);panel.rotation.x=Math.PI/2;panel.position.z=z
 }
}
function conduit(g,r,z,size,material){
 material=material===gold?gild:trim;
 const o=add(g,new T.TorusGeometry(r,size,6,320),material);o.position.z=z
}
const runningLights=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(107./-mv.z,4.,22.);}`,
 fragmentShader:`void main(){float r=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(1.,.61,.26, (1.-smoothstep(.0,1.,r))*(.9*exp(-r*6.)+.8*exp(-r*26.)));}`
});
function build(radius,width,depth,rot,speed,units,detail){
 const pivot=new T.Group(),g=new T.Group();all.add(pivot);pivot.add(g);pivot.rotation.set(...rot);rings.push({pivot,g,rot,speed});
 const groups=new Map(),temp=new T.Object3D();
 const block=new T.BoxGeometry(), tower=new T.CylinderGeometry(.03,.5,1,6).rotateZ(-Math.PI/2);
 const turret=new T.CylinderGeometry(.30,.65,1,8,1).rotateZ(-Math.PI/2);
 function part(r,a,z,x,y,h,mat,tilt=0,shape=block){
  temp.position.set(Math.cos(a)*r,Math.sin(a)*r,z);
  temp.rotation.set(0,0,a+tilt);temp.scale.set(x,y,h);temp.updateMatrix();
  if(!groups.has(mat))groups.set(mat,new Map());
  const batch=groups.get(mat);if(!batch.has(shape))batch.set(shape,[]);
  batch.get(shape).push(temp.matrix.clone())
 }
 let R=radius,W=width,D=depth,spacing=tau/units;
 shell(g,R,W,D,0,hull,units*.32);
 shell(g,R-W-.082,.042,D*.58,0,hull,units);
 const rim=R-W-.126;
 if(detail){
   const ribs=new T.TorusGeometry(R-W*.37,.0035,6,256);
   for(let j=0;j<4;j++){
    const t=add(g,ribs,gild);t.position.z=D+.027;
    t.scale.x=t.scale.y=1+j*.004
   }
   const fringe=new T.TorusGeometry(R+.05,.003,5,256);
   for(let z of [-D*.88,D*.88])add(g,fringe,trim).position.z=z
 }
 for(let s of [-1,1]){
  conduit(g,R,s*D,.008,gold);conduit(g,R-W,s*D,.006,steel);
  conduit(g,R-W-.036,s*.55*D,.007,iron);
  conduit(g,rim,s*.6*D,.006,gold);
  if(detail){
   conduit(g,R-W*.18,s*(D+.005),.009,steel);
   conduit(g,R-W*.22,s*(D+.003),.004,gold);
   conduit(g,R+.029,s*D*.76,.006,steel)
  }
 }
 for(let i=0;i<units;i++){
  const a=i*spacing,L=R*spacing;
  // Sparse trusses bridge the open service channel.
  for(let j=0;j<8;j++){
   const k=a+j*spacing/8;
   part(R-W-.041,k,0,.12,.008,D*.9,steel,j%2?.63:-.63);
   part(R+.018,k,0,.043,L*.053,2*D,iron);
   if(detail){
    part(R+.045,k,0,.013,.009,D*1.91,gild);
    for(let band of [-1,1]){
     part(R+.052,k,band*D*.61,.011,.021,.018,iron);
     part(R+.058,k,band*D*.61,.002,.005,.006,dot)
    }
   }
   if(rnd()<.5)part(R+.043,k,.03,.005,.011,.005,dot)
  }
  const fort=i%4===0;
  part(R-W*.5,a,0,W+.07,.042,D*2+.064,steel);
  if(detail){
   for(let j of [-1,1]){
    part(R-W*.5,a+j*.016,D+.014,W*.89,.012,.021,gold);
    part(R-W*.15,a+j*.008,D+.039,W*.27,.071,.038,iron);
    part(R-W*.6,a+j*.009,D+.052,W*.36,.041,.022,steel);
    part(R-W*.63,a+j*.009,D+.064,W*.30,.002,.003,gild);
    part(R-W*.46,a+j*.009,D+.071,.012,.008,.004,dot);
    part(R-W*.28,a+j*.022,D+.028,W*.48,.011,.031,trim,j*.49);
   }
  }
  part(R-W*.5,a,0,W+.092,.019,D*2+.075,iron);
  // Each dock has a different silhouette, from a low hangar to a ribbed spire.
  const span=fort?.38:.06+rnd()*.115;
  part(rim-.012,a,0,.093,.1,D*1.36,steel);
  if(fort||rnd()<.52){
   part(rim-span*.34,a,0,span*.72,.066,D*1.04,iron);
   part(rim-span*.27,a,.015,span*.56,.071,.045,steel);
   part(rim-span*.74,a,0,span*.6,.035,.035,gold,Math.PI,tower)
  }
  if(fort){
   for(const dir of [-1,1]){
    part(rim-.105,a+dir*.032,0,.28,.022,.04,steel,dir*.33);
    part(rim-.1,a+dir*.04,0,.21,.022,.022,iron);
    part(rim-.22,a+dir*.04,0,.16,.029,.019,steel,Math.PI,tower);
   }
  }
  if(!detail)continue;
  for(let j=0;j<50;j++){
   const r=R-(.1+rnd()*.8)*W,k=a+spacing*rnd(),sz=.008+rnd()**3*.041;
   const h=rnd()**4*.031+.005;
   part(r,k,D+h/2,sz*.74,sz*1.25,h,pick([iron,iron,steel,steel,gold]));
   if(rnd()<.15)part(r,k,D+h+.002,.004,.009,.003,dot)
  }
  // Pillars, stacked service districts and antenna arrays.
  for(let j=0;j<11;j++){
   const k=a+spacing*rnd(),z=(rnd()-.5)*D;
   const height=rnd()**3*(fort?.28:.12)+.016;
   const w=.015+rnd()*.047;
   part(R+height*.5,k,z,height,w,w*1.15,pick([iron,steel,iron]),0,turret);
   part(R+height*.6,k,z,.009,w*.94,w*1.05,gold);
   if(height>.048){
    part(R+height*.91,k,z,height*.21,w*.84,w*.93,steel);
    part(R+height*1.05,k,z,height*.21,w*.6,w*.7,iron);
    part(R+height*1.32,k,z,height*.47,w*.68,w*.68,gold,0,tower);
    part(R+height*1.62,k,z,height*.37,.0025,.0025,trim);
    part(R+height*1.8,k,z,.003,.003,.003,dot)
   }
   }
 }
 // Secondary service decks. Use local radial, tangential and axial coordinates.
 // Reuse the existing box batches and keep the original seeded layout unchanged.
 function strut(r,a,z,dr,dt,dz,width,mat){
  const c=Math.cos(a),s=Math.sin(a);
  const axis=new T.Vector3(dr*c-dt*s,dr*s+dt*c,dz);
  const length=axis.length();
  temp.position.set(r*c,r*s,z);
  temp.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),axis.normalize());
  temp.scale.set(length,width,width);temp.updateMatrix();
  groups.get(mat).get(block).push(temp.matrix.clone());
 }
 function outfitting(i,a,L){
  const fine=canvas.clientWidth>700;
  const pitch=spacing/8;
  // Group equipment in banks, leaving unoccupied dark bays.
  for(let j=0;j<8;j++){
   const k=a+(j+.5)*pitch,side=(i+j)%2?1:-1;
   const z=side*D*(.46+.09*((i*3+j)%3));
   if((i+j*3)%7===0)continue;
   const h=.023+.007*((i+j)%3);
   part(R+h/2,k,z,h,L*.058,D*.42,trim);
   part(R+h,k,z,.008,L*.061,D*.36,iron);
   if((j+i)%3===0)part(R+h+.005,k,z,.004,.005,.015,dot);
   if(!fine)continue;
   part(R+.041,k,z,.007,L*.075,D*.56,gild);
   part(R+.046,k,z-side*.028,.012,L*.044,.021,trim);
   part(R+.055,k,side*D*.85,.005,L*.13,.005,gild);
   part(R+.053,k,side*D*.33,.005,L*.13,.005,trim);
   part(R+.034,k,-z,.043,L*.043,.037,iron);
   strut(R+.049,k,-z,0,L*.081,D*.42*side,.005,trim);
  }
  const mid=a+spacing*.5;
  // Recessed pump rooms with offset pipe risers and a cross-braced ledge.
  for(const sign of [1,-1]){
   if(!fine&&sign<0)continue;
   const front=sign*(D+.038);
   const r=R-W*.56;
   part(r,mid,front,W*.62,L*.64,.016,iron);
   for(const direction of [-1,1]){
    const k=mid+direction*spacing*.31;
    part(r,k,front+sign*.023,W*.72,.013,.057,trim);
    part(r,k,front+sign*.055,W*.7,.005,.006,gild);
    part(r+direction*W*.31,mid,front+sign*.014,.011,L*.62,.037,trim);
   }
   for(let n=0;n<(fine?3:2);n++){
    const y=mid+(n-1)*spacing*.16;
    part(r+W*.11,y,front+sign*.025,W*.21,L*.112,.044,trim);
    part(r+W*.11,y,front+sign*.05,W*.15,L*.076,.009,iron);
    if((i+n)%3===1)part(r+W*.11,y,front+sign*.056,.006,.012,.003,dot);
   }
   for(let p=0;p<(fine?3:1);p++){
    const radius=r-W*.23+p*.013,z=front+sign*.044;
    const dir=i%2?1:-1;
    part(radius,mid-dir*.07*spacing,z,.007,L*.43,.007,gild);
    strut(radius+.017,mid+dir*.18*spacing,z,.034,dir*.034,0,.007,gild);
    part(radius+.034,mid+dir*.25*spacing,z,.007,L*.095,.007,gild);
   }
   if(fine)for(let j=0;j<6;j++){
    const k=a+(j+1)*spacing/7;
    strut(R-W-.042,k,sign*D*.46,.082,L*.14*(j%2?1:-1),0,.007,trim);
   }
  }
  if(i%4===0){
   for(let j=0;j<5;j++){
    const r=rim-.046-j*.06;
    strut(r,a,D*.61,.06,(j%2?1:-1)*.13,0,.009,trim);
   }
   for(const d of [-1,1])part(rim-.164,a+d*.066/rim,D*.61,.31,.011,.013,gild);
  }
 }
 if(detail)for(let i=0;i<units;i++)outfitting(i,i*spacing,R*spacing);
 const ports=[];
 for(let i=0;i<units;i++){
  const k=i*spacing;
  for(let j=0;j<3;j++){
   const a=k+.009,r=R-W*(.56+.07*j);
   ports.push(r*Math.cos(a),r*Math.sin(a),D+.084);
  }
  for(let j=0;j<6;j++){
   const a=k+spacing*(j/8),r=R+.064;
   ports.push(r*Math.cos(a),r*Math.sin(a),.64*D);
  }
 }
 const marks=new T.BufferGeometry();
 marks.setAttribute('position',new T.Float32BufferAttribute(ports,3));
 g.add(new T.Points(marks,runningLights));
 for(const [m,geo] of groups)for(const [shape,list] of geo){
  const batch=new T.InstancedMesh(shape,m,list.length);
  list.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));
  batch.receiveShadow=batch.castShadow=m!==dot;g.add(batch)
 }
}
await yieldUI();
build(4.15,.125,.048,[.23,.06,-.16],-.009,64,false);
await yieldUI();
build(3.58,.24,.125,[.88,-.52,.34],.014,56,true);
await yieldUI();
build(2.94,.29,.15,[-.18,1.075,.49],-.013,48,true);
await yieldUI();
build(2.29,.15,.078,[-1.27,-.32,-.1],.019,44,true);
await yieldUI();
build(1.74,.13,.055,[.74,.28,.3],-.022,36,false);
await yieldUI();
build(1.21,.057,.03,[.04,-.74,-.2],.021,28,false);
// Backlit planetary limb, suspended dust and cold distant stars.
const farSky=new T.Mesh(new T.PlaneGeometry(48,48),new T.ShaderMaterial({
 depthWrite:false,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec2 v;
 float hash(vec2 a){vec3 h=fract(vec3(a.xyx)*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float smoothNoise(vec2 x){
  vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 p=v/2.3;
  vec2 q=p*vec2(2.2,3.3);
  float n=0.,a=.52;
  for(int i=0;i<6;i++){n+=smoothNoise(q)*a;q=mat2(1.72,-1.12,1.12,1.72)*q+13.;a*=.53;}
  vec2 star=p-vec2(-.90,1.04);
  float dist=length(star);
  vec3 col=vec3(.026,.032,.047)+vec3(.195,.151,.105)*n*n;
  col+=vec3(.44,.32,.19)*exp(-.56*dist)*n;
  col+=vec3(.98,.7,.43)*(.22+1.6*n*n)*(.40*exp(-2.8*dist)+.9*exp(-15.*dist));
  vec2 aster=p*38.;
  col+=smoothstep(.986,1.,hash(floor(aster)))*exp(-length(fract(aster)-.5)*14.);
  float edge=length(p-vec2(.13,-.83))-2.12;
  col+=vec3(.78,.61,.39)*exp(-abs(edge)*40.)*exp(-dist*1.3);
  if(edge<0.){
   float inside=clamp(-edge*6.,0.,1.);
   col=mix(col,vec3(.052,.041,.032)+n*.045,sqrt(inside));
  }
  col+=vec3(.90,.72,.54)*(.30*exp(-dist*3.)+.52*exp(-dist*13.)+.72*exp(-dist*65.));
  col+=vec3(.25,.20,.14)*exp(-abs(star.y)*165.-5.*abs(star.x));
  gl_FragColor=vec4(col,1.);
 }`}));
farSky.position.z=-13;farSky.renderOrder=-2;scene.add(farSky);
const dust=new T.BufferGeometry(),points=[];
for(let j=0;j<2300;j++)points.push(rnd()*11-7,rnd()*9-4.5,rnd()*8-5);
dust.setAttribute('position',new T.Float32BufferAttribute(points,3));
scene.add(new T.Points(dust,new T.PointsMaterial({color:0xc1c3c3,size:.007,opacity:.44,transparent:true,depthWrite:false})));
// A rotating photosphere with a corona. Depth testing lets the nearer decks eclipse it.
const starMat=new T.ShaderMaterial({
 uniforms:{age:{value:0}},
 vertexShader:`varying vec3 p;varying vec3 n;varying vec3 eye;
 void main(){p=normal;n=normalMatrix*normal;
 vec4 mv=modelViewMatrix*vec4(position,1.);eye=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`
 varying vec3 p;varying vec3 n;varying vec3 eye;uniform float age;
 float hash(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  vec3 a=vec3(1.,0.,0.),b=a.yxz,c=a.yzx;
  return mix(mix(mix(hash(i),hash(i+a),f.x),mix(hash(i+b),hash(i+a+b),f.x),f.y),
   mix(mix(hash(i+c),hash(i+a+c),f.x),mix(hash(i+b+c),hash(i+a+b+c),f.x),f.y),f.z);
 }
 float field(vec3 q){
  float f=0.;float a=.51;
  for(int i=0;i<6;i++){f+=a*noise(q);q=q.yzx*2.08+vec3(3.,.5,1.);a*=.5;}
  return f;
 }
 void main(){
  vec3 v=normalize(p);float edge=1.-max(0.,dot(normalize(eye),normalize(n)));
  float f=field(v*3.4+age*.036);
  float cell=field(v*9.+vec3(1.,-1.,.3)*f*5.+age*.065);
  float flare=pow(1.-abs(cell*2.-1.),6.);
  float k=smoothstep(.28,.72,.46*f+.54*cell)+.13*flare+.14*(noise(v*87.)-.5);
  vec3 col=mix(vec3(.30,.135,.055),vec3(1.,.77,.39),k);
  col+=vec3(.33,.38,.40)*smoothstep(.57,1.,k);
  col=mix(col*.84,vec3(1.,.88,.58),pow(edge,1.75));
  gl_FragColor=vec4(col,1.);
 }`});
const sun=add(all,new T.SphereGeometry(.455,96,64),starMat);
sun.castShadow=false;sun.receiveShadow=false;
const plasma=new T.PointLight(0xffb953,5.4,3.3);all.add(plasma);
const atmosphere=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 coord;void main(){coord=position.xy;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy,0.,0.));}`,
 fragmentShader:`varying vec2 coord;
 void main(){
  float r=length(coord),d=max(0.,r-.455);
  float a=atan(coord.y,coord.x);
  float ray=.88+.08*sin(a*26.+sin(a*13.))+.04*cos(a*93.);
  float intensity=.78*ray*(.57*exp(-d*34.)+.37*exp(-d*5.5)+.16*exp(-d*2.4));
  gl_FragColor=vec4(vec3(1.,.65,.26)*intensity,1.);
 }`}));
all.add(atmosphere);
const bore=new T.Group();all.add(bore);bore.rotation.set(.37,-.55,-.45);
conduit(bore,.668,0,.009,gold);conduit(bore,.695,0,.004,steel);
const ticks=new T.InstancedMesh(new T.BoxGeometry(.018,.006,.01),gild,120);
for(let j=0;j<120;j++){
 const a=j*tau/120,m=new T.Object3D();
 m.position.set(.68*Math.cos(a),.68*Math.sin(a),0);m.rotation.z=a;m.scale.x=j%10?1:2.8;m.updateMatrix();ticks.setMatrixAt(j,m.matrix)
}
bore.add(ticks)

let time=0,last=0,visible=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(){
 sun.rotation.y=time*.042;starMat.uniforms.age.value=time;bore.rotation.z=time*.063;
 rings.forEach(({g,pivot,speed,rot},i)=>{g.rotation.z=time*speed;pivot.rotation.y=rot[1]+Math.sin(time*speed*.8)*.36;pivot.rotation.x=rot[0]+Math.sin(time*speed*.47)*.23});
 all.rotation.z=.055*Math.sin(time*.09);renderer.render(scene,cam)
}
let due=0,scrollUntil=0;
window.addEventListener('scroll',()=>{scrollUntil=performance.now()+160},{passive:true});
function loop(now){
 if(paused||!visible||document.hidden||now<scrollUntil){last=due=0}
 else if(now>=due-.5){
   time+=.55*(last?Math.min(.07,(now-last)/1000):0);
   last=now;due=due && now-due<33?due+1000/30:now+1000/30;draw()
 }
 requestAnimationFrame(loop)
}
function label(){button.textContent=paused?'▶':'Ⅱ';button.setAttribute('aria-label',(paused?'播放':'暂停')+'浑天仪动画')}
button.onclick=()=>{paused=!paused;label()};
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas);
window.addEventListener('resize',()=>{resize();draw()});
canvas.addEventListener('webglcontextlost',()=>{paused=true;canvas.style.backgroundImage='url(fast/sky.webp)';button.hidden=true});
label();draw();canvas.style.backgroundImage="none";button.hidden=false;requestAnimationFrame(loop);
})();




