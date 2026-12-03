import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,ORIGINAL_FINISH,projectAt,projectSchedule,statusText} from './project-delay-model';

test('The existing five-task example finishes on day 18 with testing starting on day 12',()=>{
 const plan=projectSchedule('software',0);assert.equal(ORIGINAL_FINISH,18);assert.equal(plan.testingStarts,12);
 assert.deepEqual(plan.tasks.map(t=>[t.start,t.end]),[[0,4],[4,12],[4,10],[12,16],[16,18]]);
});
test('Two extra software days move the finish to day 20; shortening the site does not recover them',()=>{
 assert.equal(projectSchedule('software',2).finish,20);
 assert.equal(projectSchedule('software',2,'site').finish,20);
 const helped=projectSchedule('software',2,'software');assert.equal(helped.finish,18);assert.equal(helped.testingStarts,12);
});
test('A two-day site delay uses the available gap without moving the finish; four days move it',()=>{
 const tie=projectSchedule('site',2);assert.equal(tie.finish,18);assert.deepEqual(tie.drivers,['software','site']);
 assert.equal(projectSchedule('site',2,'site').finish,18);assert.equal(projectSchedule('site',2,'software').finish,18);
 assert.equal(projectSchedule('site',4).finish,20);assert.equal(projectSchedule('site',4,'site').finish,18);
});
test('Shortening one branch can make the other one control the finish',()=>{
 const plan=projectSchedule('software',0,'software');assert.equal(plan.finish,16);assert.deepEqual(plan.drivers,['software','site']);
 assert.equal(projectSchedule('software',0,'site').finish,18);
});
test('Every supported combination retains all links and the same design, test and handover durations',()=>{
 for(const late of ['software','site'] as const)for(let days=0;days<=4;days++)for(const recovery of [null,'software','site'] as const){
  const plan=projectSchedule(late,days,recovery);
  for(const task of plan.tasks){assert.ok(task.duration>0);for(const before of task.needs)assert.ok(task.start>=plan.byId[before].end);}
  assert.equal(plan.byId.design.duration,4);assert.equal(plan.byId.test.duration,4);assert.equal(plan.byId.handover.duration,2);
  assert.equal(plan.finish,4+Math.max(plan.byId.software.duration,plan.byId.site.duration)+4+2);
  if(recovery){const unchanged=projectSchedule(late,days);assert.equal(unchanged.byId[recovery].duration-plan.byId[recovery].duration,2);assert.ok(unchanged.finish-plan.finish<=2);}
 }
});
test('The shared clock and ready states respect exact join boundaries and work when scrubbed backwards',()=>{
 const plan=projectSchedule('software',2,'software');
 assert.equal(projectAt(plan,11.99).test.state,'waiting');assert.equal(projectAt(plan,12).software.state,'done');assert.equal(projectAt(plan,12).test.state,'working');
 assert.equal(projectAt(plan,18).handover.state,'done');assert.equal(projectAt(plan,0).software.progress,0);
 assert.equal(statusText(projectSchedule('software',2),12),'Testing waits for the software.');
 assert.equal(statusText(plan,12),'Both ready. Testing in progress.');
 assert.equal(advance(19.99,100,1,20),20);assert.equal(advance(10,0,1.5,20),10);
});
test('Invalid duration inputs cannot create a misleading schedule',()=>{
 for(const n of [-1,5,1.5,NaN])assert.throws(()=>projectSchedule('software',n),RangeError);
});
