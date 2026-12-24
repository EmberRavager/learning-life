import React,{act} from "react";
import { createRoot } from "react-dom/client";
import { afterEach,beforeEach,describe,expect,it } from "vitest";
import { App } from "../src/app/App";
let mount:HTMLDivElement; let root:ReturnType<typeof createRoot>;
beforeEach(()=>{(globalThis as typeof globalThis & {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT=true;document.body.dataset.page="lab";window.location.hash="#worker-queue/2";localStorage.clear();mount=document.createElement("div");document.body.append(mount);root=createRoot(mount);});
afterEach(()=>{act(()=>root.unmount());mount.remove();window.location.hash="";});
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
});
