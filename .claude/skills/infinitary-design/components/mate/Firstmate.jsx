import React from "react";
// The Firstmate: the captain's tiger. One flat face filled in the accent, its two eyes cut out in the page color, nothing behind it but the listening frame.
// idle = breathes on a 4.2 s cosine · listening = stands 4% larger with its eyes wide, an open hexagon frame holds still behind it and only its light breathes slowly, the corners first and the sides after · working = scans side to side on a 2.4 s cosine, eyes half closed
// Every effect is a hairline (1.3 px at 280 px) or a flat fill in the page color or the accent: no gradient, blur, shadow or glow, so it reads the same on a light page and a dark one.
// The outline is tiger.svg's own path data, filled with Path2D. The app's src/renderer/src/character/ is the reference; it also follows the pointer and plays the emotes and fidgets, which this mock leaves out.
const TIGER_FACE="M460.1,220.5l-1.4,8-3.5,12.7c-.5,2,.4,3.5,1.8,4.6s3.3,1.2,5.2.4c7.1-3,14.5-5.2,22.2-5.2,7.8,0,6.1.5,8.8,1.9s3.7,1.8,5.2,3.3c2.9,2.7,4,6.7,3.9,10.5,0,3.8,0,5.6-.7,8.5-.6,2.5-1.2,5-2.2,7.3l-3.8,8.8c-1.5,3.5-8,15.1-10.3,18.1s-2.4,3.2-3.6,4.9l-1.9,2.7c-.7,1-1.5,2-2.3,2.9s-1.8,1.3-2.3,2.3c-.8,1.4-2,2.5-3.1,3.7l-6,6.7c-1.1,1.2-2,2.2-3.3,3.3-2.8,2.4-4.9,5.4-7.5,8.2s-5.7,5.4-2.9,9.5,5,3.5,8,4.4l5.4,1.5c8,2.2,20.4,3.3,27.1,12.9,1.1,1.5,1.5,3.3,2.2,5,3.4,8.8,1.9,17.5-3.5,25.3s-2.7,3.1-4.1,4.7c-4.6,5.3-9.1,10.5-14.4,15.2s-6.9,5.1-9.5,6.9l-6.7,4.7-5.7,3.5c-8.5,5.2-23.4,6.9-33.3,8.2-3.3.4-6.3.3-9.7.5l-12.4.3-7.1.7c-4.4.4-8.6.9-12.9,1.4l-4.4.6c-3.7.5-7.3.9-11.2,1.1l-15.3,1-10.1.5-10.5.4c-2.1,0-4,.1-6.2.2l-18.2.3c-1.2,0-2.4-.6-3.5-.4-2,.3-3.9-.1-5.9-.1h-13.6c-5-.1-9.9.3-15,.5l-5,.2c-7.3.3-14.5.7-21.8.9l-8.1.2h-18.4c-4.8.1-9.5,0-14.3-.3s-7.8-1-11.8-1.4l-8.8-1-5.8-.7-5-.8c-11.4-1.8-18.6-1.5-31-6.5-6.5-2.6-12.6-5.6-18.2-9.9-5.2-3.9-7.2-6.5-10.2-12.3s-5.4-13.6-6.8-20.9c-1.4-7.3,0-2.7,0-3.9-.2-4.1.7-7.7,2.1-11.4,2.9-8,8.7-14.3,16.8-17.2,8.1-2.9,8.2-2.5,12.4-3.5s5.2-1.4,8-1.8c4.6-.7,7.6,1.3,9.7-.8s1.2-2.2,1.1-3.7c-.3-4.9-5.1-3.3-10.3-8.5-2.3-2.3-4.4-4.5-6.2-7.2l-4.6-7.1-2.4-4.1c-2.4-4.1-7.1-13.1-8.8-17.4l-2.5-6.6c-2.8-7.3-4.7-14.3-2.2-22,.5-1.7,1.2-3.6,2.9-4.5,3.6-1.8,7.3-3.3,11.2-4.2s7-.6,10.5-.5,5.4-.2,8,.2l12,2c2.4.4,4.7,1.1,6.9,2,.8-.5,2.2-.9,2.7-1.8,2.2-4.1-.3-7.5-2.2-10.7l-6.3-10.6c-.9-1.4-1.5-2.9-2.4-4.2-1.6-2.3-2.6-4.9-3.5-7.5s-1.4-3.1-2-4.9c-3.6-12-4.4-17.5-4.5-30.2s1-16.5,4.2-24.3,1.9-3.7,3.5-4.6,4.8-1.8,7.3-1.8c13.7,0,26.9,1.4,38.6,8.6,11.8,7.2,4.1,2.5,6.2,4.1l11.6,9c2.4,1.8,4.5,3.6,6.9,5.3s6.3,5.7,8.7,7.5l6.6,5.1c1.4,1.1,3.3,1.6,4.6,2.8s1.6,1.6,2.9.8c4.2-2.3,12-9.6,16.9-12.9l4.1-2.8c3.1-2.1,6.3-4,9.6-5.8s9.2-4.8,11.1-3.7,2.6,2.2,3.1,3.7c5.2,13.7,3.1,16.4,2.9,28.5v6.2c-.8.4-1.4-.3-2.1-.4l-7.7-1.3c-3-.5-6.1-.7-9.2-.5-5.9.2-18.9,4-23,8s-4.4,6.5-3.4,9.9,5,6.4,8.6,8,4.4,1.4,6.7,2c12.8,2.8,18,1.4,29.4,3.2s3,0,4.4.6c-.9,2.5-.3,12.2-.7,12.7s-.4.3-.8.3c-4.5-.2-8.8.2-13.4.3s-13.3,1.7-17.4,3.2c-4.1,1.5-4.4,2.8-5.6,5.3s-.5,6.9,2.9,9l3.8,2.4c5.6,3.5,18.6,6.9,25.3,8.8,3.3,1,6.5,2.1,10.1,2.1,0,1.7-.6,2.8-.5,4.1.3,4.1,1.6,8,2.4,12l2.2,11.2c.4,1.9.3,3.8.8,5.6s.3,6.1,4.1,6.3c3.2.1,5.1-1.9,6.7-4.3,2.2-3.2,3.7-6.3,5-9.9l4.7-12.6,3.9-9.8c.8-2,1.6-3.8,1-6.3,9.2-3.1,18.6-5,28.1-6,3.2-.3,6.1-1.2,9.2-1.9s2.3-1,3.3-1.9c2.4-1.9,3.1-5.1,1.1-7.5-5.1-6.4-12.4-8.9-20.2-11.4-3.8-1.2-7.7-1.6-11.6-2.2s-6.1-1.2-9.4-1.2c-.3-3.7-.3-6.9,0-10.5l11.9-4.6,7.2-2.3c1.8-.5,3.3-1.2,5.2-1.6,3.5-1,9.1-3.1,9-7.3,0-4.3-7.6-7.6-10.3-9.2s-3.5-1.5-5.3-2.2c-5.4-2.3-11.6-4.3-17.4-5.1-.7-.5-.2-1.9-.3-2.6-.1-3.7.4-7.2.4-10.9s.1-19,2.7-21.9c5.2,2.7,10.3,5.6,14.8,9.4l4.4,3.7,6.5,6.2c1.3,1.2,2.1,2.9,3.3,4.3,4,5,5.3,10.3,8.9,15.8,1,1.4,2.3,1.9,3.9,2s3.6-.3,4.1-2.1l1-3.1c.3-1.1,8.4-10.5,9.6-12.2,5.2-6.5,10.6-12.4,16.7-18.2l3.9-3.7c3.7-3.5,8.6-6.6,13.1-9.1,4.5-2.5,6.5-2.9,10.1-3.1s2.5-.4,3.9-.5c6.2-.1,12,2,17.3,4.8,1.8,1,3.4,2,4.4,3.9,1.6,3.3,2.2,7.1,2.1,10.8v3.9c-.2,8.1-.6,14.1-2,22.4h.5ZM306.1,381.5c3.2,1.6,8.8,5.2,11.4,1.8l6.5-8.2c2.1-2.7,4.1-5.3,5.7-8.2,1.6-2.9-2.4-6.5-4.6-7.1s-5.4-.7-8.2-.5l-7.8.5c-3,.2-5.7.8-7.8,2.9l-5.8.3c-1.8,0-3.7.6-5.2,1.8s-1.9,3.1-1.4,4.6c1.5,4.4,12.8,9.9,17.3,12h0Z";
const TIGER_EYE_RIGHT="M416.1,345.1c-.5-3.7-2.1-7.3-3.9-10.6-1.8-3.3-6.7-6.5-10.4-7.2-4.2-.8-8.6-1.2-10.9,3s-1.8,1.1-2.7,2c-6.7,6.5-9.2,17.2-4.7,25.7,2.6,4.8,8.5,6.8,13.5,7.3,5,.5,3.8-.3,5.8-.4s4.7-1,6.9-2.4c6.7-4,7.4-10.2,6.3-17.4h0Z";
const TIGER_EYE_LEFT="M238.5,372.2c1.4-1.8,2.7-4.3,3-6.7,1.2-10.9-3.6-18.7-13.3-23.5-3.5-1.8-8-2-11.1.6s-2,1.9-3.3,2.8c-3.3,2.4-5.5,6.1-6.5,10.1-1.9,8.2-.9,16.8,7,21.2,7.8,4.4,18.5,2.9,24-4.4h0Z";
// tiger.svg is 446 units square. FACE is the face's own box; EYE_AT is where each eye blinks and looks about.
const BOX=446,FACE={x:96.08,y:169.6,w:406.225,h:274.638};
const EYE_AT={right:{x:398.833,y:346.126},left:{x:224.076,y:359.908}};
const FACE_SHARE=0.62; // the face's width, as a share of the canvas
const MOVE={breatheS:4.2,breathe:{sx:0.018,sy:0.015},scanS:2.4,sway:0.015,listeningScale:1.04,blinkS:4.6,blinkMs:160};
const LOOK={gain:0.6,slideY:0.015+18/446,eyeY:8/446};
const EYE={lidGain:1.5,slit:0.12,wideMin:0.9,wideMax:1.15};
const TARGETS={idle:{scale:1,lid:0,wide:1,gaze:0},listening:{scale:MOVE.listeningScale,lid:0,wide:1.22,gaze:0.9},working:{scale:1,lid:0.32,wide:0.95,gaze:0}};
TARGETS.thinking=TARGETS.working; // legacy alias: thinking and working are one state
const CALM={rise:1.2,fall:2.4,breathS:6,breathMax:0.35,lagS:0.9,levelLift:0.07,gain:2.4,still:0.2};
// The listening frame, as shares of the canvas: corner brackets and side middles about the middle of the face's filled area (calmCenter() in the app's calm.ts), at rest for the still frame.
const FRAME={corners:0.405,sides:0.455,arm:0.18,span:0.6,sideShare:0.55,center:{listening:[-0.0022,0.0396],still:[-0.0021,0.0265]}};
const HAIRLINE=1.3/280; // of the canvas
let tigerPaths=null;
const paths=()=>tigerPaths||(tigerPaths={face:new Path2D(TIGER_FACE),right:new Path2D(TIGER_EYE_RIGHT),left:new Path2D(TIGER_EYE_LEFT)});
function eyeShape(lid,wide){
  const open=Math.max(EYE.slit,1-EYE.lidGain*lid),w=Math.min(EYE.wideMax,Math.max(EYE.wideMin,wide));
  return{sx:w,sy:Math.max(EYE.slit,open*w)};
}
function drawTiger(ctx,{cx,cy,width,body,eye,lookY,face,cut}){
  const shape=paths(),unit=width/FACE.w,square=BOX*unit;
  ctx.save();
  ctx.translate(cx+body.x*square,cy+FACE.h*unit/2+body.y*square);
  ctx.scale(body.sx*unit,body.sy*unit);
  ctx.translate(-(FACE.x+FACE.w/2),-(FACE.y+FACE.h));
  ctx.fillStyle=face;ctx.fill(shape.face,"nonzero");
  ctx.fillStyle=cut; // the eyes are holes in the face: the page color at full strength
  for(const side of ["right","left"]){
    const at=EYE_AT[side];
    ctx.save();ctx.translate(at.x,at.y+lookY*LOOK.eyeY*BOX);ctx.scale(eye.sx,eye.sy);ctx.translate(-at.x,-at.y);ctx.fill(shape[side],"nonzero");ctx.restore();
  }
  ctx.restore();
}
function drawFrame(ctx,size,dpr,center,corner,side,color){
  const pixel=1/dpr,width=Math.max(1,Math.round(HAIRLINE*size/pixel))*pixel;
  const half=Math.round(width/pixel)%2===1?0.5:0; // an odd hairline stands on a pixel's middle, an even one on its edge
  const snap=(value)=>(Math.round(value/pixel-half)+half)*pixel;
  const cx=size/2+center[0]*size,cy=size/2+center[1]*size;
  const hexagon=(radius)=>Array.from({length:6},(_,k)=>[cx+Math.cos(k*Math.PI/3)*radius,cy+Math.sin(k*Math.PI/3)*radius]);
  const along=(from,to,share)=>[snap(from[0]+(to[0]-from[0])*share),snap(from[1]+(to[1]-from[1])*share)];
  const inner=hexagon(FRAME.corners*size),outer=hexagon(FRAME.sides*size),trim=(1-FRAME.span)/2;
  const corners=inner.map((point,k)=>[along(point,inner[(k+5)%6],FRAME.arm),along(point,point,0),along(point,inner[(k+1)%6],FRAME.arm)]);
  const sides=outer.map((point,k)=>[along(point,outer[(k+1)%6],trim),along(point,outer[(k+1)%6],1-trim)]);
  ctx.save();ctx.strokeStyle=color;ctx.lineJoin="miter";ctx.lineCap="butt";ctx.lineWidth=width;
  for(const [lines,light] of [[corners,corner],[sides,side*FRAME.sideShare]]){
    if(light<0.02)continue;
    ctx.globalAlpha=light;ctx.beginPath();
    for(const line of lines)line.forEach(([x,y],k)=>ctx[k?"lineTo":"moveTo"](x,y));
    ctx.stroke();
  }
  ctx.restore();
}
function readColors(canvas){
  const cs=getComputedStyle(canvas),get=(name)=>cs.getPropertyValue(name).trim();
  return{face:get("--wire-accent")||get("--accent")||"#8798ec",cut:get("--bg-0")||"#0a0a0a"};
}
export function Firstmate({state="idle",size=280,level=0,style}){
  const ref=React.useRef(null);
  const live=React.useRef({state,level});live.current={state,level};
  const redraw=React.useRef(null);
  const [still,setStill]=React.useState(()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  React.useEffect(()=>{
    const query=matchMedia("(prefers-reduced-motion: reduce)"),on=()=>setStill(query.matches);
    query.addEventListener("change",on);return()=>query.removeEventListener("change",on);
  },[]);
  React.useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext("2d"),dpr=window.devicePixelRatio||1;
    canvas.width=size*dpr;canvas.height=size*dpr;
    let colors=readColors(canvas),lastRead=0,last=performance.now(),raf=0;
    const cur={scale:1,lid:0,wide:1,gaze:0},shown={x:0,sx:1,sy:1},calm={corner:0,side:0,gate:0,since:0,was:false};
    function paint(now,frozen){
      if(frozen||now-lastRead>400){colors=readColors(canvas);lastRead=now;} // re-read the theme so a live switch re-paints
      const dt=Math.min((now-last)/1000,0.05);last=now;
      const {state:mode,level:voice}=live.current,listening=mode==="listening",goal=TARGETS[mode]||TARGETS.idle;
      const ease=frozen?1:Math.min(dt*10,1),settle=frozen?1:Math.min(dt/0.14,1);
      cur.scale+=((frozen?1:goal.scale)-cur.scale)*ease;cur.lid+=(goal.lid-cur.lid)*ease;
      cur.wide+=(goal.wide-cur.wide)*ease;cur.gaze+=(goal.gaze-cur.gaze)*ease;
      // The move: idle breathes, working scans, and a still frame stands at rest.
      const seconds=now/1000,cycle=(period)=>Math.cos(2*Math.PI*seconds/period);
      let x=0,sx=1,sy=1;
      if(!frozen&&mode==="idle"){const breath=0.5-0.5*cycle(MOVE.breatheS);sx=1+MOVE.breathe.sx*breath;sy=1-MOVE.breathe.sy*breath;}
      if(!frozen&&(mode==="working"||mode==="thinking"))x=-MOVE.sway*cycle(MOVE.scanS);
      shown.x+=(x-shown.x)*settle;shown.sx+=(sx-shown.sx)*settle;shown.sy+=(sy-shown.sy)*settle;
      // A blink every few seconds, never while listening.
      const into=((seconds%MOVE.blinkS)*1000)/MOVE.blinkMs,blink=frozen||listening||into>1?0:Math.sin(Math.PI*into);
      const eye=eyeShape(Math.max(cur.lid,blink),cur.wide);
      // The frame holds still; only its light moves. It rises and falls at bounded rates, so nothing flashes, and breathes once every six seconds, the sides after the corners.
      calm.gate+=((listening?1:0)-calm.gate)*(frozen?1:Math.min(dt*4,1));
      if(listening&&!calm.was)calm.since=now;
      calm.was=listening;
      const ceiling=CALM.breathMax+CALM.levelLift*Math.max(0,Math.min(1,voice||0)),since=(now-calm.since)/1000;
      const breath=(seconds)=>listening?ceiling*(0.5-0.5*Math.cos((seconds/CALM.breathS)*2*Math.PI)):0;
      const fade=(from,to)=>from+Math.max(-dt/CALM.fall,Math.min(dt/CALM.rise,to-from));
      if(frozen){calm.corner=calm.side=listening?CALM.still:0;}
      else{calm.corner=fade(calm.corner,breath(since));calm.side=fade(calm.side,breath(Math.max(0,since-CALM.lagS)));}
      const lit=(light)=>Math.min(1,light*calm.gate*CALM.gain);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);
      if(lit(calm.corner)>=0.02||lit(calm.side)>=0.02)drawFrame(ctx,size,dpr,frozen?FRAME.center.still:FRAME.center.listening,lit(calm.corner),lit(calm.side),colors.face); // behind the tiger, never over its face
      const body={x:shown.x,y:cur.gaze*LOOK.slideY*LOOK.gain,sx:shown.sx*cur.scale,sy:shown.sy*cur.scale};
      drawTiger(ctx,{cx:size/2,cy:size/2,width:size*FACE_SHARE,body,eye,lookY:cur.gaze,face:colors.face,cut:colors.cut});
    }
    let stop;
    if(still){ // reduced motion: one still frame, drawn again when the state, the size or the theme changes
      const again=()=>paint(performance.now(),true);
      again();redraw.current=again;
      const watch=new MutationObserver(again);
      watch.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["data-theme"]});
      stop=()=>watch.disconnect();
    }else{
      const tick=(now)=>{paint(now,false);raf=requestAnimationFrame(tick);};
      raf=requestAnimationFrame(tick);
      stop=()=>cancelAnimationFrame(raf);
    }
    return()=>{redraw.current=null;stop();};
  },[size,still]);
  React.useEffect(()=>{if(redraw.current)redraw.current();},[state,level,size,still]);
  return <canvas ref={ref} aria-label={"First mate — "+state} style={{width:size,height:size,display:"block",...style}}></canvas>;
}
