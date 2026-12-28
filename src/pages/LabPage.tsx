import { useEffect, useState } from "react";
import { labs, roadmapLabs, resolveLab, labHash, type LabRoute, type Lab, type Scene } from "../features/visual-lab/models";
import { Stage } from "../features/visual-lab/Stage";
import {useMotionScene} from "../features/visual-lab/useMotionScene";
import { topicById,topicTitle } from "../data";
import { usePreferencesStore } from "../shared/state/preferences";

const types={setup:"基线",problem:"问题",solution:"改进",compare:"对比"};
const aiCategory="AI 核心 21 站";
const categoryNames=[aiCategory,...new Set(labs.map(lab=>lab.category).filter(category=>category!==aiCategory))];
const categoryLabs=(category:string)=>category===aiCategory?roadmapLabs:labs.filter(lab=>lab.category===category);
const readSeen=():string[]=>{try{const x:unknown=JSON.parse(localStorage.getItem("ember-visual-lab-visited-v1")||"[]");return Array.isArray(x)?x.filter(v=>typeof v==="string"):[];}catch{return[];}};
export function LabPage(){
 const language=usePreferencesStore(s=>s.language), en=language==="en";
 const [target,setTarget]=useState(()=>resolveLab(window.location.hash));
 const lab=labs.find(l=>l.id===target.id)??labs[0];
 const activeCategory=target.route==="ai-roadmap"?aiCategory:lab.category;
 const [value,setValue]=useState(lab.control.defaultValue),[paused,setPaused]=useState(false),[stamp,setStamp]=useState(0),[visited,setVisited]=useState(readSeen),[directory,setDirectory]=useState(false),[expanded,setExpanded]=useState<string[]>(()=>[activeCategory]);
 const [speed,setSpeed]=useState(1),[auto,setAuto]=useState(false),[zoom,setZoom]=useState(1),[selected,setSelected]=useState<string|null>(null);
 const step=lab.steps[target.step],scene=lab.scene(target.step,value);
 const previous=target.step>0?lab.scene(target.step-1,value):null;
 const changed=previous?scene.metrics.flatMap(metric=>{const prior=previous.metrics.find(m=>m.label===metric.label);return prior&&prior.value!==metric.value?[{label:metric.label,before:prior.value,after:metric.value}]:[]}):[];
 const choose=(id:string,index:number,route:LabRoute=target.route)=>{
  const next=resolveLab(labHash(id,index,route)),dest=labs.find(l=>l.id===next.id)!;
  if(next.id!==target.id){setValue(dest.control.defaultValue);setDirectory(false);setAuto(false);setPaused(false);setZoom(1);setSelected(null);}
  setTarget(next);
  window.location.hash=labHash(next.id,next.step,next.route);
 };
 useEffect(()=>{
  const update=()=>{const resolved=resolveLab(window.location.hash);setTarget(old=>old.id===resolved.id&&old.step===resolved.step&&old.route===resolved.route?old:resolved);};
  window.addEventListener("hashchange",update);return()=>window.removeEventListener("hashchange",update);
 },[]);
 useEffect(()=>{setValue(lab.control.defaultValue);setZoom(1);setSelected(null);setAuto(false);setPaused(false);},[lab.id]);
 useEffect(()=>{setExpanded(old=>old.includes(activeCategory)?old:[...old,activeCategory]);},[activeCategory]);
 useEffect(()=>{
  const key=target.id+"/"+target.step;
  setVisited(old=>old.includes(key)?old:[...old,key]);
 },[target.id,target.step]);
 useEffect(()=>{try{localStorage.setItem("ember-visual-lab-visited-v1",JSON.stringify(visited));}catch{}},[visited]);
 useEffect(()=>{
  const keydown=(event:KeyboardEvent)=>{
   const tag=(event.target as HTMLElement|null)?.tagName||"";
   if(event.metaKey||event.ctrlKey||event.altKey||["INPUT","TEXTAREA","SELECT"].includes(tag))return;
   if(event.key==="ArrowRight"&&target.step<lab.steps.length-1){event.preventDefault();choose(lab.id,target.step+1);}
   else if(event.key==="ArrowLeft"&&target.step>0){event.preventDefault();choose(lab.id,target.step-1);}
   else if(event.key===" "&&!["BUTTON","A"].includes(tag)){event.preventDefault();setPaused(p=>!p);}
   else if(event.key.toLowerCase()==="r"){setStamp(x=>x+1);setPaused(false);}
  };
  window.addEventListener("keydown",keydown);return()=>window.removeEventListener("keydown",keydown);
 },[lab.id,target.step,target.route]);
 useEffect(()=>{
   if(!auto||paused)return;
   if(target.step>=lab.steps.length-1){setAuto(false);return;}
   const timeout=window.setTimeout(()=>choose(lab.id,target.step+1),4200/speed);
   return()=>window.clearTimeout(timeout);
 },[auto,paused,speed,lab.id,target.step,target.route]);
 const total=labs.reduce((a,l)=>a+l.steps.length,0),count=visited.filter(key=>labs.some(l=>l.steps.some((_,i)=>key===l.id+"/"+i))).length;
 const sequence=target.route==="ai-roadmap"?roadmapLabs:labs;
 const nextLab=sequence[sequence.indexOf(lab)+1];
 return <div className="lab-shell">
  <aside className={"lab-sidebar"+(directory?" is-open":"")}>
   <div className="lab-sidebar-header"><div className="lab-mark"><span className="lab-eyebrow">FIELD MANUAL  ·  01</span><strong>{en?"Learning Lab":"知识实验室"}</strong></div><button className="lab-mobile-open" onClick={()=>setDirectory(x=>!x)} aria-expanded={directory}>{directory?"收起":"课程"}</button></div>
   <div className="lab-directory">
    <p>{en?"A visual field guide":"从原理，到真实的问题。"}<br/><span>{labs.length} {en?"labs":"个交互实验"} · {total} {en?"steps":"个步骤"}</span></p>
    {categoryNames.map((category,i)=><div key={category} className="lab-category"><button className="lab-category-title" aria-expanded={expanded.includes(category)} onClick={()=>setExpanded(old=>old.includes(category)?old.filter(item=>item!==category):[...old,category])}><span className={"category-dot cat-"+i}/><small>{String(i+1).padStart(2,"0")}</small><span>{category}</span><span className="category-chevron">{expanded.includes(category)?"−":"+"}</span></button>
     {expanded.includes(category)&&categoryLabs(category).map((l,stationIndex)=><a key={l.id} data-ai-station={category===aiCategory?stationIndex+1:undefined} href={labHash(l.id,0,category===aiCategory?"ai-roadmap":"all")} className={l.id===lab.id&&category===activeCategory?"is-selected":""} aria-current={l.id===lab.id&&category===activeCategory?"page":undefined} onClick={event=>{event.preventDefault();choose(l.id,0,category===aiCategory?"ai-roadmap":"all");}}><span className="lab-tree-icon">{visited.filter(k=>k.startsWith(l.id+"/")).length===l.steps.length?"✓":category===aiCategory?String(stationIndex+1).padStart(2,"0"):"◇"}</span><span>{en?l.english:l.title}</span><small>{visited.filter(k=>k.startsWith(l.id+"/")).length}/{l.steps.length}</small></a>)}
    </div>)}
    <div className="lab-side-links"><a href="#ai-roadmap" onClick={evt=>{evt.preventDefault();choose(roadmapLabs[0].id,0,"ai-roadmap");setExpanded(old=>old.includes(aiCategory)?old:[...old,aiCategory]);}}>AI 核心 21 站 ↗</a><a href="physical-ai.html">完整知识图谱 ↗</a><a href="cs107.html#course-map">原有课程与笔记 ↗</a></div>
   </div>
   <div className="lab-progress"><div><span>{en?"Steps explored":"已探索步骤（不等于掌握）"}</span><b>{count}/{total}</b></div><div className="lab-progress-bar"><span style={{width:(count/total*100)+"%"}}/></div></div>
  </aside>
  <section className="lab-workspace" aria-label="Learning experiment">
    <div className="lab-heading"><div><div className="lab-eyebrow">{activeCategory} <span> / </span> {String(sequence.indexOf(lab)+1).padStart(2,"0")}{target.route==="ai-roadmap"?" / "+sequence.length:""}</div><h1>{en?lab.english:lab.title}</h1><p>{lab.description}</p></div><div className="lab-tags"><span>◎ {lab.steps.length} 步</span><span>◇ 可调参数</span><span>实时动效</span></div></div>
    <PlaybackWorkspace scene={scene} previous={previous} paused={paused} stamp={stamp} speed={speed}
     en={en} stepIndex={target.step} lab={lab} auto={auto} zoom={zoom} selected={selected} value={value}
     choose={choose} setValue={setValue} setZoom={setZoom} setSelected={setSelected} setSpeed={setSpeed}
     setAuto={setAuto} setPaused={setPaused} setStamp={setStamp}/>
  </section>
  <aside className="lab-guide">
    <div className="lab-guide-card">
      <div className="lab-guide-top"><span>STEP {String(target.step+1).padStart(2,"0")} / {String(lab.steps.length).padStart(2,"0")}</span><span className={"lab-step-type "+step.type}>{types[step.type]}</span></div>
      <div key={lab.id+target.step} className="lab-guide-copy"><h2>{step.title}</h2><p>{step.body}</p><div className={"lab-insight "+step.type}><span>◇ {step.type==="problem"?"注意":"核心原理"}</span><p>{step.insight}</p></div></div>
      {changed.length>0&&<div className="lab-step-changes"><div className="lab-eyebrow">这一阶段发生了什么 / WHAT CHANGED</div>{changed.slice(0,4).map(change=><div key={change.label}><span>{change.label}</span><b><del>{change.before}</del> → {change.after}</b></div>)}</div>}
      <div className="lab-guide-actions"><button disabled={target.step===0} onClick={()=>choose(lab.id,target.step-1)}>← 上一步</button><button className="lab-next" data-testid="lab-next" disabled={target.step===lab.steps.length-1&&!nextLab} onClick={()=>target.step<lab.steps.length-1?choose(lab.id,target.step+1):nextLab&&choose(nextLab.id,0)}>{target.step<lab.steps.length-1?"下一步："+lab.steps[target.step+1].title:nextLab?(target.route==="ai-roadmap"?"下一站："+(en?nextLab.english:nextLab.title):"下一实验"):target.route==="ai-roadmap"?"路线结束":"全部完成"} →</button></div>
      <div className="lab-shortcuts">← → 步骤　 R 重播　 Space 暂停</div>
    </div>
    <div className="lab-guide-card lab-guide-outline"><div className="lab-eyebrow">你将理解 / OUTCOMES</div><ul>{lab.steps.map((s,i)=><li key={s.title} className={visited.includes(lab.id+"/"+i)?"seen":""}><span>{visited.includes(lab.id+"/"+i)?"✓":"○"}</span>{s.title}</li>)}</ul></div>
    <div className="lab-guide-card lab-related"><div className="lab-eyebrow">连接原有课程</div>{lab.topics.map(id=>{const topic=topicById.get(id);return topic?<a key={id} href={"cs107.html#note:"+id}>{topicTitle(topic,language)} <span>↗</span></a>:null;})}</div>
  </aside>
 </div>;
}

