import {Canvas,useThree} from '@react-three/fiber';
import {ContactShadows,OrthographicCamera,RoundedBox} from '@react-three/drei';
import {useEffect,useLayoutEffect} from 'react';
import {PCFShadowMap,Quaternion,Vector3} from 'three';
import {partPosition,type Decision} from './model';
type P=[number,number,number];
export type Labels={width:number;height:number;points:{id:string;x:number;y:number}[]};
type Props={decisions:Decision[];time:number;highlight:boolean;onLabels:(v:Labels)=>void};
function Box({size,position,color,rotation=[0,0,0]}:{size:P;position:P;color:string;rotation?:P}){return <RoundedBox args={size} radius={Math.min(.055,...size.map(x=>x/3))} smoothness={3} position={position} rotation={rotation} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.96}/></RoundedBox>;}
function Rod({a,b,color='#7e8886',r=.025}:{a:P;b:P;color?:string;r?:number}){const d=new Vector3(...b).sub(new Vector3(...a));const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize());return <mesh position={new Vector3(...a).add(new Vector3(...b)).multiplyScalar(.5)} quaternion={q} castShadow><cylinderGeometry args={[r,r,d.length(),10]}/><meshStandardMaterial color={color} roughness={1}/></mesh>;}
function Arrow({a,b,color}:{a:P;b:P;color:string}){const d=new Vector3(...b).sub(new Vector3(...a));const q=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize());return <group><Rod a={a} b={b} color={color} r={.035}/><mesh position={b} quaternion={q}><coneGeometry args={[.1,.2,12]}/><meshStandardMaterial color={color} roughness={1}/></mesh></group>;}
function Cap({part,time,highlight}:{part:Decision;time:number;highlight:boolean}){const pos=partPosition(part,time);if(!pos)return null;const mark=highlight&&part.mistake&&time>=part.id;return <group position={pos}>
 <mesh castShadow receiveShadow><cylinderGeometry args={[.112,.12,.08,24]}/><meshStandardMaterial color={part.cracked?'#d8c8b3':'#e9dfcc'} roughness={.95}/></mesh>
 <mesh position={[0,.045,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.068,.011,7,24]}/><meshStandardMaterial color="#b4a78f" roughness={1}/></mesh>
 {part.cracked&&<group><Rod a={[-.095,.055,-.035]} b={[-.02,.055,.005]} color="#813d30" r={.012}/><Rod a={[-.02,.055,.005]} b={[-.04,.055,.045]} color="#813d30" r={.012}/><Rod a={[-.04,.055,.045]} b={[.07,.055,.08]} color="#813d30" r={.012}/></group>}
 {mark&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,.01,0]}><torusGeometry args={[.15,.023,7,24]}/><meshStandardMaterial color={part.held?'#b37b24':'#a64232'} roughness={1}/></mesh>}
 </group>;}
function Tray({held}:{held:boolean}){const z=held?1.52:-1.52,c=held?'#b58968':'#7f9699';return <group>
 <Box size={[2.75,.12,1.85]} position={[3.42,.19,z]} color={c}/>
 <Box size={[2.75,.15,.07]} position={[3.42,.3,z-.93]} color={c}/><Box size={[2.75,.15,.07]} position={[3.42,.3,z+.93]} color={c}/>
 <Box size={[.07,.15,1.85]} position={[2.04,.3,z]} color={c}/><Box size={[.07,.15,1.85]} position={[4.8,.3,z]} color={c}/>
 {Array.from({length:40},(_,i)=><mesh key={i} position={[2.4+i%8*.29,.257,z+(Math.floor(i/8)-2)*.29]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.1,.108,20]}/><meshStandardMaterial color={held?'#996d4e':'#58777c'} roughness={1}/></mesh>)}
 </group>;}
