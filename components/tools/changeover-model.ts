export const PREP_WINDOW = 14;
export const MS_PER_MINUTE = 450;
export const TASKS = [
  {id:'kit',label:'Bring the next kit',minutes:6,canPrepare:true,action:'Bringing the next kit'},
  {id:'tools',label:'Bring the tools',minutes:4,canPrepare:true,action:'Bringing the hand tools'},
  {id:'settings',label:'Find the next settings',minutes:4,canPrepare:true,action:'Reading the next settings'},
  {id:'remove',label:'Remove the old tool',minutes:8,canPrepare:false,action:'Removing the old tool'},
  {id:'fit',label:'Fit the next tool',minutes:12,canPrepare:false,action:'Fitting the next tool'},
  {id:'adjust',label:'Set the machine',minutes:6,canPrepare:false,action:'Setting the machine'},
  {id:'check',label:'Make and check the first part',minutes:5,canPrepare:false,action:'Making and checking the first part'},
] as const;
export type Task = typeof TASKS[number];
export type TaskId = Task['id'];
export const PREP_TASKS = TASKS.filter(t => t.canPrepare);
export const ALL_PREP = PREP_TASKS.map(t => t.id);
export const TOTAL_WORK = TASKS.reduce((sum,t) => sum+t.minutes,0);
export const END = PREP_WINDOW + TOTAL_WORK;
export type ScheduledTask = {task:Task;start:number;end:number;early:boolean};
export type Schedule = {tasks:ScheduledTask[];stopped:number;prepared:number;finish:number};
export function scheduleChangeover(prepare:readonly TaskId[]):Schedule {
  const selected=new Set(prepare);
  let early=0,stopped=PREP_WINDOW;
  const tasks=TASKS.map(task => {
    const before=task.canPrepare && selected.has(task.id);
    const start=before?early:stopped;
    if(before) early+=task.minutes; else stopped+=task.minutes;
    return {task,start,end:start+task.minutes,early:before};
  });
  return {tasks,stopped:stopped-PREP_WINDOW,prepared:early,finish:stopped};
}
export function comparisonBlocks(plan:Schedule) {
  const remaining=PREP_WINDOW-plan.prepared;
  return [
    ...(plan.prepared ? [{kind:'prep' as const,start:0,end:plan.prepared}] : []),
    ...(remaining ? [{kind:'prep' as const,start:PREP_WINDOW,end:PREP_WINDOW+remaining}] : []),
    {kind:'change' as const,start:PREP_WINDOW+remaining,end:plan.finish},
  ];
}
export function changeoverAt(schedule:Schedule,time:number) {
  const t=Math.max(0,Math.min(END,time));
  const active=schedule.tasks.find(item => t>=item.start && t<item.end);
  const progress=active?(t-active.start)/active.task.minutes:0;
  const done=new Set(schedule.tasks.filter(item=>t>=item.end).map(item=>item.task.id));
  const phase=t<PREP_WINDOW?'running-old':t>=schedule.finish?'running-new':active?.task.id==='check'?'checking':'stopped';
  return {time:t,active,progress,done,phase,stoppedSoFar:Math.max(0,Math.min(schedule.stopped,t-PREP_WINDOW))};
}
export function advance(time:number,elapsedMs:number,speed=1) {
  return Math.min(END,Math.max(0,time)+Math.max(0,Math.min(100,elapsedMs))/MS_PER_MINUTE*speed);
}
export function clockLabel(time:number) {
  return time<PREP_WINDOW?`${Math.ceil(PREP_WINDOW-time)} min until the stop`:`${Math.floor(time-PREP_WINDOW)} min after the stop`;
}
