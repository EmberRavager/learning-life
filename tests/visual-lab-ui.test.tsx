import React,{act} from "react";
import { createRoot } from "react-dom/client";
import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { App } from "../src/app/App";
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
