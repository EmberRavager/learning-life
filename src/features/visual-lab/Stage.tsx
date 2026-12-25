import { memo, useId } from "react";
import {mix,packetPosition,type MotionScene,type MotionNode,type MotionEdge} from "./motion";
import {useMotionScene} from "./useMotionScene";
import type { Scene, Tone, VisualNode } from "./models";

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
function blendColor(a:string,b:string,t:number) {
 const from=parseInt(a.slice(1),16),to=parseInt(b.slice(1),16);
 const c=[16,8,0].map(shift=>Math.round(mix((from>>shift)&255,(to>>shift)&255,t)).toString(16).padStart(2,"0"));
 return "#"+c.join("");
}
function People({node}:{node:MotionNode}) {
 const amount=node.units??3,shown=Math.min(30,Math.ceil(amount));
 return <g>
   <path d="M-88 -16 L0 -58 88 -16 88 -5 0 40 -88 -5Z" fill="#d5cbbc" stroke="#3e3c37" strokeWidth="1.7" strokeLinejoin="round"/>
   <path d="M-88 -16 L0 -58 88 -16 0 29Z" fill="#f5f0e6" stroke="#3e3c37" strokeWidth="1.7" strokeLinejoin="round"/>
   <path d="M-78 -16 L0 -52 78 -16" fill="none" stroke="#fffdf8" strokeWidth="1.8"/>
   {Array.from({length:shown},(_,i)=>{
    const col=i%6,row=Math.floor(i/6),x=(col-2.5)*23+(row-2)*3,y=-25+row*9+col*2;
    return <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1,Math.max(0,amount-i))}>
     <ellipse cy="10" rx="7" ry="3" fill="#544a36" opacity=".12"/>
     <rect x="-5.4" y="-3" width="10.8" height="15" rx="4" stroke="#393b35" strokeWidth="1.2" fill={["#9ec9a4","#efbd82","#a9bcdf","#c8b1df"][i%4]}/>
     <circle cy="-7" r="4.1" fill="#fff9ed" stroke="#393b35" strokeWidth="1.35"/>
    </g>;
   })}
 </g>;
}
function QueueTray({node,ink}:{node:MotionNode;ink:string}) {
 const amount=node.units??3;
 return <g>
   <path d="M-74 -14 0 -47 74 -14 74 13 0 47 -74 13Z" fill="#d2c8ad" stroke="#3e3c37" strokeWidth="1.8" strokeLinejoin="round"/>
   <path d="M-74 -14 0 -47 74 -14 0 20Z" fill="#f9f5e9" stroke="#3e3c37" strokeWidth="1.8"/>
   <path d="M-62 -14 0 -39 62 -14 0 15Z" fill="#e9e0d2" stroke="#a79a85"/>
   {Array.from({length:Math.min(30,Math.ceil(amount))},(_,i)=>{
    const x=(i%6-2.5)*17,y=-27+Math.floor(i/6)*9+(i%6)*1.6;
    return <g key={i} opacity={Math.min(1,Math.max(0,amount-i))} transform={`translate(${x} ${y})`}><rect x="-6" y="-3" width="12" height="13" rx="2.5" stroke="#a46b33" strokeWidth="1.1" fill="#e8b763"/><path d="M-3 1h6" stroke="#fff4cc"/></g>;
   })}
   {amount<.01&&<text x="0" y="-6" fontSize="12" fill={ink} textAnchor="middle">EMPTY</text>}
 </g>;
}
function Rack({node,colors}:{node:MotionNode;colors:string[]}) {
 const [top,left,right,ink]=colors;
 const h=28+(node.capacity??2)*8,half=54+(node.capacity??2)*2,depth=27+(node.capacity??2)*.8;
 const topY=23-h,base=23;
 return <g>
   <path d={`M-${half} ${topY} Q-${half} ${topY-4} -${half-5} ${topY-7} L-5 ${topY-depth} Q0 ${topY-depth-3} 5 ${topY-depth} L${half-5} ${topY-7} Q${half} ${topY-4} ${half} ${topY} L${half} ${base} Q${half} ${base+6} ${half-5} ${base+9} L5 ${base+depth} Q0 ${base+depth+3} -5 ${base+depth} L-${half-5} ${base+9} Q-${half} ${base+6} -${half} ${base}Z`} fill={left} stroke="#353a36" strokeWidth="2.2" strokeLinejoin="round"/>
   <path d={`M0 ${topY+depth} L${half} ${topY} V${base} L0 ${base+depth}Z`} fill={right} opacity=".95"/>
   <path d={`M-${half} ${topY} L0 ${topY-depth} ${half} ${topY} 0 ${topY+depth}Z`} fill={top} stroke="#383b37" strokeWidth="1.4" strokeLinejoin="round"/>
   <path d={`M-${half-6} ${topY+1} L0 ${topY+depth-3} ${half-6} ${topY+1}`} stroke="#fff" strokeWidth="1.4" fill="none" opacity=".85"/>
   <g transform={`translate(0 ${topY-2})`}><Icon kind={node.kind} stroke={ink}/></g>
   {node.capacity!==undefined&&Array.from({length:Math.min(8,Math.round(node.capacity))},(_,i)=>{
    const occupied=Math.max(0,Math.min(1,(node.units??0)-i)),y=topY+depth+7+i*9;
    return <g key={i} transform={`translate(-39 ${y})`}><path d="M0 0l30 14v5L0 5Z" fill="#fffdf3" stroke={ink} strokeWidth=".8"/><path d="M3 3l22 10" stroke={occupied>.1?"#6c9d74":"#a7a79c"} strokeWidth="2" opacity={.4+occupied*.6}/></g>;
   })}
 </g>;
}
function Database({colors}:{colors:string[]}) {
 const [top,left,right,ink]=colors;
 return <g><path d="M-48 -29V29c0 29 96 29 96 0v-58Z" fill={left} stroke="#393b36" strokeWidth="1.9"/><path d="M0 -11V46c27 0 48-7 48-17v-58Z" fill={right}/><ellipse cy="-29" rx="48" ry="21" fill={top} stroke="#393b36" strokeWidth="1.9"/><path d="M-48 -10c0 26 96 26 96 0M-48 13c0 26 96 26 96 0" fill="none" stroke={ink} strokeWidth="1.2"/><g transform="translate(0 -29)"><Icon kind="database" stroke={ink}/></g></g>;
}
const Block=memo(function Block({node,selected,onSelect}:{node:MotionNode;selected?:boolean;onSelect?:()=>void}) {
 const colors=getTone(node.toneFrom).map((c,i)=>blendColor(c,getTone(node.tone)[i],node.toneMix)),ink=colors[3];
 const isUser=node.kind==="user",isQueue=node.kind==="queue",isDb=node.kind==="database";
 const meterY=-75-(node.capacity??0)*8;
 return <g data-node={node.id} data-x={node.x} data-alpha={node.alpha} data-capacity={node.capacity??""} className={"viz-node live-node"+(selected?" is-focused":"")+(onSelect?" is-inspectable":"")}
   transform={`translate(${node.x} ${node.y}) scale(${node.scale})`} opacity={node.alpha} tabIndex={onSelect&&node.alpha>.5?0:undefined} role={onSelect?"button":undefined} aria-label={onSelect?`${node.label}，${node.sub}，查看状态`:undefined}
   onClick={onSelect} onKeyDown={onSelect?event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();event.stopPropagation();onSelect();}}:undefined}>
   <ellipse cx="3" cy="37" rx={isUser?91:isQueue?76:63} ry="23" fill="#564934" opacity=".11"/>
   {selected&&<ellipse cx="0" cy="15" rx={isUser?105:80} ry="64" fill="#90b49a" opacity=".10" stroke="#377964" strokeWidth="2" strokeDasharray="5 5"/>}
   {node.level!==undefined&&<g transform={`translate(0 ${meterY})`}>
     <rect x="-45" y="-12" width="90" height="23" rx="11" fill="#fffdf5" stroke="#484a41" strokeWidth="1.6"/>
     <rect x="-37" y="-4" width="43" height="7" rx="3.5" fill="#e2ddd0"/>
     <rect x="-37" y="-4" width={Math.min(100,Math.max(0,node.level))*.43} height="7" rx="3.5" fill={node.level>90?"#c96551":node.level>65?"#ca9650":"#65a778"}/>
     <text x="37" y="3" textAnchor="end" className="viz-meter" fill="#393d35">{Math.round(node.level)}%</text>
   </g>}
   {isUser?<People node={node}/>:isQueue?<QueueTray node={node} ink={ink}/>:isDb?<Database colors={colors}/>:<Rack node={node} colors={colors}/>}
   <rect x="-69" y="58" width="138" height="25" rx="12.5" fill="#fffaf1" stroke={selected?"#39775f":"#53584c"} strokeWidth={selected?2:1.3}/>
   <text x="0" y="75" textAnchor="middle" className="viz-title">{node.label}</text>
   <text x="0" y="97" textAnchor="middle" className="viz-sub" fill={ink}>{node.sub}</text>
 </g>;
},(a,b)=>a.node===b.node&&a.selected===b.selected&&Boolean(a.onSelect)===Boolean(b.onSelect));
function Flow({edge,nodes,index,elapsed,marker}:{edge:MotionEdge;nodes:MotionNode[];index:number;elapsed:number;marker:string}) {
 const a=nodes.find(n=>n.id===edge.from),b=nodes.find(n=>n.id===edge.to);
 if(!a||!b)return null;
 const tone=getTone(edge.tone)[3],active=edge.volume>.01;
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
 const x1=a.x+dx/len*(a.kind==="user"?75:57),y1=a.y+dy/len*40-9,x2=b.x-dx/len*58,y2=b.y-dy/len*45-13;
 const mx=(x1+x2)/2-dy*.07,my=(y1+y2)/2-dx*.03;
 const curve={x1,y1,mx,my,x2,y2},path=`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
 const visualVolume=Math.min(20,2*Math.sqrt(Math.max(0,edge.volume))),count=Math.ceil(visualVolume),speed=.21+Math.min(.16,edge.volume*.007);
 return <g opacity={edge.alpha} className="viz-flow" data-flow={edge.from+"-"+edge.to} data-volume={edge.volume}>
   <path d={path} fill="none" stroke={edge.failed?tone:"#837d6d"} strokeWidth={active?2.7:1.2} strokeDasharray={edge.dashed||!active?"5 6":undefined} markerEnd={edge.failed?undefined:`url(#${marker})`} opacity={active?.7:.35}/>
   {Array.from({length:count},(_,i)=>{
     const time=(elapsed*.001*speed+i/Math.max(1,count)+index*.13)%1,p=packetPosition(curve,edge.failed?time*.74:time);
     const alpha=Math.min(1,Math.max(0,visualVolume-i))*(.45+.55*Math.sin(Math.PI*time))*(edge.failed?Math.min(1,(1-time)*6):1);
     return <g key={i} data-packet="" transform={`translate(${p.x} ${p.y})`} opacity={alpha}>
       <circle r="8" fill={tone} opacity=".11"/><rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="2.2" transform="rotate(45)" fill={getTone(edge.tone)[1]} stroke={tone} strokeWidth="1.2"/>
     </g>;
   })}
   {edge.failed&&(()=>{const p=packetPosition(curve,.77);return <g transform={`translate(${p.x} ${p.y})`}><circle r="11" fill="#fffaf0" stroke={tone} strokeWidth="1.8"/><path d="M-4-4l8 8M4-4l-8 8" stroke={tone} strokeWidth="2" strokeLinecap="round"/></g>})()}
   {edge.label&&<g transform={`translate(${(x1+x2)/2},${(y1+y2)/2-16})`}><rect x={-Math.max(22,edge.label.length*6)} y="-8" width={Math.max(44,edge.label.length*12)} height="19" rx="9" fill="#fbf7eb" stroke="#d4cbbb"/><text className="viz-edge-label" y="5" fill={tone} textAnchor="middle">{edge.label}</text></g>}
 </g>;
}
function LossChart({points,progress}:{points:number[];progress:number}) {
  const range=Math.max(4,...points.map(p=>Math.abs(p-3)+.6)), low=3-range, high=3+range, ymax=range**2;
  const X=(v:number)=>85+(v-low)/(high-low)*680,Y=(v:number)=>395-v/ymax*300;
  const path=Array.from({length:121},(_,i)=>low+(high-low)*i/120).map((w,i)=>`${i?"L":"M"}${X(w)},${Y((w-3)**2)}`).join(" ");
  return <g>
    <path d="M85 84V395H765" fill="none" stroke="#aaa497" strokeWidth="1.5"/>
    {[0,.25,.5,.75,1].map(t=><g key={t}><line x1="85" x2="765" y1={Y(ymax*t)} y2={Y(ymax*t)} stroke="#bdb5a6" strokeDasharray="3 6" opacity=".62"/><text x="73" y={Y(ymax*t)+4} textAnchor="end" className="viz-sub">{(ymax*t).toFixed(1)}</text></g>)}
    <path d={path} stroke="#277469" strokeWidth="4" fill="none"/>
    <path d={points.map((w,i)=>`${i?"L":"M"}${X(w)},${Y((w-3)**2)}`).join(" ")} fill="none" stroke="#ac5a3e" strokeWidth="2.5" pathLength="1" strokeDasharray={`${Math.max(0,progress)} 1`}/>
    {points.map((w,i)=><circle key={i} cx={X(w)} cy={Y((w-3)**2)} r={i===points.length-1?9:5} opacity={i===0?1:Math.max(0,Math.min(1,progress*points.length-i+.5))} fill={i===points.length-1?"#bc5f40":"#efcaa0"} stroke="#7f3c2a" strokeWidth="1.6" className={i===points.length-1?"viz-last-dot":""}><title>{`迭代 ${i}: w=${w.toFixed(3)}`}</title></circle>)}
    <line x1={X(3)} x2={X(3)} y1="90" y2="395" stroke="#277469" strokeDasharray="4 5"/>
    <text className="viz-title" x={X(3)} y="426" textAnchor="middle">w = 3 · 最低点</text><text className="viz-sub" x="760" y="426" textAnchor="end">参数 w →</text>
    <text className="viz-title" x="90" y="55">L(w) = (w − 3)²</text>
  </g>;
}
function PathGrid({grid,elapsed,transition}:{grid:NonNullable<Scene["grid"]>;elapsed:number;transition:number}) {
 const center=(i:number)=>({x:424+(i%grid.width-Math.floor(i/grid.width)-1.5)*37,y:70+(i%grid.width+Math.floor(i/grid.width))*22});
 const points=grid.path?.map(center)??[];
 const path=points.map((p,i)=>`${i?"L":"M"}${p.x},${p.y}`).join(" ");
 const progress=points.length>1?(elapsed*.0006)%(points.length-1):0;
 const start=points[Math.floor(progress)],end=points[Math.min(points.length-1,Math.floor(progress)+1)];
 const robot=start&&end?{x:mix(start.x,end.x,progress%1),y:mix(start.y,end.y,progress%1)}:null;
 return <g transform="translate(0 20)">
  {Array.from({length:grid.width*grid.height},(_,i)=>{
    const p=center(i),wall=grid.blocked.includes(i),active=grid.path?.includes(i),tone=wall?"amber":active?"teal":"muted";
    const [t,l,r,ink]=getTone(tone);
    return <g key={i}>
      {wall&&<><path d={`M${p.x-36},${p.y-14} l36,21 v18 l-36,-21z`} fill={l} stroke={ink}/><path d={`M${p.x},${p.y+7} l36,-21 v18 l-36,21z`} fill={r} stroke={ink}/></>}
      <path d={`M${p.x},${p.y-21-(wall?18:0)} l36,21 -36,21 -36,-21z`} fill={t} stroke={wall?ink:"#bdb7a8"} strokeWidth="1.2"/>
    </g>
  })}
  {grid.path&&<><path d={path} fill="none" stroke="#2d7563" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" pathLength="1" strokeDasharray={`${Math.max(0,transition)} 1`}/>{robot&&transition>.8&&<g transform={`translate(${robot.x} ${robot.y})`} data-packet=""><rect x="-10" y="-13" width="20" height="21" rx="5" stroke="#31594b" strokeWidth="2" fill="#fffaf1"/><circle cx="-4" cy="-4" r="2" fill="#31594b"/><circle cx="4" cy="-4" r="2" fill="#31594b"/></g>}</>}
  {[grid.start,grid.end].map((i,j)=>{const p=center(i);return <g key={i}><circle cx={p.x} cy={p.y} r="13" fill={j?"#405f8d":"#2d7563"} stroke="#fff" strokeWidth="2"/><text x={p.x} y={p.y+4} textAnchor="middle" fill="#fff" className="viz-meter">{j?"B":"A"}</text></g>})}
  <text x="420" y="432" textAnchor="middle" className="viz-title">A 起点 · B 终点 · {grid.path?"绿色为实际 A* 路径":"无可行路径"}</text>
 </g>;
}
function DataBars({bars,selected,onSelect,rangeBars}:{bars:NonNullable<Scene["bars"]>;rangeBars:NonNullable<Scene["bars"]>;selected?:string;onSelect?:(id:string)=>void}) {
 const all=[...bars,...rangeBars],lo=Math.min(0,...all.map(b=>b.value)),hi=Math.max(1,...all.map(b=>b.value)),span=hi-lo||1;
 const X=(v:number)=>207+(v-lo)/span*495,zero=X(0),row=Math.min(88,370/Math.max(1,bars.length)),ys=bars.map((_,i)=>70+i*row);
 return <g data-chart="bars">
  <text x="35" y="29" className="viz-title">LIVE DATA / 实时计算结果</text>
  <line x1={zero} x2={zero} y1="53" y2="440" stroke="#7d8176" strokeWidth="1.4"/>
  {bars.map((bar,i)=>{const ink=getTone(bar.tone)[3],fill=getTone(bar.tone)[1],val=bar.display??String(Number(bar.value.toFixed(3))),w=Math.abs(X(bar.value)-zero);return <g key={bar.label} role={onSelect?"button":undefined} tabIndex={onSelect?0:undefined} onClick={()=>onSelect?.('b'+i)} onKeyDown={evt=>{if(evt.key==="Enter"||evt.key===" "){evt.preventDefault();evt.stopPropagation();onSelect?.('b'+i)}}} data-bar={bar.label} data-value={bar.value} aria-label={bar.label+" "+val}>
    <rect x="20" y={ys[i]-13} width="800" height={row-7} rx="8" fill={selected==='b'+i?'#e2eddf':'transparent'} stroke="none"/>
    <text x="190" y={ys[i]+23} textAnchor="end" fontSize="15" fill="#384537" fontWeight="650">{bar.label}</text>
    <rect x={Math.min(zero,X(bar.value))} y={ys[i]} width={Math.max(2,w)} height="39" rx="5" fill={fill} stroke={ink} strokeWidth="1.5"/>
    <text x="809" y={ys[i]+25} textAnchor="end" fontSize="16" fill={ink} fontWeight="700">{val}</text>
   </g>})}
  <text x={zero} y="465" className="viz-sub" textAnchor="middle">0</text>
  <text x="35" y="490" className="viz-sub">改变下方参数，观察数值与图形同步变化；量纲见指标。</text>
 </g>;
}
function VectorPlot({vector}:{vector:NonNullable<Scene["vector"]>}){
 const c=[420,245],r=150;
 return <g data-chart="vector"><circle cx={c[0]} cy={c[1]} r={r} fill="#f8f5e8" stroke="#b8b2a2" strokeWidth="2"/>
  <line x1="210" x2="630" y1={c[1]} y2={c[1]} stroke="#aaa497" strokeDasharray="5 5"/><line x1={c[0]} x2={c[0]} y1="35" y2="455" stroke="#aaa497" strokeDasharray="5 5"/>
  {vector.angles.map((angle,i)=>{const rad=angle*Math.PI/180,x=c[0]+r*Math.cos(rad),y=c[1]-r*Math.sin(rad),ink=getTone(i?'teal':'blue')[3];return <g key={i} data-vector={vector.labels[i]} data-angle={angle}><line x1={c[0]} y1={c[1]} x2={x} y2={y} stroke={ink} strokeWidth={i?5:8} strokeLinecap="round"/><circle cx={x} cy={y} r="8" fill={ink}/><text x={x+(i?14:-14)} y={y-14-(i?0:16)} fontSize="18" fill={ink} fontWeight="700" textAnchor={i?'start':'end'}>{vector.labels[i]} {Math.round(angle)}°</text></g>})}
  <circle cx={c[0]} cy={c[1]} r="6" fill="#615c4e"/><text x="420" y="486" className="viz-title" textAnchor="middle">相对旋转进入 Q · K 的点积</text></g>;
}
type StageProps={scene:Scene;paused?:boolean;stamp?:number;label?:string;playback?:{frame:MotionScene;elapsed:number;stepElapsed:number;progress:number};zoom?:number;selected?:string;onNodeSelect?:(id:string)=>void};
function StandaloneStage(props:StageProps){
 const playback=useMotionScene(props.scene,props.paused,props.stamp);
 return <StageCanvas {...props} playback={playback}/>;
}
function StageCanvas({scene,playback,label="系统交互示意图",zoom=1,selected,onNodeSelect}:StageProps&{playback:NonNullable<StageProps["playback"]>}){
 const id=useId().replace(/:/g,""),marker="arrow-"+id,pattern="grid-"+id,fade="fade-"+id;
 const {frame,elapsed,progress}=playback;
 const [x,y,w,h]=frame.camera,camera=[x+w*(1-1/zoom)/2,y+h*(1-1/zoom)/2,w/zoom,h/zoom];
 return <svg className="visual-stage" viewBox={camera.join(" ")} role={onNodeSelect?"group":"img"} aria-label={label} data-motion-progress={progress} data-scene-clock={elapsed}>
   <defs>
    <pattern id={pattern} width="56" height="32" patternUnits="userSpaceOnUse"><path d="M0 16L28 0 56 16 28 32Z" fill="none" stroke="#9f927a" strokeWidth=".8" opacity=".55"/></pattern>
    <radialGradient id={fade}><stop offset="0" stopColor="white"/><stop offset=".65" stopColor="white" stopOpacity=".8"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
    <mask id={"mask-"+id} maskUnits="userSpaceOnUse" x={camera[0]} y={camera[1]} width={camera[2]} height={camera[3]}><rect x={camera[0]} y={camera[1]} width={camera[2]} height={camera[3]} fill={`url(#${fade})`}/></mask>
    <marker id={marker} orient="auto" viewBox="0 0 10 10" markerWidth="4" markerHeight="4" refX="6" refY="5"><path d="M0 1L9 5 0 9Z" fill="#484c42"/></marker>
   </defs>
   <rect x="-400" y="-300" width="1640" height="1100" fill={`url(#${pattern})`} mask={`url(#mask-${id})`} opacity=".42"/>
   {scene.bars?<DataBars bars={frame.bars??scene.bars} rangeBars={scene.bars} selected={selected} onSelect={onNodeSelect}/>:scene.vector?<VectorPlot vector={frame.vector??scene.vector}/>:scene.chart?<LossChart points={frame.chart?.points??scene.chart.points} progress={progress}/>:scene.grid?<PathGrid grid={frame.grid??scene.grid} elapsed={playback.stepElapsed} transition={progress}/>:<>
    {frame.edges.map((edge,index)=><Flow key={edge.from+"-"+edge.to+"-"+index} edge={edge} nodes={frame.nodes} index={index} elapsed={elapsed} marker={marker}/>)}
    {[...frame.nodes].sort((a,b)=>a.y-b.y).map(node=><Block key={node.id} node={node} selected={selected===node.id} onSelect={onNodeSelect?()=>onNodeSelect(node.id):undefined}/>)}
   </>}
 </svg>;
}
export function Stage(props:StageProps){
 return props.playback?<StageCanvas {...props} playback={props.playback}/>:<StandaloneStage {...props}/>;
}
