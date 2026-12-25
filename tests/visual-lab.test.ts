import { describe, expect, it } from "vitest";
import { buildQueue, cacheMetrics, gradientStep, retrieve, shortestPath, labs, resolveLab, estimateKVBytes, attentionWeights, mvccVisible, counterResult } from "../src/features/visual-lab/models";

describe("visual lab state", () => {
  it("calculates overload instead of showing a fixed queue", () => {
    expect(buildQueue(9, 2, 3)).toEqual({capacity:6, completed:6, queued:3, utilization:100});
    expect(buildQueue(9, 3, 3).queued).toBe(0);
    expect(buildQueue(0, 2, 3).utilization).toBe(0);
  });
  it("distinguishes a cache hit from an origin read", () => {
    expect(cacheMetrics(100, 80)).toEqual({hits:80, misses:20, average:26});
    expect(cacheMetrics(100, 0).average).toBe(110);
    expect(cacheMetrics(0, 90).average).toBe(0);
  });
  it("shows gradient descent converging and oscillating", () => {
    expect(gradientStep(1, 0.5)).toBe(3);
    expect(gradientStep(1, 1)).toBe(5);
    expect(gradientStep(5, 1)).toBe(1);
  });
  it("scores retrieval precision and recall from selected documents", () => {
    expect(retrieve([true,false,true,false],2)).toEqual({hits:1, precision:0.5, recall:0.5});
    expect(retrieve([true,false,true,false],4)).toEqual({hits:2,precision:0.5,recall:1});
    expect(retrieve([],2)).toEqual({hits:0,precision:0,recall:0});
  });
  it("finds a shortest unblocked route or signals unreachable", () => {
    expect(shortestPath(3,3,[],0,8)?.length).toBe(5);
    expect(shortestPath(3,3,[1,3],0,8)).toBeNull();
    expect(shortestPath(3,3,[4],0,8)).not.toContain(4);
  });
  it("calculates KV bytes including keys and values",()=>{
    expect(estimateKVBytes(32,8,128,2,4096,1)).toBe(536870912);
    expect(estimateKVBytes(32,8,128,2,4096,2)).toBe(1073741824);
  });
  it("normalizes attention scores and favors the higher score",()=>{
    const weights=attentionWeights([1,2,3]);
    expect(weights.reduce((a,b)=>a+b,0)).toBeCloseTo(1);
    expect(weights[2]).toBeGreaterThan(weights[0]);
    expect(attentionWeights([])).toEqual([]);
  });
  it("keeps a snapshot read on the oldest visible committed version",()=>{
    expect(mvccVisible(100,150,false,true)).toBe(100);
    expect(mvccVisible(100,150,true,true)).toBe(100);
    expect(mvccVisible(100,150,true,false)).toBe(150);
  });
  it("illustrates lost updates and locked increments",()=>{
    expect(counterResult(10,3,false)).toBe(13);
    expect(counterResult(10,3,true)).toBe(16);
  });
  it("provides distinct usable topic simulations and robust deep links", () => {
    expect(labs.length).toBeGreaterThanOrEqual(14);
    expect(new Set(labs.map(l => l.id)).size).toBe(labs.length);
    expect(resolveLab("#agent-loop/999").step).toBe(labs.find(l => l.id === "agent-loop")!.steps.length-1);
    expect(resolveLab("#unknown/NaN").id).toBe(labs[0].id);
    for(const lab of labs) {
      expect(lab.steps.length).toBeGreaterThanOrEqual(3);
      for (let i=0; i<lab.steps.length; i++) {
        const scene=lab.scene(i, lab.control.defaultValue);
        expect(scene.nodes.length).toBeGreaterThanOrEqual(2);
        expect(scene.metrics.every(m => m.value.length > 0)).toBe(true);
        expect(scene.edges.every(e=>scene.nodes.some(n=>n.id===e.from)&&scene.nodes.some(n=>n.id===e.to))).toBe(true);
      }
    }
  });
});

describe("AI roadmap experiments",()=>{
 it("maps every roadmap station to a distinct playable lab and responsive parameter", async()=>{
   const {aiRoadmap}=await import('../src/data');
   const models=await import('../src/features/visual-lab/models') as typeof import('../src/features/visual-lab/models') & {roadmapLabs?:Array<typeof labs[number]>};
   const roadmap=models.roadmapLabs||[];
   expect(roadmap).toHaveLength(21);
   expect(new Set(roadmap.map(l=>l.id)).size).toBe(21);
   for(let i=0;i<roadmap.length;i++){
     const lab=roadmap[i];expect(lab.topics).toContain(aiRoadmap[i].id);
     for(let step=0;step<lab.steps.length;step++){
       const a=lab.scene(step,lab.control.min),b=lab.scene(step,lab.control.max);
       expect(a.metrics.map(m=>m.value),`${lab.id}/${step+1}`).not.toEqual(b.metrics.map(m=>m.value));
     }
   }
 });
 it("updates the Attention first-step score when its parameter changes",()=>{
   const attention=labs.find(l=>l.id==='attention')!;
   expect(attention.scene(0,2.25).metrics.find(m=>m.label==='Key 2')?.value).toBe('2.25');
 });
});
