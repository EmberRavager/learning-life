import {describe,expect,it} from "vitest";
import {labs} from "../src/features/visual-lab/models";
import {cameraFor,metricAt,packetPosition,sceneAt,settledFrame} from "../src/features/visual-lab/motion";
const lab=labs[0];
describe("scene motion",()=>{
 it("tweens real numeric values without changing units",()=>{
   expect(metricAt("0%","100%",.5)).toBe("50%");
   expect(metricAt("10 ms","20 ms",.5)).toBe("15 ms");
   expect(metricAt("1.5","2.5",.5)).toBe("2.0");
   expect(metricAt("hit","miss",.2)).toBe("hit");
 });
 it("moves existing nodes and staggers newly introduced workers",()=>{
   const a=settledFrame(lab.scene(2,16)), b=lab.scene(3,16);
   const mid=sceneAt(a,b,.45);
   const old=a.nodes.find(n=>n.id==="w0")!, next=b.nodes.find(n=>n.id==="w0")!, node=mid.nodes.find(n=>n.id==="w0")!;
   expect(node.x).toBeGreaterThan(Math.min(old.x,next.x));expect(node.x).toBeLessThan(Math.max(old.x,next.x));
   expect(mid.nodes.find(n=>n.id==="w2")!.alpha).toBeGreaterThan(mid.nodes.find(n=>n.id==="w3")!.alpha);
   expect(sceneAt(a,b,1).nodes).toEqual(settledFrame(b).nodes);
 });
 it("keeps exiting nodes during transitions and removes them at the endpoint",()=>{
   const a=settledFrame(lab.scene(3,16)),b=lab.scene(2,16);
   expect(sceneAt(a,b,.5).nodes.find(n=>n.id==="w3")!.alpha).toBeGreaterThan(0);
   expect(sceneAt(a,b,1).nodes.some(n=>n.id==="w3")).toBe(false);
 });
 it("changes the server height when capacity improves and crowd responds to load",()=>{
   const baseline=lab.scene(0,16),peak=lab.scene(1,16),vertical=lab.scene(2,16);
   expect(peak.nodes.find(n=>n.id==="users")!.units).toBeGreaterThan(baseline.nodes.find(n=>n.id==="users")!.units!);
   expect(vertical.nodes.find(n=>n.id==="w0")!.capacity).toBeGreaterThan(peak.nodes.find(n=>n.id==="w0")!.capacity!);
   expect(peak.edges[0].volume).toBeGreaterThan(baseline.edges[0].volume!);
 });
 it("has safe camera coordinates and retained edge endpoints across all transitions",()=>{
   for(const l of labs) for(let i=1;i<l.steps.length;i++){
     const a=settledFrame(l.scene(i-1,l.control.defaultValue)),b=l.scene(i,l.control.defaultValue);
     const f=sceneAt(a,b,.5);
     expect(cameraFor(f.nodes).every(Number.isFinite)).toBe(true);
     expect(f.edges.every(e=>f.nodes.some(n=>n.id===e.from)&&f.nodes.some(n=>n.id===e.to))).toBe(true);
   }
 });
 it("moves packets along the curve and reaches precise endpoints",()=>{
   const pts={x1:0,y1:0,mx:10,my:20,x2:20,y2:0};
   expect(packetPosition(pts,0)).toEqual({x:0,y:0});
   expect(packetPosition(pts,.5)).toEqual({x:10,y:10});
   expect(packetPosition(pts,1)).toEqual({x:20,y:0});
 });

 it("does not animate rejected requests entering the queue under backpressure",()=>{
   const scene=lab.scene(4,30);
   const accepted=Number(scene.metrics.find(m=>m.label==="完成")?.value);
   expect(scene.edges.find(e=>e.from==="users"&&e.to==="queue")?.volume).toBe(accepted);
   expect(accepted).toBe(12);
 });
 it("represents cache hit and miss flows with computed request counts",()=>{
   const cache=labs.find(l=>l.id==="redis-cache")!, scene=cache.scene(1,80);
   expect(scene.edges.find(e=>e.label==="hit")?.volume).toBe(80);
   expect(scene.edges.find(e=>e.label==="miss")?.volume).toBe(20);
   const out=cache.scene(1,100);
   expect(settledFrame(out).edges.find(e=>e.label==="miss")?.volume).toBe(0);
 });
 it("marks lost responses and distinguishes an idempotent lookup from a new write",()=>{
   const http=labs.find(l=>l.id==="http-retry")!;
   expect(http.scene(2,260).edges.find(e=>e.to==="client")?.failed).toBe(true);
   expect(http.scene(4,260).edges.find(e=>e.to==="db")?.label).toBe("查询回执");
 });
});
