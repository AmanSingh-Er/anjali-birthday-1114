import {useEffect, useRef, useState} from 'react'
import {Canvas} from '@react-three/fiber'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import confetti from 'canvas-confetti'
import {CONFIG as C} from './config'
import {HeartPoints, Rig, Safe, isMobile, reduced} from './scenes/Scenes'
import {Birthday, Finale, Letter, Mag, Reasons, Story, UniverseSec} from './components/Sections'
gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize: true})
function Intro({onEnter}) {
  const root = useRef(), prog = useRef({v: 0}).current, z = useRef({v: 16}).current
  useEffect(() => {
    const q = gsap.utils.selector(root), tl = gsap.timeline(), from = {opacity: 0, y: 20}
    tl.to(prog, {v: 1, duration: reduced ? .1 : 5, ease: 'power2.inOut'}, .3)
      .fromTo(q('.l1'), from, {opacity: 1, y: 0, duration: 1.6}, 1.5).to(q('.l1'), {opacity: 0, duration: 1}, 3.8)
      .fromTo(q('.l2'), from, {opacity: 1, y: 0, duration: 1.6}, 4.6).to(q('.l2'), {opacity: 0, duration: 1}, 6.8)
      .fromTo(q('.iname'), {opacity: 0, letterSpacing: '.8em', filter: 'blur(12px)'}, {opacity: 1, letterSpacing: isMobile ? '.1em' : '.18em', filter: 'blur(0px)', duration: 2.4}, 7.4)
      .fromTo(q('.enter'), from, {opacity: 1, y: 0, duration: 1}, 9.2)
    return () => tl.kill()
  }, [])
  const done = useRef(false), go = () => { if (done.current) return; done.current = true; gsap.timeline().to(z, {v: 1.2, duration: 1.8, ease: 'power3.in'}).to(root.current, {opacity: 0, duration: .6}, 1.3)
    .add(() => { confetti({particleCount: 200, spread: 360, startVelocity: 45, colors: ['#ff4d79', '#e8c77a', '#fff'], origin: {x: .5, y: .5}}); onEnter() }) }
  return <div ref={root} className="intro">
    <div className="cv"><Safe><Canvas camera={{position: [0, 0, 16], fov: 50}} dpr={[1, 1.5]}><Rig z={z}/><group position={[0, 1.2, 0]}><HeartPoints count={isMobile ? 1800 : 4000} size={.11} progress={prog}/></group></Canvas></Safe></div>
    <div className="itext"><p className="l1">{C.intro[0]}</p><p className="l2">{C.intro[1]}</p><h1 className="iname">{C.her.toUpperCase()}</h1>
      <Mag className="enter" onClick={go}>ENTER MY WORLD ❤️</Mag></div></div>
}
function Cursor() {
  const r = useRef()
  useEffect(() => {
    if (matchMedia('(hover:none)').matches) return
    const x = gsap.quickTo(r.current, 'x', {duration: .25}), y = gsap.quickTo(r.current, 'y', {duration: .25}), m = e => { x(e.clientX); y(e.clientY) }
    addEventListener('pointermove', m); return () => removeEventListener('pointermove', m)
  }, [])
  return <div ref={r} className="cursor"/>
}
function Music() {
  const a = useRef(), [on, setOn] = useState(false), [miss, setMiss] = useState(false)
  const toggle = () => {
    if (!on) { a.current.volume = 0; a.current.play().catch(() => {}); gsap.to(a.current, {volume: .6, duration: 2}) }
    else gsap.to(a.current, {volume: 0, duration: 1, onComplete: () => a.current.pause()})
    setOn(!on)
  }
  return <><audio ref={a} src={C.music} loop preload="none" onError={() => { setOn(false); setMiss(true) }}/>{!miss && <button className="music" onClick={toggle} aria-label="Toggle music">{on ? '🔊' : '🔇'}</button>}</>
}
function Main() {
  const r = useRef()
  useEffect(() => {
    gsap.from(r.current, {opacity: 0, duration: 1.5})
    let l, f
    if (!reduced) { l = new Lenis({lerp: .09}); l.on('scroll', ScrollTrigger.update); f = t => l.raf(t * 1000); gsap.ticker.add(f); gsap.ticker.lagSmoothing(0) }
    const t = setTimeout(() => ScrollTrigger.refresh(), 800), ld = () => ScrollTrigger.refresh(); addEventListener('load', ld)
    return () => { removeEventListener('load', ld); clearTimeout(t); f && gsap.ticker.remove(f); l && l.destroy() }
  }, [])
  return <main ref={r}><Birthday/><UniverseSec/><Story/><Reasons/><Letter/><Finale/></main>
}
export default function App() {
  const [entered, setEntered] = useState(false)
  return <><div className="petals">{Array.from({length: isMobile ? 8 : 16}, (_, i) => <i key={i} style={{left: (i * 37) % 100 + '%', animationDelay: -i * 1.7 + 's', animationDuration: 10 + (i % 5) * 3 + 's'}}/>)}</div>
    <Cursor/><Music/>{entered ? <Main/> : <Intro onEnter={() => { setEntered(true); scrollTo(0, 0) }}/>}</>
}