/** Keep the high-frequency animation clock local to the experiment. The course
 * navigation and textual guide need updates only when the learner changes a step. */
type WorkspaceProps={
 scene:Scene;previous:Scene|null;paused:boolean;stamp:number;speed:number;en:boolean;
 stepIndex:number;lab:Lab;auto:boolean;zoom:number;selected:string|null;value:number;
 choose:(id:string,index:number)=>void;
 setValue:React.Dispatch<React.SetStateAction<number>>;setZoom:React.Dispatch<React.SetStateAction<number>>;
 setSelected:React.Dispatch<React.SetStateAction<string|null>>;setSpeed:React.Dispatch<React.SetStateAction<number>>;
 setAuto:React.Dispatch<React.SetStateAction<boolean>>;setPaused:React.Dispatch<React.SetStateAction<boolean>>;
 setStamp:React.Dispatch<React.SetStateAction<number>>;
};
function PlaybackWorkspace({scene,previous,paused,stamp,speed,en,stepIndex,lab,auto,zoom,selected,value,choose,setValue,setZoom,setSelected,setSpeed,setAuto,setPaused,setStamp}:WorkspaceProps){
 const playback=useMotionScene(scene,paused,stamp,speed,previous??undefined,stamp>0||auto);
 const step=lab.steps[stepIndex];
 const selectedNode=playback.frame.nodes.find(node=>node.id===selected&&node.alpha>.35);
 return <>
    <div className="lab-canvas">
      <div className="lab-hud">{playback.frame.metrics.map(metric=><div className={"lab-metric tone-"+(metric.tone??"muted")} key={metric.label}><span>{metric.label}</span><strong data-metric={metric.label}>{metric.value}</strong></div>)}</div>
      <div className="lab-stage-top"><div><span className="live-pulse"/> <b>{paused?"PAUSED":"LIVE MODEL"}</b><small> · 教学模拟 / 非生产测量</small></div><div className="lab-stage-buttons"><select data-testid="lab-speed" aria-label="动画速度" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select><button aria-pressed={auto} data-testid="lab-auto" onClick={()=>{if(auto){setAuto(false);return;} if(stepIndex===lab.steps.length-1)choose(lab.id,0);setStamp(x=>x+1);setAuto(true);setPaused(false);}}>{auto?"■ 停止":"▶ 播放全部"}</button><button data-testid="lab-replay" onClick={()=>{setStamp(x=>x+1);setPaused(false);}} title="R">↻ {en?"Replay":"重播本步"}</button><button data-testid="lab-pause" aria-pressed={paused} onClick={()=>setPaused(x=>!x)} title="Space">{paused?"▶":"Ⅱ"} {paused?(en?"Resume":"继续"):(en?"Pause":"暂停")}</button></div></div>
      <div className="lab-scene-frame">
       <Stage scene={scene} playback={playback} zoom={zoom} selected={selected??undefined} onNodeSelect={id=>setSelected(old=>old===id?null:id)} label={lab.title+"："+step.title}/>
       <div className="scene-zoom"><button data-testid="lab-zoom-out" aria-label="缩小" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,Math.round((z-.2)*10)/10))}>−</button><span data-testid="lab-zoom-value">{Math.round(zoom*100)}%</span><button data-testid="lab-zoom-in" aria-label="放大" disabled={zoom>=1.6} onClick={()=>setZoom(z=>Math.min(1.6,Math.round((z+.2)*10)/10))}>+</button></div>
       {selectedNode&&<div className="scene-inspector" data-testid="node-inspector"><button className="scene-inspector-close" aria-label="关闭节点详情" onClick={()=>setSelected(null)}>×</button><span className="lab-eyebrow">NODE / 实时状态</span><b>{selectedNode.label}</b><span>{selectedNode.sub}</span>{selectedNode.level!==undefined&&<div><span>利用率</span><strong>{Math.round(selectedNode.level)}%</strong><i style={{width:Math.max(0,Math.min(100,selectedNode.level))+"%"}}/></div>}{selectedNode.capacity!==undefined&&<span>容量：{Math.round(selectedNode.capacity)} 槽 / 时间片</span>}</div>}
      </div>
      <div className="lab-legend"><span><i/> 请求 / 事件</span><span><i/> 等待或风险</span><span><i/> 未激活连接</span><span className="scene-help">点击节点查状态 · 粒子密度为比例示意</span></div>
      <div className="lab-mobile-nodes" aria-label="场景状态文字版">{scene.nodes.map(node=><div key={node.id}><b>{node.label}</b><span>{node.sub}</span></div>)}</div>
      <div className="lab-control">
       <div><label htmlFor="lab-var">{lab.control.label}</label><strong>{value.toFixed(lab.control.step<1?2:0)} <small>{lab.control.unit}</small></strong></div>
       <input id="lab-var" type="range" min={lab.control.min} max={lab.control.max} step={lab.control.step} value={value} onChange={e=>setValue(Number(e.target.value))} aria-label={lab.control.label}/>
       <button onClick={()=>setValue(lab.control.defaultValue)}>{en?"Reset":"恢复默认"}</button>
      </div>
      <div className="lab-experiment-actions" aria-label="动手实验">
       <span>试一试：改变输入，不用等下一步</span><button data-testid="lab-low" onClick={()=>{setValue(lab.control.min);setPaused(false);setStamp(x=>x+1)}}>最小值</button><button data-testid="lab-high" onClick={()=>{setValue(lab.control.max);setPaused(false);setStamp(x=>x+1)}}>最大值</button><span className="lab-play-status">{paused?"已暂停":auto?"正在连续播放":"可调参数 / 实时结果"}</span>
      </div>
      <p className="lab-caption">{scene.caption}</p>
    </div>
    <div className="lab-timeline">
      <div><b>{en?"Experiment timeline":"实验时间线"}</b><span>STEP {stepIndex+1} / {lab.steps.length}</span></div>
      <div className="lab-transition-meter" role="presentation"><i style={{width:playback.progress*100+"%"}}/></div><ol>{lab.steps.map((item,i)=><li key={item.title}><button className={stepIndex===i?"active":i<stepIndex?"done":""} aria-current={stepIndex===i?"step":undefined} onClick={()=>choose(lab.id,i)}><span>{i<stepIndex?"✓":i+1}</span><small>{item.title}</small></button></li>)}</ol>
    </div>
 </>;
}
