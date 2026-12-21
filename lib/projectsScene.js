import * as THREE from 'three';
import gsap from 'gsap';
import { WORK } from './work';

const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EXPO = 'expo.out';

const PROJECT_ITEMS = WORK.slice(0, 24);

function makeVideo(src){
  const v=document.createElement('video');
  v.crossOrigin='anonymous'; v.muted=true; v.loop=true; v.playsInline=true;
  v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.preload='metadata'; v.src=src;
  return v;
}
function textCanvas(text,size,font,color,track=0){
  const dpr=Math.min(devicePixelRatio,2);
  const set=c=>{c.font=`${size}px ${font}`;c.textBaseline='alphabetic';if('letterSpacing' in c)c.letterSpacing=`${track}px`;};
  const m=document.createElement('canvas').getContext('2d'); set(m);
  const mt=m.measureText(text); const w=Math.ceil(mt.width)+2; const asc=mt.actualBoundingBoxAscent||size*.8;
  const h=Math.ceil(asc+(mt.actualBoundingBoxDescent||size*.2))+2;
  const cv=document.createElement('canvas'); cv.width=Math.max(1,w*dpr); cv.height=Math.max(1,h*dpr);
  const c=cv.getContext('2d',{willReadFrequently:true}); c.scale(dpr,dpr); set(c); c.fillStyle=color; c.fillText(text,1,1+asc);
  return {cv,w,h,asc};
}

