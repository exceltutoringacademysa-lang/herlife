import {useEffect,useRef} from 'react';
export function StudioScene(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const c=ref.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
 let frame=0,angle=0,w=0,h=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{const d=Math.min(devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);};
 const observer=new ResizeObserver(resize);observer.observe(c);resize();
 const draw=()=>{ctx.clearRect(0,0,w,h);const scale=Math.min(w,h)*.29;const points:{x:number;y:number;z:number;light:number}[]=[];
 for(let i=0;i<84;i++)for(let j=0;j<34;j++){const u=i*Math.PI*2/84,v=j*Math.PI*2/34;const radius=1+.38*Math.cos(v);let x=radius*Math.cos(u),y=radius*Math.sin(u),z=.38*Math.sin(v);const a=angle+.5;const yy=y*Math.cos(a)-z*Math.sin(a);z=y*Math.sin(a)+z*Math.cos(a);y=yy;const xx=x*Math.cos(.48)-z*Math.sin(.48);z=x*Math.sin(.48)+z*Math.cos(.48);x=xx;const light=.5+.5*Math.cos(v+u*.55-angle);points.push({x,y,z,light});}
 points.sort((a,b)=>a.z-b.z);for(const p of points){const k=4/(4-p.z);const l=p.light;ctx.fillStyle='rgb('+Math.round(98+148*l)+','+Math.round(45+127*l)+','+Math.round(142+92*l)+')';ctx.beginPath();ctx.arc(w*.53+p.x*scale*k,h*.5+p.y*scale*k,Math.max(1,scale*.065*k),0,Math.PI*2);ctx.fill();}
 if(!reduced){angle+=.008;frame=requestAnimationFrame(draw);}};
 draw();return()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[]);
 return <div className="studio-scene" aria-hidden="true"><canvas ref={ref}/></div>;
}
