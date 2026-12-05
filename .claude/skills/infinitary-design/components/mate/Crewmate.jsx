import React from "react";
// A crewmate: a cub, the first mate's tiger redrawn for a small face and still: its outline with the brow closed between the ears, no nose, and its own eyes 1.55 times larger, cut out in the page color. Always the same face, so the crew is clearly the first mate's.
// The slot it runs on reads at a glance: each stronger slot is one step bigger and carries one more bar across the tiger's brow mark (low 0.86, medium 1, high 1.14, premium 1.3 of the glyph, one to four bars), cut out in the page color in whole pixels.
// Color says the same thing the now panel says: ember (--wire-hot) with its eyes half closed while working, ice cyan (--wire-accent) at 0.55 strength while idle. Idle recedes by strength, never by a second hue.
// A cub is ringed in the page color, so one passing in front of the first mate stays its own shape.
const CUB_FACE="M460.1,220.5L458.7,228.5L455.2,241.2C454.7,243.2,455.6,244.7,457,245.8C458.4,246.9,460.3,247,462.2,246.2C469.3,243.2,476.7,241,484.4,241C492.2,241,490.5,241.5,493.2,242.9C495.9,244.3,496.9,244.7,498.4,246.2C501.3,248.9,502.4,252.9,502.3,256.7C502.3,260.5,502.3,262.3,501.6,265.2C501,267.7,500.4,270.2,499.4,272.5L495.6,281.3C494.1,284.8,487.6,296.4,485.3,299.4C483,302.4,482.9,302.6,481.7,304.3L479.8,307C479.1,308,478.3,309,477.5,309.9C476.7,310.8,475.7,311.2,475.2,312.2C474.4,313.6,473.2,314.7,472.1,315.9L466.1,322.6C465,323.8,464.1,324.8,462.8,325.9C460,328.3,457.9,331.3,455.3,334.1C452.7,336.9,449.6,339.5,452.4,343.6C455.2,347.7,457.4,347.1,460.4,348L465.8,349.5C473.8,351.7,486.2,352.8,492.9,362.4C494,363.9,494.4,365.7,495.1,367.4C498.5,376.2,497,384.9,491.6,392.7C486.2,400.5,488.9,395.8,487.5,397.4C482.9,402.7,478.4,407.9,473.1,412.6C467.8,417.3,466.2,417.7,463.6,419.5L456.9,424.2L451.2,427.7C442.7,432.9,427.8,434.6,417.9,435.9C414.6,436.3,411.6,436.2,408.2,436.4L395.8,436.7L388.7,437.4C384.3,437.8,380.1,438.3,375.8,438.8L371.4,439.4C367.7,439.9,364.1,440.3,360.2,440.5L344.9,441.5L334.8,442L324.3,442.4C322.2,442.4,320.3,442.5,318.1,442.6L299.9,442.9C298.7,442.9,297.5,442.3,296.4,442.5C294.4,442.8,292.5,442.4,290.5,442.4L276.9,442.4C271.9,442.3,267,442.7,261.9,442.9L256.9,443.1C249.6,443.4,242.4,443.8,235.1,444L227,444.2L208.6,444.2C203.8,444.3,199.1,444.2,194.3,443.9C189.5,443.6,186.5,442.9,182.5,442.5L173.7,441.5L167.9,440.8L162.9,440C151.5,438.2,144.3,438.5,131.9,433.5C125.4,430.9,119.3,427.9,113.7,423.6C108.5,419.7,106.5,417.1,103.5,411.3C100.5,405.5,98.1,397.7,96.7,390.4C95.3,383.1,96.7,387.7,96.7,386.5C96.5,382.4,97.4,378.8,98.8,375.1C101.7,367.1,107.5,360.8,115.6,357.9C123.7,355,123.8,355.4,128,354.4C132.2,353.4,133.2,353,136,352.6C140.6,351.9,143.6,353.9,145.7,351.8C147.8,349.7,146.9,349.6,146.8,348.1C146.5,343.2,141.7,344.8,136.5,339.6C134.2,337.3,132.1,335.1,130.3,332.4L125.7,325.3L123.3,321.2C120.9,317.1,116.2,308.1,114.5,303.8L112,297.2C109.2,289.9,107.3,282.9,109.8,275.2C110.3,273.5,111,271.6,112.7,270.7C116.3,268.9,120,267.4,123.9,266.5C127.8,265.6,130.9,265.9,134.4,266C137.9,266.1,139.8,265.8,142.4,266.2L154.4,268.2C156.8,268.6,159.1,269.3,161.3,270.2C162.1,269.7,163.5,269.3,164,268.4C166.2,264.3,163.7,260.9,161.8,257.7L155.5,247.1C154.6,245.7,154,244.2,153.1,242.9C151.5,240.6,150.5,238,149.6,235.4C148.7,232.8,148.2,232.3,147.6,230.5C144,218.5,143.2,213,143.1,200.3C143,187.6,144.1,183.8,147.3,176C150.5,168.2,149.2,172.3,150.8,171.4C152.4,170.5,155.6,169.6,158.1,169.6C171.8,169.6,185,171,196.7,178.2C208.5,185.4,200.8,180.7,202.9,182.3L214.5,191.3C216.9,193.1,219,194.9,221.4,196.6C223.8,198.3,227.7,202.3,230.1,204.1L236.7,209.2C238.1,210.3,240,210.8,241.3,212C242.6,213.2,242.9,213.6,244.2,212.8C248.4,210.5,256.2,203.2,261.1,199.9L265.2,197.1C268.3,195,271.5,193.1,274.8,191.3C278.1,189.5,284,186.5,285.9,187.6L333.7,185.6C338.9,188.3,344,191.2,348.5,195L352.9,198.7L359.4,204.9C360.7,206.1,361.5,207.8,362.7,209.2C366.7,214.2,368,219.5,371.6,225C372.6,226.4,373.9,226.9,375.5,227C377.1,227.1,379.1,226.7,379.6,224.9L380.6,221.8C380.9,220.7,389,211.3,390.2,209.6C395.4,203.1,400.8,197.2,406.9,191.4L410.8,187.7C414.5,184.2,419.4,181.1,423.9,178.6C428.4,176.1,430.4,175.7,434,175.5C437.6,175.3,436.5,175.1,437.9,175C444.1,174.9,449.9,177,455.2,179.8C457,180.8,458.6,181.8,459.6,183.7C461.2,187,461.8,190.8,461.7,194.5L461.7,198.4C461.5,206.5,461.1,212.5,459.7,220.8L460.2,220.8Z"; // CUB_FACE in the app's tiger/cub.ts
const CUB_EYE_RIGHT="M416.1,345.1c-.5-3.7-2.1-7.3-3.9-10.6-1.8-3.3-6.7-6.5-10.4-7.2-4.2-.8-8.6-1.2-10.9,3s-1.8,1.1-2.7,2c-6.7,6.5-9.2,17.2-4.7,25.7,2.6,4.8,8.5,6.8,13.5,7.3,5,.5,3.8-.3,5.8-.4s4.7-1,6.9-2.4c6.7-4,7.4-10.2,6.3-17.4h0Z";
const CUB_EYE_LEFT="M238.5,372.2c1.4-1.8,2.7-4.3,3-6.7,1.2-10.9-3.6-18.7-13.3-23.5-3.5-1.8-8-2-11.1.6s-2,1.9-3.3,2.8c-3.3,2.4-5.5,6.1-6.5,10.1-1.9,8.2-.9,16.8,7,21.2,7.8,4.4,18.5,2.9,24-4.4h0Z";
// tiger.svg is 446 units square. FACE is the face's own box; EYE_AT is where each eye sits.
const BOX=446,FACE={x:96.08,y:169.6,w:406.225,h:274.638};
const EYE_AT={right:{x:398.833,y:346.126},left:{x:224.076,y:359.908}};
const CUB_TIERS={low:{size:0.86,stripes:1},medium:{size:1,stripes:2},high:{size:1.14,stripes:3},premium:{size:1.3,stripes:4}};
// The brow mark in tiger.svg's units: a stroke `stem` wide about x, from top to end and tail more to a point, crossed by one bar `pitch` apart from `first` for each step of the slot, each end tapering over the outer `taper` of its reach.
const CUB={eye:1.55,mark:{x:310,brow:188,top:198,stem:20,end:322,tail:26,first:222,pitch:28,height:14,lengths:[124,116,102,86],taper:0.55}};
const SPAN=0.9/1.3; // the premium cub fills 0.9 of the canvas, each lower slot one step smaller
const RING=1.4/30; // px per px of canvas, in the page color
const EYE={lidGain:1.5,slit:0.12};
const STRENGTH={working:1,idle:0.55};
let cubPaths=null;
const paths=()=>cubPaths||(cubPaths={face:new Path2D(CUB_FACE),right:new Path2D(CUB_EYE_RIGHT),left:new Path2D(CUB_EYE_LEFT)});
// The brow mark for a face `unit` px to the svg's unit centered on (x, y): the stroke's outline, then one outline for each bar. The stroke's width, a bar's height and reach and the room between bars are whole device pixels.
function cubMark(count,x,y,unit,pixel){
  const whole=(value,least)=>Math.max(least,Math.round(value/pixel))*pixel,snap=(value)=>Math.round(value/pixel)*pixel,mark=CUB.mark;
  const bars=Math.min(Math.floor(count),mark.lengths.length);
  if(bars<1||mark.lengths[0]*unit<3*pixel)return{stem:[],bars:[]};
  const down=(at)=>y+(at-(FACE.y+FACE.h/2))*unit;
  const width=whole(mark.stem*unit,1),left=snap(x+(mark.x-(FACE.x+FACE.w/2))*unit-width/2);
  const height=whole(mark.height*unit,1),pitch=Math.max(height+pixel,whole(mark.pitch*unit,1));
  const top=Math.max(snap(down(mark.top)),(Math.ceil(down(mark.brow)/pixel)+1)*pixel); // a pixel under the brow, so the outline and its ring stay whole
  const first=Math.max(snap(down(mark.first)-height/2),top+pixel);
  const end=Math.max(snap(down(mark.end)),first+(bars-1)*pitch+height);
  return{
    stem:[[left,top],[left+width,top],[left+width,end],[left+width/2,end+whole(mark.tail*unit,1)],[left,end]],
    bars:Array.from({length:bars},(_,index)=>{
      const barTop=first+index*pitch,reach=whole((mark.lengths[index]/2)*unit-width/2,1),flat=reach*(1-mark.taper);
      return[[left-reach,barTop+height/2],[left-flat,barTop],[left+width+flat,barTop],[left+width+reach,barTop+height/2],[left+width+flat,barTop+height],[left-flat,barTop+height]];
    }),
  };
}
export function Crewmate({status="idle",tier="low",size=28,style}){
  const ref=React.useRef(null);
  React.useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext("2d"),dpr=window.devicePixelRatio||1;
    canvas.width=size*dpr;canvas.height=size*dpr;
    function paint(){
      const cs=getComputedStyle(canvas),get=(name)=>cs.getPropertyValue(name).trim();
      const working=status==="working",slot=CUB_TIERS[tier]||CUB_TIERS.low,shape=paths();
      const face=working?(get("--wire-hot")||get("--hot")||"#ffa257"):(get("--wire-accent")||get("--accent")||"#7fdcff");
      const cut=get("--bg-0")||"#05070d";
      const width=size*SPAN*slot.size,unit=width/FACE.w,faceHeight=FACE.h*unit;
      const cx=size/2,cy=size/2;
      const open=working?Math.max(EYE.slit,1-EYE.lidGain*0.32):1; // working narrows the eyes to half
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);
      ctx.save();
      ctx.translate(cx,cy+faceHeight/2);ctx.scale(unit,unit);ctx.translate(-(FACE.x+FACE.w/2),-(FACE.y+FACE.h));
      ctx.lineJoin="round";ctx.strokeStyle=cut;ctx.lineWidth=(2*RING*size)/unit;ctx.stroke(shape.face);
      ctx.globalAlpha=working?STRENGTH.working:STRENGTH.idle;ctx.fillStyle=face;ctx.fill(shape.face,"nonzero");
      ctx.globalAlpha=1;ctx.fillStyle=cut; // the eyes are holes in the face: the page color at full strength
      for(const side of ["right","left"]){
        const at=EYE_AT[side];
        ctx.save();ctx.translate(at.x,at.y);ctx.scale(CUB.eye,CUB.eye*open);ctx.translate(-at.x,-at.y);ctx.fill(shape[side],"nonzero");ctx.restore();
      }
      ctx.restore();
      const mark=cubMark(slot.stripes,cx,cy,unit,1/dpr);
      ctx.fillStyle=cut; // the mark is cut out like the eyes: the page color at full strength
      for(const outline of [mark.stem,...mark.bars]){
        ctx.beginPath();outline.forEach(([px,py],k)=>ctx[k?"lineTo":"moveTo"](px,py));ctx.closePath();ctx.fill();
      }
    }
    paint();
    const watch=new MutationObserver(paint); // a live theme switch re-paints
    watch.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:["data-theme"]});
    return()=>watch.disconnect();
  },[size,status,tier]);
  return <canvas ref={ref} aria-label={"Crewmate — "+status} style={{width:size,height:size,display:"block",...style}}></canvas>;
}
