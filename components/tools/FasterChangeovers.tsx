'use client';
import Link from 'next/link';
import {Component,lazy,Suspense,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {advance,ALL_PREP,changeoverAt,comparisonBlocks,END,PREP_TASKS,PREP_WINDOW,scheduleChangeover,TASKS,TOTAL_WORK,type Schedule,type TaskId} from './changeover-model';
import './faster-changeovers.css';
const Scene=lazy(()=>import('./ChangeoverScene'));
class Boundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?this.props.fallback:this.props.children;}}
function View({plan,time,color}:{plan:Schedule;time:number;color:string}){
 const host=useRef<HTMLDivElement>(null),[ready,setReady]=useState(false);
 useEffect(()=>{const node=host.current;if(!node)return;if(!('IntersectionObserver' in window)){const frame=requestAnimationFrame(()=>setReady(true));return()=>cancelAnimationFrame(frame);}const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setReady(true);observer.disconnect();}},{rootMargin:'250px'});observer.observe(node);return()=>observer.disconnect();},[]);
 const s=changeoverAt(plan,time),running=s.phase==='running-old'||s.phase==='running-new';
 const fallback=<svg viewBox="0 0 400 240" className="fc-fallback"><rect x="110" y="40" width="150" height="155" rx="12" fill="#8c9185"/><rect x="135" y="75" width="100" height="90" fill="#f2eadc"/><rect x="160" y="125" width="50" height="35" fill={s.done.has('fit')?'#47798c':'#b87754'}/><circle cx="235" cy="55" r="7" fill={running?'#718b42':'#a65f3b'}/><text x="185" y="220" textAnchor="middle">{running?'Making parts':s.active?.task.action??'Waiting'}</text></svg>;
 return <div ref={host} className="fc-view" aria-hidden="true">{ready?<Boundary fallback={fallback}><Suspense fallback={<p className="fc-loading">Loading the workbench…</p>}><Scene plan={plan} time={time} color={color}/></Suspense></Boundary>:null}</div>;
}

