import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Config } from '../types'

//gemaakt door thierry C/DigiMinds
// Welke .glb hoort bij welke opstelling? Pas deze functie aan.
// Geeft null terug als er (nog) geen 3D-model voor is.
const COLORS_3D = ['ink', 'ivoor', 'koper', 'oudroze', 'wijnrood']

export function modelFor(c: Config): string | null {
  if (!COLORS_3D.includes(c.color)) return null // mosgroen heeft geen model
  const head = c.left === 'head' || c.right === 'head'
  let name: string | null = null
  if (!c.stool && !head) name = 'couch'
  else if (c.stool && !head) name = 'couch_footrest'
  else if (c.stool && head) name = 'couch_head_footrest'
  return name ? `./models/${c.color}_${name}.glb` : null
}

const cache = new Map<string, Promise<THREE.Object3D>>()
const loader = new GLTFLoader()

function loadModel(url: string) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((res, rej) => loader.load(url, (g) => {
      const root = g.scene
      root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true }
      })
      const box = new THREE.Box3().setFromObject(root)
      const size = box.getSize(new THREE.Vector3())
      root.scale.setScalar(3 / Math.max(size.x, size.z))
      const b2 = new THREE.Box3().setFromObject(root)
      const c = b2.getCenter(new THREE.Vector3())
      root.position.set(-c.x, -b2.min.y, -c.z)
      res(root)
    }, undefined, rej)))
  }
  return cache.get(url)!
}

export function Draai360({ config }: { config: Config }) {
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<{ set: (m: THREE.Object3D) => void } | null>(null)
  const [status, setStatus] = useState<'laden' | 'klaar' | 'fout'>('laden')
  const url = modelFor(config)

  // scene: eenmalig
  useEffect(() => {
    const el = host.current!
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(3.6, 1.8, 4.4)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.autoRotate = true
    controls.autoRotateSpeed = 1.4
    controls.enablePan = false
    controls.minDistance = 2.5
    controls.maxDistance = 8
    controls.maxPolarAngle = Math.PI / 2 - 0.05
    controls.target.set(0, 0.4, 0)
    controls.addEventListener('start', () => { controls.autoRotate = false })

    const sun = new THREE.DirectionalLight(0xffffff, 1.8)
    sun.position.set(4, 6, 3)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 })
    scene.add(sun)

    // alleen een schaduw op de vloer, verder transparant
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.25 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    let current: THREE.Object3D | null = null
    api.current = {
      set: (m) => { if (current) scene.remove(current); current = m; scene.add(m) },
    }

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera) })

    return () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      controls.dispose()
      pmrem.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
      api.current = null
    }
  }, [])

  // model wisselen bij andere config
  useEffect(() => {
    if (!url) return
    let live = true
    setStatus('laden')
    loadModel(url)
      .then((m) => { if (live) { api.current?.set(m); setStatus('klaar') } })
      .catch(() => live && setStatus('fout'))
    return () => { live = false }
  }, [url])

  return (
    <div className="absolute inset-0">
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      {status !== 'klaar' && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-[14px] text-ink-soft">
          {status === 'fout' ? `Model niet gevonden: ${url}` : 'Laden…'}
        </div>
      )}
    </div>
  )
}
