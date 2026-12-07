import * as THREE from './vendor/three.module.js';

// Moradia de dois pisos. Unidades em metros: o rés-do-chão está em y=0 e o 1.º andar em y=F1.
const F1 = 3.25;
const layout = {
  sala:{level:0,x0:-8,x1:3,z0:-1,z1:4,floor:'oak'},
  cozinha:{level:0,x0:-1,x1:3,z0:-6,z1:-1,floor:'tile'},
  escritorio:{level:0,x0:-8,x1:-4,z0:-6,z1:-1,floor:'oak'},
  tecnica:{level:0,x0:-4,x1:-1,z0:-6,z1:-1,floor:'tile'},
  garagem:{level:0,x0:3,x1:8,z0:-6,z1:-.5,floor:'concrete'},
  entrada:{level:0,x0:3,x1:8,z0:-.5,z1:4,floor:'stone'},
  suite:{level:1,x0:-8,x1:-2,z0:-1.5,z1:4,floor:'oak'},
  quarto:{level:1,x0:-2,x1:3,z0:-1.5,z1:4,floor:'oak'},
  banho:{level:1,x0:-8,x1:-4,z0:-6,z1:-1.5,floor:'tile'},
  exterior:{level:'ext',x0:7,x1:19.5,z0:3,z1:15.5,center:[12.5,0,9.5],size:15},
  piscina:{level:'ext',x0:-6.5,x1:6.5,z0:7,z1:15.3,center:[0,0,11],size:12},
};
const levelViews = {
  all:{target:[2.5,1.2,3],dist:52,pitch:.98,title:'Toda a casa'},
  0:{target:[0,0,-.5],dist:36,pitch:.7,title:'Rés-do-chão'},
  1:{target:[-1.8,F1,-.5],dist:31,pitch:.7,title:'1.º andar'},
};
const cameras = {
  jardim:{pos:[-8.45,2.75,4.45],look:[1.5,-.5,12.5],fov:64},
  entrada:{pos:[20.42,1.42,2.62],look:[23,1.15,1.5],fov:82},
  garagem:{pos:[8.45,2.85,-.7],look:[17,-.4,-4.2],fov:64},
};

