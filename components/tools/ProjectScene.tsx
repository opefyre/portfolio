'use client';
import {Canvas,useThree} from '@react-three/fiber';
import {ContactShadows,OrthographicCamera,RoundedBox} from '@react-three/drei';
import {useEffect,useLayoutEffect} from 'react';
import {PCFShadowMap,Quaternion,Vector3} from 'three';
import {projectAt,type ProjectPlan,type TaskId} from './project-delay-model';

type P=[number,number,number];
export type BoardLabels={width:number;height:number;points:{id:TaskId;x:number;y:number}[]};
const NODES:{id:TaskId;x:number;z:number}[]=[{id:'design',x:-3.7,z:0},{id:'software',x:-1.1,z:-1.5},{id:'site',x:-1.1,z:1.5},{id:'test',x:1.5,z:0},{id:'handover',x:3.7,z:0}];
function Box({size,position,color='#e8dfcd',rotation=[0,0,0]}:{size:P;position:P;color?:string;rotation?:P}){return <RoundedBox args={size} radius={Math.min(.06,...size.map(n=>n/3))} smoothness={3} position={position} rotation={rotation} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.96}/></RoundedBox>;}
function Rod({a,b,r=.025,color='#9a9f90'}:{a:P;b:P;r?:number;color?:string}){const d=new Vector3(...b).sub(new Vector3(...a));const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize());const pos=new Vector3(...a).add(new Vector3(...b)).multiplyScalar(.5);return <mesh position={pos} quaternion={q} castShadow><cylinderGeometry args={[r,r,d.length(),10]}/><meshStandardMaterial color={color} roughness={.95}/></mesh>;}
function Arrow({from,to,ready}:{from:P;to:P;ready:boolean}){const direction=new Vector3(...to).sub(new Vector3(...from));const rotation=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction.clone().normalize());return <group><Rod a={from} b={to} color={ready?'#70864b':'#9a9f90'} r={.035}/><mesh position={new Vector3(...to).sub(direction.normalize().multiplyScalar(.1))} quaternion={rotation}><coneGeometry args={[.09,.22,14]}/><meshStandardMaterial color={ready?'#70864b':'#9a9f90'} roughness={1}/></mesh></group>;}
function Person({x,z,working,time,color}:{x:number;z:number;working:boolean;time:number;color:string}){const hand=working?Math.sin(time*7)*.055:0;return <group position={[x,0,z]}><mesh position={[0,.95,0]} castShadow><sphereGeometry args={[.13,18,14]}/><meshStandardMaterial color="#d5c3a3" roughness={1}/></mesh><Box size={[.32,.34,.23]} position={[0,.67,0]} color={color}/><Rod a={[-.09,.5,0]} b={[-.1,.24,0]} r={.055} color="#586452"/><Rod a={[.09,.5,0]} b={[.1,.24,0]} r={.055} color="#586452"/><Rod a={[-.17,.77,0]} b={[-.18,.66+hand,-.23]} r={.045} color="#d5c3a3"/><Rod a={[.17,.77,0]} b={[.18,.66-hand,-.23]} r={.045} color="#d5c3a3"/></group>;}
function Camera(){const {width,height}=useThree(s=>s.size);return <OrthographicCamera makeDefault position={[3.5,7.8,12]} zoom={Math.min(width/11.9,height/6.7)} near={.1} far={80} onUpdate={c=>c.lookAt(0,.4,.15)}/>;}
function LabelProjection({onLabels}:{onLabels:(labels:BoardLabels)=>void}){const {camera,size}=useThree();useLayoutEffect(()=>{camera.updateMatrixWorld();onLabels({width:size.width,height:size.height,points:NODES.map(node=>{const projected=new Vector3(node.x,1.45,node.z).project(camera);return {id:node.id,x:(projected.x+1)*size.width/2,y:(1-projected.y)*size.height/2-12};})});},[camera,size.width,size.height,onLabels]);return null;}
function Board({plan,time,color}:{plan:ProjectPlan;time:number;color:string}){
 const states=projectAt(plan,time),invalidate=useThree(s=>s.invalidate);useEffect(()=>{invalidate();},[time,plan,invalidate]);
 const software=states.software,site=states.site,bothReady=software.state==='done'&&site.state==='done';
 return <group>
  <Box size={[10.2,.12,6]} position={[0,-.08,.25]} color="#ded5c2"/>
  <Arrow from={[-2.85,.02,0]} to={[-1.95,.02,-1.5]} ready={states.design.state==='done'}/><Arrow from={[-2.85,.02,0]} to={[-1.95,.02,1.5]} ready={states.design.state==='done'}/>
  <Arrow from={[-.25,.02,-1.5]} to={[.65,.02,-.25]} ready={software.state==='done'}/><Arrow from={[-.25,.02,1.5]} to={[.65,.02,.25]} ready={site.state==='done'}/><Arrow from={[2.35,.02,0]} to={[2.85,.02,0]} ready={states.test.state==='done'}/>
  {NODES.map(node=>{const state=states[node.id];return <group key={node.id}><Box size={[1.58,.18,1.24]} position={[node.x,.13,node.z]} color={state.state==='done'?'#d8e1c4':state.state==='working'?'#d0dcd5':'#e9dfca'}/><Box size={[1.12,.035,.1]} position={[node.x,.24,node.z+.53]} color="#c0baa9"/>{state.progress>0&&<Box size={[Math.max(.005,1.12*state.progress),.04,.1]} position={[node.x-.56+1.12*state.progress/2,.247,node.z+.53]} color={state.state==='done'?'#70864b':color}/>}</group>;})}
  <Box size={[.96,.025,.62]} position={[-3.7,.24,0]} color="#faf3e2"/>
  {[-.2,0,.2].map(x=><Rod key={x} a={[-3.7+x,.266,-.19]} b={[-3.7+x,.266,.17]} r={.008} color="#8fa0a0"/>)}
  <Rod a={[-4,.3,-.08]} b={[-3.42,.3,(states.design.state==='working'?Math.sin(time*5)*.1:0)+.16]} r={.025} color="#ab774b"/>
  <Box size={[1.15,.1,.7]} position={[-1.1,.56,-1.6]} color="#c4b598"/>
  <Rod a={[-1.53,.23,-1.65]} b={[-1.53,.52,-1.65]} r={.035}/><Rod a={[-.67,.23,-1.65]} b={[-.67,.52,-1.65]} r={.035}/>
  <Box size={[.67,.035,.42]} position={[-1.1,.64,-1.57]} color="#5e7d89"/><Box size={[.65,.43,.045]} position={[-1.1,.87,-1.76]} color="#5e7d89" rotation={[-.1,0,0]}/><Box size={[.53,.31,.015]} position={[-1.1,.88,-1.725]} color={software.state==='done'?'#c5d6b1':'#a3b8bd'} rotation={[-.1,0,0]}/>
  <Person x={-1.1} z={-.78} working={software.state==='working'} time={time} color={color}/>
  <Box size={[.17,.86,.75]} position={[-1.62,.65,1.3]} color="#a49d88"/><Box size={[.17,.86,.75]} position={[-.58,.65,1.3]} color="#a49d88"/><Box size={[1.2,.18,.75]} position={[-1.1,1.1,1.3]} color="#a49d88"/>
  <Box size={[.72,.07,.53]} position={[-1.1,.27,1.5]} color="#bca783"/>{[-.18,.18].map(x=><Box key={x} size={[.28,.28,.3]} position={[-1.1+x,.45,1.5]} color="#b47b50"/>)}
  <Person x={-1.1} z={2.25} working={site.state==='working'} time={time} color={color}/>
  <Box size={[1.18,.12,.8]} position={[1.5,.48,-.04]} color="#b8bca9"/>
  <Rod a={[.94,.24,-.05]} b={[.94,.98,-.05]} r={.035}/><Rod a={[2.06,.24,-.05]} b={[2.06,.98,-.05]} r={.035}/><Box size={[1.2,.1,.12]} position={[1.5,bothReady?1.02:.68,-.05]} color={bothReady?'#7a8d52':'#a88053'}/>
  <Box size={[.42,.025,.5]} position={[1.5,.56,-.27]} color="#f8f2e3"/>
  {[{id:'software' as const,z:-1.5,x:1.22},{id:'site' as const,z:1.5,x:1.78}].map(card=>{const task=plan.byId[card.id],p=Math.max(0,Math.min(1,(time-(task.end-.3))/.3));if(p===0)return null;return <group key={card.id}><Box size={[.23,.045,.27]} position={[-1.1+(card.x+1.1)*p,.4,card.z+(.23-card.z)*p]} color={card.id==='software'?'#537d8f':'#b47b50'}/>{p===1&&<mesh position={[card.x,.44,.23]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.045,18]}/><meshStandardMaterial color="#d0e0ab"/></mesh>}</group>;})}
  <Rod a={[3.6,.24,0]} b={[3.6,1.38,0]} r={.035} color="#7b7f70"/>
  <Box size={[.52,.3,.04]} position={[3.86,.58+states.handover.progress*.65,0]} color={states.handover.state==='done'?'#758d43':color}/>
  {plan.shorten&&<mesh position={[-1.1,.226,plan.shorten==='software'?-1.5:1.5]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.83,.855,48]}/><meshStandardMaterial color="#28647b"/></mesh>}
 </group>;
}
export default function ProjectScene({plan,time,color,onLabels}:{plan:ProjectPlan;time:number;color:string;onLabels:(labels:BoardLabels)=>void}){return <Canvas frameloop="demand" orthographic shadows={{type:PCFShadowMap}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}} aria-hidden="true"><Camera/><LabelProjection onLabels={onLabels}/><ambientLight intensity={1.6}/><directionalLight position={[-4,9,7]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={5} shadow-camera-bottom={-5}/><Board plan={plan} time={time} color={color}/><ContactShadows position={[0,-.16,0]} opacity={.22} scale={13} blur={2.4} far={7} resolution={256} frames={1}/></Canvas>;}
