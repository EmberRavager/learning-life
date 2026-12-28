import React,{act} from "react";
import { createRoot } from "react-dom/client";
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { App } from "../src/app/App";
import { roadmapLabs } from "../src/features/visual-lab/models";
let mount:HTMLDivElement; let root:ReturnType<typeof createRoot>;
beforeEach(()=>{(globalThis as typeof globalThis & {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;document.body.dataset.page="lab";window.location.hash="#worker-queue/2";localStorage.clear();mount=document.createElement("div");document.body.append(mount);root=createRoot(mount);});
afterEach(()=>{act(()=>root.unmount());vi.unstubAllGlobals();mount.remove();window.location.hash="";});
describe("interactive learning studio",()=>{
 it("renders course scene, allows next and keeps existing progress storage untouched",()=>{
   localStorage.setItem("physical-ai-knowledge-map-v1",'{"sentinel":true}');
   act(()=>root.render(<App/>));
   expect(mount.textContent).toContain("并发、排队与弹性伸缩");
   expect(mount.textContent).toContain("流量突然增加");
   const next=mount.querySelector<HTMLButtonElement>('[data-testid="lab-next"]')!;
   act(()=>next.click());
   expect(mount.textContent).toContain("纵向扩容");
   expect(window.location.hash).toBe("#worker-queue/3");
   expect(localStorage.getItem("physical-ai-knowledge-map-v1")).toBe('{"sentinel":true}');
   const pause=mount.querySelector<HTMLButtonElement>('[data-testid="lab-pause"]')!;
   act(()=>pause.click());expect(pause.getAttribute("aria-pressed")).toBe("true");
   const categories=[...mount.querySelectorAll<HTMLButtonElement>(".lab-category-title")];
   const retrieval=categories.find(button=>button.textContent?.includes("数据与检索"))!;
   expect(retrieval.getAttribute("aria-expanded")).toBe("false");
   act(()=>retrieval.click());
   expect(retrieval.getAttribute("aria-expanded")).toBe("true");
   expect(mount.querySelector('a[href="#retrieval/1"]')).not.toBeNull();
 });

 it("exposes node inspection, playback speed and zoom without navigating away",()=>{
   act(()=>root.render(<App/>));
   const node=mount.querySelector<SVGGElement>('[data-node="w0"]')!;
   act(()=>node.dispatchEvent(new MouseEvent("click",{bubbles:true})));
   expect(mount.querySelector('[data-testid="node-inspector"]')?.textContent).toContain("Worker 1");
   const zoom=mount.querySelector<HTMLButtonElement>('[data-testid="lab-zoom-in"]')!;
   act(()=>zoom.click());
   expect(mount.querySelector('[data-testid="lab-zoom-value"]')?.textContent).toBe("120%");
   const speed=mount.querySelector<HTMLSelectElement>('[data-testid="lab-speed"]')!;
   act(()=>{speed.value="2";speed.dispatchEvent(new Event("change",{bubbles:true}));});
   expect(speed.value).toBe("2");
   expect(window.location.hash).toBe("#worker-queue/2");
 });

 it("animates intermediate frames and freezes the scene clock while paused",()=>{
   const frames=new Map<number,FrameRequestCallback>();let sequence=0,now=100;
   vi.stubGlobal("requestAnimationFrame",(callback:FrameRequestCallback)=>{const id=++sequence;frames.set(id,callback);return id;});
   vi.stubGlobal("cancelAnimationFrame",(id:number)=>{frames.delete(id);});
   const tick=()=>{now+=60;const pending=[...frames.values()];frames.clear();act(()=>pending.forEach(callback=>callback(now)));};
   const stage=()=>mount.querySelector<SVGSVGElement>(".visual-stage")!;
   const arrival=()=>mount.querySelector('[data-metric="到达"]')?.textContent;
   window.location.hash="#worker-queue/1";
   act(()=>root.render(<App/>));
   tick();const first=mount.querySelector("[data-packet]")?.getAttribute("transform");tick();
   expect(mount.querySelector("[data-packet]")?.getAttribute("transform")).not.toBe(first);
   const next=mount.querySelector<HTMLButtonElement>('[data-testid="lab-next"]')!;
   act(()=>next.click());tick();tick();
   expect(Number(stage().dataset.motionProgress)).toBeGreaterThan(0);
   expect(Number(stage().dataset.motionProgress)).toBeLessThan(1);
   expect(Number(arrival())).toBeGreaterThan(4);expect(Number(arrival())).toBeLessThan(16);
   const pause=mount.querySelector<HTMLButtonElement>('[data-testid="lab-pause"]')!;
   act(()=>pause.click());const clock=stage().dataset.sceneClock;tick();tick();
   expect(stage().dataset.sceneClock).toBe(clock);
   act(()=>pause.click());for(let i=0;i<20;i++)tick();
   expect(arrival()).toBe("16");expect(stage().dataset.motionProgress).toBe("1");
   act(()=>mount.querySelector<HTMLButtonElement>('[data-testid="lab-replay"]')!.click());tick();tick();
   expect(Number(stage().dataset.motionProgress)).toBeLessThan(1);
 });
});

describe("AI experiment playback",()=>{
 it("starts the AI roadmap and exposes 21 experiment links",()=>{
   window.location.hash="#ai-roadmap";
   act(()=>root.render(<App/>));
   expect(mount.querySelectorAll('[data-ai-station]')).toHaveLength(21);
   expect(mount.querySelector('h1')?.textContent).toContain('Attention');
 });
 it("can explicitly play after the final step, restarting at step one",()=>{
   window.location.hash="#attention/4";
   act(()=>root.render(<App/>));
   act(()=>mount.querySelector<HTMLButtonElement>('[data-testid="lab-auto"]')!.click());
   expect(window.location.hash).toBe('#attention/1');
   expect(mount.querySelector('[data-testid="lab-auto"]')?.getAttribute('aria-pressed')).toBe('true');
 });
});

describe('AI live controls',()=>{
 it('changes actual probability bars on the first step when adjusting the parameter',()=>{
  const frames=new Map<number,FrameRequestCallback>();let id=0,now=1;
  vi.stubGlobal('requestAnimationFrame',(cb:FrameRequestCallback)=>{frames.set(++id,cb);return id;});
  vi.stubGlobal('cancelAnimationFrame',(key:number)=>{frames.delete(key)});
  const tick=()=>{now+=60;const pending=[...frames.values()];frames.clear();act(()=>pending.forEach(cb=>cb(now)));};
  window.location.hash='#ai-gpt2/1';act(()=>root.render(<App/>));
  const bar=()=>Number(mount.querySelector('[data-bar="Token A"]')?.getAttribute('data-value'));
  const initial=bar();expect(initial).toBeGreaterThan(60);
  act(()=>mount.querySelector<HTMLButtonElement>('[data-testid="lab-high"]')!.click());
  for(let i=0;i<25;i++)tick();
  expect(bar()).toBeLessThan(initial);expect(bar()).toBeGreaterThan(50);
  expect(mount.querySelector('[data-metric="温度"]')?.textContent).toBe('2.0');
 });
 it('honors reduced motion by default but responds to explicit replay',()=>{
  const frames=new Map<number,FrameRequestCallback>();let id=0,now=1;
  vi.stubGlobal('requestAnimationFrame',(cb:FrameRequestCallback)=>{frames.set(++id,cb);return id;});
  vi.stubGlobal('cancelAnimationFrame',(key:number)=>{frames.delete(key)});
  vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:()=>{},removeEventListener:()=>{}}));
  const tick=()=>{now+=60;const pending=[...frames.values()];frames.clear();act(()=>pending.forEach(cb=>cb(now)));};
  window.location.hash='#ai-gpt2/1';act(()=>root.render(<App/>));tick();
  expect(mount.querySelector('.visual-stage')?.getAttribute('data-scene-clock')).toBe('0');
  act(()=>mount.querySelector<HTMLButtonElement>('[data-testid="lab-replay"]')!.click());tick();tick();
  expect(Number(mount.querySelector('.visual-stage')?.getAttribute('data-scene-clock'))).toBeGreaterThan(0);
  expect(Number(mount.querySelector('.visual-stage')?.getAttribute('data-motion-progress'))).toBeLessThan(1);
 });
});

