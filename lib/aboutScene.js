import * as THREE from 'three';
import gsap from 'gsap';

const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ported from the sphere-gallery "about" view, adapted so the horizontal track is
// driven by normal page scroll: the section pins, scrolls sideways, then unpins to the footer.
export function initAboutScene({ host, wrapEl, hint }) {
  let o=host.clientWidth,h=host.clientHeight; const dpr=Math.min(devicePixelRatio,2);
  const INK='#ededeb', BGC=0x0c0c0d;
  const g={rotationSensitivity:1,rotationSpeed:.08,maxRotationX:.62,maxRotationY:.59,floatAmplitude:.2,floatSpeed:1.5,bobLerp:.08,posZ:-1,
    glowColor:'#1621ff',glowRadius:1.09,glowSpread:.262,glowFalloff:3,glowBrightness:.4,
    lensZoom:.5,lensDispersion:1.64,lensBlur:0,lensGlow:11,blueRingColor:'#252ba7',whiteGlowIntensity:.285,novaSize:4,blueRingIntensity:.9,ringRadius:.49,ringWidth:.08,
    edgeRingColor:'#252ba7',edgeRingIntensity:1.053,edgeRingWidth:.06,edgeRingSoftness:1,rimStart:.85,rimTangential:0,rimInward:.2344,rimFreq1:3,rimFreq2:7,
    totalDuration:4,scaleEase:'expo.out',explosionScale:10,dissolveStartScale:6.1405,dissolveDuration:.8975,dissolveEase:'sine.inOut',
    revealDuration:3.85,revealDelay:1,revealEase:'power2.out',revealBand:.97,revealEdgeNoise:.95,revealTint:'#8fa0ff',modelSizePx:200,
    wrapZoneRadiusX:3.4,wrapZoneRadiusY:4.0543,wrapTextLerp:.14,wrapPadding:.35};
  const c={x:innerWidth<=640?0:-g.maxRotationX,y:innerWidth<=640?0:g.maxRotationY,z:innerWidth<=640?0:.2};
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setSize(o,h);renderer.setPixelRatio(dpr);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(BGC,1);
  host.appendChild(renderer.domElement);
  const v=new THREE.Scene(), w=new THREE.PerspectiveCamera(45,o/h,.1,100); w.position.set(0,0,13);
  const rt=new THREE.WebGLRenderTarget(o*dpr,h*dpr,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,type:THREE.HalfFloatType});
  // studio env for the chrome bot
  const pm=new THREE.PMREMGenerator(renderer); const envS=new THREE.Scene(); envS.background=new THREE.Color(0x0a0a0b);
  const box=(bw,bh,x,y,z,ry=0,rx=0,k=1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(bw,bh),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);envS.add(m);};
  box(14,5,0,6,0,0,Math.PI/2,1.1); box(3.2,10,-6,0,1,Math.PI/2,0,1); box(2.4,10,6,0,-1,-Math.PI/2,0,.85); box(12,2.2,0,-1.5,-6,0,0,.6); box(5,4,3,2.5,6,Math.PI,0,.8); box(14,6,0,-6,0,0,-Math.PI/2,.22);
  v.environment=pm.fromScene(envS,.02).texture;

  // ---------- lens disc (blue nova) ----------
  const T=`varying vec2 vUv;varying vec4 vClipPos;void main(){vUv=uv;vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.0);vClipPos=clip;gl_Position=clip;}`;
  const C=`#define PI 3.14159265
  uniform sampler2D uBg;uniform vec2 uRes;uniform float uProgress;uniform vec2 uCursorUV;uniform float uZoom,uDispersion,uBlur,uGlow;uniform vec3 uBlueColor;uniform float uWhiteGlow,uBlueRing,uTime,uShimmer,uNovaSize,uRingRadius,uRingWidth,uDiscScreenRadius,uRimStart,uRimTangential,uRimInward,uRimFreq1,uRimFreq2,uDissolve,uEdgeRingOn;
  uniform vec3 uEdgeRingColor;uniform float uEdgeRingIntensity,uEdgeRingWidth,uEdgeRingSoftness,uEdgeRingShimmer;varying vec2 vUv;varying vec4 vClipPos;
  void main(){vec2 c=vUv-.5;float dist=length(c);float r2=dot(c,c);float mask=smoothstep(.5,.464,dist);if(mask<.001)discard;
    vec2 screenUV=(vClipPos.xy/vClipPos.w)*.5+.5;float kDistort=1.-smoothstep(0.,.8,uDissolve);float kGlow=1.-smoothstep(0.,.6,uDissolve);
    float asp=uRes.x/max(uRes.y,1.);vec2 aspV=vec2(asp,1.);vec2 offUV=screenUV-uCursorUV;vec2 offset=offUV*aspV;
    float nd=clamp(length(offset)/max(uDiscScreenRadius,.0001),0.,1.);float pull=uZoom*.30*(nd*nd)*kDistort;float rimStrength=smoothstep(uRimStart,1.,nd);
    vec2 radialDir=normalize(offset+1e-6);vec2 tangentDir=vec2(-radialDir.y,radialDir.x);float angle=atan(offset.y,offset.x);float fluidWave=sin(angle*uRimFreq1)*.55+sin(angle*uRimFreq2)*.25;
    vec2 rimOff=(tangentDir*fluidWave*rimStrength*uDiscScreenRadius*uRimTangential*kDistort)/aspV;vec2 rimPull=(-radialDir*rimStrength*uDiscScreenRadius*uRimInward*kDistort)/aspV;
    float rimMask=smoothstep(.60,1.,nd);float dispTotal=uDispersion*.004*rimMask*kDistort;vec2 baseUV=uCursorUV+offUV*(1.-pull)+rimOff+rimPull;vec2 dispDir=(radialDir*length(offUV)*dispTotal);
    vec3 ca=vec3(0.);vec3 caW=vec3(0.);for(int si=0;si<8;si++){float t=float(si)/7.;vec2 sUV=baseUV+dispDir*(t-.5);vec3 s=texture2D(uBg,sUV).rgb;
      float wr=exp(-pow((t-0.)/.38,2.));float wg=exp(-pow((t-.5)/.38,2.));float wb=exp(-pow((t-1.)/.38,2.));ca+=s*vec3(wr,wg,wb);caW+=vec3(wr,wg,wb);}
    vec3 col=ca/max(caW,vec3(.001));
    col*=mix(1.,mix(.91,1.,smoothstep(0.,.38,dist)),kDistort);
    float gs=max(uNovaSize*uGlow*.003,.004);float nova=exp(-r2/gs)+exp(-r2/(gs*7.))*.18;nova*=uWhiteGlow*(uGlow/17.)*1.15*kGlow;col+=vec3(nova);
    float tR=clamp(uRingRadius,.1,.49);float rW=max(uRingWidth,.003);float ring=exp(-pow((dist-tR)/rW,2.));ring*=uBlueRing*(uGlow/17.)*1.8*kGlow;
    float ringAura=exp(-pow((dist-tR)/(rW*6.),2.))*.28*uBlueRing*(uGlow/17.)*kGlow;col+=uBlueColor*(ring+ringAura);col+=vec3(exp(-pow((dist-.483)/.007,2.))*.95*kGlow);
    if(uEdgeRingOn>.5){float eR=.478;float eW=max(uEdgeRingWidth,.002);float eRing=exp(-pow((dist-eR)/eW,2.));
      float eHalo=exp(-pow((dist-eR)/(eW*(1.+uEdgeRingSoftness*7.)),2.))*.35*clamp(uEdgeRingSoftness,0.,1.);col+=uEdgeRingColor*(eRing+eHalo)*uEdgeRingIntensity*kGlow;}
    float glassA=min(mix(.86,.98,smoothstep(0.,.44,dist))+nova*.4,1.);glassA=mix(glassA,1.,smoothstep(0.,.35,uDissolve));glassA*=1.-smoothstep(.8,1.,uDissolve);
    gl_FragColor=vec4(col,mask*glassA*uProgress);
    #include <colorspace_fragment>
  }`;
  const B={uBg:{value:rt.texture},uRes:{value:new THREE.Vector2(o,h)},uProgress:{value:1},uCursorUV:{value:new THREE.Vector2(.5,.5)},uZoom:{value:g.lensZoom},uDispersion:{value:g.lensDispersion},
    uBlur:{value:0},uGlow:{value:g.lensGlow},uBlueColor:{value:new THREE.Color(g.blueRingColor)},uWhiteGlow:{value:g.whiteGlowIntensity},uBlueRing:{value:g.blueRingIntensity},uTime:{value:0},
    uShimmer:{value:0},uNovaSize:{value:g.novaSize},uRingRadius:{value:g.ringRadius},uRingWidth:{value:g.ringWidth},uDiscScreenRadius:{value:0},uRimStart:{value:g.rimStart},
    uRimTangential:{value:g.rimTangential},uRimInward:{value:g.rimInward},uRimFreq1:{value:g.rimFreq1},uRimFreq2:{value:g.rimFreq2},uDissolve:{value:0},uEdgeRingOn:{value:1},
    uEdgeRingColor:{value:new THREE.Color(g.edgeRingColor)},uEdgeRingIntensity:{value:g.edgeRingIntensity},uEdgeRingWidth:{value:g.edgeRingWidth},uEdgeRingSoftness:{value:g.edgeRingSoftness},uEdgeRingShimmer:{value:0}};
  const disc=new THREE.Mesh(new THREE.CircleGeometry(1,128),new THREE.ShaderMaterial({uniforms:B,vertexShader:T,fragmentShader:C,transparent:true,depthWrite:true,depthTest:true}));
  disc.position.set(0,0,-8);disc.scale.setScalar(0);disc.renderOrder=-1;v.add(disc);

  // ---------- model: chrome bot with liquid-glass reveal + hover glow ----------
  const S={uReveal:{value:0},uTime:{value:0},uRevealMinY:{value:-2},uRevealMaxY:{value:2},uRevealBand:{value:g.revealBand},uEdgeNoise:{value:g.revealEdgeNoise},
    uMousePos:{value:new THREE.Vector3(0,0,-100)},uHover:{value:0},uGlowColor:{value:new THREE.Color(g.glowColor)},uTint:{value:new THREE.Color(g.revealTint)}};
  const NOISE=`float hash13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
    float vnoise(vec3 p){vec3 i=floor(p);vec3 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const patch=m=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,S);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPos;').replace('#include <project_vertex>','#include <project_vertex>\nvWPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uReveal,uTime,uRevealMinY,uRevealMaxY,uRevealBand,uEdgeNoise,uHover;uniform vec3 uMousePos,uGlowColor,uTint;varying vec3 vWPos;${NOISE}`)
      .replace('void main() {',`void main() {
      float rvGlass=0.,rvEdge=0.;
      if(uReveal<.9999){float span=(uRevealMaxY-uRevealMinY)+2.*uRevealBand;float front=uRevealMinY-uRevealBand+span*uReveal;
        float wave=vnoise(vec3(vWPos.x*2.4,vWPos.z*2.4,uTime*.9))-.5;rvEdge=vWPos.y+wave*uEdgeNoise*(1.-uReveal)-front;if(rvEdge>0.)discard;rvGlass=smoothstep(-uRevealBand,0.,rvEdge);}`)
      .replace('#include <dithering_fragment>',`#include <dithering_fragment>
      {vec3 cc=gl_FragColor.rgb;float dd=distance(vWPos,uMousePos);float gg=smoothstep(${g.glowRadius.toFixed(3)},${(g.glowRadius*g.glowSpread).toFixed(4)},dd);
       gg=pow(gg,${g.glowFalloff.toFixed(1)})*uHover*${g.glowBrightness.toFixed(2)};cc+=uGlowColor*gg;
       if(rvGlass>.001){vec3 liq=cc*1.15+uTint*.35;cc=mix(cc,liq,rvGlass);float line=pow(smoothstep(-uRevealBand*.28,0.,rvEdge),3.);cc+=uGlowColor*line*(.8+.2*sin(uTime*6.+vWPos.x*4.))*1.4;}
       gl_FragColor.rgb=cc;}`);};};
  const chrome=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:1,roughness:.07,envMapIntensity:1});patch(chrome);
  const visorM=new THREE.MeshPhysicalMaterial({color:0x040405,metalness:.3,roughness:.12,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.9});patch(visorM);
  const eyeM=new THREE.MeshBasicMaterial({color:0xf2f2ee});patch(eyeM);
  const ef=new THREE.Group(); const core=new THREE.Group(); ef.add(core);
  const head=new THREE.Mesh(new THREE.SphereGeometry(1,128,96),chrome);head.scale.set(1.1,1,.98);core.add(head);
  const visor=new THREE.Mesh(new THREE.SphereGeometry(1,128,64,Math.PI/2-1.02,2.04,Math.PI/2-.5,1.0),visorM);visor.scale.set(1.1*1.015,1.015,.98*1.015);core.add(visor);
  const eyes=new THREE.Group();core.add(eyes);
  [-1,1].forEach(sgn=>{const x=.3*sgn,y=.03;const z=.98*1.015*Math.sqrt(Math.max(0,1-(x/1.1)**2-y*y))+.012;
    const e=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.2,10,24),eyeM);e.position.set(x,y,z);e.lookAt(x*2.2,y,z+2);e.rotateX(Math.PI/2);e.scale.set(1,1,.45);eyes.add(e);});
  const eyeMeshes=eyes.children.slice(); const eyeBaseY=eyeMeshes[0].scale.y;
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,.42,24),chrome);stem.position.set(0,1.15,0);core.add(stem);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.095,48,32),chrome);bulb.position.set(0,1.38,0);core.add(bulb);
  [-1,1].forEach(s=>{const ear=new THREE.Mesh(new THREE.TorusGeometry(.2,.065,32,96),chrome);ear.position.set(1.1*s,.02,0);ear.rotation.y=Math.PI/2;core.add(ear);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.09,64),visorM);cap.rotation.z=Math.PI/2;cap.position.set(1.12*s,.02,0);core.add(cap);});
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.78,.05,32,160),chrome);halo.position.set(0,-1.28,0);halo.rotation.x=Math.PI/2*.92;ef.add(halo);
  const bb0=new THREE.Box3().setFromObject(ef);const ctr=bb0.getCenter(new THREE.Vector3());core.position.sub(ctr);halo.position.sub(ctr);
  ef.userData.halfH=bb0.getSize(new THREE.Vector3()).y/2; ef.userData.baseX=0; ef.userData.initialY=0; ef.position.set(0,0,g.posZ); v.add(ef);
  const hitOff={rx:0,ry:0,rz:0,py:0};

  // ---------- text ----------
  const HEAD_LINES=['Shaping quiet systems into','restless, precise and wildly kinetic','Motion that people remember.'];
  const HEAD_FULL=HEAD_LINES.join(' '); const TM_WORD='Motion'; const STUDIO='Msquare Solutions';
  const SERIF='Newsreader, serif', GROT='Geist, sans-serif';
  const J=()=>o<=1024, K=()=>o<=640, Q=10;
  const wrapLines=(text,font,max)=>{const x=document.createElement('canvas').getContext('2d');x.font=font;const ws=text.split(/\s+/).filter(Boolean),l=[];let n='';
    for(const e of ws){const t=n?n+' '+e:e;x.measureText(t).width<=max||!n?n=t:(l.push(n),n=e);}return n&&l.push(n),l.length?l:[''];};
  let F=null,Yh=null,U=null,I={bottomBelowOrigin:0,topAboveOrigin:0,pxToWorld:0},hlTween=null,overStudio=false;
  const visAt=z=>2*Math.tan(THREE.MathUtils.degToRad(w.fov/2))*(w.position.z-z);
  const buildHead=()=>{
    let size=K()?62:75; const sub=K()?12:14;
    if(J()){const max=o-2*Q,x=document.createElement('canvas').getContext('2d');const lw=HEAD_FULL.split(/\s+/).reduce((m,t)=>{x.font=`300 ${size}px ${SERIF}`;return Math.max(m,x.measureText(t).width);},0);if(lw>max)size=Math.floor(max/lw*size);}
    const lh=1.18*size; const lines=J()?wrapLines(HEAD_FULL,`300 ${size}px ${SERIF}`,o-2*Q):HEAD_LINES;
    const f=visAt(-8)/h; const TD=renderer.getPixelRatio(); const cv=document.createElement('canvas');cv.width=Math.ceil(o*TD);cv.height=Math.ceil(h*TD);
    const R=cv.getContext('2d',{willReadFrequently:true});R.scale(TD,TD);R.fillStyle=INK;R.textBaseline='middle';
    const tot=lines.length*lh, D=(h-tot)/2, E=`300 ${size}px ${SERIF}`, L=`400 ${K()?16:24}px ${GROT}`, Tm=.2*size;
    if('letterSpacing' in R)R.letterSpacing=`${-.01*size}px`;
    lines.forEach((ln,i)=>{const y=D+i*lh+lh/2;const k=ln.indexOf(TM_WORD);
      if(k===-1){R.font=E;R.textAlign='center';R.fillText(ln,o/2,y);return;}
      const a=ln.slice(0,k+TM_WORD.length),b=ln.slice(k+TM_WORD.length);R.font=E;const na=R.measureText(a).width,nb=R.measureText(b).width;R.font=L;const tw=R.measureText('™').width;
      let x=(o-(na+8+tw+nb))/2;R.textAlign='left';R.font=E;R.fillText(a,x,y);x+=na+8;R.font=L;R.fillText('™',x,y-Tm);x+=tw;R.font=E;R.fillText(b,x,y);});
    if('letterSpacing' in R)R.letterSpacing='0px';
    const W_=D+tot; const msg='Currently at '+STUDIO; R.font=`500 ${sub}px ${GROT}`;R.textAlign='center';const P=W_+56+sub/2;R.fillText(msg,o/2,P);
    const kw=R.measureText(msg).width,G=R.measureText('Currently at ').width,z0=o/2-kw/2; U={leftPx:z0+G,rightPx:z0+kw,centerYPx:P,fontSize:sub};
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
    F=new THREE.Mesh(new THREE.PlaneGeometry(o*f,h*f),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));F.position.z=-8;F.renderOrder=-2;v.add(F);
    I={bottomBelowOrigin:(W_+56+sub-h/2)*f,topAboveOrigin:(h/2-D)*f,pxToWorld:f};
    const _w=U.rightPx-U.leftPx,Z=(U.leftPx+U.rightPx)/2;
    Yh=new THREE.Mesh(new THREE.PlaneGeometry(Math.max(_w*f,1e-4),Math.max(1.4*sub*f,1e-4)),new THREE.MeshBasicMaterial({color:BGC,transparent:true,opacity:0,depthWrite:false}));
    Yh.position.set((Z-o/2)*f,(h/2-P)*f,.02);Yh.renderOrder=-1;F.add(Yh);overStudio=false;};
  const et=(text,font,color,u)=>{const m0=document.createElement('canvas').getContext('2d');m0.font=font;const r=m0.measureText(text);
    const sl=Math.ceil(r.actualBoundingBoxLeft||0),sr=Math.ceil(r.actualBoundingBoxRight||r.width),d=Math.max(Math.ceil(r.width),sl+sr);
    const fs=parseInt((font.match(/(\d+)px/)||[0,16])[1],10),mx=Math.ceil(.6*fs),my=Math.ceil(.6*fs),gw=d+2*mx,gh=fs+2*my;
    const TD=renderer.getPixelRatio();const cv=document.createElement('canvas');cv.width=Math.ceil(gw*TD);cv.height=Math.ceil(gh*TD);const x=cv.getContext('2d',{willReadFrequently:true});x.scale(TD,TD);x.font=font;x.fillStyle=color;x.textBaseline='middle';x.textAlign='left';x.fillText(text,mx+sl,gh/2);
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
    const M=new THREE.Mesh(new THREE.PlaneGeometry(gw*u,gh*u),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));M.renderOrder=-2;
    M.userData={worldW:gw*u,worldH:gh*u,padXWorld:mx*u,text};return M;};
  let Z=[],en=[],er=null;
  // Horizontal track: blocks sit above (top) or below (bottom) the centre line and slide
  // vertically out of the bot's way as the track passes it.
  let blocks=[]; let rangePx=0;
  const syncHeight=()=>wrapEl.style.setProperty('--range',rangePx+'px');
  const mkBlock=(lines,side,x0px,y0px,u)=>{ // lines: array of meshes with userData.lh (px line step); left-aligned at x0px
    const G0=new THREE.Group();let yy=0,maxW=0;const centers=[];
    lines.forEach((m,i)=>{const fh=m.userData.fsPx;if(i>0)yy+=m.userData.gapPx;centers.push(yy+fh/2);yy+=fh;maxW=Math.max(maxW,m.userData.worldW/u-2*m.userData.padXWorld/u);});
    const H=yy;
    lines.forEach((m,i)=>{const cy=side==='top'?y0px+H-centers[i]:side==='bottom'?y0px-centers[i]:y0px+H/2-centers[i];
      m.position.set(x0px*u+m.userData.worldW/2-m.userData.padXWorld,cy*u,0);G0.add(m);});
    G0.position.set(0,0,-8);v.add(G0);Z.push(G0);
    const ln=lines.map(m=>{const tw=m.userData.worldW-2*m.userData.padXWorld;const lx0=m.position.x-m.userData.worldW/2+m.userData.padXWorld;return {m,baseY:m.position.y,half:m.userData.fsPx/2*u,x0:lx0,x1:lx0+tw,shift:0};});
    const b={g:G0,side,x0:x0px*u,x1:(x0px+maxW)*u,lines:side==='top'?ln.slice().reverse():ln};blocks.push(b);return {b,w:maxW,h:H};};
  const L_=(m,fs,gap)=>{m.userData.fsPx=fs;m.userData.gapPx=gap;return m;};
  // one block per stop, alternating above / below the bot, in mixed styles
  const STOPS=[
    {type:'para',head:'Websites',text:'Fast, honest websites that tell a stranger what you do and make it easy to reach you.'},
    {type:'list',head:'What we build',items:['Business websites','Landing pages','Website fixes','Website care']},
    {type:'chapter',label:'Part One',num:'I',title:'Craft',text:'Tools change every season. The habit of finishing things never ships late.'},
    {type:'quote',text:'Loud is easy. Calm takes work.',by:'Studio note, 2024'},
    {type:'stats',head:'How we work',rows:['01  A 15 minute call','02  Fixed price and plan','03  Build and preview','04  Launch and handover']},
    {type:'para',head:'Process',text:'Every project gets a fixed price before we start. Half up front, half at launch.'},
    {type:'chapter',label:'Part Two',num:'II',title:'Rhythm',text:'Interfaces are music you can touch. Timing decides how a page feels.'},
    {type:'list',head:'Good for',items:['Small businesses','Solar installers','Clinics and salons','Schools and churches']},
    {type:'quote',text:'Break something on purpose, then keep the best part.',by:'Studio note, 2025'},
    {type:'links',head:'Contact',items:[['Start a project →','/contact'],['See our work →','/portfolio'],['Booking open',null]]},
  ];
  const buildTrack=()=>{en=[];er=null;blocks=[];const u=visAt(-8)/h;const mob=K();
    const PW=mob?Math.min(o-56,300):320, BAND=mob?64:78;
    const GREY='#8a8a88', H12=`500 12px ${GROT}`;
    const T=(txt,font,fs,gap,col=INK)=>L_(et(txt,font,col,u),fs,gap);
    const wrapT=(txt,font,fs,step,max,firstGap)=>wrapLines(txt,font,max).map((ln,i)=>T(ln,font,fs,i===0?firstGap:step-fs));
    const linesFor=st=>{switch(st.type){
      case 'para':{const f=`300 22px ${SERIF}`;return [T(st.head,H12,12,0,GREY),...wrapT(st.text,f,22,29,PW,16)];}
      case 'list':{const f=`400 18px ${SERIF}`;return [T(st.head,H12,12,0,GREY),...st.items.map((it,i)=>T(it,f,18,i===0?16:7))];}
      case 'chapter':{const f=`300 19px ${SERIF}`;return [T(st.label+'  ·  '+st.title,H12,12,0,GREY),T(st.num,`300 72px ${SERIF}`,58,14),...wrapT(st.text,f,19,26,Math.min(PW,300),16)];}
      case 'quote':{const f=`italic 300 ${mob?30:40}px ${SERIF}`,fs=mob?30:40;return [...wrapT('“'+st.text+'”',f,fs,Math.round(fs*1.12),mob?PW:440,0),T('— '+st.by,H12,12,16,GREY)];}
      case 'stats':{const f=`400 18px ${GROT}`;return [T(st.head,H12,12,0,GREY),...st.rows.map((r,i)=>T(r,f,18,i===0?16:9))];}
      case 'links':{const f=`300 22px ${SERIF}`;return [T(st.head,H12,12,0,GREY),...st.items.map(([t,url],i)=>{const m=T(t,f,22,i===0?16:9,url?INK:GREY);if(url){m.userData.contactUrl=url;en.push(m);}return m;})];}
    }};
    let x=o/2+(mob?70:200);
    STOPS.forEach((st,k)=>{const side=k%2===0?'top':'bottom';const r=mkBlock(linesFor(st),side,x,side==='top'?BAND:-BAND,u);
      x+=Math.max(r.w*.62,mob?150:200)+(mob?60:90);});
    x+=mob?140:260;
    rangePx=x+o/2;};
  const disposeTree=obj=>{v.remove(obj);obj.traverse(e=>{if(e.isMesh){e.geometry?.dispose();e.material?.map?.dispose();e.material?.dispose();}});};
  const buildAll=()=>{if(F){disposeTree(F);F=null;}Z.forEach(disposeTree);Z=[];blocks=[];buildHead();buildTrack();syncHeight();};

  // ---------- state ----------
  const eg={p:0}; let eG=null; const e_={scale:0,dissolve:0}; let eZ=null,ej=null,ev=false,ew=1,ex=0,eb=false,eE=null,eD=null,eC=0; const eT={speed:1,amp:1};
  const eR={x:0,y:0,z:0},ey={x:0,y:0,z:0}; const mouseNdc=new THREE.Vector2(-100,-100); const ray=new THREE.Raycaster();
  let e6=0,running=false,raf=0;
  const blink=(dur=.18)=>gsap.timeline().to(eyeMeshes.map(m=>m.scale),{y:eyeBaseY*.1,duration:dur*.45,ease:'power2.in'}).to(eyeMeshes.map(m=>m.scale),{y:eyeBaseY,duration:dur*.55,ease:'power2.out'});
  const headShake=()=>gsap.timeline().to(hitOff,{ry:.22,duration:.09,ease:'sine.inOut'}).to(hitOff,{ry:-.18,duration:.12,ease:'sine.inOut'}).to(hitOff,{ry:.1,duration:.11,ease:'sine.inOut'}).to(hitOff,{ry:0,duration:.18,ease:'sine.out'});
  const sleep=()=>{if(eb||J()||ev||eZ||ej||eg.p<1||!running)return;eb=true;gsap.to(eyeMeshes.map(m=>m.scale),{y:eyeBaseY*.2,duration:1.1,ease:'power2.inOut'});
    eE=gsap.to(c,{x:.42,y:0,z:.12,duration:1.4,ease:'power2.inOut'});gsap.to(eT,{speed:.35,amp:1.6,duration:1.6,ease:'power2.inOut'});};
  const wake=()=>{if(!eb)return;eb=false;eE&&eE.kill();eE=null;gsap.killTweensOf(eT);gsap.to(eT,{speed:1,amp:1,duration:.8,ease:'power2.out'});
    gsap.killTweensOf(eyeMeshes.map(m=>m.scale));eyeMeshes.forEach(m=>m.scale.y=eyeBaseY);if(!ev)headShake();};
  const armSleep=()=>{eD&&clearTimeout(eD);eD=setTimeout(sleep,3e4);};
  const activity=()=>{if(eb)wake();armSleep();};
  ['mousemove','wheel','pointerdown','touchstart','keydown'].forEach(e=>window.addEventListener(e,()=>{if(running)activity();},{passive:true}));
  const onMouse=e=>{if(!running||J())return;const r=renderer.domElement.getBoundingClientRect();mouseNdc.set((e.clientX-r.left)/o*2-1,-((e.clientY-r.top)/h)*2+1);
    const rx=(e.clientX-(r.left+r.width/2))/(innerWidth/2),sy=(e.clientY-(r.top+r.height/2))/(innerHeight/2);
    if(!eb){c.x=THREE.MathUtils.clamp(sy*g.rotationSensitivity,-g.maxRotationX,g.maxRotationX);c.y=THREE.MathUtils.clamp(rx*g.rotationSensitivity,-g.maxRotationY,g.maxRotationY);c.z=.2*rx;}};
  window.addEventListener('mousemove',onMouse);
  const cvs=renderer.domElement;
  const ndcOf=(cx,cy)=>{const r=cvs.getBoundingClientRect();return new THREE.Vector2((cx-r.left)/o*2-1,-((cy-r.top)/h)*2+1);};
  const hitContact=(cx,cy)=>{if(!en.length)return null;ray.setFromCamera(ndcOf(cx,cy),w);const s=ray.intersectObjects(en,false);return s.length?s[0].object:null;};
  const hitStudio=(cx,cy)=>{if(!F||!U)return false;ray.setFromCamera(ndcOf(cx,cy),w);const s=ray.intersectObject(F,false);if(!s.length||!s[0].uv)return false;
    const px=s[0].uv.x*o,py=(1-s[0].uv.y)*h;return px>=U.leftPx&&px<=U.rightPx&&py>=U.centerYPx-.75*U.fontSize&&py<=U.centerYPx+.75*U.fontSize;};
  const fire=()=>{
    if(eb)return wake(); if(ev||eZ||ej||eg.p<.8)return; if(eg.p<1){eG&&eG.kill();eg.p=1;}
    ev=true; ey.x=ef.rotation.x;ey.y=ef.rotation.y;ey.z=ef.rotation.z;
    e_.scale=0;e_.dissolve=0;disc.scale.setScalar(0);B.uDissolve.value=0;let started=false;
    const dissolve=()=>{started=true;ej=gsap.to(e_,{dissolve:1,duration:g.dissolveDuration,ease:g.dissolveEase,onUpdate(){B.uDissolve.value=e_.dissolve;},
      onComplete(){eZ&&(eZ.kill(),eZ=null);ej=null;e_.scale=0;e_.dissolve=0;disc.scale.setScalar(0);B.uDissolve.value=0;}});};
    eZ=gsap.to(e_,{scale:g.explosionScale,duration:g.totalDuration,ease:g.scaleEase,onUpdate(){disc.scale.setScalar(e_.scale);!started&&e_.scale>=g.dissolveStartScale&&dissolve();},onComplete(){started||dissolve();}});
    // hit reaction (two alternating variants), then head shake
    const tl=gsap.timeline({onComplete:()=>{headShake();ev=false;ew=ew===1?2:1;}});
    gsap.killTweensOf(eyeMeshes.map(m=>m.scale));
    if(ew===1){tl.to(hitOff,{rx:-.45,pz:0,py:.18,duration:.16,ease:'power3.out'}).to(eyeMeshes.map(m=>m.scale),{y:eyeBaseY*.15,duration:.12},0)
      .to(hitOff,{rx:0,py:0,duration:.9,ease:'elastic.out(1,.45)'}).to(eyeMeshes.map(m=>m.scale),{y:eyeBaseY,duration:.4,ease:'power2.out'},'-=.6');}
    else{tl.to(hitOff,{ry:Math.PI*2,duration:1.1,ease:'power3.inOut'}).to(hitOff,{rz:.25,duration:.2,ease:'power2.out'},.1).to(hitOff,{rz:0,duration:.6,ease:'elastic.out(1,.5)'},.5)
      .set(hitOff,{ry:0});}
  };
  cvs.addEventListener('click',e=>{const cm=hitContact(e.clientX,e.clientY);const url=cm&&cm.userData.contactUrl;
    if(url){if(url.startsWith('/'))location.href=url;else if(url.startsWith('#'))location.hash=url;else window.open(url,'_blank','noopener,noreferrer');return;}
    ray.setFromCamera(ndcOf(e.clientX,e.clientY),w);if(ray.intersectObject(ef,true).length)fire();});
  cvs.addEventListener('pointermove',e=>{const t=hitContact(e.clientX,e.clientY);let cur=t?'pointer':'default';
    if(t!==er){er&&gsap.to(er.material,{opacity:1,duration:.55,ease:'expo.out',overwrite:true});er=t;t&&gsap.to(t.material,{opacity:.5,duration:.55,ease:'expo.out',overwrite:true});}
    const st=hitStudio(e.clientX,e.clientY);if(st)cur='pointer';if(st!==overStudio){overStudio=st;Yh&&(hlTween&&hlTween.kill(),hlTween=gsap.to(Yh.material,{opacity:.5*+st,duration:.55,ease:'expo.out'}));}
    ray.setFromCamera(ndcOf(e.clientX,e.clientY),w);if(ray.intersectObject(ef,true).length)cur='pointer';cvs.style.cursor=cur;});

  let hintGone=false;const hideHint=()=>{if(hintGone||!hint)return;hintGone=true;gsap.to(hint,{opacity:0,duration:.5});};
  const clock=new THREE.Clock(); let elapsed=0; const box3=new THREE.Box3();
  const loop=()=>{if(!running)return;raf=requestAnimationFrame(loop);const t=Math.min(clock.getDelta(),.05);elapsed+=t;const a=elapsed;
    // idle blink
    if(!ev&&!eb&&eg.p>=.8&&a-ex>3+2*Math.random()){ex=a;blink();}
    const k=1-Math.pow(1-g.rotationSpeed,60*t),kb=1-Math.pow(1-g.bobLerp,60*t);
    if(ev){eR.x=ey.x;eR.y=ey.y;eR.z=ey.z;}else{eR.x=THREE.MathUtils.lerp(eR.x,c.x,k);eR.y=THREE.MathUtils.lerp(eR.y,c.y,k);eR.z=THREE.MathUtils.lerp(eR.z,c.z,k);}
    ef.rotation.set(eR.x+hitOff.rx,eR.y+hitOff.ry,eR.z+hitOff.rz);
    ef.position.x=THREE.MathUtils.lerp(ef.position.x,ef.userData.baseX,k);
    eC+=t*g.floatSpeed*eT.speed;
    ef.position.y=THREE.MathUtils.lerp(ef.position.y,ef.userData.initialY+(REDUCED?0:Math.sin(eC)*g.floatAmplitude*eT.amp*eg.p)+hitOff.py,kb);
    halo.rotation.z+=t*.35;
    ray.setFromCamera(mouseNdc,w);const n=ray.intersectObject(ef,true);
    S.uHover.value=THREE.MathUtils.lerp(S.uHover.value,+(n.length>0),n.length>0?.1:.05);if(n.length)S.uMousePos.value.copy(n[0].point);
    const vh=visAt(ef.position.z);const sc0=((g.modelSizePx/h)*vh)/(2*ef.userData.halfH)*(J()?.85:o<=1440?.9:1);ef.scale.setScalar(sc0);
    S.uReveal.value=eg.p;S.uTime.value=a;B.uTime.value=a;
    if(eg.p<1){ef.updateMatrixWorld(true);box3.setFromObject(ef);S.uRevealMinY.value=box3.min.y;S.uRevealMaxY.value=box3.max.y+.25*g.revealBand;}
    // horizontal track driven by page scroll; the section unpins when it ends
    if(blocks.length&&rangePx>0){const aa=I.pxToWorld;
      const rect=wrapEl.getBoundingClientRect();
      const target=Math.max(0,Math.min(rangePx,-rect.top));
      if(target>10)hideHint();
      e6+=(target-e6)*.12;if(Math.abs(target-e6)<.05)e6=target;
      const i=-e6*aa;
      F&&(F.position.x=i);
      const mul=innerWidth<=640?.7875:1,rxz=g.wrapZoneRadiusX*mul,ryz=g.wrapZoneRadiusY*mul;
      for(const b of blocks){b.g.position.x=i;
        if(!b.lines)continue;const gx=b.g.position.x,top=b.side==='top';let prev=0;
        // magnetic make-space: each line is pushed off the bot's oval by where its own text sits;
        // inner lines lead, outer lines follow (never overlapping), all easing back afterwards
        b.lines.forEach((L,k)=>{const a0=L.x0+gx,a1=L.x1+gx,near=(a0<=0&&a1>=0)?0:Math.min(Math.abs(a0),Math.abs(a1)),q=near/rxz;let need=0;
          if(q<1){const ez=ryz*Math.sqrt(1-q*q)+g.wrapPadding;need=top?Math.max(0,ez-(L.baseY-L.half)):Math.min(0,-ez-(L.baseY+L.half));}
          need=top?Math.max(need,prev):Math.min(need,prev);
          L.shift=THREE.MathUtils.lerp(L.shift,need,Math.max(.1,g.wrapTextLerp-k*.012));
          if(top)L.shift=Math.max(L.shift,prev);else L.shift=Math.min(L.shift,prev);
          prev=L.shift;L.m.position.y=L.baseY+L.shift;});
        }}
    B.uDiscScreenRadius.value=e_.scale/visAt(disc.position.z);
    disc.visible=false;ef.visible=false;renderer.setRenderTarget(rt);renderer.render(v,w);disc.visible=true;ef.visible=true;renderer.setRenderTarget(null);renderer.render(v,w);};
  const resize=()=>{const no=host.clientWidth,nh=host.clientHeight;if(!no||!nh)return;const changed=no!==o||nh!==h;o=no;h=nh;w.aspect=o/h;w.updateProjectionMatrix();renderer.setSize(o,h);rt.setSize(o*dpr,h*dpr);B.uRes.value.set(o,h);
    if(changed||!F){buildAll();syncHeight();}};
  window.addEventListener('resize',()=>{if(running)resize();});
  const ready=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1200))]);
  let built=false;
  const start=()=>{running=true;clock.getDelta();
      ready.then(()=>{if(!built){built=true;buildAll();}resize();});
      eG&&eG.kill();eg.p=0;
      if(REDUCED)eg.p=1;else eG=gsap.to(eg,{p:1,duration:g.revealDuration,delay:built?.45:g.revealDelay,ease:g.revealEase});
      armSleep();loop();if(hint){hintGone=false;gsap.fromTo(hint,{opacity:0,x:-8},{opacity:1,x:0,duration:.9,delay:1.6,ease:'expo.out'});}};
  const stop=()=>{running=false;cancelAnimationFrame(raf);eD&&clearTimeout(eD);if(eb)wake();};
  start();
  return ()=>{stop();try{renderer.dispose();host.innerHTML='';}catch(e){}};
}