// Ported from the sphere-gallery "projects" view: WebGL tile grid with glass lens bands.
export function initProjectsScene({ host, pCur, lb, lbv, lbT, lbC, lbD, lbClose }) {
  const o={cols:3,tileAspect:16/9,pagePadPx:8,headTopPx:200,headBotPx:80,headGroteskSizePx:16,headTeodorSizePx:17,headGroteskTrackPct:-.01,headLineMul:1.2,
    colGapPx:8,rowGapPx:40,imgTextGapPx:12,titleSizePx:12,catSizePx:13,titleCatGapPx:6,chipMarginPx:8,chipPadXPx:8,chipPadTopPx:6,chipPadBottomPx:4,
    chipRadiusPx:4,chipSizePx:12,chipBgAlpha:.45,chipBlurPx:40,textBlockPadPx:6,footerTopPx:240,footerSizePx:13,glassBandTopPct:.08,glassBandBotPct:.08,
    glassStrength:1,glassCurve:1,bg:'#0c0c0d',ink:'#ededeb',mute:'#8a8a88',ease:.12,hoverEase:'power4.out',hoverFadeDuration:.45,hoverFadeEase:'power2.out',hoverBreakpointPx:1024,
    titleFont:'500 {s}px Geist, sans-serif',catFont:'400 {s}px Newsreader, serif'};
  const font=(f,s)=>f.replace('{s}',s);
  let p=host.clientWidth,P=host.clientHeight; const dpr=Math.min(devicePixelRatio,2);
  const scene=new THREE.Scene(); const fov=35*Math.PI/180; const cam=new THREE.PerspectiveCamera(35,p/P,1,1e4);
  const placeCam=()=>{cam.position.set(p/2,-P/2,P/2/Math.tan(fov/2));cam.lookAt(p/2,-P/2,0);cam.aspect=p/P;cam.updateProjectionMatrix();};placeCam();
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(dpr);renderer.setSize(p,P);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(new THREE.Color(o.bg),1);
  renderer.domElement.style.touchAction='none'; host.appendChild(renderer.domElement);
  const B=new THREE.Group(); scene.add(B);
  const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
  const TILE_FS=`uniform sampler2D uTex;uniform sampler2D uTex2;uniform float uOpacity,uMix,uReveal,uTime;uniform vec2 uUvScale,uUvOffset,uUvScale2,uUvOffset2;varying vec2 vUv;
    void main(){float sweep=fract(uTime*.6);float pos=(vUv.x+vUv.y)*.5;float band=smoothstep(.18,0.,abs(pos-sweep));vec3 skel=vec3(.085)+band*.035;
    vec4 c=texture2D(uTex,vUv*uUvScale+uUvOffset);vec4 v=texture2D(uTex2,vUv*uUvScale2+uUvOffset2);c=mix(c,v,uMix);
    vec3 rgb=mix(skel,c.rgb,uReveal);float a=mix(1.,c.a,uReveal)*uOpacity;gl_FragColor=vec4(rgb,a);}`;
  const TEXT_FS=`uniform sampler2D uTex;uniform float uOpacity;varying vec2 vUv;void main(){vec4 c=texture2D(uTex,vUv);gl_FragColor=vec4(c.rgb,c.a*uOpacity);}`;
  const CHIP_FS=`uniform sampler2D uTex,uSrc,uSrc2;uniform float uOpacity,uMix,uReveal,uRadiusPx,uBlurPx,uBgAlpha;uniform vec2 uUvScale,uUvOffset,uUvScale2,uUvOffset2,uImgSizePx,uOriginPx,uSizePx;varying vec2 vUv;
    const int TAPS=32;
    void main(){vec2 p=(vUv-.5)*uSizePx;vec2 b=uSizePx*.5-uRadiusPx;vec2 q=abs(p)-b;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-uRadiusPx;float cover=1.-smoothstep(-.5,.5,sd);if(cover<=0.)discard;
    vec2 px=uOriginPx+vec2(vUv.x,1.-vUv.y)*uSizePx;vec2 base=vec2(px.x/uImgSizePx.x,1.-px.y/uImgSizePx.y);vec2 base1=base*uUvScale+uUvOffset;vec2 base2=base*uUvScale2+uUvOffset2;
    vec2 r1=(uBlurPx/uImgSizePx)*uUvScale;vec2 r2=(uBlurPx/uImgSizePx)*uUvScale2;vec3 acc=vec3(0.);
    for(int i=0;i<TAPS;i++){float fi=float(i);float a=fi*2.39996323;float rad=sqrt((fi+.5)/float(TAPS));vec2 dir=vec2(cos(a),sin(a))*rad;acc+=mix(texture2D(uSrc,base1+dir*r1).rgb,texture2D(uSrc2,base2+dir*r2).rgb,uMix);}
    vec3 backdrop=mix(vec3(.085),acc/float(TAPS),uReveal);vec3 glass=mix(backdrop,vec3(.05),uBgAlpha);vec4 t=texture2D(uTex,vUv);gl_FragColor=vec4(mix(glass,t.rgb,t.a),cover*uOpacity);}`;
  const LENS_FS=`uniform sampler2D tDiffuse;uniform float uBandTop,uBandBot,uStrength,uCurve,uChromaticAberration;varying vec2 vUv;
    float sag(float t){t=clamp(pow(t,uCurve),0.,1.);return 1.-sqrt(1.-t*t);}
    void main(){vec2 uv=vUv;float dist=0.;
    if(uBandTop>0.&&uv.y>1.-uBandTop){float t=(uv.y-(1.-uBandTop))/uBandTop;dist=sag(t)*uBandTop*uStrength;uv.y-=dist;}
    else if(uBandBot>0.&&uv.y<uBandBot){float t=(uBandBot-uv.y)/uBandBot;dist=sag(t)*uBandBot*uStrength;uv.y+=dist;}
    uv=clamp(uv,vec2(0.),vec2(1.));
    if(dist==0.||uChromaticAberration==0.){gl_FragColor=vec4(texture2D(tDiffuse,uv).rgb,1.);}
    else{vec3 fc=vec3(0.);vec3 ws=vec3(0.);for(int i=0;i<16;i++){float t=float(i)/15.;vec3 w=vec3(smoothstep(.8,.2,t),smoothstep(0.,.5,t)*smoothstep(1.,.5,t),smoothstep(.2,.8,t));
    float shift=(t-.5)*uChromaticAberration*dist*30.;vec2 su=clamp(uv+vec2(0.,shift),vec2(0.),vec2(1.));fc+=texture2D(tDiffuse,su).rgb*w;ws+=w;}
    gl_FragColor=vec4(fc/ws,1.);}
    #include <colorspace_fragment>
    }`;
  const rt=new THREE.WebGLRenderTarget(p*dpr,P*dpr,{samples:4,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,colorSpace:THREE.SRGBColorSpace});
  const lensU={tDiffuse:{value:rt.texture},uBandTop:{value:o.glassBandTopPct},uBandBot:{value:o.glassBandBotPct},uStrength:{value:o.glassStrength},uCurve:{value:o.glassCurve},uChromaticAberration:{value:.01}};
  const postScene=new THREE.Scene(), postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:lensU,vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:LENS_FS,depthTest:false,depthWrite:false})));

  // place a mesh by its top-left in page px
  const place=(m,x,y,w,h)=>{m.position.set(x+w/2,-(y+h/2),0);};
  const texts=[];
  const makeText=(text,size,f,color,track=0)=>{
    const r=textCanvas(text,size,f,color,track);const tex=new THREE.CanvasTexture(r.cv);tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(r.w,r.h),new THREE.ShaderMaterial({uniforms:{uTex:{value:tex},uOpacity:{value:1}},vertexShader:VS,fragmentShader:TEXT_FS,transparent:true,depthWrite:false}));
    m.userData={text,size,f,color,track,wPx:r.w,hPx:r.h,ascentPx:r.asc};texts.push(m);return m;};
  const redrawText=(m,shown)=>{const u=m.userData;const r=textCanvas(shown,u.size,u.f,u.color,u.track);const old=m.material.uniforms.uTex.value;
    const tex=new THREE.CanvasTexture(r.cv);tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;m.material.uniforms.uTex.value=tex;old&&old.dispose();
    if(Math.abs(r.w-u.wPx)>.5||Math.abs(r.h-u.hPx)>.5){u.wPx=r.w;u.hPx=r.h;u.ascentPx=r.asc;m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(r.w,r.h);}};

  const coverUv=(scale,offset,ta,box)=>{if(ta>box){scale.set(box/ta,1);offset.set((1-box/ta)/2,0);}else{scale.set(1,ta/box);offset.set(0,(1-ta/box)/2);}};
  const blank=new THREE.DataTexture(new Uint8Array([22,22,24,255]),1,1);blank.needsUpdate=true;
  const tiles=PROJECT_ITEMS.map((item,i)=>{
    const u={uTex:{value:blank},uTex2:{value:blank},uOpacity:{value:1},uMix:{value:0},uReveal:{value:0},uTime:{value:0},uUvScale:{value:new THREE.Vector2(1,1)},uUvOffset:{value:new THREE.Vector2()},uUvScale2:{value:new THREE.Vector2(1,1)},uUvOffset2:{value:new THREE.Vector2()}};
    const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:TILE_FS,transparent:true,depthWrite:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);B.add(mesh);
    const title=makeText(item.title,o.titleSizePx,font(o.titleFont,o.titleSizePx),o.ink);const cat=makeText(item.cat+', '+item.year,o.catSizePx,font(o.catFont,o.catSizePx),o.mute);
    B.add(title,cat);
    // frosted chip (blurs the tile's own media)
    const chipTxt=textCanvas(String(i+1).padStart(2,'0')+'  '+item.cat,o.chipSizePx,font(o.titleFont,o.chipSizePx),'#ededeb');
    const cw=chipTxt.w+o.chipPadXPx*2,ch=chipTxt.h+o.chipPadTopPx+o.chipPadBottomPx;const cc=document.createElement('canvas');cc.width=cw*dpr;cc.height=ch*dpr;
    const cx=cc.getContext('2d');cx.drawImage(chipTxt.cv,o.chipPadXPx*dpr,o.chipPadTopPx*dpr);const ctex=new THREE.CanvasTexture(cc);ctex.colorSpace=THREE.SRGBColorSpace;
    const cu={uTex:{value:ctex},uSrc:u.uTex,uSrc2:u.uTex2,uMix:u.uMix,uReveal:u.uReveal,uUvScale:u.uUvScale,uUvOffset:u.uUvOffset,uUvScale2:u.uUvScale2,uUvOffset2:u.uUvOffset2,
      uOpacity:{value:1},uImgSizePx:{value:new THREE.Vector2(1,1)},uOriginPx:{value:new THREE.Vector2()},uSizePx:{value:new THREE.Vector2(cw,ch)},uRadiusPx:{value:o.chipRadiusPx},uBlurPx:{value:o.chipBlurPx},uBgAlpha:{value:o.chipBgAlpha}};
    const chip=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.ShaderMaterial({uniforms:cu,vertexShader:VS,fragmentShader:CHIP_FS,transparent:true,depthWrite:false}));chip.renderOrder=3;chip.userData={wPx:cw,hPx:ch};B.add(chip);
    return {item,mesh,mat,u,title,cat,chip,top:0,h:0,loaded:false,hoverReady:false};
  });
  const loadTile=t=>{if(t.loaded)return;t.loaded=true;const v=makeVideo(t.item.src);v.preload='auto';t.video=v;
    v.addEventListener('loadeddata',()=>{try{v.currentTime=Math.min(1.2,(v.duration||2)*.3);}catch(e){}},{once:true});
    v.addEventListener('seeked',()=>{const c=document.createElement('canvas');const w=480,h=Math.round(480*v.videoHeight/v.videoWidth)||270;c.width=w;c.height=h;
      c.getContext('2d').drawImage(v,0,0,w,h);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;t.u.uTex.value=tex;
      coverUv(t.u.uUvScale.value,t.u.uUvOffset.value,w/h,o.tileAspect);
      const vt=new THREE.VideoTexture(v);vt.colorSpace=THREE.SRGBColorSpace;t.vtex=vt;coverUv(t.u.uUvScale2.value,t.u.uUvOffset2.value,v.videoWidth/v.videoHeight,o.tileAspect);
      t.hoverReady=true;gsap.to(t.u.uReveal,{value:1,duration:.8,ease:'power2.out'});
      if(t.wantVideo)attach(t);},{once:true});
  };
  const attach=t=>{if(!t.hoverReady){t.wantVideo=true;return;}t.u.uTex2.value=t.vtex;t.video.play().catch(()=>{});gsap.to(t.u.uMix,{value:1,duration:o.hoverFadeDuration,ease:o.hoverFadeEase,overwrite:true});};
  const detach=t=>{t.wantVideo=false;if(!t.hoverReady)return;gsap.to(t.u.uMix,{value:0,duration:o.hoverFadeDuration,ease:o.hoverFadeEase,overwrite:true,onComplete:()=>{if(!t.wantVideo&&t.video){t.video.pause();t.u.uTex2.value=blank;}}});};

  // headline + footer
  const hA=makeText('A Curated Selection of ',o.headGroteskSizePx,font('500 {s}px Geist, sans-serif',o.headGroteskSizePx),o.ink,o.headGroteskSizePx*o.headGroteskTrackPct);
  const hB=makeText('Websites and Landing Pages',o.headTeodorSizePx,font(o.catFont,o.headTeodorSizePx),o.ink);
  const hB1=makeText('Websites and',o.headTeodorSizePx,font(o.catFont,o.headTeodorSizePx),o.ink);
  const hB2=makeText('Landing Pages',o.headTeodorSizePx,font(o.catFont,o.headTeodorSizePx),o.ink);
  [hA,hB,hB1,hB2].forEach(m=>B.add(m));
  const fA=makeText('Msquare Solutions — Portfolio 2026',o.footerSizePx,font(o.catFont,o.footerSizePx),o.mute),fL=makeText('Msquare Solutions',o.footerSizePx,font(o.catFont,o.footerSizePx),o.mute),fR=makeText('Portfolio 2026',o.footerSizePx,font(o.catFont,o.footerSizePx),o.mute);
  [fA,fL,fR].forEach(m=>B.add(m));

  let pageH=P;
  const layout=()=>{
    o.cols=p<=640?1:p<=1024?2:3;
    const cw=(p-2*o.pagePadPx-o.colGapPx*(o.cols-1))/o.cols, mob=p<=640;
    hB.visible=!mob;hB1.visible=mob;hB2.visible=mob;
    const rows=mob?[[hA,hB1],[hB2]]:[[hA,hB]]; const lh=Math.round(o.headTeodorSizePx*o.headLineMul);
    let base=o.headTopPx+Math.max(...rows[0].map(e=>e.userData.ascentPx)),bottom=o.headTopPx;
    rows.forEach((row,ri)=>{if(ri>0)base+=lh;const tw=row.reduce((s,e)=>s+e.userData.wPx,0);let x=(p-tw)/2;
      row.forEach(e=>{const y=base-e.userData.ascentPx;place(e,x,y,e.userData.wPx,e.userData.hPx);x+=e.userData.wPx;bottom=Math.max(bottom,y+e.userData.hPx);});});
    const start=bottom+o.headBotPx; const rowBot=[]; let y=start,maxY=start;
    tiles.forEach((t,a)=>{const i=a%o.cols,n=Math.floor(a/o.cols),x=o.pagePadPx+i*(cw+o.colGapPx),h=cw/o.tileAspect;if(i===0)y=n===0?start:rowBot[n-1]+o.rowGapPx;
      t.mesh.geometry.dispose();t.mesh.geometry=new THREE.PlaneGeometry(cw,h);place(t.mesh,x,y,cw,h);t.top=y;t.h=h;t.x=x;t.w=cw;
      const cy=Math.round(y+o.chipMarginPx),cxp=Math.round(x+o.chipMarginPx);const cu=t.chip.material.uniforms;cu.uImgSizePx.value.set(cw,h);cu.uOriginPx.value.set(cxp-x,cy-y);
      place(t.chip,cxp,cy,t.chip.userData.wPx,t.chip.userData.hPx);
      let f=y+h+o.imgTextGapPx;place(t.title,x,f,t.title.userData.wPx,t.title.userData.hPx);f+=t.title.userData.hPx+o.titleCatGapPx;place(t.cat,x,f,t.cat.userData.wPx,t.cat.userData.hPx);
      f+=t.cat.userData.hPx+o.textBlockPadPx;rowBot[n]=Math.max(rowBot[n]||0,f);maxY=Math.max(maxY,f);});
    const fy=maxY+o.footerTopPx;fA.visible=!mob;fL.visible=mob;fR.visible=mob;
    if(mob){place(fL,o.pagePadPx,fy,fL.userData.wPx,fL.userData.hPx);place(fR,p-o.pagePadPx-fR.userData.wPx,fy,fR.userData.wPx,fR.userData.hPx);maxY=fy+fL.userData.hPx+20;}
    else{place(fA,(p-fA.userData.wPx)/2,fy,fA.userData.wPx,fA.userData.hPx);maxY=fy+fA.userData.hPx+20;}
    pageH=Math.max(P,maxY);
  };
  layout();

  // scramble reveal on the headline (letters resolve from glyph noise)
  const GLY='.:·,;_';
  const scramble=(m,delay)=>{if(REDUCED)return;const full=m.userData.text;const st={t:0};m.material.uniforms.uOpacity.value=0;
    gsap.to(m.material.uniforms.uOpacity,{value:1,duration:.3,delay});
    let last=-1;gsap.to(st,{t:1,duration:1.1,delay,ease:'power2.out',onUpdate:()=>{const f=Math.floor(st.t*30);if(f===last)return;last=f;
      const shown=[...full].map((c,i)=>{if(c===' ')return c;const k=i/full.length;return st.t>k*.7+.3*Math.random()?c:GLY[(Math.random()*GLY.length)|0];}).join('');redrawText(m,shown);},
      onComplete:()=>redrawText(m,full)});};

  // ---- scroll (wheel + touch inertia) ----
  let ex=0,eg=0,eP=0,touching=false,ty=0,tt=0;
  const maxS=()=>Math.max(0,pageH-P), clampS=v=>Math.min(maxS(),Math.max(0,v));
  const cv=renderer.domElement;
  cv.addEventListener('wheel',e=>{e.preventDefault();eP=0;ex=clampS(ex+e.deltaY);},{passive:false});
  cv.addEventListener('touchstart',e=>{if(e.touches.length!==1){touching=false;return;}touching=true;ty=e.touches[0].clientY;tt=performance.now();eP=0;},{passive:true});
  cv.addEventListener('touchmove',e=>{if(!touching||e.touches.length!==1)return;e.cancelable&&e.preventDefault();const y=e.touches[0].clientY,d=ty-y;ty=y;const n=performance.now(),dt=Math.max(1,n-tt);tt=n;eP=d/dt*16;ex=clampS(ex+d);},{passive:false});
  cv.addEventListener('touchend',e=>{if(e.touches.length===0)touching=false;},{passive:true});

  // ---- hover / cursor bubble / click ----
  const pc=pCur;gsap.set(pc,{xPercent:-50,yPercent:-50,opacity:0,scale:.6});
  const qx=gsap.quickTo(pc,'x',{duration:.5,ease:'power3.out'}),qy=gsap.quickTo(pc,'y',{duration:.5,ease:'power3.out'});
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),meshes=tiles.map(t=>t.mesh);let hov=null;
  const touch='ontouchstart' in window||navigator.maxTouchPoints>0;
  const pick=(cx,cy)=>{const r=cv.getBoundingClientRect();ndc.x=((cx-r.left)/r.width)*2-1;ndc.y=-((cy-r.top)/r.height)*2+1;ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(meshes,false);return h.length?tiles.find(t=>t.mesh===h[0].object):null;};
  const setHov=t=>{if(t===hov)return;if(hov&&!(p<=o.hoverBreakpointPx||touch))detach(hov);hov=t;
    if(t&&p>o.hoverBreakpointPx&&!touch){loadTile(t);attach(t);}
    if(!touch){gsap.killTweensOf(pc,'opacity,scale');gsap.to(pc,{opacity:t?1:0,scale:t?1:.8,duration:t?.75:.6,ease:o.hoverEase});}
    cv.style.cursor=t?'pointer':'default';};
  let pend=false,mx=0,my=0;
  const onMove=e=>{if(!running||e.pointerType==='touch')return;qx(e.clientX);qy(e.clientY);mx=e.clientX;my=e.clientY;pend=true;};
  window.addEventListener('pointermove',onMove);
  let downAt=null;cv.addEventListener('pointerdown',e=>{downAt={x:e.clientX,y:e.clientY};});
  cv.addEventListener('click',e=>{if(downAt&&Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)>8)return;const t=pick(e.clientX,e.clientY);if(t)openLightbox(t.item);});

  // mobile: the tile nearest the viewport centre swaps to its clip
  let mobActive=null;
  const mobileSwap=()=>{if(p>o.hoverBreakpointPx&&!touch)return;const mid=eg+P/2;let best=null,bd=1e9;tiles.forEach(t=>{const d=Math.abs(t.top+t.h/2-mid);if(d<bd){bd=d;best=t;}});
    if(best!==mobActive){mobActive&&detach(mobActive);mobActive=best;best&&attach(best);}};

  let raf=0,running=false,t0=performance.now(),frames=0;
  const loop=()=>{if(!running)return;raf=requestAnimationFrame(loop);
    if(!touching&&Math.abs(eP)>.05){ex=clampS(ex+eP);eP*=.95;if(ex<=0||ex>=maxS())eP=0;}
    eg+=(ex-eg)*o.ease; if(Math.abs(ex-eg)<.01)eg=ex; B.position.y=eg;
    const time=(performance.now()-t0)/1000; tiles.forEach(t=>{t.u.uTime.value=time;if(!t.loaded&&t.top<eg+P*1.6&&t.top+t.h>eg-P*.6)loadTile(t);});
    if(pend){pend=false;setHov(pick(mx,my));}
    if(++frames%10===0)mobileSwap();
    renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(postScene,postCam);};
  const resize=()=>{p=host.clientWidth;P=host.clientHeight;if(!p||!P)return;renderer.setSize(p,P);rt.setSize(p*dpr,P*dpr);placeCam();layout();ex=clampS(ex);};
  window.addEventListener('resize',resize);
  document.fonts&&document.fonts.ready.then(()=>{texts.forEach(m=>redrawText(m,m.userData.text));layout();});

  // tiles rise in on entry
  const enter=()=>{if(REDUCED)return;scramble(hA,.15);scramble(hB,.3);scramble(hB1,.3);scramble(hB2,.4);
    tiles.forEach((t,i)=>{const d=.35+(i%o.cols)*.08+Math.floor(i/o.cols)*.06;[t.mat,t.chip.material,t.title.material,t.cat.material].forEach(m=>{m.uniforms.uOpacity.value=0;gsap.to(m.uniforms.uOpacity,{value:1,duration:.9,delay:d,ease:'power2.out'});});
      const y0=t.mesh.position.y;[t.mesh,t.chip,t.title,t.cat].forEach(m=>{const y=m.position.y;gsap.fromTo(m.position,{y:y-60},{y,duration:1.2,delay:d,ease:EXPO});});});};

  /* lightbox for project tiles */
  function openLightbox(it){lbT.textContent=it.title;lbC.textContent=it.cat+', '+it.year;lbD.textContent=it.desc;
    lbv.src=it.src;lbv.play().catch(()=>{});gsap.set(lb,{visibility:'visible'});gsap.fromTo(lb,{opacity:0},{opacity:1,duration:.45,ease:'power2.out'});
    gsap.fromTo(lbv,{scale:.94,y:20},{scale:1,y:0,duration:.9,ease:EXPO});}
  function closeLightbox(){gsap.to(lb,{opacity:0,duration:.35,ease:'power2.in',onComplete:()=>{gsap.set(lb,{visibility:'hidden'});lbv.pause();lbv.removeAttribute('src');lbv.load();}});}
  lbClose.addEventListener('click',closeLightbox);
  const onLbClick=e=>{if(e.target===lb)closeLightbox();};
  lb.addEventListener('click',onLbClick);
  const onKey=e=>{if(e.key==='Escape'&&lb.style.visibility==='visible')closeLightbox();};
  window.addEventListener('keydown',onKey);
  running=true;resize();loop();enter();
  return ()=>{running=false;cancelAnimationFrame(raf);tiles.forEach(t=>{t.video&&t.video.pause();});window.removeEventListener('keydown',onKey);lb.removeEventListener('click',onLbClick);lbClose.removeEventListener('click',closeLightbox);host.innerHTML='';try{renderer.dispose();}catch(e){}};
}
