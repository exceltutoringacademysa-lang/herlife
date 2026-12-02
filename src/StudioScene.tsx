import {useEffect,useRef} from 'react';
export function StudioScene(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
 let frame=0,w=0,h=0,px=0,py=0,tx=0,ty=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pointer=(e:PointerEvent)=>{const r=c.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/Math.max(1,r.width)));ty=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/Math.max(1,r.height)));};
 const draw=()=>{ctx.clearRect(0,0,w,h);px+=(tx-px)*.06;py+=(ty-py)*.06;const s=Math.min(w,h)*.30;const project=(x:number,y:number,z:number)=>{const a=-.55+px*.3,b=.3+py*.2;const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a),Y=y*Math.cos(b)-Z*Math.sin(b),D=y*Math.sin(b)+Z*Math.cos(b);const k=5/(5-D);return {x:w*.5+X*s*k,y:h*.52+Y*s*k,z:D};};
 const faces:{p:{x:number;y:number;z:number}[];color:string;z:number}[]=[];
 for(let n=0;n<7;n++){const x=(n-3)*.21,y=(n-3)*.13,z=(n-3)*.19;const v=[[-.72,-.68,-.08],[.72,-.68,-.08],[.72,.68,-.08],[-.72,.68,-.08],[-.72,-.68,.08],[.72,-.68,.08],[.72,.68,.08],[-.72,.68,.08]].map(q=>project(q[0]+x,q[1]+y,q[2]+z));const colors=['#b98bd0','#714e91','#e7a9cf','#8e639f','#d9b5eb','#a676bb'];[[0,1,2,3],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach((f,i)=>{const p=f.map(k=>v[k]);faces.push({p,color:colors[i],z:p.reduce((sum,q)=>sum+q.z,0)/4});});}
 faces.sort((a,b)=>a.z-b.z);for(const f of faces){ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='rgba(255,235,250,.32)';ctx.lineWidth=.65;ctx.stroke();}
 if(!reduced)frame=requestAnimationFrame(draw);};
 const resize=()=>{const d=Math.min(devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);if(reduced)draw();};
 const observer=new ResizeObserver(resize);observer.observe(c);resize();if(!reduced){window.addEventListener('pointermove',pointer);draw();}
 return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('pointermove',pointer);};
 },[]);
 return <div className="studio-scene" aria-hidden="true"><canvas ref={ref}/></div>;
}
