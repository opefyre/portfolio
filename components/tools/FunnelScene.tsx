'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Line, OrthographicCamera, RoundedBox } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { DoubleSide, LatheGeometry, PCFShadowMap, Quaternion, Vector2, Vector3 } from 'three';
import { type Drop } from './funnel-model';

const SCALE = .42;
const ease = (n: number) => n * n * (3 - 2 * n);
type Point3 = [number, number, number];

function Camera() {
  const { width, height } = useThree(s => s.size);
  return <OrthographicCamera makeDefault position={[2.2, 6.8, 9]} zoom={Math.min(width / 7.7, height / 5.9)} near={.1} far={80} onUpdate={camera => camera.lookAt(0, 1.15, 0)} />;
}
function Rod({ from, to, color = '#6f746a', radius = .045 }: { from: Point3; to: Point3; color?: string; radius?: number }) {
  const direction = new Vector3(...to).sub(new Vector3(...from));
  const length = direction.length();
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
  const middle = new Vector3(...from).add(new Vector3(...to)).multiplyScalar(.5);
  return <mesh position={middle} quaternion={rotation} castShadow><cylinderGeometry args={[radius, radius, length, 12]}/><meshStandardMaterial color={color} roughness={.9}/></mesh>;
}
function MoveArrow({ from, to, color }: { from: Point3; to: Point3; color: string }) {
  const direction = new Vector3(...to).sub(new Vector3(...from));
  const length = direction.length();
  if (length < .025) return null;
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
  const head = Math.min(.25, length * .35);
  return <group position={from} quaternion={rotation}>
    <mesh position={[0, (length-head)/2, 0]}><cylinderGeometry args={[.024,.024,Math.max(.001,length-head),8]}/><meshBasicMaterial color={color}/></mesh>
    <mesh position={[0,length-head/2,0]}><coneGeometry args={[.085,head,12]}/><meshBasicMaterial color={color}/></mesh>
  </group>;
}

function Apparatus({ drops, busy, progress, color }: { drops: readonly Drop[]; busy: boolean; progress: number; color: string }) {
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => { invalidate(); }, [progress, drops.length, invalidate]);
  const latest = drops[drops.length - 1];
  const landed = busy ? drops.slice(0, -1) : drops;
  const last = landed[landed.length - 1];
  const move = ease(Math.min(1, progress / .3));
  const x = latest ? (latest.before.x + (latest.funnel.x - latest.before.x) * move) * SCALE : 0;
  const z = latest ? (latest.before.z + (latest.funnel.z - latest.before.z) * move) * SCALE : 0;
  const shape = useMemo(() => new LatheGeometry([
    new Vector2(.23,0), new Vector2(.23,.27), new Vector2(.3,.4),
    new Vector2(.92,.94), new Vector2(.89,1), new Vector2(.25,.4),
    new Vector2(.17,.27), new Vector2(.17,0), new Vector2(.23,0),
  ], 48), []);
  useEffect(() => () => shape.dispose(), [shape]);
  const lastLine = useMemo<Point3[]>(() => last ? [[0,.251,0],[last.landing.x*SCALE,.251,last.landing.z*SCALE]] : [], [last]);
  let ball: Point3 = [x,3.35,z];
  if (progress < .54) {
    const t = Math.max(0, (progress-.28)/.26);
    ball = [x,3.35-1.65*t*t,z];
  } else if (latest) {
    const t = Math.min(1,(progress-.54)/.36);
    ball = [x+(latest.landing.x*SCALE-x)*t,1.7-(1.7-.39)*t*t,z+(latest.landing.z*SCALE-z)*t];
  }
  return <group>
    <mesh position={[0,.13,0]} receiveShadow><cylinderGeometry args={[2.8,2.84,.22,72]}/><meshStandardMaterial color="#e9ddc7" roughness={1}/></mesh>
    {[1.08,2.1].map(r => <mesh key={r} rotation={[-Math.PI/2,0,0]} position={[0,.246,0]}><torusGeometry args={[r,.014,8,96]}/><meshStandardMaterial color="#aea28b" roughness={1}/></mesh>)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.248,0]}><circleGeometry args={[.3,40]}/><meshStandardMaterial color="#6e8138" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.25,0]}><ringGeometry args={[.35,.405,40]}/><meshStandardMaterial color="#6e8138"/></mesh>
    <Line points={[[0,.255,.42],[0,.255,1.0]]} color="#6e8138" lineWidth={1}/>
    <RoundedBox args={[.55,.18,.6]} radius={.05} position={[2.45,.31,-1.65]} castShadow><meshStandardMaterial color="#73766b" roughness={.95}/></RoundedBox>
    <Rod from={[2.45,.4,-1.65]} to={[2.45,2.6,-1.65]} radius={.065}/>
    <Rod from={[2.45,2.52,-1.65]} to={[x,2.52,z-.78]}/>
    {busy && latest?.choice === 'correct' && progress < .3 && <>
      <mesh position={[latest.before.x*SCALE,1.7,latest.before.z*SCALE]} geometry={shape} dispose={null}><meshStandardMaterial color={color} transparent opacity={.13} depthWrite={false}/></mesh>
      <MoveArrow from={[latest.before.x*SCALE,2.1,latest.before.z*SCALE]} to={[latest.funnel.x*SCALE,2.1,latest.funnel.z*SCALE]} color={color}/>
    </>}
    <group position={[x,1.7,z]}>
      <mesh geometry={shape} dispose={null} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.95} side={DoubleSide}/></mesh>
      <mesh position={[0,.96,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.9,.04,10,64]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
    </group>
    {last && <>
      <Line points={lastLine} color={color} lineWidth={1.5}/>
      <mesh position={[last.landing.x*SCALE,.255,last.landing.z*SCALE]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.2,.26,40]}/><meshBasicMaterial color="#fffdf5" side={DoubleSide}/></mesh>
    </>}
    {landed.map(drop => <mesh key={drop.number} position={[drop.landing.x*SCALE,.39,drop.landing.z*SCALE]} castShadow><sphereGeometry args={[.145,24,16]}/><meshStandardMaterial color={color} roughness={.88}/></mesh>)}
    {busy && progress >= .28 && latest && <mesh position={ball} castShadow><sphereGeometry args={[.145,24,16]}/><meshStandardMaterial color={color} roughness={.88}/></mesh>}
    {latest?.shift.x !== 0 && latest && <group position={[x,1.15,z]}><MoveArrow from={[0,0,0]} to={[1.2,0,0]} color="#8a622d"/></group>}
  </group>;
}

export default function FunnelScene({ drops, busy, progress, color }: { drops: readonly Drop[]; busy: boolean; progress: number; color: string }) {
  return <Canvas frameloop="demand" orthographic shadows={{type:PCFShadowMap}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}} aria-hidden="true">
    <Camera/><ambientLight intensity={1.55}/>
    <directionalLight position={[-3,9,7]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
    <Apparatus drops={drops} busy={busy} progress={progress} color={color}/>
    <ContactShadows position={[0,-.02,0]} opacity={.2} scale={9} blur={2.5} far={6} resolution={256} frames={1}/>
  </Canvas>;
}
