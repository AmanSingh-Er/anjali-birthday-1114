import {Component, Suspense, useMemo, useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Billboard, Float, Image, Sparkles, Stars} from '@react-three/drei'
import * as THREE from 'three'
import {memories} from '../data/memories'
export const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent) || innerWidth < 768
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const hp = t => [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]
function sprite(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')
  if (kind === 'heart') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(4, 36, 6, 10, 24, 10); x.bezierCurveTo(30, 10, 32, 16, 32, 20); x.bezierCurveTo(32, 16, 34, 10, 40, 10); x.bezierCurveTo(58, 10, 60, 36, 32, 56); x.fill() }
  else { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }
  return new THREE.CanvasTexture(c)
}
// Particles that fly in from space and assemble into a heart. progress.v: 0 -> 1
export function HeartPoints({count, size, scale = .2, kind = 'dot', progress, color = '#ff4d79'}) {
  const geo = useRef(), tex = useMemo(() => sprite(kind), [kind])
  const {a, b, cur} = useMemo(() => {
    const a = new Float32Array(count * 3), b = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      let x, y; do { x = (Math.random() - .5) * 2.6; y = (Math.random() - .5) * 2.6 } while ((x * x + y * y - 1) ** 3 - x * x * y ** 3 > 0)
      a.set([x * scale * 14, (y + .1) * scale * 14, (Math.random() - .5) * 1.2], i * 3)
      const r = 9 + Math.random() * 9, th = Math.random() * 6.2832, ph = Math.acos(2 * Math.random() - 1)
      b.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3)
    }
    return {a, b, cur: new Float32Array(count * 3)}
  }, [count, scale])
  useFrame(({clock}) => {
    const e = 1 - (1 - progress.v) ** 3, s = 1 + .04 * Math.sin(clock.elapsedTime * 2.4)
    for (let i = 0; i < cur.length; i++) cur[i] = (b[i] + (a[i] - b[i]) * e) * s
    geo.current.attributes.position.needsUpdate = true
    geo.current.userData.o.rotation.y = Math.sin(clock.elapsedTime * .4) * .25
  })
  return <points ref={o => o && geo.current && (geo.current.userData.o = o)}>
    <bufferGeometry ref={geo}><bufferAttribute attach="attributes-position" args={[cur, 3]}/></bufferGeometry>
    <pointsMaterial size={size} color={color} map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending}/>
  </points>
}
export function Rig({z}) {
  useFrame(({camera, pointer}) => {
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * .05
    camera.position.y += (pointer.y * .8 - camera.position.y) * .05
    camera.position.z = z.v; camera.lookAt(0, 0, 0)
  }); return null
}
const shape = new THREE.Shape()
shape.moveTo(25, 25); shape.bezierCurveTo(25, 25, 20, 0, 0, 0); shape.bezierCurveTo(-30, 0, -30, 35, -30, 35); shape.bezierCurveTo(-30, 55, -10, 77, 25, 95)
shape.bezierCurveTo(60, 77, 80, 55, 80, 35); shape.bezierCurveTo(80, 35, 80, 0, 50, 0); shape.bezierCurveTo(35, 0, 25, 25, 25, 25)
function Heart3D({p, s = 1, c = '#ff4d79'}) {
  return <Float speed={2} floatIntensity={2} rotationIntensity={.6}><group position={p} scale={.011 * s} rotation-z={Math.PI}>
    <mesh position={[-25, -47, 0]}><extrudeGeometry args={[shape, {depth: 14, bevelEnabled: true, bevelSize: 4, bevelThickness: 4, bevelSegments: 3}]}/>
      <meshPhysicalMaterial color={c} emissive={c} emissiveIntensity={.35} roughness={.15} clearcoat={1}/></mesh></group></Float>
}
function Cake() {
  const g = useRef()
  useFrame(({pointer, clock}) => { g.current.rotation.y = clock.elapsedTime * .4 + pointer.x * 1.2; g.current.rotation.x = -pointer.y * .2 })
  const tiers = [[1.6, .7, 0, '#ff7aa2'], [1.15, .6, .65, '#ffd6e0'], [.7, .5, 1.2, '#f7e7ce']]
  return <group ref={g} position={[0, -1.7, 0]}>
    {tiers.map(([r, h, y, c], i) => <group key={i}>
      <mesh position={[0, y + h / 2, 0]}><cylinderGeometry args={[r, r, h, 48]}/><meshPhysicalMaterial color={c} transparent opacity={.6} roughness={.08} clearcoat={1} emissive="#ff4d79" emissiveIntensity={.12}/></mesh>
      <mesh position={[0, y + h, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[r, .04, 12, 64]}/><meshStandardMaterial color="#e8c77a" emissive="#e8c77a" emissiveIntensity={.6}/></mesh></group>)}
    {[0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283; return <group key={i} position={[Math.cos(a) * .35, 1.7, Math.sin(a) * .35]}>
      <mesh position={[0, .2, 0]}><cylinderGeometry args={[.04, .04, .4]}/><meshStandardMaterial color="#fff"/></mesh>
      <mesh position={[0, .5, 0]} scale={[1, 1.6, 1]}><sphereGeometry args={[.06, 12, 12]}/><meshBasicMaterial color="#ffd27a"/></mesh></group> })}
    <pointLight position={[0, 2.4, 0]} intensity={5} color="#ffb36b"/>
  </group>
}
export function BirthdayScene() {
  const g = useRef()
  useFrame(({pointer}) => { g.current.rotation.y += (pointer.x * .5 - g.current.rotation.y) * .05; g.current.position.y += (pointer.y * .4 - g.current.position.y) * .05 })
  return <><ambientLight intensity={.5}/><pointLight position={[4, 4, 4]} intensity={30} color="#ff9ec0"/><pointLight position={[-4, 2, 3]} intensity={20} color="#e8c77a"/>
    <group ref={g}><Cake/>
      {[[-3, 1.4, -1, 1.2, '#ff4d79'], [3.2, .6, -1, 1, '#e8c77a'], [-2.4, -1.6, 0, .8, '#ff9ec0'], [2.6, 2, 0, .7, '#ff4d79'], [0, 2.8, -2, .9, '#d94c7a']].map((h, i) => <Heart3D key={i} p={h.slice(0, 3)} s={h[3]} c={h[4]}/>)}
      <Sparkles count={isMobile ? 60 : 160} scale={[10, 6, 6]} size={4} speed={.5} color="#ffd6a5"/><Sparkles count={isMobile ? 40 : 100} scale={[10, 6, 6]} size={5} speed={.3} color="#ff8fb3"/></group></>
}
export function Universe({onPick}) {
  const g = useRef()
  const items = useMemo(() => memories.map((m, i) => { const a = i / memories.length * Math.PI * 2, r = 4.5 + (i % 3) * 1.3
    return {p: [Math.cos(a) * r, Math.sin(i * 1.7) * 2.2, Math.sin(a) * r - 2], h: m.ar > 1 ? 1.8 : 2.5} }), [])
  useFrame(({pointer, clock}) => {
    const t = g.current; t.rotation.y += (pointer.x * .6 + clock.elapsedTime * .08 - t.rotation.y) * .03; t.rotation.x += (pointer.y * .15 - t.rotation.x) * .05
  })
  return <><Stars radius={60} depth={40} count={isMobile ? 1200 : 3500} factor={4} fade speed={1}/>
    <Sparkles count={isMobile ? 60 : 150} scale={16} size={3} speed={.3} color="#ffb3c7"/>
    <group ref={g}><Suspense fallback={null}>{memories.map((m, i) => { const {p, h} = items[i], w = h * m.ar
      return <Billboard key={i} position={p}><Float speed={1.5} floatIntensity={1} rotationIntensity={.2}>
        <group onClick={e => { e.stopPropagation(); onPick(i) }}>
          <mesh position-z={-.06} scale={1.25}><planeGeometry args={[w + .14, h + .14]}/><meshBasicMaterial color="#ff4d79" transparent opacity={.25} toneMapped={false}/></mesh>
          <mesh position-z={-.02}><planeGeometry args={[w + .14, h + .14]}/><meshBasicMaterial color="#e8c77a" toneMapped={false}/></mesh>
          <Image url={m.image} scale={[w, h]}/></group></Float></Billboard> })}</Suspense></group></>
}

export class Safe extends Component { state = {e: 0}; static getDerivedStateFromError() { return {e: 1} } componentDidCatch(e) { console.warn('3D disabled:', e) } render() { return this.state.e ? null : this.props.children } }