function Camera(){const {width,height}=useThree(s=>s.size),narrow=width<700;return <OrthographicCamera makeDefault position={narrow?[12,10,2.35]:[.5,8.5,10.8]} zoom={Math.min(width/(narrow?8.9:11.2),height/(narrow?9.9:6.6))} near={.1} far={60} onUpdate={c=>c.lookAt(.1,.45,0)}/>;}
function Projections({onLabels}:{onLabels:Props['onLabels']}){const {camera,size}=useThree();useLayoutEffect(()=>{camera.updateMatrixWorld();onLabels({width:size.width,height:size.height,points:[{id:'input',p:[-3.1,.08,1.1]},{id:'camera',p:[-.7,2.4,0]},{id:'passed',p:[3.4,.15,-2.65]},{id:'review',p:[3.4,.15,2.6]}].map(({id,p})=>{const q=new Vector3(...p).project(camera);return {id,x:(q.x+1)*size.width/2,y:(1-q.y)*size.height/2};})});},[camera,size.width,size.height,onLabels]);return null;}
function Station({decisions,time,highlight}:Omit<Props,'onLabels'>){const invalidate=useThree(s=>s.invalidate);useEffect(()=>invalidate(),[time,decisions,highlight,invalidate]);const phase=time%1,scanning=time<40&&phase>=.38&&phase<.58;return <group>
 <Box size={[10.8,.14,6]} position={[0,-.08,0]} color="#e4dbc9"/>
 <Box size={[4.7,.3,1]} position={[-2,.34,0]} color="#758585"/>
 <Box size={[4.65,.08,.75]} position={[-2,.54,0]} color="#485b5d"/>
 {Array.from({length:15},(_,i)=><Box key={i} size={[.025,.012,.73]} position={[-4.15+i*.3,.588,0]} color="#687d7e"/>)}
 {[-3.8,-.25].map(x=><group key={x}><Box size={[.17,.4,.17]} position={[x,.09,.38]} color="#6e7774"/><Box size={[.17,.4,.17]} position={[x,.09,-.38]} color="#6e7774"/></group>)}
 <Box size={[.22,1.65,.22]} position={[-.7,.96,-.72]} color="#657675"/>
 <Box size={[.7,.22,1.15]} position={[-.7,1.86,-.25]} color="#657675"/>
 <Box size={[.56,.5,.5]} position={[-.7,1.56,0]} color="#3d5053"/>
 <mesh position={[-.7,1.25,0]}><cylinderGeometry args={[.15,.17,.13,24]}/><meshStandardMaterial color="#bd8a61" roughness={.9}/></mesh>
 <mesh position={[-.7,1.17,0]} rotation={[Math.PI/2,0,0]}><circleGeometry args={[.115,24]}/><meshStandardMaterial color={scanning?'#bcd88b':'#273d40'} emissive={scanning?'#bcd88b':'#000'} emissiveIntensity={.3}/></mesh>
 {scanning&&<mesh position={[-.7,.91,0]}><coneGeometry args={[.23,.5,20,1,true]}/><meshBasicMaterial color="#e3edc5" transparent opacity={.3} depthWrite={false}/></mesh>}
 <Arrow a={[.55,.03,-.35]} b={[1.65,.03,-1.45]} color="#64848c"/><Arrow a={[.55,.03,.35]} b={[1.65,.03,1.45]} color="#a57654"/>
 <Tray held={false}/><Tray held/>
 {decisions.map(part=><Cap key={part.id} part={part} time={time} highlight={highlight}/>)}
 </group>;}
export default function InspectionScene(props:Props){return <Canvas shadows={{type:PCFShadowMap}} dpr={[1,1.5]} frameloop="demand" gl={{antialias:true,alpha:true}}><Camera/><ambientLight intensity={1.5}/><directionalLight position={[-4,9,6]} intensity={3} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.001}/><Station decisions={props.decisions} time={props.time} highlight={props.highlight}/><ContactShadows position={[0,-.17,0]} opacity={.18} scale={15} blur={2.2} far={5} frames={1}/><Projections onLabels={props.onLabels}/></Canvas>;}
