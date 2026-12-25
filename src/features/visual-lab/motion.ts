import type { Edge, Metric, Scene, Tone, VisualNode } from "./models";

export type MotionNode = VisualNode & {alpha:number; scale:number; toneFrom:Tone; toneMix:number};
export type MotionEdge = Edge & {alpha:number; volume:number};
export type Camera = [number,number,number,number];
export type MotionScene = Omit<Scene,"nodes"|"edges"> & {nodes:MotionNode[]; edges:MotionEdge[]; camera:Camera};
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
export const mix=(a:number,b:number,t:number)=>a+(b-a)*clamp(t);
const ease=(t:number)=>1-(1-clamp(t))**3;
const edgeKey=(edge:Edge)=>edge.from+"→"+edge.to;

export function cameraFor(nodes:VisualNode[]):Camera {
 if(!nodes.length)return [0,0,840,510];
 const x0=Math.min(...nodes.map(n=>n.x-100)),x1=Math.max(...nodes.map(n=>n.x+100));
 const y0=Math.min(...nodes.map(n=>n.y-130-(n.capacity??0)*5)),y1=Math.max(...nodes.map(n=>n.y+105));
 const width=Math.max(430,x1-x0,(y1-y0)*840/510),height=width*510/840;
 return [(x0+x1-width)/2,(y0+y1-height)/2,width,height];
}

export function metricAt(from:string,to:string,t:number):string {
 if(t<=0)return from;
 if(t>=1)return to;
 const pattern=/^([^\d+-]*)([+-]?(?:\d[\d,]*)(?:\.\d+)?)(.*)$/;
 const a=from.match(pattern),b=to.match(pattern);
 if(!a||!b||a[1]!==b[1]||a[3]!==b[3])return t<.5?from:to;
 const x=Number(a[2].replaceAll(",","")),y=Number(b[2].replaceAll(",",""));
 if(!Number.isFinite(x)||!Number.isFinite(y))return to;
 const decimals=Math.max(a[2].split(".")[1]?.length??0,b[2].split(".")[1]?.length??0);
 let value=mix(x,y,t).toFixed(decimals);
 if(a[2].includes(",")||b[2].includes(","))value=Number(value).toLocaleString("en-US",{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
 return b[1]+value+b[3];
}
export function settledFrame(scene:Scene):MotionScene {
 return {...scene,nodes:scene.nodes.map(n=>({...n,alpha:1,scale:1,toneFrom:n.tone,toneMix:1})),
 edges:scene.edges.map(e=>({...e,alpha:1,volume:e.active===false?0:e.volume??2})),
 camera:scene.chart||scene.grid||scene.bars||scene.vector?[0,0,840,510]:cameraFor(scene.nodes)};
}
function blendNode(a:MotionNode,b:MotionNode,t:number):MotionNode {
 return {...b,x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),alpha:mix(a.alpha,b.alpha,t),scale:mix(a.scale,b.scale,t),
 level:a.level===undefined&&b.level===undefined?undefined:mix(a.level??0,b.level??0,t),
 units:a.units===undefined&&b.units===undefined?undefined:mix(a.units??0,b.units??0,t),
 capacity:a.capacity===undefined&&b.capacity===undefined?undefined:mix(a.capacity??0,b.capacity??0,t),
 toneFrom:a.tone,toneMix:t,sub:t<.5?a.sub:b.sub};
}
export function sceneAt(from:MotionScene,to:Scene,t:number):MotionScene {
 const final=settledFrame(to);
 if(t>=1)return final;
 if(t<=0)return from;
 const p=ease(t);
 const prior=new Map(from.nodes.map(n=>[n.id,n]));
 const target=new Set(final.nodes.map(n=>n.id));
 let newIndex=0;
 const nodes=final.nodes.map(n=>{
  const old=prior.get(n.id);
  if(old)return blendNode(old,n,p);
  const phase=ease((t-newIndex++*.11)/.64);
  return blendNode({...n,y:n.y+25,alpha:0,scale:.55,level:0,units:0},n,phase);
 });
 for(const n of from.nodes)if(!target.has(n.id))nodes.push({...n,alpha:n.alpha*(1-p),scale:mix(n.scale,.55,p),y:n.y+25*p});
 const edgeMap=new Map(from.edges.map(e=>[edgeKey(e),e]));
 const keys=new Set(final.edges.map(edgeKey));
 const nodeMap=new Map(nodes.map(n=>[n.id,n]));
 const edges=final.edges.map(e=>{
   const old=edgeMap.get(edgeKey(e));
   return {...e,alpha:Math.min(mix(old?.alpha??0,1,p),nodeMap.get(e.from)?.alpha??0,nodeMap.get(e.to)?.alpha??0),
     volume:mix(old?.volume??0,e.volume,p)};
 });
 for(const e of from.edges)if(!keys.has(edgeKey(e)))edges.push({...e,alpha:e.alpha*(1-p),volume:e.volume*(1-p)});
 const metrics:Metric[]=to.metrics.map(m=>({...m,value:metricAt(from.metrics.find(o=>o.label===m.label)?.value??m.value,m.value,p)}));
 const camera=final.camera.map((v,i)=>mix(from.camera[i],v,p)) as Camera;
 const bars=to.bars?.map(bar=>{const initial=from.bars?.find(b=>b.label===bar.label)?.value??0;return {...bar,value:mix(initial,bar.value,p),display:p<.999?undefined:bar.display};});
 const vector=to.vector?{...to.vector,angles:to.vector.angles.map((angle,i)=>mix(from.vector?.angles[i]??0,angle,p))}:undefined;
 return {...to,nodes,edges,metrics,camera,bars,vector};
}
export type Quadratic={x1:number;y1:number;mx:number;my:number;x2:number;y2:number};
export function packetPosition(c:Quadratic,t:number){
 const q=clamp(t),u=1-q;
 return {x:u*u*c.x1+2*u*q*c.mx+q*q*c.x2,y:u*u*c.y1+2*u*q*c.my+q*q*c.y2};
}
