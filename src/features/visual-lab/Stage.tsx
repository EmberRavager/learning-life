import { useEffect, useId, useRef } from "react";
import type { Edge, Scene, Tone, VisualNode } from "./models";

const palettes: Record<Tone, [string,string,string,string]> = {
 teal:["#cfe7da","#a7d2be","#82bba7","#245a4d"],
 blue:["#dce9f5","#b8d2ed","#92b7d8","#3c638b"],
 amber:["#f9e8c7","#f2d39a","#d9ab63","#855a22"],
 violet:["#e5ddf4","#cdbce8","#b5a2d9","#63508a"],
 red:["#f7dcd4","#ecb5a8","#d79181","#9b493c"],
 muted:["#eeeae1","#e0dcd1","#cfcbc1","#79766e"]
};
const getTone=(tone:Tone="teal")=>palettes[tone];
function Icon({kind="server",stroke}:{kind?:VisualNode["kind"];stroke:string}) {
  const paths:Record<NonNullable<VisualNode["kind"]>,React.ReactNode>={
    user:<><circle cx="0" cy="-8" r="7"/><path d="M-13 12v-2a13 13 0 0 1 26 0v2"/></>,
    server:<><rect x="-14" y="-12" width="28" height="10" rx="2"/><rect x="-14" y="2" width="28" height="10" rx="2"/><path d="M-9 -7h1M-9 7h1M4 -7h5M4 7h5"/></>,
    queue:<><path d="M-13 -8h26M-13 0h26M-13 8h26"/><circle cx="-8" cy="-8" r="2" fill={stroke}/><circle cx="-8" cy="0" r="2" fill={stroke}/><circle cx="-8" cy="8" r="2" fill={stroke}/></>,
    database:<><ellipse cx="0" cy="-8" rx="12" ry="5"/><path d="M-12 -8v16c0 7 24 7 24 0V-8M-12 0c0 7 24 7 24 0"/></>,
    file:<><path d="M-10-13h13l8 8v18h-21zM3-13v8h8M-6 1h12M-6 6h12"/></>,
    agent:<><rect x="-12" y="-10" width="24" height="22" rx="5"/><path d="M0-10v-7M-6 1h1M5 1h1M-4 7h8M-16-1v6M16-1v6"/><circle cx="0" cy="-19" r="2"/></>,
    plain:<><path d="M-12 8L0-10 12 8z"/><circle cx="0" cy="3" r="2"/></>
  };
  return <g fill="none" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">{paths[kind]}</g>;
}
function Block({node}:{node:VisualNode}) {
  const [top,left,right,ink]=getTone(node.tone),baseWidth=120;
  return <g className="viz-node" style={{transform:`translate(${node.x}px,${node.y}px)`}}>
    <ellipse cx="5" cy="33" rx="62" ry="19" fill="#37332b" opacity=".09"/>
    {node.level!==undefined&& <g transform="translate(0 -65)">
      <rect x="-42" y="-11" width="84" height="18" rx="9" fill="#fbf8ed" stroke="#ccc6b8"/>
      <rect x="-36" y="-5" width="40" height="6" rx="3" fill="#e5e0d5"/>
      <rect x="-36" y="-5" width={Math.min(100,node.level)*.4} height="6" rx="3" fill={ink} opacity=".82"/>
      <text x="31" y="1" textAnchor="end" className="viz-meter" fill={ink}>{Math.round(node.level)}%</text>
    </g>}
    <path d="M-60 -19 L0 13 0 50 -60 18Z" fill={left} stroke="#393c36" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M0 13 L60 -19 60 18 0 50Z" fill={right} stroke="#393c36" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M-60 -19 L0 -50 60 -19 0 13Z" fill={top} stroke="#393c36" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M-53 -19 L0 8 53 -19" fill="none" stroke="#fff" strokeWidth="1.1" opacity=".75"/>
    <g transform="translate(0 -19)"><Icon kind={node.kind} stroke={ink}/></g>
    <text x="0" y="67" textAnchor="middle" className="viz-title">{node.label}</text>
    <rect x={-baseWidth/2} y="76" width={baseWidth} height="22" rx="11" fill="#fffdf7" stroke="#cfcabd"/>
    <text x="0" y="90" textAnchor="middle" className="viz-sub" fill={ink}>{node.sub}</text>
  </g>;
}
function Flow({edge,nodes,index,paused,stamp,marker}:{edge:Edge;nodes:VisualNode[];index:number;paused:boolean;stamp:number;marker:string}) {
  const a=nodes.find(n=>n.id===edge.from)!,b=nodes.find(n=>n.id===edge.to)!;
  const tone=getTone(edge.tone)[3],active=edge.active!==false;
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const x1=a.x+dx/len*53,y1=a.y+dy/len*42-13,x2=b.x-dx/len*61,y2=b.y-dy/len*48-10;
  const mx=(x1+x2)/2,my=(y1+y2)/2;
  const path=`M ${x1} ${y1} Q ${mx-dy*.07} ${my-dx*.03} ${x2} ${y2}`;
  return <g className={active?"viz-flow":"viz-flow viz-flow--inactive"}>
    <path d={path} fill="none" stroke={tone} strokeWidth={active?2.1:1.3} strokeDasharray={edge.dashed||!active?"5 6":undefined} markerEnd={`url(#${marker})`} opacity={active?.82:.28}/>
    {active && <circle cx={0} cy={0} r={5} fill={getTone(edge.tone)[1]} stroke={tone} strokeWidth="1.45">
      <animateMotion key={stamp+"-"+index} path={path} dur={`${1.7+index%3*.45}s`} begin={`${index%4*-.28}s`} repeatCount="indefinite"/>
    </circle>}
    {active&&!paused&&index%2===0&&<circle r="3.5" fill={tone} opacity=".6">
      <animateMotion key={stamp+"-"+index+"b"} path={path} dur="2.5s" begin="-1.3s" repeatCount="indefinite"/>
    </circle>}
    {edge.label&&<g transform={`translate(${mx},${my-12})`}><rect x={-Math.max(24,edge.label.length*7)} y="-8" width={Math.max(48,edge.label.length*14)} height="20" rx="10" fill="#faf7ee" stroke="#ded7c9"/><text className="viz-edge-label" x="0" y="5" fill={tone} textAnchor="middle">{edge.label}</text></g>}
  </g>;
}
function LossChart({points}:{points:number[]}) {
  const range=Math.max(4,...points.map(p=>Math.abs(p-3)+.6)), low=3-range, high=3+range, ymax=range**2;
  const X=(v:number)=>85+(v-low)/(high-low)*680,Y=(v:number)=>395-v/ymax*300;
  const path=Array.from({length:121},(_,i)=>low+(high-low)*i/120).map((w,i)=>`${i?"L":"M"}${X(w)},${Y((w-3)**2)}`).join(" ");
  return <g>
    <path d="M85 84V395H765" fill="none" stroke="#aaa497" strokeWidth="1.5"/>
    {[0,.25,.5,.75,1].map(t=><g key={t}><line x1="85" x2="765" y1={Y(ymax*t)} y2={Y(ymax*t)} stroke="#bdb5a6" strokeDasharray="3 6" opacity=".62"/><text x="73" y={Y(ymax*t)+4} textAnchor="end" className="viz-sub">{(ymax*t).toFixed(1)}</text></g>)}
    <path d={path} stroke="#277469" strokeWidth="4" fill="none"/>
    <path d={points.map((w,i)=>`${i?"L":"M"}${X(w)},${Y((w-3)**2)}`).join(" ")} fill="none" stroke="#ac5a3e" strokeWidth="2.5" strokeDasharray="5 5"/>
    {points.map((w,i)=><circle key={i} cx={X(w)} cy={Y((w-3)**2)} r={i===points.length-1?9:5} fill={i===points.length-1?"#bc5f40":"#efcaa0"} stroke="#7f3c2a" strokeWidth="1.6" className={i===points.length-1?"viz-last-dot":""}><title>{`迭代 ${i}: w=${w.toFixed(3)}`}</title></circle>)}
    <line x1={X(3)} x2={X(3)} y1="90" y2="395" stroke="#277469" strokeDasharray="4 5"/>
    <text className="viz-title" x={X(3)} y="426" textAnchor="middle">w = 3 · 最低点</text><text className="viz-sub" x="760" y="426" textAnchor="end">参数 w →</text>
    <text className="viz-title" x="90" y="55">L(w) = (w − 3)²</text>
  </g>;
}
function PathGrid({grid,stamp}:{grid:NonNullable<Scene["grid"]>;stamp:number}) {
 const center=(i:number)=>({x:424+(i%grid.width-Math.floor(i/grid.width)-1.5)*37,y:70+(i%grid.width+Math.floor(i/grid.width))*22});
 const points=grid.path?.map(center)??[];
 const path=points.map((p,i)=>`${i?"L":"M"}${p.x},${p.y}`).join(" ");
 return <g transform="translate(0 20)">
  {Array.from({length:grid.width*grid.height},(_,i)=>{
    const p=center(i),wall=grid.blocked.includes(i),active=grid.path?.includes(i),tone=wall?"amber":active?"teal":"muted";
    const [t,l,r,ink]=getTone(tone);
    return <g key={i}>
      {wall&&<><path d={`M${p.x-36},${p.y-14} l36,21 v18 l-36,-21z`} fill={l} stroke={ink}/><path d={`M${p.x},${p.y+7} l36,-21 v18 l-36,21z`} fill={r} stroke={ink}/></>}
      <path d={`M${p.x},${p.y-21-(wall?18:0)} l36,21 -36,21 -36,-21z`} fill={t} stroke={wall?ink:"#bdb7a8"} strokeWidth="1.2"/>
    </g>
  })}
  {grid.path&&<><path d={path} fill="none" stroke="#2d7563" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round"/><circle r="9" stroke="#31594b" strokeWidth="2" fill="#fffaf1"><animateMotion key={stamp} path={path} dur={Math.max(2,points.length*.18)+"s"} repeatCount="indefinite"/></circle></>}
  {[grid.start,grid.end].map((i,j)=>{const p=center(i);return <g key={i}><circle cx={p.x} cy={p.y} r="13" fill={j?"#405f8d":"#2d7563"} stroke="#fff" strokeWidth="2"/><text x={p.x} y={p.y+4} textAnchor="middle" fill="#fff" className="viz-meter">{j?"B":"A"}</text></g>})}
  <text x="420" y="432" textAnchor="middle" className="viz-title">A 起点 · B 终点 · {grid.path?"绿色为实际 A* 路径":"无可行路径"}</text>
 </g>;
}
export function Stage({scene,paused=false,stamp=0,label="系统交互示意图"}:{scene:Scene;paused?:boolean;stamp?:number;label?:string}) {
  const ref=useRef<SVGSVGElement>(null), id=useId().replace(/:/g,""),marker="arrow-"+id,pattern="grid-"+id;
  useEffect(()=>{
   const svg=ref.current;
   const media=typeof window.matchMedia==="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
   const sync=()=>{if(paused||media?.matches)svg?.pauseAnimations?.();else svg?.unpauseAnimations?.();};
   sync();media?.addEventListener?.("change",sync);
   return ()=>media?.removeEventListener?.("change",sync);
  },[paused,stamp,scene]);
  const x0=Math.max(0,Math.min(...scene.nodes.map(n=>n.x))-92), x1=Math.min(840,Math.max(...scene.nodes.map(n=>n.x))+92);
  const y0=Math.max(0,Math.min(...scene.nodes.map(n=>n.y))-86), y1=Math.min(510,Math.max(...scene.nodes.map(n=>n.y))+106);
  const viewBox=scene.chart||scene.grid?"0 0 840 510":x0+" "+y0+" "+(x1-x0)+" "+(y1-y0);
  return <svg ref={ref} className="visual-stage" viewBox={viewBox} role="img" aria-label={label}>
    <defs>
      <pattern id={pattern} width="72" height="42" patternUnits="userSpaceOnUse" patternTransform="translate(420 0)"><path d="M0 21L36 0 72 21 36 42Z" fill="none" stroke="#928b7d" strokeWidth=".65" opacity=".22"/></pattern>
      <marker id={marker} orient="auto" viewBox="0 0 10 10" markerWidth="4.5" markerHeight="4.5" refX="6" refY="5"><path d="M0 1L9 5 0 9Z" fill="#484c42" opacity=".7"/></marker>
    </defs>
    <rect width="840" height="510" fill={`url(#${pattern})`} opacity=".7"/>
    {scene.chart?<LossChart points={scene.chart.points}/>:scene.grid?<PathGrid grid={scene.grid} stamp={stamp}/>:<>
      {scene.edges.map((edge,index)=><Flow key={edge.from+"-"+edge.to+"-"+index} edge={edge} nodes={scene.nodes} index={index} paused={paused} stamp={stamp} marker={marker}/>)}
      {[...scene.nodes].sort((a,b)=>a.y-b.y).map(node=><Block key={node.id} node={node}/>)}
    </>}
  </svg>;
}
