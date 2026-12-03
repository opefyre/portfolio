import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,ALL_PREP,changeoverAt,comparisonBlocks,END,PREP_WINDOW,scheduleChangeover,TASKS,TOTAL_WORK,type TaskId} from './changeover-model';

test('Every combination keeps all 45 minutes of work and the same stopped-task order',()=>{
 for(let mask=0;mask<8;mask++){
  const selected=ALL_PREP.filter((_,i)=>mask&(1<<i));
  const plan=scheduleChangeover(selected);
  assert.equal(plan.prepared+plan.stopped,TOTAL_WORK);
  assert.equal(plan.tasks.length,TASKS.length);
  const before=plan.tasks.filter(t=>t.early).sort((a,b)=>a.start-b.start);
  const after=plan.tasks.filter(t=>!t.early);
  assert.ok(before.every(t=>t.end<=PREP_WINDOW));
  assert.equal(after[0].start,PREP_WINDOW);
  assert.ok(after.every((t,i)=>!i||t.start===after[i-1].end));
  assert.deepEqual(after.filter(t=>!t.task.canPrepare).map(t=>t.task.id),['remove','fit','adjust','check']);
 }
});
test('The baseline is 45 minutes; all preparation moves 14 minutes and leaves 31',()=>{
 assert.equal(scheduleChangeover([]).stopped,45);
 assert.equal(scheduleChangeover(ALL_PREP).stopped,31);
 assert.equal(scheduleChangeover(['kit']).stopped,39);
 assert.equal(scheduleChangeover(['settings']).stopped,41);
 assert.equal(scheduleChangeover(ALL_PREP).finish,45);
});
test('The simple comparison bars show the same work and boundaries as the detailed schedule',()=>{
 for(let mask=0;mask<8;mask++){
  const plan=scheduleChangeover(ALL_PREP.filter((_,i)=>mask&(1<<i)));
  const blocks=comparisonBlocks(plan);
  assert.equal(blocks.reduce((sum,b)=>sum+b.end-b.start,0),45);
  assert.equal(blocks.filter(b=>b.kind==='prep').reduce((sum,b)=>sum+b.end-b.start,0),14);
  const change=blocks.find(b=>b.kind==='change')!;
  assert.equal(change.end-change.start,31);
  assert.equal(change.end,plan.finish);
  assert.equal(change.start,plan.tasks.find(t=>t.task.id==='remove')!.start);
  assert.ok(blocks.every(b=>b.end>b.start));
 }
});
test('Unsafe tasks cannot be moved early, and repeated selections cannot remove more work',()=>{
 const invalid=['remove','fit','adjust','check'] as TaskId[];
 assert.equal(scheduleChangeover(invalid).stopped,45);
 assert.deepEqual(scheduleChangeover(['kit','kit']),scheduleChangeover(['kit']));
});
test('The same operator has no overlapping tasks in either schedule',()=>{
 for(const selected of [[],ALL_PREP,['kit','settings'] as TaskId[]]){
  const sorted=[...scheduleChangeover(selected).tasks].sort((a,b)=>a.start-b.start);
  assert.ok(sorted.every((t,i)=>!i||t.start>=sorted[i-1].end));
 }
});
test('The old run ends at the shared stop; the new run starts only after the check',()=>{
 const plan=scheduleChangeover(ALL_PREP);
 assert.equal(changeoverAt(plan,PREP_WINDOW-.01).phase,'running-old');
 assert.equal(changeoverAt(plan,PREP_WINDOW).active?.task.id,'remove');
 assert.equal(changeoverAt(plan,plan.finish-.01).phase,'checking');
 assert.equal(changeoverAt(plan,plan.finish).phase,'running-new');
 assert.equal(changeoverAt(scheduleChangeover([]),END).phase,'running-new');
});
test('Scrubbing derives every state directly and playback stays within its bounds',()=>{
 const plan=scheduleChangeover(ALL_PREP);
 assert.equal(changeoverAt(plan,3).progress,.5);
 assert.ok(changeoverAt(plan,6).done.has('kit'));
 assert.equal(changeoverAt(plan,0).done.size,0);
 assert.equal(advance(END-0.01,100),END);
 assert.equal(advance(12,0),12);
 assert.equal(advance(12,-100),12);
 assert.equal(advance(0,100,1.5),1/3);
});
