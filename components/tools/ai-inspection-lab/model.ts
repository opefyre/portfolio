export type Batch = 'four' | 'sixteen';
export type Part = Readonly<{id:number; cracked:boolean; score:number}>;
export type Decision = Part & {held:boolean; mistake:boolean; slot:number};
export type Counts = {caught:number; missed:number; goodHeld:number; goodPassed:number; passed:number; held:number; checked:number};
export const TOTAL = 40;
export const MS_PER_PART = 700;
export const GOOD_SCORES = [5,8,11,15,19,23,28,34,41,49,64,86] as const;
export const CRACK_SCORES = [26,53,77,94] as const;

/** Fixed teaching scores, not measurements or calibrated probabilities. */
export function makeBatch(batch:Batch):Part[] {
  if(batch!=='four' && batch!=='sixteen') throw new RangeError('Unknown batch');
  const parts:Omit<Part,'id'>[]=[];
  for(const score of GOOD_SCORES) for(let n=0;n<(batch==='four'?3:2);n++) parts.push({cracked:false,score});
  for(const score of CRACK_SCORES) for(let n=0;n<(batch==='four'?1:4);n++) parts.push({cracked:true,score});
  let seed=807;
  for(let n=parts.length-1;n>0;n--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=seed%(n+1);[parts[n],parts[k]]=[parts[k],parts[n]];}
  return parts.map((p,i)=>({...p,id:i+1}));
}
export function cutoffFor(strictness:number){
  if(!Number.isInteger(strictness)||strictness<0||strictness>100) throw new RangeError('Strictness must be 0 to 100');
  return 100-strictness;
}
export function inspect(parts:readonly Part[],strictness:number):Decision[]{
  const cutoff=cutoffFor(strictness);let passed=0,held=0;
  return parts.map(part=>{const hold=part.score>=cutoff;return {...part,held:hold,mistake:hold!==part.cracked,slot:hold?held++:passed++};});
}
export function completedAt(time:number){
  if(!Number.isFinite(time))throw new RangeError('Time must be finite');
  return Math.floor(Math.max(0,Math.min(TOTAL,time)));
}
export function count(decisions:readonly Decision[],time=TOTAL):Counts{
  const checked=completedAt(time),done=decisions.slice(0,checked);
  const caught=done.filter(p=>p.cracked&&p.held).length, missed=done.filter(p=>p.cracked&&!p.held).length;
  const goodHeld=done.filter(p=>!p.cracked&&p.held).length,goodPassed=done.filter(p=>!p.cracked&&!p.held).length;
  return {caught,missed,goodHeld,goodPassed,held:caught+goodHeld,passed:missed+goodPassed,checked:done.length};
}
export function advance(time:number,elapsedMs:number,speed:number){
  if(!Number.isFinite(time)||!Number.isFinite(elapsedMs)||elapsedMs<0||![1,1.5].includes(speed))throw new RangeError('Invalid playback input');
  return Math.min(TOTAL,Math.max(0,time)+elapsedMs/MS_PER_PART*speed);
}
export function trayPosition(held:boolean,slot:number):[number,number,number]{
  if(!Number.isInteger(slot)||slot<0||slot>=TOTAL)throw new RangeError('Invalid slot');
  return [2.4+(slot%8)*.29,.34,(held?1.52:-1.52)+(Math.floor(slot/8)-2)*.29];
}
const smooth=(t:number)=>{const s=Math.max(0,Math.min(1,t));return s*s*(3-2*s);};
/** Each part has one slot; later arrivals never move it. */
export function partPosition(part:Decision,time:number):[number,number,number]|null{
  const start=part.id-1,progress=time-start;
  if(progress<0)return null;
  const end=trayPosition(part.held,part.slot);
  if(progress>=1)return end;
  if(progress<.38){const f=smooth(progress/.38);return [-3.35+2.65*f,.66,0];}
  if(progress<.58)return [-.7,.66,0];
  const f=smooth((progress-.58)/.42);
  return [-.7+(end[0]+.7)*f,.66+(.34-.66)*f+Math.sin(f*Math.PI)*.34,end[2]*f];
}
