export type Branch='software'|'site';
export type TaskId='design'|Branch|'test'|'handover';
export const RECOVERY_DAYS=2;
export const AXIS_DAYS=22;
export const MS_PER_DAY=900;
export const TASKS=[
 {id:'design',label:'Agree the design',short:'Design',duration:4,needs:[]},
 {id:'software',label:'Set up the software',short:'Software',duration:8,needs:['design']},
 {id:'site',label:'Prepare the site',short:'Site',duration:6,needs:['design']},
 {id:'test',label:'Test them together',short:'Testing',duration:4,needs:['software','site']},
 {id:'handover',label:'Handover and release',short:'Handover',duration:2,needs:['test']},
] as const;
export type TaskTiming={id:TaskId;label:string;short:string;duration:number;start:number;end:number;needs:readonly TaskId[]};
export type ProjectPlan={tasks:TaskTiming[];byId:Record<TaskId,TaskTiming>;finish:number;testingStarts:number;drivers:Branch[];lateTask:Branch;extraDays:number;shorten:Branch|null};
export function projectSchedule(lateTask:Branch,extraDays:number,shorten:Branch|null=null):ProjectPlan {
 if(!Number.isInteger(extraDays)||extraDays<0||extraDays>4)throw new RangeError('Extra days must be a whole number from 0 to 4');
 const byId={} as Record<TaskId,TaskTiming>;
 const tasks=TASKS.map(task=>{
  const duration=task.duration+(task.id===lateTask?extraDays:0)-(task.id===shorten?RECOVERY_DAYS:0);
  const needs=task.needs as readonly TaskId[];
  const start=Math.max(0,...needs.map(id=>byId[id].end));
  const item:TaskTiming={...task,needs,duration,start,end:start+duration};byId[task.id]=item;return item;
 });
 const testingStarts=byId.test.start;
 const drivers=(['software','site'] as const).filter(id=>byId[id].end===testingStarts);
 return {tasks,byId,finish:byId.handover.end,testingStarts,drivers,lateTask,extraDays,shorten};
}
export const ORIGINAL=projectSchedule('software',0);
export const ORIGINAL_FINISH=ORIGINAL.finish;
export type TaskState={state:'waiting'|'working'|'done';progress:number};
export function projectAt(plan:ProjectPlan,time:number):Record<TaskId,TaskState>{
 const t=Math.max(0,Math.min(AXIS_DAYS,time));
 return Object.fromEntries(plan.tasks.map(task=>[task.id,{state:t>=task.end?'done':t>=task.start?'working':'waiting',progress:Math.max(0,Math.min(1,(t-task.start)/task.duration))}])) as Record<TaskId,TaskState>;
}
export function statusText(plan:ProjectPlan,time:number){
 if(time<plan.byId.design.end)return 'Agreeing the design.';
 if(time<plan.testingStarts){
  const softwareReady=time>=plan.byId.software.end,siteReady=time>=plan.byId.site.end;
  if(softwareReady)return 'Testing waits for the site.';
  if(siteReady)return 'Testing waits for the software.';
  return 'Software and site work in progress.';
 }
 if(time<plan.byId.test.end)return 'Both ready. Testing in progress.';
 if(time<plan.finish)return 'Testing complete. Handover in progress.';
 return 'Project finished.';
}
export function advance(time:number,elapsedMs:number,speed:number,end:number){return Math.min(end,Math.max(0,time)+Math.max(0,Math.min(100,elapsedMs))/MS_PER_DAY*speed);}

