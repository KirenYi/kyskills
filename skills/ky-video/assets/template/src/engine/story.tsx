// ky-video/story · © 2026 Kiren Yi（知羿Kiren）· kirenyi.com · Terms: see kyskills LICENSE · KYVIDEO-story-2611
import React from 'react';
import {useCurrentFrame} from 'remotion';

const ease=(t:number)=>{
  const x=Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
};
type Key={at:number;x:number;y:number;zoom?:number;click?:boolean};
// Local frames. Hold both endpoints, including during the exit fade.
export function sampleTrack(keys:Key[],f:number){
  if(!keys.length || keys.some((k,i)=>i>0 && k.at<=keys[i-1].at)) throw Error('Expected increasing frame keys');
  const i=keys.findIndex(k=>k.at>=f);
  const b=keys[i<0?keys.length-1:i],a=i>0?keys[i-1]:b;
  const p=a===b?0:ease((f-a.at)/(b.at-a.at));
  const mix=(x:number,y:number)=>x+(y-x)*p;
  return {x:mix(a.x,b.x),y:mix(a.y,b.y),zoom:Math.max(1,mix(a.zoom??1,b.zoom??1))};
}
export function FocusStage({camera,pointer=[],children,width=1920,height=1080,color='#80cfff'}:{
  camera:Key[];pointer?:Key[];children:React.ReactNode;width?:number;height?:number;color?:string
}){
  const f=useCurrentFrame(), c=sampleTrack(camera,f);
  const offset=(size:number,center:number)=>Math.min(0,Math.max(size*(1-c.zoom),size/2-center*c.zoom));
  const x=offset(width,c.x),y=offset(height,c.y);
  const p=pointer.length?sampleTrack(pointer,f):null;
  const age=pointer.reduce((v,k)=>k.click&&k.at<=f?f-k.at:v,Infinity);
  return <div style={{position:'relative',width,height,overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,transformOrigin:'0 0',transform:`translate(${x}px,${y}px) scale(${c.zoom})`}}>{children}</div>
    {p&&<div style={{position:'absolute',left:x+p.x*c.zoom,top:y+p.y*c.zoom,pointerEvents:'none',
      opacity:ease((f-pointer[0].at)/5)*(1-ease((f-pointer[pointer.length-1].at)/8))}}>
      {age<14&&<div style={{position:'absolute',left:-24,top:-24,width:48,height:48,borderRadius:'50%',boxSizing:'border-box',border:'3px solid '+color,opacity:1-age/14,transform:`scale(${.3+ease(age/14)})`}}/>}
      <svg width="38" height="44" style={{position:'absolute',left:-3,top:-3,transformOrigin:'3px 3px',transform:`scale(${1-.2*Math.exp(-age/3)})`}}>
        <path d="M3 3L5 35L14 26L22 41L29 37L21 23L34 22Z" fill="#14161a" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
      </svg>
    </div>}
  </div>;
}

type Item={label:string;icon:React.ReactNode;at:number};
export function MergeList({items,at,title,accent='#bb3523'}:{items:Item[];at:number;title:string;accent?:string}){
  const f=useCurrentFrame(),n=items.length;
  if(n<2||n>6||items.some(i=>i.at+10>at))throw Error('Use 2–6 items and allow 10 frames before merging');
  const k=ease((f-at-7)/19),shrink=ease((f-at)/10);
  return <div style={{position:'relative',width:780,height:650}}>
    <div style={{position:'absolute',top:126,width:780,height:366,borderRadius:34,background:accent,opacity:k}}>
      <div style={{textAlign:'center',fontWeight:800,fontSize:56,color:'#fff',marginTop:74,opacity:ease((f-at-15)/10)}}>{title}</div>
    </div>
    {items.map(({label,icon,at:start},i)=>{
      const move=ease((f-at-9-i)/16),show=ease((f-start)/10);
      return <div key={i} style={{position:'absolute',display:'flex',alignItems:'center',background:'#fff',color:'#161616',borderRadius:20,
        boxShadow:'0 6px 18px #0001',overflow:'hidden',whiteSpace:'nowrap',opacity:show,width:780-694*shrink,height:86,
        left:move*(347+(i-(n-1)/2)*113),top:105*i*(1-move)+move*345+18*(1-show)}}>
        <div style={{minWidth:86,display:'grid',placeItems:'center'}}>{icon}</div>
        <span style={{fontSize:36,opacity:1-ease((f-at)/6)}}>{label}</span>
      </div>;
    })}
  </div>;
}

// Equal shares, independent balances and a shared pool have different geometry.
export function Allocation({mode,count=6,at=0,color='#c33b28',track='#999'}:{
  mode:'equal'|'individual'|'shared';count?:number;at?:number;color?:string;track?:string
}){
  const f=useCurrentFrame();
  if(!Number.isInteger(count)||count<2||count>10)throw Error('Expected 2–10 people');
  const step=780/count,k=ease((f-at)/22);
  return <svg width="780" height="224" viewBox="0 0 780 224">
    {Array.from({length:count},(_,i)=>{
      const x=(i+.5)*step,c=i?track:color;
      return <g key={i}>
        <circle cx={x} cy={24} r={18} fill={c}/><rect x={x-30} y={48} width={60} height={30} rx={15} fill={c}/>
        {mode==='shared'?<path d={`M${x} 88 C${x} 144 390 130 390 178`} stroke={color} fill="none" strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-k}/>:
          <rect x={i*step+(mode==='equal'?5*k:12)} y={130} width={mode==='equal'?step-10*k:(step-24)*ease((f-at-i*2)/12)} height={28} rx={mode==='equal'?7*k:10} fill={mode==='equal'?color:c}/>}
      </g>;
    })}
    {mode==='shared'&&<rect x={390*(1-k)} y={178} width={780*k} height={30} rx={15} fill={color}/>}
  </svg>;
}
