'use client';
import {Canvas,useThree} from '@react-three/fiber';
import {ContactShadows,OrthographicCamera,RoundedBox} from '@react-three/drei';
import {changeoverAt,PREP_WINDOW,type Schedule} from './changeover-model';
import {useEffect} from 'react';
import {PCFShadowMap,Quaternion,Vector3} from 'three';

type P=[number,number,number];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(t:number)=>{const n=Math.max(0,Math.min(1,t));return n*n*(3-2*n);};
function ClayBox({size,position,color='#e7dcc6',radius=.06,rotation=[0,0,0]}:{size:P;position:P;color?:string;radius?:number;rotation?:P}){return <RoundedBox args={size} radius={Math.min(radius,...size.map(n=>n/3))} smoothness={3} position={position} rotation={rotation} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.95}/></RoundedBox>;}
function Rod({a,b,r=.04,color='#626a60'}:{a:P;b:P;r?:number;color?:string}){const d=new Vector3(...b).sub(new Vector3(...a));const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize());const pos=new Vector3(...a).add(new Vector3(...b)).multiplyScalar(.5);return <mesh position={pos} quaternion={q} castShadow><cylinderGeometry args={[r,r,d.length(),12]}/><meshStandardMaterial color={color} roughness={.95}/></mesh>;}
function Tool({position,color='#47798c',scale=1}:{position:P;color?:string;scale?:number}){return <group position={position} scale={scale}><ClayBox size={[.68,.22,.62]} position={[0,.11,0]} color={color}/><mesh position={[0,.28,0]} rotation={[Math.PI/2,0,0]} castShadow><torusGeometry args={[.21,.075,10,32]}/><meshStandardMaterial color={color} roughness={1}/></mesh></group>;}
function Part({position,color}:{position:P;color:string}){return <mesh position={position} rotation={[Math.PI/2,0,0]} castShadow><torusGeometry args={[.12,.055,9,24]}/><meshStandardMaterial color={color} roughness={.92}/></mesh>;}
function Wrench({position}:{position:P}){return <group position={position}><ClayBox size={[.14,.055,.47]} position={[0,0,.1]} color="#777e70" radius={.02}/><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-.17]}><torusGeometry args={[.115,.04,8,24,Math.PI*1.6]}/><meshStandardMaterial color="#777e70" roughness={1}/></mesh></group>;}
function Card({position}:{position:P}){return <group position={position}><ClayBox size={[.36,.028,.47]} position={[0,0,0]} color="#fff8e9" radius={.01}/>{[0,1,2].map(n=><ClayBox key={n} size={[.22,.008,.018]} position={[0,.02,-.12+n*.1]} color="#718348" radius={.002}/>)}</group>;}
function Person({x,z,walk,working,color}:{x:number;z:number;walk:number;working:boolean;color:string}){
 const swing=Math.sin(walk)*.12;
 return <group position={[x,0,z]}>
  <mesh position={[0,1.42,0]} castShadow><sphereGeometry args={[.17,24,18]}/><meshStandardMaterial color="#d5c4a4" roughness={1}/></mesh>
  <ClayBox size={[.42,.51,.28]} position={[0,1.04,0]} color={color} radius={.1}/>
  <Rod a={[-.11,.8,0]} b={[-.13,.23,swing]} r={.085}/><Rod a={[.11,.8,0]} b={[.13,.23,-swing]} r={.085}/>
  <ClayBox size={[.19,.12,.3]} position={[-.13,.13,swing+.04]} color="#454e48"/><ClayBox size={[.19,.12,.3]} position={[.13,.13,-swing+.04]} color="#454e48"/>
  <Rod a={[-.23,1.2,0]} b={[-.25,working?1.06:.86,working?-.3:.06]} r={.065} color="#d5c4a4"/><Rod a={[.23,1.2,0]} b={[.25,working?1.06:.86,working?-.3:.06]} r={.065} color="#d5c4a4"/>
 </group>;
}
function Camera(){const {width,height}=useThree(s=>s.size);return <OrthographicCamera makeDefault position={[3.8,7.4,11]} zoom={Math.min(width/9.9,height/6.1)} near={.1} far={80} onUpdate={c=>c.lookAt(0,1,0.4)}/>;}
function Workbench({plan,time,color}:{plan:Schedule;time:number;color:string}){
 const s=changeoverAt(plan,time),task=s.active?.task.id,p=s.progress;
 const invalidate=useThree(x=>x.invalidate);useEffect(()=>{invalidate();},[time,plan,invalidate]);
 const activeRun=s.phase==='running-old'||s.phase==='running-new'||s.phase==='checking';
 const cycle=(time%2)/2,stroke=activeRun?Math.sin(cycle*Math.PI)**2*.52:0;
 let personX=-1.3,personZ=1.8;
 if(task==='kit'){personX=mix(-3,2,smooth((p-.15)/.65));personZ=1.8;}
 else if(task==='tools'||task==='settings'){personX=2;personZ=1.8;}
 else if(task==='remove'){personX=mix(-.35,-1.7,smooth(p));personZ=1.5;}
 else if(task==='fit'){personX=mix(2,.3,smooth(p));personZ=1.5;}
 else if(task==='adjust'||task==='check'){personX=.35;personZ=1.55;}
 const kitStored:P=[-3.1,.94,-.55],kitReady:P=[2.6,.94,1.05],installed:P=[0,.73,0];
 let kit:P=kitStored;
 if(s.done.has('fit'))kit=installed;
 else if(task==='fit'){const t=smooth(p);kit=[mix(kitReady[0],0,t),mix(kitReady[1],installed[1],t)+Math.sin(t*Math.PI)*.3,mix(kitReady[2],0,t)];}
 else if(s.done.has('kit'))kit=kitReady;
 else if(task==='kit'){
  const held:P=[personX,1.07,personZ-.35];
  if(p<.2){const t=smooth(p/.2);kit=[mix(kitStored[0],held[0],t),mix(kitStored[1],held[1],t),mix(kitStored[2],held[2],t)];}
  else if(p>.8){const t=smooth((p-.8)/.2);kit=[mix(held[0],kitReady[0],t),mix(held[1],kitReady[1],t),mix(held[2],kitReady[2],t)];}
  else kit=held;
 }
 let old:P=[0,.73,0];if(task==='remove'){const t=smooth(p);old=[mix(0,-1.85,t),.73+Math.sin(t*Math.PI)*.25,mix(0,1.2,t)];}else if(s.done.has('remove'))old=[-1.85,.73,1.2];
 const oldCount=Math.min(6,Math.floor(Math.min(time,PREP_WINDOW)/2));
 const newCount=s.phase==='running-new'?Math.min(6,1+Math.floor((time-plan.finish)/2)):0;
 return <group>
  <ClayBox size={[8.6,.12,5.1]} position={[0,-.06,.4]} color="#dfd6c5" radius={.03}/>
  <ClayBox size={[2.3,.36,1.65]} position={[0,.4,0]} color="#a6aa9c"/>
  {[-.86,.86].map(x=><ClayBox key={x} size={[.26,2.1,.38]} position={[x,1.58,-.35]} color="#747d71"/>)}
  <ClayBox size={[2.3,.37,.62]} position={[0,2.72,-.35]} color="#747d71"/>
  <ClayBox size={[1.5,.16,1.1]} position={[0,.66,0]} color="#c6c6b6"/>
  <Rod a={[0,2.58,-.08]} b={[0,1.96-stroke,-.08]} r={.11} color="#838b7d"/>
  <ClayBox size={[.88,.25,.72]} position={[0,1.79-stroke,0]} color={s.done.has('fit')?'#47798c':'#b87754'}/>
  <mesh position={[.81,2.75,.005]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.075,.075,.08,20]}/><meshStandardMaterial color={s.phase==='running-old'||s.phase==='running-new'?'#6a8b3c':'#b98938'} emissive={s.phase==='running-old'||s.phase==='running-new'?'#536f27':'#a66d21'} emissiveIntensity={.3}/></mesh>
  <ClayBox size={[.45,.42,.12]} position={[1.28,1.28,.2]} color="#5e695e"/><ClayBox size={[.29,.21,.03]} position={[1.28,1.33,.275]} color="#c8d1b3"/>
  <Tool position={old} color="#b87754"/>
  <Tool position={kit}/>
  <ClayBox size={[1.5,.12,1.3]} position={[-3.1,.82,-.35]} color="#bcae91"/>
  {[-3.55,-2.65].map(x=><Rod key={x} a={[x,.1,-.35]} b={[x,.8,-.35]} r={.05}/>)}
  <ClayBox size={[1.35,.13,1.12]} position={[2.6,.84,1.1]} color="#c9b894"/>
  <ClayBox size={[1.35,.1,1.12]} position={[2.6,.27,1.1]} color="#c9b894"/>
  {[2.07,3.13].map(x=>[.67,1.53].map(z=><group key={`${x}-${z}`}><Rod a={[x,.23,z]} b={[x,.83,z]} r={.04}/><mesh position={[x,.13,z]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.11,.11,.08,16]}/><meshStandardMaterial color="#5e665a" roughness={1}/></mesh></group>))}
  <Rod a={[3.15,.84,.65]} b={[3.15,1.28,.65]} r={.035}/><Rod a={[3.15,.84,1.55]} b={[3.15,1.28,1.55]} r={.035}/><Rod a={[3.15,1.28,.65]} b={[3.15,1.28,1.55]} r={.035}/>
  <Wrench position={s.done.has('tools')||task==='tools'&&p>.6?[2.27,.94,1.37]:[-3.65,.94,-.57]}/>
  <Card position={s.done.has('settings')||task==='settings'&&p>.6?[2.95,.94,1.32]:[-3,.94,.04]}/>
  <ClayBox size={[1.12,.14,.95]} position={[-1.85,.6,1.2]} color="#c8b99a"/>
  <ClayBox size={[.86,.12,.65]} position={[.4,.58,1.55]} color="#d5c9ad"/>
  {(task==='check'&&p>.35||s.done.has('check'))&&<Part position={[.4,.72,1.55]} color="#47798c"/>}
  <Person x={personX} z={personZ} walk={task==='kit'||task==='fit'||task==='remove'?time*5:0} working={Boolean(task)} color={color}/>
  {[-2.15,1.15].map(x=><ClayBox key={x} size={[1.5,.09,.75]} position={[x,.09,2.5]} color="#c5b899"/>)}
  {Array.from({length:oldCount},(_,i)=><Part key={`old-${i}`} position={[-2.6+i%3*.42,.23,2.3+Math.floor(i/3)*.35]} color="#b87754"/>)}
  {Array.from({length:newCount},(_,i)=><Part key={`new-${i}`} position={[.7+i%3*.42,.23,2.3+Math.floor(i/3)*.35]} color="#47798c"/>)}
 </group>;
}
export default function ChangeoverScene({plan,time,color}:{plan:Schedule;time:number;color:string}){return <Canvas frameloop="demand" orthographic shadows={{type:PCFShadowMap}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}} aria-hidden="true"><Camera/><ambientLight intensity={1.6}/><directionalLight position={[-4,10,7]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}/><Workbench plan={plan} time={time} color={color}/><ContactShadows position={[0,-.13,0]} opacity={.22} scale={12} blur={2.5} far={8} resolution={256} frames={1}/></Canvas>;}
