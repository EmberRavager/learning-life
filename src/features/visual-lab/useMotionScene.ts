import {useEffect,useRef,useState} from "react";
import {sceneAt,settledFrame,type MotionScene} from "./motion";
import type {Scene} from "./models";

type Playback={frame:MotionScene; elapsed:number; stepElapsed:number; progress:number};
/** One clock drives both scene geometry and packet/metric motion. Target changes
 * start from the last displayed frame, so rapid navigation never jumps backwards. */
export function useMotionScene(scene:Scene,paused=false,stamp=0,speed=1,replayFrom?:Scene,explicitMotion=false):Playback{
 const signature=JSON.stringify(scene);
 const [playback,setPlayback]=useState<Playback>(()=>({frame:settledFrame(scene),elapsed:0,stepElapsed:0,progress:1}));
 const current=useRef(playback),lastStamp=useRef(stamp),lastSignature=useRef(signature);
 useEffect(()=>{
  const media=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let raf=0,prev=0,age=0,elapsed=current.current.elapsed,stepElapsed=current.current.stepElapsed,from=current.current.frame;
  if(lastStamp.current!==stamp){from=settledFrame(replayFrom??{...scene,edges:scene.edges.map(edge=>({...edge,active:false})),bars:scene.bars?.map(bar=>({...bar,value:0,display:undefined})),vector:scene.vector?{...scene.vector,angles:scene.vector.angles.map(()=>0)}:undefined});elapsed=0;stepElapsed=0;lastStamp.current=stamp;}
  const targetChanged=lastSignature.current!==signature;
  if(targetChanged)stepElapsed=0;
  const changed=targetChanged||current.current.progress<1||from!==current.current.frame;
  const final=settledFrame(scene);
  lastSignature.current=signature;
  const duration=changed?950:0;
  const push=(next:Playback)=>{current.current=next;setPlayback(next);};
  const stop=()=>cancelAnimationFrame(raf);
  function tick(now:number){
   const dt=prev?Math.min(80,now-prev):0;prev=now;
   elapsed+=dt*speed;stepElapsed+=dt*speed;age+=dt*speed;
   const progress=duration?Math.min(1,age/duration):1;
   push({frame:progress<1?sceneAt(from,scene,progress):final,elapsed,stepElapsed,progress});
   raf=requestAnimationFrame(tick);
  }
  function sync(){
   stop();prev=0;
   if((media?.matches&&!explicitMotion)||paused&&targetChanged){push({frame:final,elapsed,stepElapsed,progress:1});}
   else if(paused){push(current.current);}
   else raf=requestAnimationFrame(tick);
  }
  sync();media?.addEventListener?.("change",sync);
  return()=>{stop();media?.removeEventListener?.("change",sync);};
 // signature prevents unrelated renders resetting the clock; replayFrom is the prior step's deterministic scene.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[signature,paused,stamp,speed,explicitMotion]);
 return playback;
}