export function createHouse({host,labels,rooms,devices,icon,onRoom,onDevice,onDoor,onCamera,onLevel}){
  const loading=document.querySelector('#house-loading');
  let renderer;
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  }catch{
    loading.textContent='A vista 3D precisa de WebGL neste navegador. Podes experimentar todos os controlos na app.';
    return {update(){},resetView(){},zoom(){},capture(){return null;},setLevel(){}};
  }
  const coarse=matchMedia('(pointer: coarse)').matches;
  const pixelRatio=Math.min(devicePixelRatio,coarse?1.5:2);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  renderer.setClearColor(0x000000,0);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Moradia 3D interativa. Usa os botões sobre a casa para explorar.');
  host.prepend(canvas);

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(30,1,.5,400);
  const securityCamera=new THREE.PerspectiveCamera(64,16/9,.1,200);

  // Céu usado apenas para reflexos em vidro, água e carroçarias.
  const pmrem=new THREE.PMREMGenerator(renderer);
  const skyScene=new THREE.Scene();
  skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 vDir;void main(){float h=vDir.y;vec3 top=vec3(.36,.58,.9);vec3 hor=vec3(.92,.93,.94);vec3 gnd=vec3(.33,.32,.3);vec3 c=h>0.?mix(hor,top,pow(h,.55)):mix(hor,gnd,pow(-h,.35));float s=pow(max(dot(vDir,normalize(vec3(-.45,.7,.55))),0.),260.);gl_FragColor=vec4(c+s*vec3(9.,8.,6.5),1.);}',
  })));
  scene.environment=pmrem.fromScene(skyScene,.02).texture;
  scene.environmentIntensity=.85;

  const hemi=new THREE.HemisphereLight(0xdfeaff,0x6d665a,1.25);
  scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff0d8,2.9);
  sun.position.set(-16,30,24);
  sun.target.position.set(4,0,2);
  scene.add(sun,sun.target);
  sun.castShadow=true;
  sun.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048);
  Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:5,far:95});
  sun.shadow.bias=-.0004;
  sun.shadow.normalBias=.035;
  const dayHemiSky=new THREE.Color(0xdfeaff),nightHemiSky=new THREE.Color(0x2b3d63);
  const dayHemiGround=new THREE.Color(0x6d665a),nightHemiGround=new THREE.Color(0x10141c);
  const daySun=new THREE.Color(0xfff0d8),nightSun=new THREE.Color(0x8ea8ff);

  // Texturas geradas em canvas, para a demo continuar leve e sem ficheiros extra.
  let seed=11;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function makeTexture(size,draw,srgb=true){
    const c=document.createElement('canvas');c.width=c.height=size;
    const g=c.getContext('2d');draw(g,size);
    const t=new THREE.CanvasTexture(c);
    if(srgb)t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  const speckle=(g,s,n,a)=>{
    for(let i=0;i<n;i++){
      const v=rnd()<.5?0:255;
      g.fillStyle=`rgba(${v},${v},${v},${(a*rnd()).toFixed(3)})`;
      g.fillRect(rnd()*s,rnd()*s,1+rnd()*1.5,1+rnd()*1.5);
    }
  };
  const T={
    planks:makeTexture(512,(g,s)=>{
      g.fillStyle='#d8d0c6';g.fillRect(0,0,s,s);
      const rows=6,h=s/rows;
      for(let r=0;r<rows;r++){
        let x=-rnd()*s*.5;
        while(x<s){
          const w=s*(.45+rnd()*.5),v=206+(rnd()*44|0);
          g.fillStyle=`rgb(${v},${v-5},${v-13})`;g.fillRect(x+1.5,r*h+1.5,w-3,h-3);
          for(let k=0;k<9;k++){
            g.strokeStyle=`rgba(80,52,25,${(.04+rnd()*.07).toFixed(3)})`;g.lineWidth=1+rnd();
            const y=r*h+3+rnd()*(h-6);
            g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.33,y+rnd()*6-3,x+w*.66,y+rnd()*6-3,x+w,y+rnd()*4-2);g.stroke();
          }
          x+=w;
        }
      }
      speckle(g,s,2500,.06);
    }),
    tiles:makeTexture(512,(g,s)=>{
      g.fillStyle='#cbc7c0';g.fillRect(0,0,s,s);
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=234+(rnd()*14|0);g.fillStyle=`rgb(${v},${v-1},${v-4})`;g.fillRect(i*s/2+2,j*s/2+2,s/2-4,s/2-4);}
      speckle(g,s,5000,.05);
    }),
    stone:makeTexture(512,(g,s)=>{
      g.fillStyle='#a49e95';g.fillRect(0,0,s,s);
      let y=0;
      while(y<s){
        const h=40+rnd()*50;let x=-rnd()*60;
        while(x<s){const w=60+rnd()*110,v=190+(rnd()*50|0);g.fillStyle=`rgb(${v},${v-4},${v-12})`;g.fillRect(x+2,y+2,w-4,Math.min(h,s-y)-4);x+=w;}
        y+=h;
      }
      speckle(g,s,7000,.08);
    }),
    noise:makeTexture(256,(g,s)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,s,s);speckle(g,s,9000,.06);}),
    slats:makeTexture(256,(g,s)=>{
      g.fillStyle='#3a2a1c';g.fillRect(0,0,s,s);
      for(let i=0;i<8;i++){const v=200+(rnd()*40|0);g.fillStyle=`rgb(${v},${v-8},${v-20})`;g.fillRect(i*s/8+3,0,s/8-6,s);}
      speckle(g,s,2000,.07);
    }),
    hslats:makeTexture(128,(g,s)=>{
      g.fillStyle='#d9dadb';g.fillRect(0,0,s,s);
      g.fillStyle='rgba(40,45,50,.35)';g.fillRect(0,s-10,s,4);
      g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,4,s,3);
    }),
    grass:makeTexture(512,(g,s)=>{
      g.fillStyle='#7aa05a';g.fillRect(0,0,s,s);
      for(let i=0;i<4;i++){g.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(0,40,0,.05)';g.fillRect(0,i*s/4,s,s/4);}
      for(let i=0;i<15000;i++){
        g.fillStyle=rnd()<.5?`rgba(55,90,38,${(.15+rnd()*.2).toFixed(2)})`:`rgba(170,200,110,${(.1+rnd()*.15).toFixed(2)})`;
        g.fillRect(rnd()*s,rnd()*s,1.2,2+rnd()*3);
      }
    }),
    calcada:makeTexture(256,(g,s)=>{
      g.fillStyle='#ecebe6';g.fillRect(0,0,s,s);
      g.fillStyle='#3b3c3e';
      for(let x=0;x<=s;x+=3){const y=s/2+Math.sin(x/s*Math.PI*2)*s*.22;g.fillRect(x,y-15,3,30);}
      speckle(g,s,6000,.2);
    }),
    caustics:makeTexture(256,(g,s)=>{
      g.fillStyle='#78c9dc';g.fillRect(0,0,s,s);
      for(let i=0;i<80;i++){
        g.strokeStyle=`rgba(255,255,255,${(.18+rnd()*.25).toFixed(2)})`;g.lineWidth=1+rnd()*2.5;
        const x=rnd()*s,y=rnd()*s;
        g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rnd()*60-30,y+rnd()*60-30,x+rnd()*60-30,y+rnd()*60-30,x+rnd()*80-40,y+rnd()*80-40);g.stroke();
      }
    }),
    gravel:makeTexture(256,(g,s)=>{g.fillStyle='#b9b7b1';g.fillRect(0,0,s,s);speckle(g,s,20000,.25);}),
    heat:makeTexture(128,(g,s)=>{
      g.fillStyle='#000';g.fillRect(0,0,s,s);
      g.strokeStyle='#fff';g.lineWidth=7;
      for(let y=10;y<s;y+=22){g.beginPath();g.moveTo(0,y);for(let x=0;x<=s;x+=8)g.lineTo(x,y+Math.sin(x/s*Math.PI*4)*4);g.stroke();}
    },false),
  };
  T.hslats.repeat.set(1,14);
  const glowTex=makeTexture(128,(g,s)=>{
    const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
    r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=r;g.fillRect(0,0,s,s);
  },false);
  glowTex.wrapS=glowTex.wrapT=THREE.ClampToEdgeWrapping;

  const M=(color,options={})=>{
    const {uv,...rest}=options;
    const m=new THREE.MeshStandardMaterial({color,roughness:.85,...rest});
    if(uv)m.userData.uvScale=uv;
    return m;
  };
  const glow=(color=0xffd49a)=>M(0xf6f1e8,{emissive:color,emissiveIntensity:0,roughness:.5});
  const mat={
    render:M(0xf3f0ea,{map:T.noise,uv:2.5,roughness:.95}),
    inner:M(0xf6f4f0,{roughness:.95}),
    slab:M(0xece8e1,{map:T.noise,uv:3}),
    oak:M(0xcda37a,{map:T.planks,uv:2.2,roughness:.7}),
    tile:M(0xe9e6e1,{map:T.tiles,uv:1.2,roughness:.5}),
    stoneFloor:M(0xd6cfc3,{map:T.stone,uv:2.2,roughness:.8}),
    concrete:M(0xbdbcb8,{map:T.noise,uv:3,roughness:.9}),
    frame:M(0x2b2f33,{metalness:.4,roughness:.45}),
    slats:M(0xcf9c69,{map:T.slats,uv:1.2,roughness:.8}),
    stoneWall:M(0xd4c8b4,{map:T.stone,uv:1.7,roughness:.9}),
    grass:M(0xffffff,{map:T.grass,uv:7,roughness:1}),
    hedge:M(0x5c8748,{map:T.noise,uv:1.5,roughness:1}),
    deck:M(0xb68862,{map:T.planks,uv:2.4,roughness:.8}),
    coping:M(0xece7de,{map:T.noise,uv:2,roughness:.8}),
    poolTile:M(0xffffff,{map:T.caustics,uv:2.2,roughness:.4,emissive:0x000000}),
    pavers:M(0xc3bbaf,{map:T.stone,uv:2.4,roughness:.9}),
    asphalt:M(0x56595c,{map:T.gravel,uv:3,roughness:.95}),
    calcada:M(0xffffff,{map:T.calcada,uv:.8,roughness:.9}),
    gravel:M(0xc6c3bc,{map:T.gravel,uv:2}),
    soil:M(0x6b5a48,{map:T.gravel,uv:1.5}),
    plinth:M(0x343a40,{roughness:.6}),
    wood:M(0xab7d55,{map:T.planks,uv:1.2,roughness:.7}),
    walnut:M(0x6e4c35,{map:T.planks,uv:1,roughness:.65}),
    fabric:M(0x96918a,{roughness:1}),
    linen:M(0xeee8de,{roughness:1}),
    beige:M(0xcdbfaa,{roughness:1}),
    sage:M(0x9fae9a,{roughness:1}),
    charcoal:M(0x3b3e42,{roughness:.9}),
    black:M(0x1b1e21,{roughness:.35,metalness:.2}),
    white:M(0xf7f6f3,{roughness:.45}),
    marble:M(0xf2f0eb,{roughness:.25}),
    metal:M(0xb9bdc0,{metalness:.75,roughness:.32}),
    brass:M(0xb8955a,{metalness:.75,roughness:.35}),
    cabinet:M(0x434a50,{roughness:.6}),
    mirror:M(0xdfe7ec,{metalness:1,roughness:.04}),
    leaf:M(0x6c8f57,{flatShading:true,roughness:.95}),
    olive:M(0x8a9b72,{flatShading:true,roughness:.95,emissive:0xe8d6a0,emissiveIntensity:0}),
    cypress:M(0x33553a,{flatShading:true,roughness:1}),
    trunk:M(0x6d5f50,{roughness:1}),
    pot:M(0xcabca9,{roughness:.9}),
    lavender:M(0x9784c8,{roughness:1}),
    rug:M(0xdcd3c5,{roughness:1}),
    rugBlue:M(0x8ea4ba,{roughness:1}),
    blind:M(0xffffff,{map:T.hslats,roughness:.7,metalness:.2}),
    curtain:M(0xe9e3d7,{roughness:1}),
    glassRail:new THREE.MeshPhysicalMaterial({color:0xd5e8ee,transparent:true,opacity:.2,roughness:.05,depthWrite:false}),
    water:new THREE.MeshPhysicalMaterial({color:0x52c4e0,transparent:true,opacity:.8,roughness:.06,metalness:.05,clearcoat:1,depthWrite:false,emissive:0x000000}),
  };
  const floorMat={oak:mat.oak,tile:mat.tile,stone:mat.stoneFloor,concrete:mat.concrete};
  const roomGlass={};
  const G=id=>roomGlass[id]??=new THREE.MeshPhysicalMaterial({
    color:0xa8c2cd,roughness:.05,metalness:.05,transparent:true,opacity:.3,depthWrite:false,emissive:0xffc98a,emissiveIntensity:0,
  });

  // Construtores básicos. y é sempre a base do objeto.
  const geoCache=new Map();
  const boxGeo=(w,h,d)=>{
    const key=w.toFixed(3)+','+h.toFixed(3)+','+d.toFixed(3);
    let g=geoCache.get(key);
    if(!g){g=new THREE.BoxGeometry(w,h,d);geoCache.set(key,g);}
    return g;
  };
  function add(p,o){o.castShadow=!o.material.transparent;o.receiveShadow=true;p.add(o);return o;}
  const B=(p,w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(boxGeo(w,h,d),m);o.position.set(x,y+h/2,z);return add(p,o);};
  const BB=(p,x0,x1,y0,y1,z0,z1,m)=>B(p,x1-x0,y1-y0,z1-z0,(x0+x1)/2,y0,(z0+z1)/2,m);
  function RB(p,w,h,d,x,y,z,m,r=.06){
    r=Math.min(r,w/2-.002,d/2-.002);
    const s=new THREE.Shape(),a=-w/2,b=-d/2;
    s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);
    s.lineTo(a+w,b+d-r);s.quadraticCurveTo(a+w,b+d,a+w-r,b+d);
    s.lineTo(a+r,b+d);s.quadraticCurveTo(a,b+d,a,b+d-r);
    s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);
    const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:4});
    g.rotateX(-Math.PI/2);
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);
    return add(p,o);
  }
  function C(p,r,h,x,y,z,m,seg=20,rt=r){
    const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,r,h,seg),m);
    o.position.set(x,y+h/2,z);
    return add(p,o);
  }
  function S(p,r,x,y,z,m,sx=1,sy=1,sz=1,detail=1){
    const o=new THREE.Mesh(new THREE.IcosahedronGeometry(r,detail),m);
    o.position.set(x,y,z);o.scale.set(sx,sy,sz);
    return add(p,o);
  }
  function grp(p,x=0,y=0,z=0,ry=0,dynamic=false){
    const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;
    if(dynamic)g.userData.dynamic=true;
    p.add(g);return g;
  }
  function wallX(p,z,x0,x1,y0,h,t,m,holes=[]){
    let c=x0;
    for(const [a,b,ya,yb] of [...holes].sort((u,v)=>u[0]-v[0])){
      if(a>c+.001)BB(p,c,a,y0,y0+h,z-t/2,z+t/2,m);
      if(ya>y0+.001)BB(p,a,b,y0,ya,z-t/2,z+t/2,m);
      if(yb<y0+h-.001)BB(p,a,b,yb,y0+h,z-t/2,z+t/2,m);
      c=b;
    }
    if(x1>c+.001)BB(p,c,x1,y0,y0+h,z-t/2,z+t/2,m);
  }
  function wallZ(p,x,z0,z1,y0,h,t,m,holes=[]){
    let c=z0;
    for(const [a,b,ya,yb] of [...holes].sort((u,v)=>u[0]-v[0])){
      if(a>c+.001)BB(p,x-t/2,x+t/2,y0,y0+h,c,a,m);
      if(ya>y0+.001)BB(p,x-t/2,x+t/2,y0,ya,a,b,m);
      if(yb<y0+h-.001)BB(p,x-t/2,x+t/2,yb,y0+h,a,b,m);
      c=b;
    }
    if(z1>c+.001)BB(p,x-t/2,x+t/2,y0,y0+h,c,z1,m);
  }
  function glazeX(p,z,a,b,ya,yb,glass,n=1){
    BB(p,a,b,ya,yb,z-.012,z+.012,glass);
    BB(p,a,b,ya,ya+.06,z-.05,z+.05,mat.frame);BB(p,a,b,yb-.06,yb,z-.05,z+.05,mat.frame);
    for(let i=0;i<=n;i++){const x=Math.min(Math.max(a+(b-a)*i/n,a+.03),b-.03);BB(p,x-.03,x+.03,ya,yb,z-.05,z+.05,mat.frame);}
  }
  function glazeZ(p,x,a,b,ya,yb,glass,n=1){
    BB(p,x-.012,x+.012,ya,yb,a,b,glass);
    BB(p,x-.05,x+.05,ya,ya+.06,a,b,mat.frame);BB(p,x-.05,x+.05,yb-.06,yb,a,b,mat.frame);
    for(let i=0;i<=n;i++){const z=Math.min(Math.max(a+(b-a)*i/n,a+.03),b-.03);BB(p,x-.05,x+.05,ya,yb,z-.03,z+.03,mat.frame);}
  }
  function rail(p,x0,x1,z0,z1,y){BB(p,x0,x1,y,y+1.02,z0,z1,mat.glassRail);BB(p,x0-.01,x1+.01,y+1.02,y+1.07,z0-.015,z1+.015,mat.frame);}
  function plant(p,x,y,z,s=1,potMat=mat.pot){
    C(p,.24*s,.5*s,x,y,z,potMat,16,.3*s);
    S(p,.42*s,x,y+.75*s,z,mat.leaf,1,1.25,1);
    S(p,.3*s,x+.15*s,y+1.05*s,z-.08*s,mat.leaf);
  }
  function chair(p,x,y,z,ry,m=mat.charcoal,seat=mat.beige){
    const g=grp(p,x,y,z,ry);
    BB(g,-.22,.22,.42,.47,-.22,.22,seat);
    BB(g,-.22,.22,.47,.92,-.24,-.2,m);
    for(const [a,b] of [[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]])BB(g,a-.02,a+.02,0,.42,b-.02,b+.02,m);
    return g;
  }
  function olive(p,x,z,s=1){
    const g=grp(p,x,-.12,z,rnd()*6);
    const t1=C(g,.13*s,1.6*s,0,0,0,mat.trunk,8,.09*s);t1.rotation.z=.12;
    const t2=C(g,.08*s,1*s,.2*s,1.1*s,0,mat.trunk,7,.05*s);t2.rotation.z=-.5;
    for(const [a,b,c,r] of [[0,2.2,0,1.05],[.8,2.4,.3,.8],[-.7,2.3,-.2,.85],[.2,2.8,-.5,.75],[-.3,2.0,.7,.7],[.5,1.9,-.7,.65]])
      S(g,r*s,a*s,b*s,c*s,mat.olive,1,.78,1);
    return g;
  }
  function cypress(p,x,z,h=5.5){
    C(p,.12,.6,x,-.12,z,mat.trunk,6);
    C(p,.62,h,x,.3,z,mat.cypress,9,.06);
  }
  function car(p,x,y,z,ry,color){
    const g=grp(p,x,y,z,ry);
    const body=M(color,{metalness:.65,roughness:.26});
    const glass=M(0x1b252d,{metalness:.5,roughness:.12});
    RB(g,4.3,.52,1.84,0,.3,0,body,.32);
    RB(g,2.35,.5,1.62,-.3,.8,0,glass,.4);
    RB(g,2.1,.06,1.5,-.35,1.3,0,body,.35);
    BB(g,2.1,2.16,.58,.68,-.82,-.42,mat.white);BB(g,2.1,2.16,.58,.68,.42,.82,mat.white);
    BB(g,-2.16,-2.1,.62,.7,-.86,-.36,M(0x8a1f1f,{emissive:0x5a0000,emissiveIntensity:.4}));
    BB(g,-2.16,-2.1,.62,.7,.36,.86,M(0x8a1f1f,{emissive:0x5a0000,emissiveIntensity:.4}));
    for(const wx of [-1.35,1.35])for(const wz of [-.84,.84]){
      const w=C(g,.35,.24,wx,0,wz,mat.black,22);w.rotation.x=Math.PI/2;w.position.y=.35;
      const h=C(g,.2,.25,wx,0,wz,mat.metal,14);h.rotation.x=Math.PI/2;h.position.y=.35;
    }
    return g;
  }

  // Grupos que se levantam para mostrar cada piso.
  const site=grp(scene),L0=grp(scene),L1=grp(scene),roof=grp(scene);
  const pickables=[];
  const pickMat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  function pickPlane(parent,x0,x1,z0,z1,y,data){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),pickMat);
    m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);
    Object.assign(m.userData,data,{keep:true});
    parent.add(m);pickables.push(m);return m;
  }

  // ---------- Terreno, piscina e rua ----------
  // A base tem uma abertura onde fica a piscina.
  BB(site,-15,28.2,-1.45,-.13,-12.6,9,mat.plinth);BB(site,-15,28.2,-1.45,-.13,13,17.6,mat.plinth);
  BB(site,-15,-5,-1.45,-.13,9,13,mat.plinth);BB(site,5,28.2,-1.45,-.13,9,13,mat.plinth);
  const toV=([x,z])=>new THREE.Vector2(x,-z);
  const lawnShape=new THREE.Shape([[-14,-11],[20,-11],[20,16],[-14,16]].map(toV));
  lawnShape.holes.push(new THREE.Path([[-6.5,7],[6.5,7],[6.5,15.3],[-6.5,15.3]].map(toV)));
  const lawnGeo=new THREE.ShapeGeometry(lawnShape);lawnGeo.rotateX(-Math.PI/2);
  const lawn=add(site,new THREE.Mesh(lawnGeo,mat.grass));lawn.position.y=-.12;lawn.castShadow=false;
  pickPlane(site,-14,20,-11,16,-.11,{room:'exterior',level:'ext'});
  pickPlane(site,-6.5,6.5,7,15.3,0,{room:'piscina',level:'ext'});
  // Pátio coberto em frente à sala
  BB(site,-8.15,3.6,-.13,0,4.15,7,mat.pavers);
  // Deck e piscina
  BB(site,-6.5,6.5,-.13,-.02,7,8.7,mat.deck);
  BB(site,-6.5,6.5,-.13,-.02,13.3,15.3,mat.deck);
  BB(site,-6.5,-5.3,-.13,-.02,8.7,13.3,mat.deck);
  BB(site,5.3,6.5,-.13,-.02,8.7,13.3,mat.deck);
  BB(site,-5.3,5.3,-.13,0,8.7,9,mat.coping);BB(site,-5.3,5.3,-.13,0,13,13.3,mat.coping);
  BB(site,-5.3,-5,-.13,0,9,13,mat.coping);BB(site,5,5.3,-.13,0,9,13,mat.coping);
  BB(site,-5,5,-1.45,-1.35,9,13,mat.poolTile);
  BB(site,-5,5,-1.35,-.12,9,9.05,mat.poolTile);BB(site,-5,5,-1.35,-.12,12.95,13,mat.poolTile);
  BB(site,-5,-4.95,-1.35,-.12,9.05,12.95,mat.poolTile);BB(site,4.95,5,-1.35,-.12,9.05,12.95,mat.poolTile);
  BB(site,3.7,5,-.65,-.45,9,10.5,mat.coping);BB(site,4.3,5,-1.05,-.85,9,10.5,mat.coping);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(10,4),mat.water);
  water.rotation.x=-Math.PI/2;water.position.set(0,-.2,11);water.userData.dynamic=true;site.add(water);
  // Cobertura motorizada da piscina
  const coverMat=M(0x9fb5c2,{roughness:.55,metalness:.15});
  const poolCover=grp(site,0,-.16,9,0,true);
  BB(poolCover,-5,5,0,.035,0,4,coverMat);
  for(let z=.4;z<4;z+=.4)BB(poolCover,-5,5,.035,.04,z-.015,z+.015,M(0x7f94a1));
  const roller=C(site,.2,10.2,0,0,8.85,M(0xd9dcdc,{metalness:.4,roughness:.4}),16);roller.rotation.z=Math.PI/2;roller.position.y=.08;
  // Espreguiçadeiras e chapéu de sol
  for(const x of [-4,-2.6,2.6,4]){
    const g=grp(site,x,-.02,14.25);
    BB(g,-.33,.33,.12,.28,-.9,.95,mat.white);
    BB(g,-.3,.3,.28,.38,-.85,.45,mat.linen);
    const back=grp(g,0,.3,.45);back.rotation.x=-.75;BB(back,-.3,.3,0,.08,0,.62,mat.linen);
    for(const [a,b] of [[-.3,-.85],[.3,-.85],[-.3,.9],[.3,.9]])BB(g,a-.03,a+.03,0,.14,b-.03,b+.03,mat.frame);
  }
  C(site,.25,.08,0,-.02,14.25,mat.charcoal,16);
  C(site,.03,2.35,0,.05,14.25,mat.metal,8);
  C(site,1.45,.4,0,1.95,14.25,mat.linen,10,.04);
  // Pátio: mesa de jantar exterior debaixo da pérgula bioclimática
  const pergolaFrame=M(0x34383c,{metalness:.35,roughness:.5});
  for(const [x,z] of [[-7.8,4.35],[-3.2,4.35],[-7.8,6.85],[-3.2,6.85]])BB(site,x-.08,x+.08,0,2.75,z-.08,z+.08,pergolaFrame);
  BB(site,-7.88,-3.12,2.55,2.75,4.27,4.43,pergolaFrame);BB(site,-7.88,-3.12,2.55,2.75,6.77,6.93,pergolaFrame);
  BB(site,-7.88,-7.72,2.55,2.75,4.27,6.93,pergolaFrame);BB(site,-3.28,-3.12,2.55,2.75,4.27,6.93,pergolaFrame);
  const louvres=grp(site,0,0,0,0,true);
  const louvreList=[];
  for(let i=0;i<12;i++){
    const slat=new THREE.Mesh(boxGeo(.36,.04,2.42),pergolaFrame);
    slat.position.set(-7.55+i*.373,2.65,5.6);slat.castShadow=slat.receiveShadow=true;
    louvres.add(slat);louvreList.push(slat);
  }
  BB(site,-6.6,-4.4,.72,.77,5.15,6.05,mat.wood);
  for(const x of [-6.45,-4.55])BB(site,x-.04,x+.04,0,.72,5.2,6,pergolaFrame);
  for(const x of [-6.1,-5.5,-4.9]){chair(site,x,0,4.85,0,pergolaFrame,mat.linen);chair(site,x,0,6.35,Math.PI,pergolaFrame,mat.linen);}
  // Zona de estar no pátio
  for(const x of [.2,1.9]){
    const g=grp(site,x,0,5.6,Math.PI);
    RB(g,.85,.4,.85,0,0,0,M(0x5f6468),.08);RB(g,.75,.14,.7,0,.4,.05,mat.linen,.06);
    RB(g,.85,.45,.15,0,.4,-.35,M(0x5f6468),.05);
  }
  C(site,.35,.4,1.05,0,6.2,mat.walnut,20);
  plant(site,-7.6,0,7.45,1.2);plant(site,3.3,0,4.55,1);plant(site,3.2,0,6.6,.9);
  // Equipamento da piscina, junto à fachada poente
  BB(site,-10.6,-9.6,-.12,.75,-2.6,-1.9,mat.white);
  const poolFan=grp(site,-10.1,.35,-1.89,0,true);
  BB(poolFan,-.28,.28,-.02,.02,0,.02,mat.charcoal);BB(poolFan,-.02,.02,-.28,.28,0,.02,mat.charcoal);
  const fanRing=C(site,.3,.02,-10.1,0,-1.88,mat.frame,24);fanRing.rotation.x=Math.PI/2;fanRing.position.y=.35;
  const poolHeatLED=glow(0x55d7ff);BB(site,-9.8,-9.7,.6,.65,-1.89,-1.87,poolHeatLED);
  BB(site,-10.5,-9.9,-.12,.45,-1.4,-.9,M(0x2d6f8f,{roughness:.5}));
  const pumpLED=glow(0x6dffb4);BB(site,-10.3,-10.1,.36,.4,-.89,-.87,pumpLED);
  // Coluna exterior em forma de rocha
  S(site,.32,6.05,.12,7.75,M(0x8d8a84,{flatShading:true}),1.2,.75,1,0);
  const rockRing=glow(0x7fd4ff);
  const rockSpeaker=C(site,.13,.02,6.05,.3,7.98,rockRing,18);rockSpeaker.rotation.x=Math.PI/2;
  // Entrada automóvel, caminhos e canteiros
  BB(site,8.15,20,-.13,-.04,-5.8,-1,mat.pavers);
  BB(site,8.15,9.3,-.13,-.02,.55,3.45,mat.stoneFloor);
  for(let x=9.6;x<19.6;x+=.85)BB(site,x,x+.62,-.13,-.06,1.35,2.25,mat.coping);
  BB(site,18.35,19.75,-.13,-.07,3.1,15.4,mat.soil);
  BB(site,3.6,8.15,-.13,-.07,4.2,5,mat.soil);
  BB(site,-14,-6.2,-.13,-.07,15,15.5,mat.soil);
  const flowerGeo=new THREE.IcosahedronGeometry(.16,0);
  const flowers=new THREE.InstancedMesh(flowerGeo,mat.lavender,150);
  const whiteFlowers=new THREE.InstancedMesh(flowerGeo,M(0xf0ece3,{roughness:1}),60);
  const dummy=new THREE.Object3D();
  const bedSpots=[];
  for(let i=0;i<120;i++)bedSpots.push([18.5+rnd()*1.1,3.3+rnd()*11.9]);
  for(let i=0;i<30;i++)bedSpots.push([3.8+rnd()*4.1,4.3+rnd()*.6]);
  bedSpots.forEach(([x,z],i)=>{dummy.position.set(x,.02,z);dummy.scale.set(1,1.5+rnd(),1);dummy.rotation.y=rnd()*3;dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);});
  for(let i=0;i<60;i++){dummy.position.set(-13.8+rnd()*7.4,.0,15.05+rnd()*.4);dummy.scale.set(1.1,1.2+rnd(),1.1);dummy.updateMatrix();whiteFlowers.setMatrixAt(i,dummy.matrix);}
  flowers.castShadow=whiteFlowers.castShadow=true;
  site.add(flowers,whiteFlowers);
  // Muro da frente em pedra, com portão automático e portão pedonal
  wallZ(site,20,-11,16,-.12,1.6,.26,mat.stoneWall,[[-5.8,-1,-.12,1.48],[1.2,2.4,-.12,1.48]]);
  BB(site,19.86,20.14,1.48,1.54,-11,-5.8,mat.frame);BB(site,19.86,20.14,1.48,1.54,-1,1.2,mat.frame);BB(site,19.86,20.14,1.48,1.54,2.4,16,mat.frame);
  for(const z of [-5.95,-.85,1.05,2.55])BB(site,19.78,20.22,-.12,1.75,z-.15,z+.15,mat.render);
  BB(site,20.22,20.28,.95,1.3,2.47,2.63,mat.frame);
  BB(site,20.22,20.27,1.25,1.45,2.6,2.72,mat.black);
  const bellLED=glow(0x6fb8ff);
  BB(site,20.27,20.28,1.29,1.31,2.62,2.7,bellLED);
  BB(site,19.6,19.9,-.13,-.1,-10.6,-1,mat.frame);
  const gateMat=M(0x2f3337,{metalness:.45,roughness:.45});
  const gate=grp(site,19.75,-.1,-1,0,true);
  for(let y=.08;y<1.45;y+=.15)BB(gate,-.03,.03,y,y+.11,-4.8,0,gateMat);
  BB(gate,-.04,.04,0,1.5,-4.8,-4.72,gateMat);BB(gate,-.04,.04,0,1.5,-.08,0,gateMat);
  const pedGate=grp(site,19.9,-.1,1.2,0,true);
  for(let y=.08;y<1.45;y+=.15)BB(pedGate,-.03,.03,y,y+.11,0,1.2,gateMat);
  BB(pedGate,-.04,.04,0,1.5,0,.06,gateMat);BB(pedGate,-.04,.04,0,1.5,1.14,1.2,gateMat);
  // Sebes e árvores
  RB(site,34,1.6,.9,3,-.12,-10.75,mat.hedge,.3);
  RB(site,.9,1.6,26.1,-13.55,-.12,2.55,mat.hedge,.3);
  RB(site,34,1.6,.9,3,-.12,15.95,mat.hedge,.3);
  for(const x of [-12,-8.6,-5.2,-1.8,1.6,5])cypress(site,x,-9.7,5+rnd()*1.2);
  const gardenTrees=[[12,9.5,1.15],[16.6,5.2,.95],[-10.4,12.2,1.05],[14.3,-8.3,1],[-11,-5.5,.95],[9.4,13.6,.85]];
  for(const [x,z,s] of gardenTrees)olive(site,x,z,s);
  for(const [x,z,s] of [[8.7,4.6,.5],[-8.6,-6.6,.55],[8.7,-6.5,.45],[-8.7,7.3,.5],[18.9,-9.8,.6],[-13,-9.6,.6]])S(site,s,x,s*.6-.12,z,mat.leaf,1.2,.85,1.2);
  // Rua com passeio em calçada portuguesa
  BB(site,20.13,22.2,-.13,-.03,-12.6,17.6,mat.calcada);
  BB(site,22.2,22.38,-.13,-.01,-12.6,17.6,mat.coping);
  BB(site,22.38,28.2,-.14,-.11,-12.6,17.6,mat.asphalt);
  for(let z=-12;z<17;z+=3.2)BB(site,25.2,25.34,-.11,-.105,z,z+1.6,mat.white);
  BB(site,22.9,28,-.11,-.105,-6.6,-6.3,mat.white);
  car(site,24.1,-.11,9.5,Math.PI/2,0xb8b2a8);
  const streetLamp=glow(0xffd9a3),streetGlows=[];
  for(const z of [-8,10.5]){
    C(site,.07,4.2,21.9,-.03,z,mat.frame,10);
    BB(site,21.3,21.95,4.1,4.2,z-.12,z+.12,mat.frame);
    BB(site,21.35,21.75,4.06,4.1,z-.08,z+.08,streetLamp);
    streetGlows.push(sprite(site,21.55,3.95,z,1.6,0xffd9a3),wash(site,19.6,23.6,z-2,z+2,-.02,0xffd9a3));
  }

  // ---------- Rés-do-chão ----------
  const W=3,TH=.3,PT=.12;
  BB(L0,-8.15,8.15,-.16,-.04,-6.15,4.15,mat.slab);
  for(const [id,r] of Object.entries(layout)){
    if(r.level==='ext')continue;
    const y=r.level?F1:0,parent=r.level?L1:L0;
    BB(parent,r.x0,r.x1,y-.04,y,r.z0,r.z1,floorMat[r.floor]);
    pickPlane(parent,r.x0,r.x1,r.z0,r.z1,y+.04,{room:id,level:r.level});
  }
  wallX(L0,4,-8.15,8.15,0,W,TH,mat.render,[[-7.7,2.7,0,2.75],[5.4,7.4,.9,2.5]]);
  wallX(L0,-6,-8.15,8.15,0,W,TH,mat.render,[[-7.2,-5.2,.9,2.5],[-2.9,-2.1,1.6,2.4],[.9,2.6,1.1,2.3],[4,7,2.05,2.6]]);
  wallZ(L0,-8,-5.85,3.85,0,W,TH,mat.render,[[-4.6,-2.4,.6,2.5],[2.9,3.7,0,2.75]]);
  wallZ(L0,8,-5.85,3.85,0,W,TH,mat.render,[[-5.4,-1.2,0,2.6],[1,2.2,0,2.6],[2.35,3.4,0,2.6]]);
  glazeX(L0,4,-7.7,2.7,0,2.75,G('sala'),5);
  glazeX(L0,4,5.4,7.4,.9,2.5,G('entrada'),2);
  glazeX(L0,-6,-7.2,-5.2,.9,2.5,G('escritorio'),2);
  glazeX(L0,-6,-2.9,-2.1,1.6,2.4,G('tecnica'),1);
  glazeX(L0,-6,.9,2.6,1.1,2.3,G('cozinha'),2);
  glazeX(L0,-6,4,7,2.05,2.6,G('garagem'),3);
  glazeZ(L0,-8,-4.6,-2.4,.6,2.5,G('escritorio'),2);
  glazeZ(L0,-8,2.9,3.7,0,2.75,G('sala'),1);
  glazeZ(L0,8,2.35,3.4,0,2.6,G('entrada'),1);
  // Revestimento em pedra na garagem
  BB(L0,8.15,8.21,0,3,-6.21,-5.4,mat.stoneWall);BB(L0,8.15,8.21,2.6,3,-5.4,-1.2,mat.stoneWall);BB(L0,8.15,8.21,0,3,-1.2,-.4,mat.stoneWall);
  BB(L0,3,8.21,0,2.05,-6.21,-6.15,mat.stoneWall);BB(L0,3,4,2.05,3,-6.21,-6.15,mat.stoneWall);BB(L0,7,8.21,2.05,3,-6.21,-6.15,mat.stoneWall);BB(L0,4,7,2.6,3,-6.21,-6.15,mat.stoneWall);
  // Alpendre da porta
  BB(L0,8.15,9.75,2.78,2.95,.35,3.65,mat.render);
  BB(L0,8.15,9.77,2.74,2.78,.33,3.67,mat.frame);
  // Divisórias interiores
  wallX(L0,-1,-7.85,3,0,W,PT,mat.inner,[[-5.6,-4.7,0,2.2],[-2.9,-2,0,2.2],[-.8,2.8,0,2.6]]);
  wallZ(L0,-4,-5.85,-1,0,W,PT,mat.inner);
  wallZ(L0,-1,-5.85,-1,0,W,PT,mat.inner);
  wallZ(L0,3,-5.85,3.85,0,W,PT,mat.inner,[[-2.4,-1.5,0,2.2],[3.1,3.85,0,2.2]]);
  wallX(L0,-.5,3.06,7.85,0,W,PT,mat.inner,[[5.2,6.1,0,2.2]]);

  // Sala
  BB(L0,-7.3,-4.6,0,.015,.2,3.2,mat.rug);
  BB(L0,-7.85,-7.8,0,2.8,.1,2.9,mat.walnut);
  BB(L0,-7.8,-7.35,.25,.62,.3,2.7,mat.walnut);
  const screenCanvas=document.createElement('canvas');screenCanvas.width=256;screenCanvas.height=144;
  const screenContext=screenCanvas.getContext('2d');
  const screenTexture=new THREE.CanvasTexture(screenCanvas);screenTexture.colorSpace=THREE.SRGBColorSpace;
  const tvMat=new THREE.MeshStandardMaterial({color:0x0d1115,roughness:.22,metalness:.2,emissive:0xffffff,emissiveIntensity:0,emissiveMap:screenTexture});
  const rgbMat=glow(0x9875ff);
  BB(L0,-7.8,-7.79,.92,2.13,.52,2.48,rgbMat);
  BB(L0,-7.79,-7.74,.98,2.07,.58,2.42,mat.black);
  BB(L0,-7.74,-7.73,1.01,2.04,.61,2.39,tvMat);
  BB(L0,-7.8,-7.36,.235,.25,.32,2.68,rgbMat);
  RB(L0,1.0,.42,3,-4.55,0,1.7,mat.fabric,.08);
  RB(L0,.22,.82,3,-4,0,1.7,mat.fabric,.06);
  RB(L0,1.0,.6,.2,-4.55,0,.1,mat.fabric,.06);
  RB(L0,1.4,.42,.9,-5.75,0,2.75,mat.fabric,.08);
  for(const z of [.75,1.7,2.65])RB(L0,.85,.14,.92,-4.6,.42,z,mat.beige,.07);
  RB(L0,1.3,.14,.82,-5.75,.42,2.75,mat.beige,.07);
  for(const z of [.75,1.7,2.65])RB(L0,.18,.45,.88,-4.18,.42,z,mat.beige,.07);
  RB(L0,.4,.36,.14,-4.35,.56,.5,mat.sage,.06).rotation.y=.3;
  C(L0,.55,.04,-6.05,.34,1.35,mat.marble,32);C(L0,.42,.34,-6.05,0,1.35,mat.walnut,32);
  const audioSalaMat=glow(0x7fd4ff);
  for(const z of [-.05,3.05]){C(L0,.12,1.05,-7.55,0,z,mat.charcoal,16);C(L0,.125,.03,-7.55,1.05,z,audioSalaMat,16);}
  BB(L0,-.35,1.95,.72,.77,1.05,1.95,mat.walnut);
  for(const x of [-.25,1.85])BB(L0,x-.04,x+.04,0,.72,1.1,1.9,mat.walnut);
  for(const x of [.05,.8,1.55]){chair(L0,x,0,.75,0);chair(L0,x,0,2.25,Math.PI);}
  const salaLamp=glow();
  C(L0,.006,.75,.15,1.95,1.5,mat.black,4);C(L0,.006,.75,1.45,1.95,1.5,mat.black,4);
  BB(L0,-.1,1.7,1.88,1.95,1.42,1.58,mat.black);BB(L0,-.08,1.68,1.875,1.88,1.44,1.56,salaLamp);
  // candeeiro de pé em arco junto ao sofá
  C(L0,.18,.04,-3.7,0,.0,mat.marble,18);C(L0,.018,1.9,-3.7,.04,0,mat.metal,8);
  const arc=C(L0,.018,1.4,-4.25,1.55,.0,mat.metal,8);arc.rotation.z=1.0;
  C(L0,.24,.22,-4.85,1.6,0,salaLamp,18,.12);
  BB(L0,2.5,2.94,0,.8,.3,2.6,mat.walnut);
  plant(L0,-7.4,0,3.45,1.3);plant(L0,2.45,0,3.45,1);
  const acSala=glow(0x72bfff);
  BB(L0,-6.7,-5.7,2.42,2.72,-.94,-.72,mat.white);BB(L0,-6.6,-5.8,2.44,2.47,-.73,-.71,acSala);
  // Cozinha
  BB(L0,-.85,2.25,0,.86,-5.85,-5.25,mat.cabinet);
  BB(L0,-.87,2.27,.86,.9,-5.87,-5.22,mat.marble);
  BB(L0,-.85,.75,1.5,2.4,-5.85,-5.5,mat.cabinet);
  BB(L0,-.35,.35,1.36,1.5,-5.85,-5.38,mat.metal);
  const hoodMat=glow(0xfff1d6);BB(L0,-.3,.3,1.355,1.36,-5.6,-5.45,hoodMat);
  const benchMat=glow(0xffd9a3);BB(L0,-.82,.72,1.48,1.5,-5.55,-5.5,benchMat);
  BB(L0,-.35,.35,.9,.905,-5.75,-5.35,mat.black);
  BB(L0,1.4,2.05,.885,.905,-5.75,-5.35,mat.metal);
  C(L0,.02,.35,1.72,.9,-5.75,mat.metal,8);
  BB(L0,2.3,2.94,0,2.45,-5.85,-3.35,mat.cabinet);
  BB(L0,2.29,2.3,.95,1.6,-5.6,-4.9,mat.black);BB(L0,2.29,2.3,1.65,2.1,-5.6,-4.9,mat.black);
  BB(L0,-.2,2.2,0,.88,-3.5,-2.6,mat.white);
  BB(L0,-.24,2.24,.88,.94,-3.54,-2.56,mat.marble);
  BB(L0,-.24,-.18,0,.88,-3.54,-2.56,mat.marble);BB(L0,2.18,2.24,0,.88,-3.54,-2.56,mat.marble);
  for(const x of [.25,1,1.75]){C(L0,.2,.05,x,.68,-2.2,mat.walnut,16);C(L0,.025,.68,x,0,-2.2,mat.black,8);C(L0,.17,.02,x,0,-2.2,mat.black,16);}
  const kitchenLamp=glow();
  for(const x of [.4,1.6]){C(L0,.005,.75,x,2.25,-3.05,mat.black,4);C(L0,.2,.26,x,2.0,-3.05,mat.black,18,.05);C(L0,.17,.01,x,1.995,-3.05,kitchenLamp,18);}
  const smokeLED=glow(0xff5a4a);
  C(L0,.08,.035,1,2.9,-4.2,mat.white,16);C(L0,.02,.01,1,2.895,-4.2,smokeLED,8);
  // Escritório
  BB(L0,-7.75,-6.95,.72,.76,-4.5,-2.5,mat.walnut);
  BB(L0,-7.75,-6.95,0,.72,-4.5,-4.45,mat.walnut);BB(L0,-7.75,-6.95,0,.72,-2.55,-2.5,mat.walnut);
  BB(L0,-7.56,-7.5,.76,1.0,-3.55,-3.45,mat.black);
  BB(L0,-7.58,-7.52,.98,1.5,-3.95,-3.05,mat.black);
  const monitorMat=glow(0x8cc7ff);BB(L0,-7.52,-7.51,1.01,1.47,-3.92,-3.08,monitorMat);
  const officeChair=grp(L0,-6.4,0,-3.5,Math.PI/2);
  C(officeChair,.3,.05,0,0,0,mat.black,5);C(officeChair,.03,.42,0,.05,0,mat.metal,8);
  RB(officeChair,.52,.08,.5,0,.47,0,mat.charcoal,.08);RB(officeChair,.48,.6,.06,0,.55,-.24,mat.charcoal,.05);
  BB(L0,-7.6,-5,0,2.1,-5.85,-5.5,mat.walnut);
  for(const y of [.45,.95,1.45])for(let x=-7.5;x<-5.1;x+=.07+rnd()*.05){
    const h=.26+rnd()*.12;BB(L0,x,x+.05,y,y+h,-5.82,-5.58,M([0x8e6a4c,0x5c6e80,0xc0a77a,0x7a4a3d,0xe8e1d2][(rnd()*5)|0]));
  }
  for(const y of [.43,.93,1.43,1.93])BB(L0,-7.6,-5,y,y+.02,-5.85,-5.5,mat.walnut);
  BB(L0,-7.2,-5.2,0,.015,-4.6,-2.2,mat.rugBlue);
  RB(L0,.85,.42,.85,-5,0,-1.85,mat.sage,.12);RB(L0,.85,.5,.18,-5,.4,-2.2,mat.sage,.06);
  const deskLamp=glow();
  C(L0,.08,.02,-7.55,.76,-4.25,mat.black,12);C(L0,.012,.4,-7.55,.78,-4.25,mat.black,6);C(L0,.11,.12,-7.48,1.12,-4.18,deskLamp,14,.05);
  const plugLED=glow(0x5dd39e);BB(L0,-7.86,-7.84,.3,.38,-2.35,-2.25,mat.white);BB(L0,-7.84,-7.835,.33,.35,-2.32,-2.28,plugLED);
  const officeLamp=glow();
  C(L0,.005,.4,-6,2.6,-3.5,mat.black,4);C(L0,.38,.06,-6,2.55,-3.5,mat.white,28);C(L0,.36,.005,-6,2.545,-3.5,officeLamp,28);
  plant(L0,-4.5,0,-5.5,.9);
  // Lavandaria e área técnica
  for(const x of [-3.55,-2.9]){
    BB(L0,x-.3,x+.3,0,.86,-5.85,-5.25,mat.white);
    const d=C(L0,.2,.02,x,.42,-5.24,mat.frame,24);d.rotation.x=Math.PI/2;d.position.y=.45;
  }
  for(const y of [1.55,2.05])BB(L0,-3.85,-2.6,y,y+.03,-5.85,-5.55,mat.wood);
  C(L0,.3,1.8,-1.5,0,-5.45,mat.white,28);S(L0,.3,-1.5,1.8,-5.45,mat.white,1,.35,1);
  const heaterLED=glow(0xffb142);BB(L0,-1.56,-1.44,1.45,1.5,-5.16,-5.14,heaterLED);
  const batteryLEDs=[];
  for(const z of [-4,-3.25]){
    BB(L0,-1.3,-1.06,.1,1.3,z-.3,z+.3,mat.white);
    for(let i=0;i<4;i++){const m=glow(0x5df09d);BB(L0,-1.31,-1.3,.5+i*.12,.58+i*.12,z-.05,z+.05,m);batteryLEDs.push({m,i});}
  }
  BB(L0,-3.94,-3.76,1,1.6,-3.8,-3.3,mat.white);
  const inverterLED=glow(0x64ffbc);BB(L0,-3.76,-3.75,1.45,1.48,-3.65,-3.45,inverterLED);
  BB(L0,-3.94,-3.84,.9,1.9,-2.6,-1.9,mat.white);BB(L0,-3.84,-3.83,1.38,1.42,-2.3,-2.2,mat.frame);
  C(L0,.035,1.3,-2.3,0,-5.8,mat.metal,10);
  const valveBody=C(L0,.07,.2,-2.3,.55,-5.8,mat.brass,12);valveBody.rotation.z=Math.PI/2;valveBody.position.y=.65;
  const valveHandle=grp(L0,-2.3,.72,-5.7,0,true);
  const valveMat=M(0x3fbf7f,{emissive:0x3fbf7f,emissiveIntensity:.25});
  BB(valveHandle,-.22,.02,-.02,.02,-.02,.02,valveMat);
  C(L0,.05,.02,-2,0,-4.9,mat.white,12);
  const floodLED=glow(0x6fb8ff);C(L0,.015,.005,-2,.02,-4.9,floodLED,6);
  const puddle=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshPhysicalMaterial({color:0x8fc9e8,transparent:true,opacity:.55,roughness:.02,depthWrite:false}));
  puddle.rotation.x=-Math.PI/2;puddle.position.set(-2.4,.012,-4.2);puddle.scale.setScalar(.01);puddle.userData.dynamic=true;L0.add(puddle);
  const tecLamp=glow(0xf5f7ff);BB(L0,-3.2,-1.8,2.82,2.88,-3.55,-3.4,mat.white);BB(L0,-3.18,-1.82,2.815,2.82,-3.53,-3.42,tecLamp);
  // Garagem
  car(L0,5.75,0,-3.25,0,0x46525e);
  BB(L0,3.06,3.24,.9,1.42,-3.55,-3.05,mat.white);
  const chargeLED=glow(0x4aa8ff);BB(L0,3.24,3.25,1.18,1.3,-3.42,-3.18,chargeLED);
  const cable=new THREE.CatmullRomCurve3([[3.25,1,-3.3],[3.35,.35,-3.2],[3.5,.15,-2.8],[3.6,.55,-2.6],[3.48,.82,-2.55]].map(p=>new THREE.Vector3(...p)));
  add(L0,new THREE.Mesh(new THREE.TubeGeometry(cable,24,.025,6,false),mat.black));
  for(const x of [4.2,6.8])BB(L0,x-.03,x+.03,0,1.9,-5.85,-5.45,mat.metal);
  for(const y of [.4,1,1.6])BB(L0,4.15,6.85,y,y+.03,-5.85,-5.45,mat.metal);
  for(const [x,y,c] of [[4.5,1.03,0x2e6fa8],[5.1,1.03,0xc9572e],[5.8,.43,0x7a7f84],[6.3,1.63,0x3c8a5d]])BB(L0,x-.2,x+.2,y,y+.32,-5.8,-5.5,M(c));
  const garageLamp=glow(0xf2f6ff);BB(L0,4.3,7,2.82,2.88,-3.3,-3.18,mat.white);BB(L0,4.32,6.98,2.815,2.82,-3.28,-3.2,garageLamp);
  const garageDoor=grp(L0,8.12,2.6,-3.3,0,true);
  BB(garageDoor,-.03,.03,-2.6,0,-2.1,2.1,M(0x3a3f44,{metalness:.35,roughness:.45}));
  for(let y=-2.45;y<0;y+=.52)BB(garageDoor,.03,.035,y,y+.02,-2.08,2.08,mat.black);
  // Entrada e escada
  const rise=F1/16,run=3.4/16;
  for(let i=0;i<16;i++)BB(L0,3.15,4.35,(i+1)*rise-.06,(i+1)*rise,3-(i+1)*run,3-i*run,mat.oak);
  const stairGlass=new THREE.Mesh(boxGeo(.02,.95,Math.hypot(3.4,F1)),mat.glassRail);
  stairGlass.position.set(4.38,F1/2+.55,1.3);stairGlass.rotation.x=Math.atan2(F1,3.4);
  L0.add(stairGlass);
  BB(L0,5.2,6.8,.8,.84,-.42,-.12,mat.walnut);BB(L0,5.25,5.3,0,.8,-.4,-.14,mat.walnut);BB(L0,6.7,6.75,0,.8,-.4,-.14,mat.walnut);
  const mirror=C(L0,.45,.02,6,1.15,-.43,mat.mirror,32);mirror.rotation.x=Math.PI/2;mirror.position.y=1.6;
  BB(L0,6.6,7.75,0,.45,3.45,3.82,mat.oak);
  BB(L0,5,7.5,0,.015,.7,2.9,mat.rug);
  plant(L0,7.45,0,-.05,1);
  const entryLamp=glow();
  C(L0,.005,.6,6,2.4,1.7,mat.black,4);S(L0,.28,6,2.2,1.7,entryLamp,1,1,1,2);
  const keypadLED=glow(0x5df09d);BB(L0,7.82,7.85,1.2,1.42,.2,.4,mat.white);BB(L0,7.815,7.82,1.36,1.39,.27,.33,keypadLED);
  const door=grp(L0,8.02,0,1,0,true);
  BB(door,-.04,.04,0,2.58,0,1.2,M(0x5b3e2b,{map:T.planks,roughness:.6}));
  BB(door,.04,.07,.9,1.5,.95,1,mat.metal);
  const lockLED=glow(0xff6a5a);BB(door,.04,.05,1.2,1.24,.97,1.0,lockLED);
  const siren=glow(0xff3b30);
  BB(L0,8.15,8.33,2.25,2.65,3.3,3.7,mat.white);BB(L0,8.33,8.35,2.35,2.55,3.4,3.6,siren);

  // ---------- 1.º andar ----------
  BB(L1,-8.15,3,3,F1-.04,-6.15,4.15,mat.slab);
  BB(L1,3,8.15,3,F1-.04,-6.15,-.4,mat.slab);
  BB(L1,3,8.15,3,F1-.04,3,4.15,mat.slab);
  BB(L1,4.5,8.15,3,F1-.04,-.4,3,mat.slab);
  BB(L1,-8.15,-2,3,F1-.04,4.15,5.6,mat.slab);
  BB(L1,-4,0,F1-.04,F1,-6,-1.5,mat.oak);
  BB(L1,0,4.5,F1-.04,F1,-6,-1.5,mat.oak);
  BB(L1,3,4.5,F1-.04,F1,-1.5,-.4,mat.oak);
  BB(L1,3,4.5,F1-.04,F1,3,4,mat.oak);
  BB(L1,4.65,8.1,F1-.04,F1,-6.1,4.1,mat.deck);
  BB(L1,-8.1,-2.05,F1-.04,F1,4.15,5.55,mat.deck);
  wallX(L1,4,-8.15,4.65,F1,3,TH,mat.render,[[-7.6,-2.4,F1,F1+2.75],[-1.4,2.4,F1+.8,F1+2.7],[3.2,4.3,F1+.35,F1+2.7]]);
  wallX(L1,-6,-8.15,4.65,F1,3,TH,mat.render,[[-7.2,-5.4,F1+1.75,F1+2.55],[1.2,3.6,F1+.85,F1+2.65]]);
  wallZ(L1,-8,-5.85,3.85,F1,3,TH,mat.render,[[-4.2,-3.2,F1+1.65,F1+2.55],[.2,3.2,F1+.75,F1+2.65]]);
  wallZ(L1,4.5,-5.85,3.85,F1,3,TH,mat.slats,[[-4.6,-2.2,F1,F1+2.65],[.5,2.8,F1,F1+2.7]]);
  glazeX(L1,4,-7.6,-2.4,F1,F1+2.75,G('suite'),3);
  glazeX(L1,4,-1.4,2.4,F1+.8,F1+2.7,G('quarto'),2);
  glazeX(L1,4,3.2,4.3,F1+.35,F1+2.7,G('entrada'),1);
  glazeX(L1,-6,-7.2,-5.4,F1+1.75,F1+2.55,G('banho'),1);
  glazeX(L1,-6,1.2,3.6,F1+.85,F1+2.65,G('corredor'),2);
  glazeZ(L1,-8,-4.2,-3.2,F1+1.65,F1+2.55,G('banho'),1);
  glazeZ(L1,-8,.2,3.2,F1+.75,F1+2.65,G('suite'),2);
  glazeZ(L1,4.5,-4.6,-2.2,F1,F1+2.65,G('corredor'),2);
  glazeZ(L1,4.5,.5,2.8,F1,F1+2.7,G('entrada'),2);
  wallX(L1,-1.5,-7.85,3,F1,3,PT,mat.inner,[[-3.6,-2.7,F1,F1+2.2],[.6,1.5,F1,F1+2.2]]);
  wallZ(L1,-2,-1.5,3.85,F1,3,PT,mat.inner);
  wallZ(L1,-4,-5.85,-1.5,F1,3,PT,mat.inner,[[-2.9,-2.1,F1,F1+2.2]]);
  wallZ(L1,0,-5.85,-1.5,F1,3,PT,mat.inner,[[-2.5,-1.7,F1,F1+2.2]]);
  wallZ(L1,3,-1.5,3.85,F1,3,PT,mat.inner);
  rail(L1,3.05,4.35,-.42,-.38,F1);
  rail(L1,4.65,8.1,4.08,4.12,F1);rail(L1,8.08,8.12,-6.1,4.1,F1);rail(L1,4.65,8.1,-6.12,-6.08,F1);
  rail(L1,-8.1,-2.05,5.53,5.57,F1);rail(L1,-8.12,-8.08,4.15,5.55,F1);rail(L1,-2.07,-2.03,4.15,5.55,F1);
  // Suite
  const y1=F1;
  BB(L1,-6.6,-3.4,y1,y1+.015,-1.1,2.1,mat.rug);
  RB(L1,2.1,.32,2.25,-5,y1,-.25,mat.walnut,.05);
  RB(L1,2.4,1.15,.12,-5,y1,-1.38,mat.beige,.04);
  RB(L1,1.95,.25,2.1,-5,y1+.32,-.22,mat.linen,.08);
  RB(L1,2.0,.06,1.35,-5,y1+.55,.2,mat.sage,.06);
  for(const x of [-5.45,-4.55])RB(L1,.72,.16,.4,x,y1+.57,-1.05,mat.white,.08);
  const readLamp=glow();
  for(const x of [-6.3,-3.7]){
    BB(L1,x-.25,x+.25,y1,y1+.5,-1.4,-.95,mat.walnut);
    C(L1,.06,.25,x,y1+.5,-1.2,mat.brass,10);C(L1,.15,.22,x,y1+.75,-1.2,readLamp,16,.11);
  }
  RB(L1,1.6,.42,.45,-5,y1,1.3,mat.beige,.08);
  RB(L1,.85,.42,.85,-3.05,y1,3.0,mat.sage,.12);RB(L1,.85,.5,.18,-3.05,y1+.4,3.35,mat.sage,.06);
  BB(L1,-7.85,-7.63,y1+2.4,y1+2.7,.7,1.7,mat.white);
  const acSuite=glow(0x72bfff);BB(L1,-7.63,-7.61,y1+2.42,y1+2.45,.8,1.6,acSuite);
  const suiteLamp=glow();C(L1,.45,.05,-5,y1+2.7,1,mat.white,30);C(L1,.42,.005,-5,y1+2.695,1,suiteLamp,30);
  const curtainL=grp(L1,-7.55,y1,3.72,0,true),curtainR=grp(L1,-2.45,y1,3.72,0,true);
  BB(curtainL,0,2.6,.05,2.72,-.03,.03,mat.curtain);BB(curtainR,-2.6,0,.05,2.72,-.03,.03,mat.curtain);
  BB(L1,-7.6,-2.4,y1+2.72,y1+2.76,3.68,3.76,mat.frame);
  for(const x of [-6.6,-5.4])chair(L1,x,y1,4.85,0,mat.frame,mat.linen);
  C(L1,.3,.5,-6,y1,4.95,mat.frame,16);
  // Quarto
  BB(L1,1.9,2.95,y1,y1+.3,-1.35,.75,mat.white);
  RB(L1,.98,.22,2,2.42,y1+.3,-.3,mat.linen,.07);
  RB(L1,1,.06,1.3,2.42,y1+.52,.05,M(0x86a9c9),.05);
  RB(L1,.6,.14,.35,2.42,y1+.52,-1.05,mat.white,.07);
  RB(L1,1.1,.8,.08,2.42,y1,-1.42,M(0xe5c9a2),.04);
  BB(L1,-1.85,.45,y1,y1+2.3,-1.44,-.85,mat.white);
  for(const x of [-.75,.35])BB(L1,x-.01,x+.01,y1+.9,y1+1.4,-.85,-.83,mat.walnut);
  BB(L1,-1.94,-1.34,y1+.72,y1+.76,1,2.4,mat.oak);BB(L1,-1.94,-1.34,y1,y1+.72,1,1.04,mat.oak);BB(L1,-1.94,-1.34,y1,y1+.72,2.36,2.4,mat.oak);
  chair(L1,-1.05,y1,1.7,-Math.PI/2,mat.white,M(0x86a9c9));
  C(L1,1.1,.012,.6,y1,1.7,M(0xf0d9b5),40);
  S(L1,.42,-.7,y1+.3,2.9,M(0xf2c14e),1.1,.7,1.1,2);
  BB(L1,1.2,1.9,y1,y1+.45,3.3,3.75,M(0x8fc1a9));
  const nightLamp=glow(0xffb15a);
  C(L1,.06,.12,1.65,y1,.95,mat.white,10);S(L1,.13,1.65,y1+.15,.95,nightLamp,1,.7,1,2);
  BB(L1,-1.2,-.2,y1+2.45,y1+2.75,-1.44,-1.22,mat.white);
  const acQuarto=glow(0x72bfff);BB(L1,-1.1,-.3,y1+2.47,y1+2.5,-1.23,-1.21,acQuarto);
  const quartoLamp=glow();S(L1,.35,.5,y1+2.55,1.2,quartoLamp,1,.55,1,2);
  // Casa de banho
  RB(L1,1.75,.55,.85,-6.6,y1,-4.7,mat.white,.38);
  RB(L1,1.55,.02,.65,-6.6,y1+.48,-4.7,M(0xbfe1ea,{roughness:.05}),.3);
  BB(L1,-5.3,-4.15,y1,y1+.03,-5.85,-4.6,M(0x9c9a95));
  BB(L1,-5.32,-5.29,y1,y1+2.1,-5.85,-4.6,mat.glassRail);
  C(L1,.15,.02,-4.7,y1+2.2,-5.2,mat.metal,16);
  BB(L1,-7.85,-7.35,y1+.45,y1+.85,-3.6,-1.8,mat.walnut);
  for(const z of [-3.2,-2.2])RB(L1,.4,.12,.32,-7.6,y1+.85,z,mat.white,.12);
  const bathLamp=glow(0xfff1d6);
  BB(L1,-7.87,-7.86,y1+1.05,y1+2.05,-3.55,-1.85,bathLamp);
  BB(L1,-7.86,-7.84,y1+1.1,y1+2,-3.5,-1.9,mat.mirror);
  RB(L1,.38,.4,.55,-5,y1+.15,-1.85,mat.white,.15);
  const towelMat=M(0xdcdcdc,{metalness:.6,roughness:.3,emissive:0xff6a2a,emissiveIntensity:0});
  for(const z of [-4.4,-3.8])BB(L1,-4.1,-4.07,y1+.3,y1+1.55,z-.015,z+.015,towelMat);
  for(let y=.4;y<1.5;y+=.18)BB(L1,-4.12,-4.08,y1+y,y1+y+.03,-4.4,-3.8,towelMat);
  const heatFloor=new THREE.Mesh(new THREE.PlaneGeometry(3.8,4.3),new THREE.MeshBasicMaterial({map:T.heat,color:0xff7a3d,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  T.heat.repeat.set(2,2);
  heatFloor.rotation.x=-Math.PI/2;heatFloor.position.set(-6,y1+.01,-3.75);heatFloor.userData.dynamic=true;L1.add(heatFloor);
  const banhoLamp=glow();C(L1,.3,.04,-6,y1+2.72,-3.8,mat.white,24);C(L1,.28,.005,-6,y1+2.715,-3.8,banhoLamp,24);
  plant(L1,-4.5,y1,-5.5,.7);
  // Closet e corredor
  BB(L1,-3.9,-.1,y1,y1+2.4,-5.85,-5.25,mat.walnut);
  BB(L1,-2.6,-1.4,y1,y1+.9,-4,-3.2,mat.walnut);BB(L1,-2.62,-1.38,y1+.9,y1+.93,-4.02,-3.18,mat.marble);
  BB(L1,.4,4.1,y1,y1+.012,-4.15,-3.35,mat.rugBlue);
  BB(L1,1.2,2.8,y1+.75,y1+.8,-5.85,-5.5,mat.walnut);
  plant(L1,4.1,y1,-5.5,.9);
  // Terraço
  for(const z of [-.2,1.2]){const g=grp(L1,6.6,y1,z,Math.PI/2);BB(g,-.33,.33,.12,.28,-.9,.95,mat.white);BB(g,-.3,.3,.28,.38,-.85,.45,mat.linen);const back=grp(g,0,.3,.45);back.rotation.x=-.75;BB(back,-.3,.3,0,.08,0,.62,mat.linen);}
  for(const z of [-5.6,3.4]){BB(L1,7.2,7.95,y1,y1+.6,z-.35,z+.35,M(0x494d50));S(L1,.38,7.57,y1+.85,z,mat.leaf,1,1,1);}
  RB(L1,2.2,.4,.8,6.3,y1,-4.6,M(0x5f6468),.1);RB(L1,2.1,.14,.7,6.3,y1+.4,-4.6,mat.linen,.07);RB(L1,2.2,.45,.15,6.3,y1+.4,-4.95,M(0x5f6468),.05);
  C(L1,.35,.38,6.3,y1,-3.6,mat.wood,20);

  // ---------- Cobertura ----------
  BB(roof,-8.35,4.85,6.25,6.5,-6.35,5.75,mat.render);
  BB(roof,-8.15,4.65,6.5,6.52,-6.15,5.55,mat.gravel);
  BB(roof,-8.35,4.85,6.5,6.75,-6.35,-6.15,mat.render);BB(roof,-8.35,4.85,6.5,6.75,5.55,5.75,mat.render);
  BB(roof,-8.35,-8.15,6.5,6.75,-6.15,5.55,mat.render);BB(roof,4.65,4.85,6.5,6.75,-6.15,5.55,mat.render);
  BB(roof,-8.36,4.86,6.2,6.26,-6.36,5.76,mat.frame);
  const panelMat=M(0x1b2b3c,{metalness:.6,roughness:.22,emissive:0x2f7dd6,emissiveIntensity:0});
  const panelLines=M(0x8aa3b6,{metalness:.4,roughness:.5});
  for(const z of [-4.3,-1.5])for(let i=0;i<7;i++){
    const x=-7.3+i*1.1;
    const g=grp(roof,x,6.75,z);g.rotation.x=.26;
    BB(g,-.52,.52,0,.05,-.86,.86,panelMat);
    for(const dz of [-.43,0,.43])BB(g,-.52,.52,.05,.055,dz-.008,dz+.008,panelLines);
    BB(roof,x-.4,x+.4,6.52,6.78,z-.1,z+.1,mat.metal);
  }
  BB(roof,3.1,4.4,6.5,6.62,-.3,2.9,mat.frame);BB(roof,3.15,4.35,6.62,6.64,-.25,2.85,G('entrada'));
  for(const x of [1.2,2.4]){BB(roof,x,x+.9,6.52,7.15,-5.75,-5.35,mat.white);const f=C(roof,.22,.02,x+.45,6.83,-5.34,mat.frame,20);f.rotation.x=Math.PI/2;}

  // ---------- Iluminação ----------
  const fx=[];
  const lamps=[];
  function makePoint(x,y,z,dist,color){const l=new THREE.PointLight(color,0,dist,2);l.position.set(x,y,z);scene.add(l);return l;}
  function sprite(p,x,y,z,size,color=0xffd29a){
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
    s.position.set(x,y,z);s.scale.set(size,size,1);p.add(s);return s;
  }
  function wash(p,x0,x1,z0,z1,y,color=0xffc778){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshBasicMaterial({map:glowTex,color,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
    m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);m.userData.dynamic=true;p.add(m);return m;
  }
  function lamp(id,{level=0,point,fixtures=[],glows=[],washes=[],color=0xffd29a,power=1,glass,colorKey}){
    const entry={id,level,fixtures,glows,washes,power,glass,colorKey,v:0,color:new THREE.Color(color)};
    if(point)entry.point=makePoint(...point,color);
    lamps.push(entry);
    return entry;
  }
  const roomWash=(id,inset=.15)=>{const r=layout[id],y=r.level?F1:0;return wash(r.level?L1:L0,r.x0+inset,r.x1-inset,r.z0+inset,r.z1-inset,y+.02);};
  lamp('sala-luz',{point:[-2.5,2.6,1.6,10],fixtures:[salaLamp],glows:[sprite(L0,.8,1.85,1.5,1.4),sprite(L0,-4.85,1.7,0,1)],washes:[roomWash('sala'),wash(site,-7.8,2.6,4.1,7,.03)],glass:'sala'});
  lamp('rgb',{fixtures:[rgbMat],glows:[sprite(L0,-7.6,1.5,1.5,2.6,0x9875ff)],colorKey:'color'});
  lamp('cozinha-luz',{point:[1,2.5,-3.3,7],fixtures:[kitchenLamp],glows:[sprite(L0,.4,1.95,-3.05,.9),sprite(L0,1.6,1.95,-3.05,.9)],washes:[roomWash('cozinha')],glass:'cozinha'});
  lamp('bancada',{fixtures:[benchMat],glows:[sprite(L0,-.05,1.35,-5.4,1.6,0xffd9a3)]});
  lamp('office-luz',{point:[-6,2.5,-3.5,6],fixtures:[officeLamp],glows:[sprite(L0,-6,2.45,-3.5,1.2)],washes:[roomWash('escritorio')],glass:'escritorio'});
  lamp('secretaria',{fixtures:[deskLamp],glows:[sprite(L0,-7.45,1.08,-4.15,.8)]});
  lamp('tecnica-luz',{point:[-2.5,2.6,-3.5,5],fixtures:[tecLamp],glows:[sprite(L0,-2.5,2.75,-3.47,1.1,0xf5f7ff)],washes:[roomWash('tecnica')],glass:'tecnica',color:0xf3f4ff});
  lamp('garagem-luz',{point:[5.6,2.6,-3.2,7],fixtures:[garageLamp],glows:[sprite(L0,5.65,2.75,-3.24,1.4,0xf2f6ff)],washes:[roomWash('garagem')],glass:'garagem',color:0xf1f4ff});
  lamp('entrada-luz',{point:[6,2.3,1.7,6.5],fixtures:[entryLamp],glows:[sprite(L0,6,2.2,1.7,1.4),sprite(L0,8.9,2.6,2,1.2)],washes:[roomWash('entrada'),wash(site,8.2,9.6,.6,3.4,.0)],glass:'entrada'});
  lamp('suite-luz',{level:1,point:[-5,F1+2.5,1,8.5],fixtures:[suiteLamp],glows:[sprite(L1,-5,F1+2.62,1,1.4)],washes:[roomWash('suite')],glass:'suite'});
  lamp('leitura',{level:1,fixtures:[readLamp],glows:[sprite(L1,-6.3,F1+.86,-1.2,.9),sprite(L1,-3.7,F1+.86,-1.2,.9)]});
  lamp('quarto-luz',{level:1,point:[.5,F1+2.4,1.2,7],fixtures:[quartoLamp],glows:[sprite(L1,.5,F1+2.5,1.2,1.3)],washes:[roomWash('quarto')],glass:'quarto'});
  lamp('presenca-noite',{level:1,fixtures:[nightLamp],glows:[sprite(L1,1.65,F1+.18,.95,1,0xffb15a)],color:0xffb15a});
  lamp('banho-luz',{level:1,point:[-6,F1+2.5,-3.8,6],fixtures:[banhoLamp,bathLamp],glows:[sprite(L1,-6,F1+2.65,-3.8,1.2)],washes:[roomWash('banho')],glass:'banho'});
  // Jardim: balizadores, projetores nas oliveiras e luz geral
  const bollardMat=glow(0xffd49a),gardenGlows=[],gardenWashes=[];
  for(const x of [10,12.6,15.2,17.8]){C(site,.07,.6,x,-.12,.95,mat.frame,10);C(site,.075,.06,x,.46,.95,bollardMat,10);gardenGlows.push(sprite(site,x,.5,.95,.7));gardenWashes.push(wash(site,x-1,x+1,-.05,1.95,-.05));}
  for(const [x,z] of [[-7.9,7.8],[3.9,7.8],[-6.9,15.6],[6.9,15.6]]){C(site,.07,.6,x,-.12,z,mat.frame,10);C(site,.075,.06,x,.46,z,bollardMat,10);gardenGlows.push(sprite(site,x,.5,z,.7));gardenWashes.push(wash(site,x-1,x+1,z-1,z+1,-.05));}
  for(const [x,z] of gardenTrees){BB(site,x+.5,x+.7,-.12,.0,z-.1,z+.1,mat.frame);gardenGlows.push(sprite(site,x+.45,.3,z,.7));gardenWashes.push(wash(site,x-1.6,x+1.6,z-1.6,z+1.6,-.06));}
  lamp('exterior-luz',{point:[12,2.6,9.5,17],fixtures:[bollardMat],glows:gardenGlows,washes:gardenWashes,power:1.6});
  // Pérgula: fitas de luz entre os pilares
  const bulbMat=glow(0xffcf86),pergolaGlows=[];
  for(const z of [4.9,6.3])for(let i=0;i<=12;i++){
    const t=i/12,x=-7.7+t*4.4,y=2.5-Math.sin(t*Math.PI)*.35;
    S(site,.04,x,y,z,bulbMat,1,1,1,0);
    if(i%4===2)pergolaGlows.push(sprite(site,x,y,z,.8,0xffcf86));
  }
  lamp('pergola',{point:[-5.5,2.2,5.6,7],fixtures:[bulbMat],glows:pergolaGlows,washes:[wash(site,-7.8,-3.2,4.3,6.9,.03,0xffcf86)],color:0xffcf86});
  // Piscina
  const poolLampMat=glow(0x3fd0ff);
  for(const x of [-3,0,3]){const d=C(site,.12,.02,x,-.8,9.01,poolLampMat,16);d.rotation.x=Math.PI/2;d.position.y=-.75;}
  const poolWash=wash(site,-4.9,4.9,9.1,12.9,-.6,0x3fd0ff);
  lamp('piscina-luz',{point:[0,-.6,11,9],fixtures:[poolLampMat],washes:[poolWash],colorKey:'poolColor',color:0x3fd0ff,power:1.4});

  // ---------- Elementos dinâmicos ----------
  const blinds=[];
  function blind(p,axis,pos,a,b,top,h,id){
    const g=new THREE.Group();g.userData.dynamic=true;p.add(g);
    if(axis==='x'){g.position.set((a+b)/2,top,pos);B(g,b-a,h,.04,0,-h,0,mat.blind);BB(p,a-.05,b+.05,top,top+.22,pos-.1,pos+.12,mat.frame);}
    else{g.position.set(pos,top,(a+b)/2);B(g,.04,h,b-a,0,-h,0,mat.blind);BB(p,pos-.12,pos+.1,top,top+.22,a-.05,b+.05,mat.frame);}
    blinds.push({id,g});
  }
  for(let i=0;i<5;i++){const a=-7.7+i*2.08;blind(L0,'x',4.22,a+.02,a+2.06,2.75,2.75,'sala-estore');}
  blind(L0,'z',-8.22,-4.6,-2.4,2.5,1.9,'office-estore');
  blind(L1,'x',4.22,-7.6,-2.4,F1+2.75,2.75,'suite-estore');
  blind(L1,'x',4.22,-1.4,2.4,F1+2.7,1.9,'quarto-estore');

  // Partículas: rega, fumo e água
  function particles(count,color,size,opacity=.85,blending=THREE.NormalBlending){
    const positions=new Float32Array(count*3);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geo,new THREE.PointsMaterial({color,size,map:glowTex,transparent:true,opacity,depthWrite:false,blending}));
    points.frustumCulled=false;points.visible=false;scene.add(points);
    return {points,positions,geo};
  }
  const lawnHeads=[[11,11.5],[15,12.8],[13.6,6.6],[-10,8.8],[-10.2,13.8],[16.5,9.5]];
  const lawnDrops=particles(lawnHeads.length*46,0xc4ecff,.12);
  const bedHeads=[];for(let z=3.8;z<15;z+=1.4)bedHeads.push([19.05,z]);
  const bedDrops=particles(bedHeads.length*12,0xc4ecff,.08);
  const smoke=particles(60,0xb9bcc0,.9,.4);
  for(const [x,z] of lawnHeads)C(site,.05,.08,x,-.12,z,mat.frame,8);

  // Visitante ao portão
  const visitor=grp(site,21.4,-.03,1.8,-Math.PI/2,true);
  const jacket=M(0x2f5f86,{roughness:.8}),trousers=M(0x2a2d31,{roughness:.9}),skin=M(0xd7ac87,{roughness:.8});
  const legL=grp(visitor,-.1,.85,0),legR=grp(visitor,.1,.85,0);
  BB(legL,-.07,.07,-.85,0,-.08,.08,trousers);BB(legR,-.07,.07,-.85,0,-.08,.08,trousers);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.45,4,10),jacket);torso.position.y=1.2;torso.castShadow=true;visitor.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),skin);head.position.y=1.68;head.castShadow=true;visitor.add(head);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.135,16,8,0,Math.PI*2,0,Math.PI/2),M(0xd94f2a));cap.position.y=1.7;visitor.add(cap);
  const parcel=new THREE.Mesh(boxGeo(.42,.3,.32),M(0xb98b5e,{roughness:.9}));parcel.position.set(0,1.05,.3);parcel.castShadow=true;visitor.add(parcel);
  visitor.visible=false;
  const visitorPath=[[21.4,1.8],[19.9,1.8],[12,1.8],[8.6,1.7]].map(([x,z])=>new THREE.Vector3(x,-.03,z));

  // Fusão da geometria estática, para manter poucas chamadas de desenho.
  function mergeGeometries(items,uvScale){
    let vc=0,ic=0;
    for(const {g} of items){vc+=g.attributes.position.count;ic+=g.index?g.index.count:g.attributes.position.count;}
    const pos=new Float32Array(vc*3),nor=new Float32Array(vc*3),uv=new Float32Array(vc*2);
    const idx=vc>65535?new Uint32Array(ic):new Uint16Array(ic);
    const v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
    let vo=0,io=0;
    for(const {g,m} of items){
      nm.getNormalMatrix(m);
      const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;
      for(let i=0;i<P.count;i++){
        v.fromBufferAttribute(P,i).applyMatrix4(m);
        if(N)n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();else n.set(0,1,0);
        const o=(vo+i)*3;pos[o]=v.x;pos[o+1]=v.y;pos[o+2]=v.z;nor[o]=n.x;nor[o+1]=n.y;nor[o+2]=n.z;
        const t=(vo+i)*2;
        if(uvScale){
          const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
          if(ay>=ax&&ay>=az){uv[t]=v.x/uvScale;uv[t+1]=v.z/uvScale;}
          else if(ax>=az){uv[t]=v.z/uvScale;uv[t+1]=v.y/uvScale;}
          else{uv[t]=v.x/uvScale;uv[t+1]=v.y/uvScale;}
        }else if(U){uv[t]=U.getX(i);uv[t+1]=U.getY(i);}
      }
      if(g.index)for(let j=0;j<g.index.count;j++)idx[io+j]=g.index.getX(j)+vo;
      else for(let j=0;j<P.count;j++)idx[io+j]=vo+j;
      vo+=P.count;io+=g.index?g.index.count:P.count;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    geo.setIndex(new THREE.BufferAttribute(idx,1));
    geo.computeBoundingSphere();
    return geo;
  }
  function freeze(root){
    root.updateMatrixWorld(true);
    const inverse=root.matrixWorld.clone().invert();
    const buckets=new Map(),removed=[];
    (function walk(object){
      for(const child of object.children){
        if(child.userData.dynamic||child.userData.keep||child.isSprite||child.isPoints||child.isLight||child.isInstancedMesh)continue;
        if(child.isMesh){
          const key=child.material.uuid+(child.castShadow?':s':'');
          let bucket=buckets.get(key);
          if(!bucket){bucket={material:child.material,cast:child.castShadow,items:[]};buckets.set(key,bucket);}
          bucket.items.push({g:child.geometry,m:inverse.clone().multiply(child.matrixWorld)});
          removed.push(child);
        }else walk(child);
      }
    })(root);
    for(const child of removed)child.parent.remove(child);
    for(const bucket of buckets.values()){
      const mesh=new THREE.Mesh(mergeGeometries(bucket.items,bucket.material.userData.uvScale),bucket.material);
      mesh.castShadow=bucket.cast;mesh.receiveShadow=true;
      root.add(mesh);
    }
  }
  for(const group of [site,L0,L1,roof])freeze(group);
  loading.hidden=true;

  // ---------- Marcadores sobre a maquete ----------
  const deviceById=Object.fromEntries(devices.map(device=>[device.id,device]));
  const markerDefs=[
    ['sala',0,'device','sala-luz',[-2.6,2.25,1.6]],
    ['sala',0,'device','tv',[-7.45,2.4,1.5]],
    ['sala',0,'device','sala-estore',[-2.5,3.2,4.35]],
    ['cozinha',0,'device','cozinha-luz',[1,2.75,-3.05]],
    ['escritorio',0,'device','office-luz',[-6,2.9,-3.5]],
    ['tecnica',0,'device','tecnica-luz',[-2.5,2.95,-3.5]],
    ['garagem',0,'device','garagem-luz',[5.6,2.95,-3.2]],
    ['garagem',0,'device','carregador',[3.4,1.75,-3.3]],
    ['garagem','ext','device','portao',[8.55,3.15,-3.3]],
    ['entrada',0,'device','entrada-luz',[6,2.8,1.7]],
    ['entrada','ext','door',null,[8.7,1.9,1.6]],
    ['suite',1,'device','suite-luz',[-5,F1+2.9,1]],
    ['suite',1,'device','suite-cortinas',[-5,F1+2.2,3.55]],
    ['quarto',1,'device','quarto-luz',[.5,F1+2.95,1.2]],
    ['banho',1,'device','banho-luz',[-6,F1+2.95,-3.8]],
    ['banho',1,'device','toalheiro',[-4.35,F1+1.75,-4.1]],
    ['exterior','ext','device','exterior-luz',[12,3.6,9.5]],
    ['exterior','ext','device','rega',[14.2,1,12.2]],
    ['exterior','ext','device','portao-entrada',[20,2.3,-3.4]],
    ['exterior','ext','device','pergola-lamelas',[-6.4,3.35,5.6]],
    ['exterior','ext','device','pergola',[-4.4,3.35,5.6]],
    ['piscina','ext','device','piscina-luz',[-2.2,.7,11]],
    ['piscina','ext','device','cobertura',[2.2,.7,11]],
    ['exterior','ext','camera','jardim',[-8.35,3.35,4.4]],
    ['exterior','ext','camera','entrada',[20.4,2.1,2.7]],
    ['garagem','ext','camera','garagem',[8.45,3.5,-.6]],
  ];
  const markers=[];
  function addMarker(room,level,kind,id,position){
    const button=document.createElement('button');
    button.type='button';
    button.className='model-marker '+(kind==='room'?'room-label':kind+'-marker');
    button.dataset.room=room;
    if(kind==='room')button.textContent=rooms.find(item=>item.id===room)?.name||room;
    else if(kind==='door')button.innerHTML=icon('porta',16);
    else if(kind==='camera')button.innerHTML=icon('camera',16);
    else{
      button.innerHTML=icon(deviceById[id]?.icon||'luz',16);
      if(deviceById[id]?.icon==='luz')button.classList.add('light-marker');
    }
    button.addEventListener('click',event=>{
      event.stopPropagation();
      if(kind==='room')onRoom(room);
      else if(kind==='door')onDoor();
      else if(kind==='camera')onCamera(id);
      else onDevice(id);
    });
    labels.append(button);
    markers.push({button,room,level,kind,id,position:new THREE.Vector3(...position)});
  }
  // Os controlos entram primeiro, para que os nomes das divisões se desviem deles.
  for(const def of markerDefs)addMarker(...def);
  for(const room of rooms){
    const r=layout[room.id];
    if(!r)continue;
    const center=r.center||[(r.x0+r.x1)/2,r.level===1?F1:0,(r.z0+r.z1)/2];
    addMarker(room.id,r.level,'room',null,[center[0],center[1]+.15,center[2]+(r.level==='ext'?0:Math.min(1.4,(r.z1-r.z0)/2-.5))]);
  }

  // ---------- Câmara, pisos e foco ----------
  const target=new THREE.Vector3(...levelViews.all.target),desiredTarget=target.clone();
  const offset=new THREE.Vector3();
  const initialYaw=.55,initialPitch=.98;
  let yaw=initialYaw,pitch=initialPitch,desiredYaw=yaw,desiredPitch=pitch;
  let dist=levelViews.all.dist,desiredDist=dist;
  let level='all',focused=null,snapshot=null;
  let lift1=0,liftRoof=0;
  const title=document.querySelector('#house-title');
  const hint=document.querySelector('#house-hint');
  const levelButtons=[...document.querySelectorAll('[data-level]')];
  const levelKey=value=>value==='all'?'all':Number(value);
  function applyView(){
    if(focused){
      const r=layout[focused];
      if(r.center)desiredTarget.set(...r.center);
      else desiredTarget.set((r.x0+r.x1)/2,(r.level===1?F1:0)+.4,(r.z0+r.z1)/2);
      desiredDist=r.size?r.size*1.9+6:Math.max(r.x1-r.x0,r.z1-r.z0)*2.3+9;
    }else{
      desiredTarget.set(...levelViews[level].target);
      desiredDist=levelViews[level].dist;
    }
    title.textContent=focused?rooms.find(room=>room.id===focused)?.name:levelViews[level].title;
    hint.textContent=focused?'Controla esta divisão na app ou diretamente na maquete.':
      level==='all'?'Toca na casa para entrar. Arrasta para rodar.':'Toca numa divisão. Arrasta para rodar e usa + ou − para aproximar.';
    for(const button of levelButtons)button.setAttribute('aria-pressed',String(levelKey(button.dataset.level)===level));
  }
  function setLevel(next){
    if(next!==level)desiredPitch=levelViews[next].pitch;
    level=next;
    focused=null;
    applyView();
  }
  function focus(id){
    if(focused===id)return;
    focused=id;
    if(id){
      const r=layout[id];
      if(r&&r.level!=='ext'){
        if(level!==r.level)desiredPitch=levelViews[r.level].pitch;
        level=r.level;
      }
    }
    applyView();
  }
  for(const button of levelButtons)button.addEventListener('click',()=>{setLevel(levelKey(button.dataset.level));onLevel?.();});

  const picker=document.createElement('select');
  picker.id='house-room-picker';
  picker.className='house-room-picker';
  picker.setAttribute('aria-label','Explorar uma divisão na casa 3D');
  picker.append(new Option('Toda a casa',''));
  for(const [floor,label] of [[0,'Rés-do-chão'],[1,'1.º andar'],['ext','Exterior']]){
    const optgroup=document.createElement('optgroup');optgroup.label=label;
    for(const room of rooms.filter(item=>item.floor===floor))optgroup.append(new Option(room.name,room.id));
    picker.append(optgroup);
  }
  picker.addEventListener('change',()=>{if(picker.value)onRoom(picker.value);else{setLevel('all');onLevel?.();}});
  hint.before(picker);

  function update(state,room){
    snapshot=state;
    picker.value=room||'';
    focus(room||null);
    for(const marker of markers){
      const {button,kind,id}=marker;
      if(kind==='room'){button.setAttribute('aria-pressed',String(marker.room===room));continue;}
      let label;
      if(kind==='door')label=state.door?'Fechar porta da entrada':'Abrir porta da entrada';
      else if(kind==='camera')label='Ver câmara · '+({jardim:'jardim',entrada:'entrada',garagem:'garagem'}[id]);
      else{
        const device=deviceById[id];
        const active=!!state.values[id];
        button.setAttribute('aria-pressed',String(active));
        label=device.type==='cover'?(active?'Fechar ':'Abrir ')+device.name.toLowerCase():(active?'Desligar ':'Ligar ')+device.name.toLowerCase();
      }
      button.setAttribute('aria-label',label);
      button.title=label;
    }
  }

  // ---------- Interação ----------
  const raycaster=new THREE.Raycaster();
  const pointers=new Map();
  let moved=false,pinchDistance=0;
  function zoom(factor){desiredDist=THREE.MathUtils.clamp(desiredDist/factor,9,110);}
  function resetView(){
    desiredYaw=initialYaw;desiredPitch=initialPitch;
    setLevel('all');
  }
  const houseBox=new THREE.Mesh(new THREE.BoxGeometry(16.6,6.8,10.6),pickMat);
  houseBox.position.set(0,3.4,-1);houseBox.userData.house=true;scene.add(houseBox);
  function pick(event){
    const rect=canvas.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
    const candidates=pickables.filter(item=>item.userData.level==='ext'||item.userData.level===level);
    if(level==='all')candidates.push(houseBox);
    const hit=raycaster.intersectObjects(candidates,false)[0];
    if(!hit)return;
    if(hit.object.userData.house){setLevel(0);onLevel?.();return;}
    onRoom(hit.object.userData.room);
  }
  const point=event=>({x:event.clientX,y:event.clientY});
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  canvas.addEventListener('pointerdown',event=>{
    if(!pointers.size){moved=false;pinchDistance=0;}
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,point(event));
    if(pointers.size===2){pinchDistance=distance(...pointers.values());moved=true;}
  });
  canvas.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId))return;
    const previous=pointers.get(event.pointerId),next=point(event);
    const dx=next.x-previous.x,dy=next.y-previous.y;
    if(pointers.size===1&&!moved&&Math.hypot(dx,dy)<5)return;
    pointers.set(event.pointerId,next);
    moved=true;
    canvas.classList.add('dragging');
    if(pointers.size===2){
      const value=distance(...pointers.values());
      if(pinchDistance>0)zoom(value/pinchDistance);
      pinchDistance=value;
    }else if(pointers.size===1){
      desiredYaw-=dx*.0075;
      desiredPitch=THREE.MathUtils.clamp(desiredPitch-dy*.005,.35,1.3);
    }
  });
  canvas.addEventListener('pointerup',event=>{
    if(!pointers.has(event.pointerId))return;
    pointers.delete(event.pointerId);
    if(!pointers.size)canvas.classList.remove('dragging');
    if(!moved)pick(event);
  });
  canvas.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);canvas.classList.remove('dragging');});
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    zoom(Math.exp(-THREE.MathUtils.clamp(event.deltaY,-100,100)*.0035));
  },{passive:false});

  let width=1,height=1,viewFactor=1;
  function resize(){
    if(!host.clientWidth||!host.clientHeight)return;
    width=host.clientWidth;height=host.clientHeight;
    renderer.setSize(width,height);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    viewFactor=THREE.MathUtils.clamp(1.3/camera.aspect,1,2.1);
  }
  new ResizeObserver(resize).observe(host);

  function capture(id='jardim'){
    const config=cameras[id]||cameras.jardim;
    const saved=[L1.position.y,L1.visible,roof.position.y,roof.visible];
    L1.position.y=0;L1.visible=true;roof.position.y=0;roof.visible=true;
    for(const lampItem of lamps)if(lampItem.point&&lampItem.level===1)lampItem.point.intensity=lampItem.lastIntensity||0;
    securityCamera.position.set(...config.pos);
    securityCamera.fov=config.fov;securityCamera.aspect=16/9;securityCamera.updateProjectionMatrix();
    securityCamera.lookAt(...config.look);
    renderer.setSize(640,360,false);
    scene.background=tmpColor.setRGB(1,1,1).lerpColors(captureDay,captureNight,nightV);
    renderer.render(scene,securityCamera);
    scene.background=null;
    let url=null;
    try{url=canvas.toDataURL('image/jpeg',.78);}catch{url=null;}
    renderer.setSize(width,height,false);
    [L1.position.y,L1.visible,roof.position.y,roof.visible]=saved;
    renderer.render(scene,camera);
    return url;
  }

  // ---------- Animação ----------
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projector=new THREE.Vector3();
  const tmpColor=new THREE.Color();
  const captureDay=new THREE.Color(0xc9dcec),captureNight=new THREE.Color(0x0d1522);
  const ease=t=>t*t*(3-2*t);
  const lerp=THREE.MathUtils.lerp;
  let lastTime=0,nightV=0;
  function drawTelevision(time){
    const phase=time/5000*Math.PI*2;
    const sky=screenContext.createLinearGradient(0,0,0,144);
    sky.addColorStop(0,'#203f73');sky.addColorStop(.55,'#f0a77c');sky.addColorStop(.56,'#3f7590');sky.addColorStop(1,'#163a59');
    screenContext.fillStyle=sky;screenContext.fillRect(0,0,256,144);
    screenContext.fillStyle='#ffe4a0';screenContext.beginPath();screenContext.arc(165,58,17,0,Math.PI*2);screenContext.fill();
    for(let i=0;i<7;i++){screenContext.fillStyle=i%2?'#7fabc2':'#a2c6cf';screenContext.fillRect(95+Math.sin(phase+i)*24,84+i*8,70+i*7,2);}
    screenContext.fillStyle='#22324a';screenContext.beginPath();
    screenContext.moveTo(0,100);screenContext.lineTo(44,72);screenContext.lineTo(96,101);screenContext.lineTo(54,128);screenContext.lineTo(0,140);screenContext.fill();
    screenTexture.needsUpdate=true;
  }
  function sprinkle(system,heads,perHead,radius,height,time){
    const {positions,geo}=system;
    heads.forEach(([hx,hz],h)=>{
      for(let i=0;i<perHead;i++){
        const n=h*perHead+i,angle=i*2.39996+h;
        const travel=reduced?(i%17)/17:(time*.0006+i*.071)%1;
        positions[n*3]=hx+Math.cos(angle)*travel*radius;
        positions[n*3+1]=-.1+Math.sin(travel*Math.PI)*height;
        positions[n*3+2]=hz+Math.sin(angle)*travel*radius;
      }
    });
    geo.attributes.position.needsUpdate=true;
  }
  function frame(time){
    requestAnimationFrame(frame);
    if(document.hidden||!host.clientWidth||!host.clientHeight)return;
    if(time-lastTime<(coarse?32:15))return;
    const dt=lastTime?Math.min((time-lastTime)/1000,.06):.016;
    lastTime=time;
    const S=snapshot||{values:{},targets:{}};
    const on=id=>!!S.values[id];
    const k=reduced?1:1-Math.exp(-6*dt);
    const kSlow=reduced?1:1-Math.exp(-2.2*dt);
    const kMove=reduced?1:1-Math.exp(-1.7*dt);
    const now=Date.now();

    // Câmara
    target.lerp(desiredTarget,k);
    yaw=lerp(yaw,desiredYaw,k);pitch=lerp(pitch,desiredPitch,k);
    dist=lerp(dist,desiredDist*viewFactor,k);
    offset.set(dist*Math.sin(pitch)*Math.sin(yaw),dist*Math.cos(pitch),dist*Math.sin(pitch)*Math.cos(yaw));
    camera.position.copy(target).add(offset);
    camera.lookAt(target);

    // Pisos
    lift1=lerp(lift1,level===0?1:0,reduced?1:1-Math.exp(-5*dt));
    liftRoof=lerp(liftRoof,level==='all'?0:1,reduced?1:1-Math.exp(-5*dt));
    L1.position.y=ease(lift1)*16;L1.visible=lift1<.96;
    const roofLift=Math.max(lift1,liftRoof);
    roof.position.y=ease(roofLift)*18;roof.visible=roofLift<.96;

    // Dia e noite
    nightV=lerp(nightV,S.night?1:0,kSlow);
    const n=nightV;
    hemi.intensity=lerp(1.25,.16,n);
    hemi.color.lerpColors(dayHemiSky,nightHemiSky,n);
    hemi.groundColor.lerpColors(dayHemiGround,nightHemiGround,n);
    sun.intensity=lerp(2.9,.32,n);
    sun.color.lerpColors(daySun,nightSun,n);
    scene.environmentIntensity=lerp(.85,.06,n);
    renderer.toneMappingExposure=lerp(1,1.3,n);
    streetLamp.emissiveIntensity=n*3;
    for(const item of streetGlows)item.material.opacity=n*(item.isSprite?.8:.35);

    // Luzes
    for(const item of lamps){
      item.v=lerp(item.v,on(item.id)?1:0,k);
      const v=item.v;
      if(item.colorKey){
        tmpColor.set(S[item.colorKey]||'#ffffff');
        for(const f of item.fixtures)f.emissive.copy(tmpColor);
        for(const s of item.glows)s.material.color.copy(tmpColor);
        for(const w of item.washes)w.material.color.copy(tmpColor);
        if(item.point)item.point.color.copy(tmpColor);
      }
      for(const f of item.fixtures)f.emissiveIntensity=v*(3.2+.6*n);
      for(const s of item.glows)s.material.opacity=v*(.55+.4*n);
      for(const w of item.washes)w.material.opacity=v*(.42+.25*n);
      if(item.point){
        const intensity=v*item.power*(10+5*n);
        item.lastIntensity=intensity;
        item.point.intensity=item.level===1&&!L1.visible?0:intensity;
      }
      if(item.glass)G(item.glass).emissiveIntensity=v*(.5+1.9*n);
    }
    mat.olive.emissiveIntensity=lamps.find(item=>item.id==='exterior-luz').v*n*.06;
    G('corredor').emissiveIntensity=Math.max(G('suite').emissiveIntensity,G('quarto').emissiveIntensity)*.5;

    // Piscina
    const poolOn=lamps.find(item=>item.id==='piscina-luz').v;
    tmpColor.set(S.poolColor||'#3fd0ff');
    mat.water.emissive.setHex(0x1b9cc0).lerp(tmpColor,poolOn);mat.water.emissiveIntensity=(1-n)*(1-poolOn)*.3+poolOn*(.6+.2*n);
    mat.poolTile.emissive.copy(tmpColor);mat.poolTile.emissiveIntensity=poolOn*(.3+.2*n);
    if(!reduced){T.caustics.offset.x=(time*(on('bomba')?.00005:.00002))%1;T.caustics.offset.y=Math.sin(time*.0003)*.03;}
    poolCover.scale.z=lerp(poolCover.scale.z,on('cobertura')?.02:1,kMove);

    // Estores, cortinas, portões e portas
    for(const {id,g} of blinds)g.scale.y=lerp(g.scale.y,on(id)?.02:1,kMove);
    const curtainScale=on('suite-cortinas')?.14:1;
    curtainL.scale.x=lerp(curtainL.scale.x,curtainScale,kMove);curtainR.scale.x=curtainL.scale.x;
    garageDoor.scale.y=lerp(garageDoor.scale.y,on('portao')?.05:1,kMove);
    gate.position.z=lerp(gate.position.z,on('portao-entrada')?-5.75:-1,kMove*.8);
    for(const slat of louvreList)slat.rotation.z=lerp(slat.rotation.z,on('pergola-lamelas')?1.25:0,kMove);
    // Visitante
    const visit=S.visitor;
    let walkT=-1;
    if(visit){
      visitor.visible=true;
      if(visit.admitted){
        walkT=Math.min((now-visit.admitted)/7000,1);
        const segment=Math.min(Math.floor(walkT*3),2),local=walkT*3-segment;
        visitor.position.lerpVectors(visitorPath[segment],visitorPath[segment+1],local);
        const swing=Math.sin(now*.012)*.45;
        legL.rotation.x=swing;legR.rotation.x=-swing;
        if(walkT>=1)visitor.visible=false;
      }else{
        visitor.position.copy(visitorPath[0]);legL.rotation.x=legR.rotation.x=0;
      }
    }else visitor.visible=false;
    const pedOpen=walkT>=0&&walkT<.5;
    pedGate.rotation.y=lerp(pedGate.rotation.y,pedOpen?-1.4:0,k);
    const doorOpen=S.door||(walkT>.8&&walkT<1);
    door.rotation.y=lerp(door.rotation.y,doorOpen?-1.3:0,reduced?1:1-Math.exp(-2.4*dt));

    // Equipamentos
    tvMat.emissiveIntensity=lerp(tvMat.emissiveIntensity,on('tv')?1.4:0,k);
    if(on('tv'))drawTelevision(reduced?0:time);
    const pulse=.55+.45*Math.abs(Math.sin(time*.006));
    audioSalaMat.emissiveIntensity=on('audio-sala')?2.2*pulse:0;
    rockRing.emissiveIntensity=on('audio-piscina')?2.4*pulse:0;
    for(const [m,id] of [[acSala,'clima'],[acSuite,'clima-suite'],[acQuarto,'clima-quarto']]){
      m.emissive.setHex((S.targets?.[id]??22)>22?0xff9247:0x72bfff);
      m.emissiveIntensity=lerp(m.emissiveIntensity,on(id)?2.6:0,k);
    }
    hoodMat.emissiveIntensity=on('exaustor')?2.2:0;
    monitorMat.emissiveIntensity=lerp(monitorMat.emissiveIntensity,on('tomada')?1.6:0,k);
    plugLED.emissiveIntensity=on('tomada')?2.5:0;
    heaterLED.emissiveIntensity=on('agua-quente')?2.6:0;
    towelMat.emissiveIntensity=lerp(towelMat.emissiveIntensity,on('toalheiro')?.9:0,kSlow);
    heatFloor.material.opacity=lerp(heatFloor.material.opacity,on('piso-radiante')?.28:0,kSlow);
    if(on('piso-radiante')&&!reduced)T.heat.offset.y=(time*.00008)%1;
    const energy=S.energy||{solar:0,battery:0};
    inverterLED.emissiveIntensity=energy.solar>0?2.6:0;
    panelMat.emissiveIntensity=lerp(panelMat.emissiveIntensity,energy.solar>0?.12:0,kSlow);
    const lit=Math.ceil((S.batteryLevel??68)/25);
    for(const {m,i} of batteryLEDs){
      const blink=i===lit-1&&Math.abs(energy.battery)>50?(.4+.6*Math.abs(Math.sin(time*.004))):1;
      m.emissiveIntensity=i<lit?2.2*blink:0;
    }
    chargeLED.emissiveIntensity=lerp(chargeLED.emissiveIntensity,S.charging?(2.2+Math.sin(time*.005)):0,k);
    pumpLED.emissiveIntensity=on('bomba')?2.5:0;
    poolHeatLED.emissiveIntensity=on('piscina-calor')?2.5:0;
    if(on('piscina-calor')&&!reduced)poolFan.rotation.z+=dt*9;
    keypadLED.emissive.setHex(S.alarm&&S.alarm!=='off'?0xff4d3d:0x5df09d);keypadLED.emissiveIntensity=2.4;
    lockLED.emissive.setHex(on('fechadura')?0xff4d3d:0x5df09d);lockLED.emissiveIntensity=2.4;
    bellLED.emissiveIntensity=visit&&!visit.admitted?1.2+1.6*Math.abs(Math.sin(time*.008)):.5;
    const valveOpen=S.values.valvula!==false;
    valveHandle.rotation.y=lerp(valveHandle.rotation.y,valveOpen?0:Math.PI/2,k);
    valveMat.color.setHex(valveOpen?0x3fbf7f:0xd9473b);valveMat.emissive.copy(valveMat.color);
    puddle.scale.setScalar(lerp(puddle.scale.x,S.flood?1.15:.01,kSlow*.6));
    floodLED.emissiveIntensity=S.flood?2.5*pulse:0;
    const smokeActive=S.smokeAt&&now-S.smokeAt<14000;
    smokeLED.emissiveIntensity=smokeActive?3*pulse:0;
    const sirenActive=S.alarmAt&&now-S.alarmAt<9000;
    siren.emissiveIntensity=sirenActive?(Math.sin(time*.025)>0?4:.2):0;
    // Partículas
    lawnDrops.points.visible=on('rega');
    if(lawnDrops.points.visible)sprinkle(lawnDrops,lawnHeads,46,2.8,1.1,time);
    bedDrops.points.visible=on('rega-canteiros');
    if(bedDrops.points.visible)sprinkle(bedDrops,bedHeads,12,.55,.35,time);
    smoke.points.visible=!!smokeActive&&L0.visible;
    if(smoke.points.visible){
      for(let i=0;i<60;i++){
        const t=reduced?(i%10)/10:((now-S.smokeAt)*.00025+i/60)%1;
        smoke.positions[i*3]=0+Math.sin(i*1.7)*t*1.4;
        smoke.positions[i*3+1]=.95+t*1.9;
        smoke.positions[i*3+2]=-5.5+t*1.8+Math.cos(i*2.3)*t*.6;
      }
      smoke.geo.attributes.position.needsUpdate=true;
    }

    renderer.render(scene,camera);

    // Marcadores HTML
    const markerScale=THREE.MathUtils.clamp(42/dist,.62,1);
    const placed=[];
    for(const marker of markers){
      let visible=marker.level==='ext'||marker.level===level;
      if(marker.level===1&&!L1.visible)visible=false;
      if(focused&&marker.room!==focused)visible=false;
      if(!focused&&marker.kind==='room'&&level==='all'&&marker.level!=='ext')visible=false;
      let x=0,y=0;
      if(visible){
        projector.copy(marker.position);
        if(marker.level===1)projector.y+=L1.position.y;
        projector.project(camera);
        x=(projector.x*.5+.5)*width;y=(-projector.y*.5+.5)*height;
        visible=projector.z<1&&x>12&&x<width-12&&y>14&&y<height-14;
      }
      if(visible&&marker.kind==='room'){
        const half=Math.max(24,marker.button.textContent.length*3.1+10);
        const offsetY=[0,24,-24,40].find(dy=>placed.every(item=>Math.abs(item.x-x)>half+16||Math.abs(item.y-y-dy)>26));
        if(offsetY===undefined)visible=false;else y+=offsetY;
      }
      if(visible&&marker.kind!=='room')placed.push({x,y});
      marker.button.hidden=!visible;
      if(visible)marker.button.style.transform=`translate(-50%, -50%) translate(${x}px,${y}px) scale(${markerScale})`;
    }
  }
  applyView();
  resize();
  requestAnimationFrame(frame);
  return {update,resetView,zoom,capture,setLevel};
}
