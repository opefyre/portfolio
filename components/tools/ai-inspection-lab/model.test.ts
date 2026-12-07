import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBatch,inspect,count,advance,partPosition,trayPosition,cutoffFor,completedAt,GOOD_SCORES,CRACK_SCORES,TOTAL} from './model';
test('default decisions and extremes are exact',()=>{
 const parts=makeBatch('four');
 assert.deepEqual(count(inspect(parts,50)),{caught:3,missed:1,goodHeld:6,goodPassed:30,held:9,passed:31,checked:40});
 assert.deepEqual(count(inspect(makeBatch('sixteen'),50)),{caught:12,missed:4,goodHeld:4,goodPassed:20,held:16,passed:24,checked:40});
 assert.equal(count(inspect(parts,0)).held,0); assert.equal(count(inspect(parts,100)).held,40);
});
test('all settings conserve every part and more caution cannot miss more cracks',()=>{
 for(const b of ['four','sixteen'] as const){let previous={missed:40,goodHeld:0};for(let s=0;s<=100;s++){
  const d=inspect(makeBatch(b),s),n=count(d);assert.equal(n.checked,40);assert.equal(n.held+n.passed,40);
  assert.equal(n.caught+n.missed,b==='four'?4:16);assert.equal(n.goodHeld+n.goodPassed,b==='four'?36:24);
  assert.ok(n.missed<=previous.missed);assert.ok(n.goodHeld>=previous.goodHeld);previous=n;
  for(let t=0;t<=40;t++){const x=count(d,t);assert.equal(x.held+x.passed,t);assert.equal(x.checked,t);}
 }}
});
test('batch composition changes without changing conditional score distributions',()=>{
 for(const b of ['four','sixteen'] as const){const p=makeBatch(b);assert.deepEqual(p,makeBatch(b));assert.equal(new Set(p.map(x=>x.id)).size,40);
 for(const s of GOOD_SCORES)assert.equal(p.filter(x=>!x.cracked&&x.score===s).length,b==='four'?3:2);
 for(const s of CRACK_SCORES)assert.equal(p.filter(x=>x.cracked&&x.score===s).length,b==='four'?1:4);}
 for(let s=0;s<=100;s++){const a=count(inspect(makeBatch('four'),s)),b=count(inspect(makeBatch('sixteen'),s));assert.equal(a.caught/4,b.caught/16);assert.equal(a.goodHeld/36,b.goodHeld/24);}
});
test('ties go to review and numerical inputs are checked',()=>{
 assert.equal(inspect([{id:1,cracked:true,score:26}],74)[0].held,true);
 for(const n of [-1,101,NaN,1.5])assert.throws(()=>cutoffFor(n));
 assert.throws(()=>completedAt(NaN));assert.throws(()=>advance(0,-1,1));assert.throws(()=>advance(0,1,2));
 assert.equal(advance(39,1400,1),40);assert.equal(advance(0,700,1.5),1.5);
});
test('parts settle in permanent non-overlapping tray slots and scrub reversibly',()=>{
 for(const b of ['four','sixteen'] as const)for(let s=0;s<=100;s++){
 const d=inspect(makeBatch(b),s),seen=new Set();for(const p of d){const pos=trayPosition(p.held,p.slot);const key=pos.join(',');assert.ok(!seen.has(key));seen.add(key);
 assert.equal(partPosition(p,p.id-1.01),null);assert.deepEqual(partPosition(p,p.id),pos);assert.deepEqual(partPosition(p,40),pos);
 const before=partPosition(p,p.id-.25);partPosition(p,40);assert.deepEqual(partPosition(p,p.id-.25),before);}
 }
 assert.equal(TOTAL,40);
});