function TimingBar({plan,time}:{plan:Schedule;time:number}){
 const host=useRef<HTMLDivElement>(null),[width,setWidth]=useState(500);
 useEffect(()=>{const node=host.current;if(!node)return;const update=()=>setWidth(Math.max(280,Math.round(node.getBoundingClientRect().width)));update();const observer=new ResizeObserver(update);observer.observe(node);return()=>observer.disconnect();},[]);
 const left=10,right=width-10,x=(minutes:number)=>left+minutes/END*(right-left);
 const blocks=comparisonBlocks(plan);
 const explanation=plan.prepared===14?'All 14 minutes of preparation happen while the current product still runs. The 31-minute change and check happen after the stop.':plan.prepared?`${plan.prepared} minutes of preparation happen before the stop. The other ${PREP_WINDOW-plan.prepared} preparation minutes and the 31-minute change and check happen after it.`:'All 14 minutes of preparation and the 31-minute change and check happen after the stop.';
 return <div ref={host} className="fc-timing"><svg viewBox={`0 0 ${width} 76`} role="img" aria-label={`${explanation} The next good part is ${plan.stopped} minutes after the stop. The blue dot shows the current moment.`}>
  <rect x={left} y="25" width={right-left} height="28" rx="4" fill="#24282b08"/>
  {blocks.map((b,i)=>{const minutes=b.end-b.start;return <g key={i}><rect x={x(b.start)+1} y="25" width={x(b.end)-x(b.start)-2} height="28" rx="4" fill={b.kind==='prep'?'#ad733b':'#596d73'}/><text x={(x(b.start)+x(b.end))/2} y="43" textAnchor="middle" fill="#fffdf5">{b.kind==='change'?'Switch + check 31 min':minutes>=10?`Prep ${minutes} min`:`${minutes} min`}</text></g>;})}
  <line x1={x(PREP_WINDOW)} x2={x(PREP_WINDOW)} y1="16" y2="59" stroke="#24282b" strokeWidth="1.5"/><text x={x(PREP_WINDOW)} y="12" textAnchor="middle" className="fc-stop-label">Machine stops</text>
  <line x1={x(plan.finish)} x2={x(plan.finish)} y1="55" y2="61" stroke="#526a31" strokeWidth="2"/><text x={x(plan.finish)} y="73" textAnchor="end" className="fc-finish-label">Next good part</text>
  {time>0&&<circle cx={x(time)} cy="39" r="5" fill="#28647b" stroke="#fffdf5" strokeWidth="2"/>}
 </svg></div>;
}
function Lane({plan,time,baseline}:{plan:Schedule;time:number;baseline:boolean}){
 const state=changeoverAt(plan,time);
 const action=state.active?.task.action??(state.phase==='running-new'?'Making the next product':'Finishing the current product');
 const status=state.phase==='running-old'?'Machine running':state.phase==='running-new'?'Next product running':state.phase==='checking'?'Checking the first part':'Machine stopped';
 const name=baseline?'Prepare after stopping':plan.prepared?'Prepare before stopping':'Prepare after stopping';
 const description=baseline?'Stop the machine, then fetch the kit, tools and settings.':plan.prepared===14?'Get the kit, tools and settings ready while the current product still runs.':plan.prepared?`Prepare ${plan.prepared} minutes early. The other ${14-plan.prepared} minutes still wait until the stop.`:'No preparation moved. This matches the first scenario.';
 return <section className={`fc-lane ${baseline?'fc-baseline':'fc-plan'}`} aria-label={`Scenario ${baseline?1:2}: ${name}`}>
  <header><p className="fc-scenario">Scenario {baseline?1:2}</p><div className="fc-lane-title"><h2>{name}</h2><div className="fc-score"><span>Gap between products</span><strong>{plan.stopped}<small> min</small></strong></div></div><p className="fc-scenario-description">{description}</p></header>
  <TimingBar plan={plan} time={time}/>
  <div className={`fc-live-status ${state.phase==='running-old'||state.phase==='running-new'?'is-running':''}`}><i/><strong>{status}</strong><span>{action}.</span></div>
  <View plan={plan} time={time} color={baseline?'#b87754':'#4b8ca3'}/>
 </section>;
}
export function FasterChangeovers({hero}:{hero:ReactNode}){
 const [prepare,setPrepare]=useState<TaskId[]>([...ALL_PREP]),[time,setTime]=useState(0),[running,setRunning]=useState(false),[speed,setSpeed]=useState(1),[reduced,setReduced]=useState(false);
 const moduleRef=useRef<HTMLElement>(null),baseline=useMemo(()=>scheduleChangeover([]),[]),plan=useMemo(()=>scheduleChangeover(prepare),[prepare]);
 const done=time>=END,playing=running&&!done;
 if(done&&running)setRunning(false);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{if(!playing||reduced)return;let frame=0,last:number|null=null;const tick=(now:number)=>{if(last!==null)setTime(current=>advance(current,now-last!,speed));last=now;frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[playing,reduced,speed]);
 function toggle(){if(reduced){setTime(END);setRunning(false);return;}if(done){setTime(0);setRunning(true);}else setRunning(value=>!value);}
 function select(id:TaskId){setPrepare(current=>current.includes(id)?current.filter(t=>t!==id):[...current,id]);setTime(0);setRunning(playing);}
 return <div className="fc-page">{hero}
  <section className="fc-intro"><h2>Two ways to switch to the next product</h2><p>One machine stops before getting the next kit, tools and settings ready. The other prepares while its current product still runs.</p><p>Both need 14 minutes to get ready and 31 minutes to change the tool, set the machine and check the first part. Press Play to compare the gap between products.</p><a className="fc-jump" href="#changeover" onClick={e=>{e.preventDefault();moduleRef.current?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}}>See the two scenarios <span aria-hidden="true">↘</span></a></section>
  <section id="changeover" data-tool-module ref={moduleRef} className="fc-module" aria-label="Compare preparing before and after the machine stops">
   <div className="fc-controls" role="region" aria-label="Comparison controls">
    <div className="fc-controls-main"><div className="fc-transport"><button type="button" className="fc-run" onClick={toggle}><span aria-hidden="true">{playing?'Ⅱ':'▶'}</span>{reduced?'Show results':done?'Replay':playing?'Pause':time>0?'Continue':'Play comparison'}</button><div className="fc-speeds" role="group" aria-label="Playback speed">{[1,1.5].map(n=><button type="button" key={n} aria-label={`${n} times playback speed`} aria-pressed={speed===n} disabled={reduced} onClick={()=>setSpeed(n)}>{n}×</button>)}</div><button type="button" className="fc-restart" disabled={time===0&&!playing} onClick={()=>{setTime(0);setRunning(playing);}}>Restart</button></div><div className="fc-scrub"><label htmlFor="fc-time">Look at any moment</label><input id="fc-time" type="range" min="0" max={END} step=".1" value={time} aria-valuetext={time<PREP_WINDOW?'Before the stop':`${Math.floor(time-PREP_WINDOW)} minutes after the stop`} onChange={e=>setTime(+e.target.value)}/><output>{time<PREP_WINDOW?'Before the stop':`${Math.floor(time-PREP_WINDOW)} min after the stop`}</output></div></div>
    <fieldset className="fc-preparation"><legend>Prepare before stopping in scenario 2</legend><div className="fc-options">{PREP_TASKS.map(t=><label key={t.id}><input type="checkbox" aria-label={`${t.label} before stopping, ${t.minutes} minutes`} checked={prepare.includes(t.id)} onChange={()=>select(t.id)}/><span className="fc-option-full">{t.label}</span><span className="fc-option-short" aria-hidden="true">{t.id==='kit'?'Kit':t.id==='tools'?'Tools':'Settings'}</span><small>{t.minutes} min</small></label>)}</div></fieldset>
   </div>
   <div className="fc-lanes"><Lane plan={baseline} time={time} baseline/><Lane plan={plan} time={time} baseline={false}/></div>
   <p className="fc-comparison-note">{plan.prepared?<>The second machine starts its next product <strong>{plan.prepared} minutes sooner.</strong> Both still need 45 minutes of work.</>:'With no preparation moved earlier, both gaps are 45 minutes.'}</p>
   {done&&<p className="fc-finished" role="status">Both first parts are checked. Move the time slider to see when each machine returns to production.</p>}

   <p className="fc-caption">Fictional example. Task times stay the same.</p>
  </section>
  <section className="fc-explanation"><h2>Look for preparation that can happen earlier</h2><p>The tooling change and first-part check still happen after the stop. Preparing early is one step in <a href="https://www.lean.org/lexicon-terms/single-minute-exchange-of-die/">SMED (Single-Minute Exchange of Die)</a>, a method for shorter changeovers. The <Link href="/notes/smed-changeover-smaller-batches/" prefetch={false}>worked SMED example</Link> shows how a shorter changeover can also support smaller batches.</p><details className="fc-method"><summary>Example timings and calculation</summary><p>Both current runs end at the same moment. Each automatic machine has 14 minutes left to run, so one person can prepare the next kit during that time. The same person then does the remaining tasks, one at a time.</p><p>We measure the gap from the last good part of the current product to the first checked, good part of the next. All 45 minutes of work stay in both plans.</p><table><caption>Teaching inputs adapted from the existing fictional SMED example.</caption><thead><tr><th>Task</th><th>Time</th><th>Can happen before the stop</th></tr></thead><tbody>{TASKS.map(t=><tr key={t.id}><td>{t.label}</td><td>{t.minutes} min</td><td>{t.canPrepare?'Yes':'No'}</td></tr>)}</tbody><tfoot><tr><th>Total work</th><td>{TOTAL_WORK} min</td><td>Both scenarios</td></tr></tfoot></table><p>The original ten-minute gathering task is split into six minutes for the kit and four for tools. The ten-minute settings task is split into four minutes finding the settings and six applying them.</p></details></section>
 </div>;
}