describe("AI route navigation",()=>{
 const next=()=>mount.querySelector<HTMLButtonElement>('[data-testid="lab-next"]')!;
 const heading=()=>mount.querySelector("h1")?.textContent;
 const navigate=(hash:string)=>act(()=>{window.location.hash=hash;window.dispatchEvent(new HashChangeEvent("hashchange"));});

 it("continues Transformer to GPT-2 when started from the AI roadmap",()=>{
   window.location.hash="#ai-roadmap";
   act(()=>root.render(<App/>));
   for(let step=0;step<roadmapLabs[0].steps.length;step++)act(()=>next().click());
   expect(heading()).toBe(roadmapLabs[1].title);
   expect(window.location.hash).toBe("#ai-roadmap/"+roadmapLabs[1].id+"/1");
 });

 it("uses curriculum order between all 21 stations, and stops at the final station",()=>{
   window.location.hash="#ai-roadmap";
   act(()=>root.render(<App/>));
   for(let i=0;i<roadmapLabs.length;i++){
     const station=roadmapLabs[i];
     navigate("#ai-roadmap/"+station.id+"/"+station.steps.length);
     expect(heading(),station.id).toBe(station.title);
     if(i===roadmapLabs.length-1){
       expect(next().disabled).toBe(true);
     }else{
       act(()=>next().click());
       expect(heading(),station.id).toBe(roadmapLabs[i+1].title);
       expect(window.location.hash).toBe("#ai-roadmap/"+roadmapLabs[i+1].id+"/1");
     }
   }
   expect(JSON.parse(localStorage.getItem("ember-visual-lab-visited-v1")||"[]")).toContain("attention/3");
 });

 it("keeps the AI route when its station is clicked, refreshed or navigated through hash history",()=>{
   window.location.hash="#attention/4";
   act(()=>root.render(<App/>));
   expect(heading()).toBe(roadmapLabs[0].title);
   const aiGroup=[...mount.querySelectorAll<HTMLButtonElement>(".lab-category-title")].find(b=>b.textContent?.includes("AI 核心 21 站"))!;
   if(aiGroup.getAttribute("aria-expanded")==="false")act(()=>aiGroup.click());
   const second=mount.querySelector<HTMLAnchorElement>('[data-ai-station="2"]')!;
   expect(second.getAttribute("href")).toBe("#ai-roadmap/"+roadmapLabs[1].id+"/1");
   act(()=>second.click());
   expect(window.location.hash).toBe("#ai-roadmap/"+roadmapLabs[1].id+"/1");
   navigate("#ai-roadmap/attention/4");
   act(()=>root.unmount());root=createRoot(mount);
   act(()=>root.render(<App/>));
   act(()=>next().click());
   expect(heading()).toBe(roadmapLabs[1].title);
 });

 it("preserves the existing direct-link navigation order outside the roadmap",()=>{
   window.location.hash="#attention/4";
   act(()=>root.render(<App/>));
   act(()=>next().click());
   expect(window.location.hash).toBe("#kv-memory/1");
   expect(heading()).toContain("KV Cache");
   navigate("#worker-queue/999");
   act(()=>next().click());
   expect(window.location.hash).toBe("#event-loop/1");
 });
});
