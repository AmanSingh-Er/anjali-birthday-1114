import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {Canvas} from '@react-three/fiber'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import confetti from 'canvas-confetti'
import {CONFIG as C} from '../config'
import {memories} from '../data/memories'
import {BirthdayScene, HeartPoints, Rig, Safe, Universe, isMobile, reduced} from '../scenes/Scenes'
gsap.registerPlugin(ScrollTrigger)
// Pauses rendering whenever the 3D scene is off-screen (saves GPU/battery, esp. on phones)
function Lazy({children, ...props}) {
  const r = useRef(), [vis, setVis] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => setVis(e.isIntersecting), {rootMargin: '150px'}); o.observe(r.current); return () => o.disconnect() }, [])
  return <div ref={r} className="cv"><Safe><Canvas frameloop={vis ? 'always' : 'never'} {...props}>{children}</Canvas></Safe></div>
}
const colors = ['#ff4d79', '#e8c77a', '#ffd6e0', '#fff']
export const party = () => {
  confetti({particleCount: 180, spread: 360, startVelocity: 40, colors, origin: {x: .5, y: .5}, disableForReducedMotion: true})
  const end = Date.now() + 2200
  ;(function f() {
    confetti({particleCount: 6, angle: 60, spread: 70, origin: {x: 0, y: .8}, colors}); confetti({particleCount: 6, angle: 120, spread: 70, origin: {x: 1, y: .8}, colors})
    if (Date.now() < end) requestAnimationFrame(f)
  })()
}
export function Mag({children, className = '', onClick}) {
  const r = useRef()
  return <button ref={r} className={'btn ' + className} onClick={onClick}
    onPointerMove={e => { const b = r.current.getBoundingClientRect(); gsap.to(r.current, {x: (e.clientX - b.left - b.width / 2) * .3, y: (e.clientY - b.top - b.height / 2) * .3, duration: .3}) }}
    onPointerLeave={() => gsap.to(r.current, {x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)'})}>{children}</button>
}
function Words({text, className = ''}) {
  const r = useRef()
  useLayoutEffect(() => { const c = gsap.context(() => gsap.from('.wi', {yPercent: 115, stagger: .07, duration: 1.1, ease: 'power4.out', scrollTrigger: {trigger: r.current, start: 'top 85%'}}), r); return () => c.revert() }, [])
  return <h2 ref={r} className={className}>{text.split(' ').map((w, i) => <span className="w" key={i}><span className="wi">{w}&nbsp;</span></span>)}</h2>
}
export function Birthday() {
  return <section className="sec bday"><Lazy camera={{position: [0, 1, isMobile ? 10 : 7.5], fov: 45}} dpr={[1, isMobile ? 1.5 : 2]}><BirthdayScene/></Lazy>
    <div className="over"><p className="eyebrow">{C.birthday} · {C.age} years of you</p><Words text="HAPPY BIRTHDAY, MY LOVE" className="big"/><h3 className="name2">{C.her}</h3>
      <Mag onClick={party}>🎉 Celebrate</Mag></div></section>
}
function Modal({m, close}) {
  const r = useRef()
  useLayoutEffect(() => { gsap.from(r.current, {scale: .6, opacity: 0, duration: .7, ease: 'power3.out'}); const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  return <div className="modal" onClick={close}><div ref={r} className="mbox" onClick={e => e.stopPropagation()}><img src={m.image} alt={m.caption}/>
    <div><h3>{m.caption}</h3>{m.date && <p className="eyebrow">{m.date}{m.location && ' · ' + m.location}</p>}{m.description && <p>{m.description}</p>}<Mag onClick={close}>Close</Mag></div></div></div>
}
export function UniverseSec() {
  const [sel, setSel] = useState(null)
  return <section className="sec uni"><div className="uh"><Words text="Our Universe" className="big"/><p className="eyebrow">drag · tap a memory</p></div>
    <Lazy camera={{position: [0, 0, isMobile ? 13 : 10.5], fov: 50}} dpr={[1, isMobile ? 1.5 : 2]}><Universe onPick={setSel}/></Lazy>
    {sel != null && <Modal m={memories[sel]} close={() => setSel(null)}/>}</section>
}
export function Story() {
  const r = useRef()
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.spine', {scaleY: 0}, {scaleY: 1, ease: 'none', scrollTrigger: {trigger: r.current, start: 'top 60%', end: 'bottom 70%', scrub: true}})
      gsap.utils.toArray('.tl').forEach(el => {
        ScrollTrigger.create({trigger: el, start: 'top 55%', end: 'bottom 45%', onToggle: s => s.isActive && gsap.to(r.current, {backgroundColor: el.dataset.bg, duration: 1.2})})
        gsap.from(el.querySelectorAll('.wd'), {opacity: .08, y: 12, stagger: .05, scrollTrigger: {trigger: el, start: 'top 70%'}})
        gsap.from(el.querySelector('.date'), {clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power3.out', scrollTrigger: {trigger: el, start: 'top 75%'}})
        gsap.fromTo(el.querySelector('img'), {yPercent: -10}, {yPercent: 10, ease: 'none', scrollTrigger: {trigger: el, scrub: true}})
      })
    }, r); return () => ctx.revert()
  }, [])
  return <section ref={r} className="sec story"><h2 className="big c">Our Story</h2><div className="spine"/>
    {C.timeline.map((t, i) => <div key={i} className="tl" data-bg={t.bg}><div className="ph"><img src={t.photo} alt=""/></div>
      <div className="tx"><p className="date">{t.date}</p><h3>{t.title}</h3><p>{t.text.split(' ').map((w, j) => <span className="wd" key={j}>{w} </span>)}</p></div></div>)}</section>
}
export function Reasons() {
  const [f, setF] = useState({}), r = useRef()
  useLayoutEffect(() => { const c = gsap.context(() => gsap.from('.card', {y: 70, opacity: 0, stagger: .12, duration: 1, scrollTrigger: {trigger: r.current, start: 'top 70%'}}), r); return () => c.revert() }, [])
  return <section ref={r} className="sec reasons"><Words text="The Reasons I Love You" className="big c"/>
    <div className="grid">{C.reasons.map((x, i) => <div key={i} className="card" style={{animationDelay: i * .5 + 's'}} onClick={() => setF({...f, [i]: !f[i]})}>
      <div className={'in' + (f[i] ? ' flip' : '')}><div className="face"><span>{String(i + 1).padStart(2, '0')}</span><h3>{x.title}</h3><small>tap to reveal</small></div><div className="face back"><p>{x.text}</p></div></div></div>)}</div></section>
}
export function Letter() {
  const [open, setOpen] = useState(false), [txt, setTxt] = useState(''), env = useRef(), box = useRef(), full = C.letter.join('\n')
  useEffect(() => {
    if (!open) return
    gsap.to('.flap', {rotationX: -180, duration: 1, ease: 'power2.inOut'}); gsap.to('.seal', {scale: 0, opacity: 0, duration: .5}); gsap.fromTo(box.current, {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: 1, delay: .9})
    const rf = [setTimeout(() => ScrollTrigger.refresh(), 100), setTimeout(() => ScrollTrigger.refresh(), 1400)]
    let i = 0; const t = setInterval(() => { i += reduced ? full.length : 2; setTxt(full.slice(0, i)); if (box.current) box.current.scrollTop = 1e5; if (i >= full.length) clearInterval(t) }, 22)
    return () => { clearInterval(t); rf.forEach(clearTimeout) }
  }, [open])
  const tilt = e => { const b = env.current.getBoundingClientRect(); gsap.to(env.current, {rotationY: ((e.clientX - b.left) / b.width - .5) * 24, rotationX: -((e.clientY - b.top) / b.height - .5) * 24, duration: .5}) }
  return <section className="sec letter"><Words text="A Letter For You" className="big c"/>
    <div className="float" onPointerMove={tilt} onPointerLeave={() => gsap.to(env.current, {rotationX: 0, rotationY: 0, duration: .8})}>
      <div ref={env} className="env"><div className="flap"/><div className="pocket"/><button className="seal" aria-label="Open letter" onClick={() => !open && setOpen(true)}>❤</button></div></div>
    {!open && <p className="eyebrow">tap the heart to open</p>}
    {open && <div ref={box} className="paper"><p className="hand">{txt}</p></div>}</section>
}
export function Finale() {
  const r = useRef(), prog = useRef({v: 1}).current, z = useRef({v: 4}).current, [n, setN] = useState(0)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({scrollTrigger: {trigger: r.current, start: 'top top', end: '+=3600', scrub: 1, pin: true}})
      tl.fromTo('.rose', {opacity: 0, scale: .4}, {opacity: 1, scale: 1, duration: 1.2}).to('.rose', {opacity: 0, scale: 3, duration: 1.4}, 2)
        .fromTo('.fcv', {opacity: 0}, {opacity: 1, duration: 1}, 1.6).to(z, {v: isMobile ? 27 : 21, duration: 3, ease: 'power1.inOut'}, 1.6)
        .fromTo('.quote', {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: 1}, 4.8).to('.quote', {opacity: 0, y: -30, duration: 1}, 7)
        .to('.fcv', {opacity: .3, duration: 1}, 7).fromTo('.fphoto', {opacity: 0, scale: .85}, {opacity: 1, scale: 1, duration: 1.2}, 7.4)
        .fromTo('.hb', {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: 1}, 8.2).fromTo('.tap', {opacity: 0}, {opacity: 1, duration: .6}, 9).to({}, {duration: 1.2})
    }, r); return () => ctx.revert()
  }, [])
  const love = () => { setN(n + 1); const shapeFromText = confetti.shapeFromText({text: '❤️', scalar: 3})
    confetti({particleCount: 24, spread: 100, scalar: 3, shapes: [shapeFromText], origin: {x: .5, y: .75}, disableForReducedMotion: true}) }
  return <section ref={r} className="sec finale"><div className="rose">🌹</div>
    <div className="fcv"><Lazy camera={{position: [0, 0, 4], fov: 50}} dpr={[1, 1.5]}><Rig z={z}/><group position={[0, 1.2, 0]}><HeartPoints count={isMobile ? 450 : 800} size={.5} scale={.3} kind="heart" progress={prog} color="#ff3d6e"/></group></Lazy></div>
    <p className="quote">If I could live a thousand lives,<br/>I would still want to find you in every one of them.</p>
    <div className="fphoto"><img src={C.finalPhoto} alt=""/></div>
    <h2 className="hb">Happy Birthday, My Favourite Person ❤️</h2>
    <button className="tap btn" onClick={love}>❤️ {n || ''}</button></section>
}
