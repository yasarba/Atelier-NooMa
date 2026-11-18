import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { COLORS, byId } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/motion'
import type { ColorId, Config } from '../types'
import { Choice, Step, Swatch } from './Configurator'
import { Link } from './Link'
import { PageTitle } from './PageTitle'

type VariantId = 'sofa' | 'withStool' | 'complete'

interface Variant {
  id: VariantId
  src: string
  label: Key
  meta: Key
  config: Pick<Config, 'seats' | 'left' | 'right' | 'stool'>
}

const VARIANTS: Variant[] = [
  {
    id: 'sofa',
    src: './models/sofa.glb',
    label: 'model.sofa',
    meta: 'model.sofa.meta',
    config: { seats: 2, left: 'arm', right: 'arm', stool: false },
  },
  {
    id: 'withStool',
    src: './models/sofa-stool.glb',
    label: 'model.withStool',
    meta: 'model.withStool.meta',
    config: { seats: 2, left: 'arm', right: 'arm', stool: true },
  },
  {
    id: 'complete',
    src: './models/sofa-complete.glb',
    label: 'model.complete',
    meta: 'model.complete.meta',
    config: { seats: 2, left: 'head', right: 'arm', stool: true },
  },
]

export function ModelPage() {
  const { t, pick } = useI18n()
  const [variantId, setVariantId] = useState<VariantId>('sofa')
  const [color, setColor] = useState<ColorId>('copper')
  const [rotate, setRotate] = useState(() => !prefersReducedMotion())
  const [reset, setReset] = useState(0)
  const variant = VARIANTS.find((item) => item.id === variantId) ?? VARIANTS[0]
  const colorInfo = byId(COLORS, color)
  const colorName = pick(colorInfo.label)
  const variantName = t(variant.label)
  const config: Config = { ...variant.config, material: 'basic', color }

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--header-height))] lg:grid-cols-[minmax(0,1fr)_minmax(24rem,31rem)]">
      <PageTitle name={t('nav.model')} />
      <div className="sticky top-(--header-height) z-20 h-[50svh] min-h-[21rem] bg-surface transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--header-height))]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(75% 65% at 50% 38%, var(--paper) 0%, var(--surface) 58%, color-mix(in srgb, var(--surface) 84%, var(--ink)) 100%)',
          }}
        >
          <Viewer3D
            src={variant.src}
            color={colorInfo.hex}
            autoRotate={rotate}
            reset={reset}
            label={t('model.image', { shape: variantName.toLowerCase(), color: colorName.toLowerCase() })}
            loading={t('model.loading')}
            errorTitle={t('model.error.title')}
            errorText={t('model.error.text')}
          />
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4 lg:p-6">
          <div className="flex justify-end">
            <span className="bg-paper/85 px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em] backdrop-blur-sm">
              3D · 360°
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="pointer-events-auto max-w-[27rem] bg-paper/85 px-3 py-2 text-[12px] leading-snug text-ink-soft backdrop-blur-sm">
              {t('model.drag')}
            </p>
            <div className="pointer-events-auto flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={rotate}
                onClick={() => setRotate((on) => !on)}
                className="min-h-10 bg-paper/90 px-3 py-2 text-[13px] font-bold backdrop-blur-sm transition-colors hover:bg-surface aria-pressed:bg-chosen"
              >
                {rotate ? t('model.stop') : t('model.rotate')}
              </button>
              <button
                type="button"
                onClick={() => setReset((count) => count + 1)}
                className="min-h-10 bg-paper/90 px-3 py-2 text-[13px] font-bold backdrop-blur-sm transition-colors hover:bg-surface"
              >
                {t('model.reset')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <section className="px-6 pb-2 pt-9 lg:px-10 lg:pt-12">
          <p className="text-[14px] text-ink-soft">{t('model.eyebrow')}</p>
          <h1 className="heading mt-1 text-[clamp(3.2rem,7vw,4.8rem)]">{t('model.title')}</h1>
          <p className="mt-5 max-w-[42ch] text-[1.18rem] leading-snug">{t('model.lead')}</p>
        </section>

        <Step name="model-shape" title={t('model.shape')} question={t('model.shape.question')} value={variantName}>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {VARIANTS.map((item) => (
              <Choice
                key={item.id}
                name="model-shape"
                checked={variantId === item.id}
                onSelect={() => setVariantId(item.id)}
              >
                <span className="block min-h-[6.5rem] px-3 py-4">
                  <span className="heading block text-[1.7rem] leading-none">{t(item.label)}</span>
                  <span className="mt-2 block text-[13px] leading-snug text-ink-soft">{t(item.meta)}</span>
                </span>
              </Choice>
            ))}
          </div>
        </Step>

        <Step name="model-color" title={t('step.color')} question={t('model.color.question')} value={colorName}>
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-6 sm:grid-cols-6 lg:gap-x-4">
            {COLORS.map((item) => (
              <Choice key={item.id} name="model-color" checked={color === item.id} onSelect={() => setColor(item.id)}>
                <Swatch material="basic" color={item.id} className="aspect-[3/4] w-full" />
                <span
                  className={`mt-2.5 block text-[13px] leading-tight ${color === item.id ? 'font-bold text-ink' : 'text-ink-soft'}`}
                >
                  {pick(item.label)}
                </span>
              </Choice>
            ))}
          </div>
        </Step>

        <section className="mt-6 bg-surface px-6 pb-6 pt-5 lg:sticky lg:bottom-0 lg:z-10 lg:mt-auto lg:px-10">
          <p className="text-[14px] font-bold tabular-nums">
            {t('model.summary', { shape: variantName, color: colorName })}
          </p>
          <Link to="configurator" config={config} className="order mt-4">
            <span className="flex items-center gap-3">
              {t('model.cta')}
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </span>
          </Link>
          <p className="mt-2.5 text-[13px] text-ink-soft">{t('model.cta.text')}</p>
        </section>
      </div>
    </main>
  )
}

// in metres. every sofa model is scaled to this width, so the three variants match
const MODEL_WIDTH = 3
// the camera fits the sofa from the front left, a bit above, looking slightly past its middle
const CAMERA_FIT = {
  minDistance: 4,
  maxDistance: 4.7,
  margin: 1.15,
  direction: [-0.966, 0.26, 0] as const,
  lookPast: [1.5, 0.3, 0] as const,
  closest: 3,
  zoomIn: 0.78,
  zoomOut: 1.1,
}
const CAMERA = { fov: 50, near: 0.1, far: 100, start: [3.4, 1.8, 4.2] as const }
// floorMargin keeps the camera just above the floor
const CONTROLS = {
  damping: 0.06,
  rotateSpeed: 0.9,
  minDistance: 3,
  maxDistance: 4.8,
  minPolarAngle: 0.95,
  floorMargin: 0.04,
  target: [0, 0.55, 0] as const,
}
const ENVIRONMENT = { blur: 0.04, intensity: 0.5 }
const LIGHTS = {
  sky: { sky: 0xf4f1ea, ground: 0xb3aca2, intensity: 0.6 },
  key: {
    color: 0xfff6ec,
    intensity: 1.6,
    position: [4.4, 5.6, 4.2] as const,
    shadowArea: 5,
    bias: -0.0004,
    normalBias: 0.02,
    softness: 4,
  },
  rim: { color: 0xdfe6ea, intensity: 0.35, position: [-4, 3.5, -3] as const },
}
// sharper shadows on big screens, phones get the cheap ones
const SHADOW_MAP = { phone: 1024, desktop: 2048 }
// the soft dark patch under the sofa
const FLOOR_SHADOW = { width: 5.2, depth: 4.2, height: 0.022, opacity: 0.38 }
// the room is 10 by 10 m, the walls stand 5 m from the middle
const ROOM = { size: 10, wallHeight: 3.6, floorSize: 30 }
const WALL = ROOM.size / 2

const models = new Map<string, Promise<THREE.Group>>()
const loader = new GLTFLoader()

function loadModel(src: string) {
  const cached = models.get(src)
  if (cached) return cached

  const loading = new Promise<THREE.Group>((resolve, reject) => {
    loader.load(src, (gltf) => resolve(prepare(gltf.scene)), undefined, reject)
  })
  models.set(src, loading)
  loading.catch(() => models.delete(src))
  return loading
}

// one size for all three, standing on the floor at the origin
function prepare(root: THREE.Group) {
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  // the tiny minimum only guards against an empty model
  root.scale.setScalar(MODEL_WIDTH / Math.max(size.x, size.z, 0.001))

  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) {
      if (!material.name.startsWith('Wood')) continue
      const wood = material as THREE.MeshStandardMaterial
      wood.color.set('#5c4433')
      wood.roughness = 0.5
      wood.metalness = 0
      wood.needsUpdate = true
    }
  })

  const placed = new THREE.Box3().setFromObject(root)
  const center = placed.getCenter(new THREE.Vector3())
  root.position.set(-center.x, -placed.min.y, -center.z)
  return root
}

// fabric gets the site colour, the wooden legs stay as they are
function tint(root: THREE.Object3D, hex: string) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) {
      if (!material.name.startsWith('White_Cotton')) continue
      const fabric = material as THREE.MeshStandardMaterial
      fabric.color.set(hex)
    }
  })
}

function cloneFabric(root: THREE.Group, hex: string) {
  const swapped = new Map<THREE.Material, THREE.Material>()
  const swap = (material: THREE.Material): THREE.Material => {
    if (!material.name.startsWith('White_Cotton')) return material
    const seen = swapped.get(material)
    if (seen) return seen

    const fabric = material.clone() as THREE.MeshStandardMaterial
    fabric.userData.tinted = true
    fabric.map = null
    fabric.roughness = 0.94
    fabric.metalness = 0
    fabric.color.set(hex)
    fabric.needsUpdate = true
    swapped.set(material, fabric)
    return fabric
  }

  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material)
  })
}

// a camera distance that fits the whole sofa on portrait and desktop
function frameModel(root: THREE.Object3D, camera: THREE.PerspectiveCamera, controls: OrbitControls) {
  const box = new THREE.Box3().setFromObject(root)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const vFov = THREE.MathUtils.degToRad(camera.fov)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
  const fit = sphere.radius / Math.sin(Math.min(vFov, hFov) / 2)
  const distance = Math.max(CAMERA_FIT.minDistance, Math.min(CAMERA_FIT.maxDistance, fit * CAMERA_FIT.margin))
  const direction = new THREE.Vector3(...CAMERA_FIT.direction).normalize()
  const target = sphere.center.clone().add(new THREE.Vector3(...CAMERA_FIT.lookPast))

  camera.position.copy(target).addScaledVector(direction, distance)
  controls.target.copy(target)
  controls.minDistance = Math.max(CAMERA_FIT.closest, distance * CAMERA_FIT.zoomIn)
  controls.maxDistance = distance * CAMERA_FIT.zoomOut
  controls.update()
  controls.saveState()
}

// soft blob so the sofa sits on the floor even when the shadow map is subtle
function shadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 16, 128, 128, 126)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.32)')
    gradient.addColorStop(0.45, 'rgba(0, 0, 0, 0.15)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 256)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// a warm oak floor, drawn once and repeated
function woodTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const context = canvas.getContext('2d')
  if (context) {
    const rows = 8
    const rowHeight = canvas.height / rows
    const tones = ['#947c64', '#a08970', '#87705a', '#9c856c', '#8f7760']

    for (let row = 0; row < rows; row++) {
      context.fillStyle = tones[row % tones.length]
      context.fillRect(0, row * rowHeight, canvas.width, rowHeight)

      // subtle grain
      context.strokeStyle = 'rgba(64, 52, 40, 0.12)'
      context.lineWidth = 1.5
      for (let line = 0; line < 14; line++) {
        const y = row * rowHeight + 8 + Math.random() * (rowHeight - 16)
        context.beginPath()
        context.moveTo(0, y)
        for (let x = 0; x <= canvas.width; x += 64) {
          context.lineTo(x, y + Math.sin((x + line * 53) * 0.008) * 3 + Math.random() * 1.5)
        }
        context.stroke()
      }

      // seams between the planks
      context.strokeStyle = 'rgba(60, 48, 36, 0.42)'
      context.lineWidth = 2
      const joint = ((row * 271) % 900) + 60
      context.beginPath()
      context.moveTo(joint, row * rowHeight + 2)
      context.lineTo(joint, row * rowHeight + rowHeight - 2)
      context.stroke()
      context.beginPath()
      context.moveTo(0, row * rowHeight + 1)
      context.lineTo(canvas.width, row * rowHeight + 1)
      context.stroke()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(12, 12)
  texture.anisotropy = 4
  return texture
}

// abstract print in the house colours
function artTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const context = canvas.getContext('2d')

  if (context) {
    context.fillStyle = '#e9e3da'
    context.fillRect(0, 0, 512, 384)

    context.fillStyle = '#4f544c'
    context.beginPath()
    context.moveTo(86, 326)
    context.lineTo(86, 190)
    context.bezierCurveTo(86, 88, 426, 88, 426, 190)
    context.lineTo(426, 326)
    context.closePath()
    context.fill()

    context.fillStyle = 'rgba(35, 38, 34, 0.55)'
    context.beginPath()
    context.moveTo(156, 326)
    context.lineTo(156, 210)
    context.bezierCurveTo(156, 140, 356, 140, 356, 210)
    context.lineTo(356, 326)
    context.closePath()
    context.fill()

    context.strokeStyle = 'rgba(224, 219, 208, 0.5)'
    context.lineWidth = 2
    context.beginPath()
    context.arc(256, 205, 140, Math.PI * 1.12, Math.PI * 1.88)
    context.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function roundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2

  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) {
      const standard = material as THREE.MeshStandardMaterial
      standard.map?.dispose()
      material.dispose()
    }
  })
}

// a complete living room: oak floor, rug, wall decor, window, television, storage, plants and side table
// the positions and sizes below are where each piece stands, in metres, like the points of a drawing
function buildRoom() {
  const group = new THREE.Group()
  const height = ROOM.wallHeight

  const floorMaterial = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.88, metalness: 0 })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.floorSize, ROOM.floorSize), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  group.add(floor)

  const wallMaterial = new THREE.MeshStandardMaterial({ color: '#c9c2b8', roughness: 1, metalness: 0 })
  const back = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.size, height), wallMaterial)
  back.position.set(0, height / 2, -WALL)
  back.receiveShadow = true
  group.add(back)

  const left = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.size, height), wallMaterial)
  left.rotation.y = Math.PI / 2
  left.position.set(-WALL, height / 2, 0)
  left.receiveShadow = true
  group.add(left)

  const right = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.size, height), wallMaterial)
  right.rotation.y = -Math.PI / 2
  right.position.set(WALL, height / 2, 0)
  right.receiveShadow = true
  group.add(right)

  const front = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.size, height), wallMaterial)
  front.rotation.y = Math.PI
  front.position.set(0, height / 2, WALL)
  front.receiveShadow = true
  group.add(front)

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.size, ROOM.size),
    new THREE.MeshBasicMaterial({ color: '#ece9e3' }),
  )
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = height
  group.add(ceiling)

  // a subtle tone-on-tone wainscot; the window interrupts the back wall
  const wainscotMaterial = new THREE.MeshStandardMaterial({ color: '#bdb4a8', roughness: 1, metalness: 0 })
  const wainscot = (width: number, x: number, z: number, yRotation = 0) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.94), wainscotMaterial)
    mesh.rotation.y = yRotation
    mesh.position.set(x, 0.59, z)
    mesh.receiveShadow = true
    group.add(mesh)
  }
  wainscot(6.06, -1.97, -4.985)
  wainscot(2.46, 3.77, -4.985)
  wainscot(ROOM.size, -4.985, 0, Math.PI / 2)
  wainscot(ROOM.size, 4.985, 0, -Math.PI / 2)
  wainscot(ROOM.size, 0, 4.985, Math.PI)

  const trimMaterial = new THREE.MeshStandardMaterial({ color: '#e4dfd6', roughness: 0.85 })
  const trimBox = (width: number, depth: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, depth), trimMaterial)
    mesh.position.set(x, y, z)
    group.add(mesh)
  }
  const baseboard = (width: number, depth: number, x: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, depth), trimMaterial)
    mesh.position.set(x, 0.06, z)
    group.add(mesh)
  }

  baseboard(ROOM.size, 0.035, 0, -4.98)
  baseboard(0.035, ROOM.size, -4.98, 0)
  baseboard(0.035, ROOM.size, 4.98, 0)
  baseboard(ROOM.size, 0.035, 0, 4.98)

  // chair rail, interrupted by the window on the back wall
  trimBox(6.1, 0.03, -1.95, 1.06, -4.985)
  trimBox(2.5, 0.03, 3.75, 1.06, -4.985)
  trimBox(0.03, ROOM.size, -4.985, 1.06, 0)
  trimBox(0.03, ROOM.size, 4.985, 1.06, 0)
  trimBox(ROOM.size, 0.03, 0, 1.06, 4.985)

  const rugMaterial = new THREE.MeshStandardMaterial({ color: '#a9a199', roughness: 1 })
  const rug = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(4.9, 3.5, 0.28)), rugMaterial)
  rug.rotation.x = -Math.PI / 2
  rug.position.set(0, 0.011, 0.25)
  rug.receiveShadow = true
  group.add(rug)

  const rugInnerMaterial = new THREE.MeshStandardMaterial({ color: '#c9c3b9', roughness: 1 })
  const rugInner = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(4.62, 3.22, 0.22)), rugInnerMaterial)
  rugInner.rotation.x = -Math.PI / 2
  rugInner.position.set(0, 0.013, 0.25)
  rugInner.receiveShadow = true
  group.add(rugInner)

  const frameMaterial = new THREE.MeshStandardMaterial({ color: '#3f3a33', roughness: 0.62 })
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.12, 0.07), frameMaterial)
  frame.position.set(-4.955, 1.75, -0.5)
  frame.rotation.y = Math.PI / 2
  frame.castShadow = true
  group.add(frame)

  const artMaterial = new THREE.MeshStandardMaterial({ map: artTexture(), roughness: 0.9 })
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.96), artMaterial)
  art.position.set(-4.915, 1.75, -0.5)
  art.rotation.y = Math.PI / 2
  group.add(art)

  // The sofa faces +X, so the TV belongs centered on the opposite right wall.
  const tv = new THREE.Group()
  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.96, 0.07),
    new THREE.MeshStandardMaterial({ color: '#242321', roughness: 0.42, metalness: 0.12 }),
  )
  tvFrame.castShadow = true
  tv.add(tvFrame)
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.86),
    new THREE.MeshStandardMaterial({ color: '#101315', roughness: 0.28, metalness: 0.08 }),
  )
  tvScreen.position.z = 0.036
  tv.add(tvScreen)
  const standbyLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#684538' }),
  )
  standbyLight.position.set(0.68, -0.445, 0.04)
  tv.add(standbyLight)
  tv.position.set(4.88, 1.55, 0)
  tv.rotation.y = -Math.PI / 2
  group.add(tv)

  const console = new THREE.Group()
  const consoleMaterial = new THREE.MeshStandardMaterial({ color: '#76573c', roughness: 0.68 })
  const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.48), consoleMaterial)
  consoleTop.position.y = 0.66
  consoleTop.castShadow = true
  console.add(consoleTop)
  const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.42, 0.42), consoleMaterial)
  consoleBody.position.set(0, 0.41, 0)
  consoleBody.castShadow = true
  console.add(consoleBody)
  const consoleFront = new THREE.MeshStandardMaterial({ color: '#846344', roughness: 0.72 })
  for (const x of [-0.42, 0.42]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 0.025), consoleFront)
    door.position.set(x, 0.41, 0.222)
    console.add(door)
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.018, 0.018),
      new THREE.MeshStandardMaterial({ color: '#b59a72', metalness: 0.65, roughness: 0.38 }),
    )
    handle.position.set(x, 0.42, 0.245)
    console.add(handle)
  }
  const consoleLegMaterial = new THREE.MeshStandardMaterial({ color: '#3e3329', roughness: 0.55, metalness: 0.12 })
  for (const x of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.045), consoleLegMaterial)
    leg.position.set(x, 0.08, 0.13)
    console.add(leg)
  }
  console.rotation.y = -Math.PI / 2
  console.position.set(4.7, 0, 0)
  group.add(console)

  // a window on the back wall, warm daylight
  const paneMaterial = new THREE.MeshStandardMaterial({
    color: '#f2f2ed',
    emissive: '#e8eceb',
    emissiveIntensity: 0.35,
    roughness: 0.65,
  })
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), paneMaterial)
  pane.position.set(2.75, 1.55, -4.99)
  group.add(pane)

  const windowFrame = new THREE.Group()
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.06, 0.07), trimMaterial)
  topBar.position.set(2.75, 2.33, -4.955)
  windowFrame.add(topBar)
  const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.06, 0.07), trimMaterial)
  bottomBar.position.set(2.75, 0.77, -4.955)
  windowFrame.add(bottomBar)
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.62, 0.07), trimMaterial)
  leftBar.position.set(2.01, 1.55, -4.955)
  windowFrame.add(leftBar)
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.62, 0.07), trimMaterial)
  rightBar.position.set(3.49, 1.55, -4.955)
  windowFrame.add(rightBar)
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.5, 0.06), trimMaterial)
  mullion.position.set(2.75, 1.55, -4.96)
  windowFrame.add(mullion)
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.035, 0.06), trimMaterial)
  crossBar.position.set(2.75, 1.55, -4.96)
  windowFrame.add(crossBar)
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.18), trimMaterial)
  sill.position.set(2.75, 0.74, -4.91)
  windowFrame.add(sill)
  group.add(windowFrame)

  // soft curtains at the window
  const curtainMaterial = new THREE.MeshStandardMaterial({
    color: '#d8d0c5',
    roughness: 0.96,
    metalness: 0,
    side: THREE.DoubleSide,
  })
  for (const x of [1.83, 3.67]) {
    const geometry = new THREE.PlaneGeometry(0.4, 2.15, 12, 1)
    const position = geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      const across = (position.getX(i) + 0.2) / 0.4
      position.setZ(i, Math.sin(across * Math.PI * 4) * 0.024)
    }
    geometry.computeVertexNormals()
    const curtain = new THREE.Mesh(geometry, curtainMaterial)
    curtain.position.set(x, 1.22, -4.91)
    curtain.castShadow = true
    group.add(curtain)
  }

  const rodMaterial = new THREE.MeshStandardMaterial({ color: '#4c4a45', roughness: 0.5, metalness: 0.45 })
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.4, 12), rodMaterial)
  rod.rotation.z = Math.PI / 2
  rod.position.set(2.75, 2.33, -4.88)
  group.add(rod)

  const plant = new THREE.Group()
  const potMaterial = new THREE.MeshStandardMaterial({ color: '#a66a4a', roughness: 0.92 })
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 20), potMaterial)
  pot.position.y = 0.16
  pot.castShadow = true
  plant.add(pot)
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: '#3f3228', roughness: 1 }),
  )
  soil.position.y = 0.31
  plant.add(soil)

  const leafMaterial = new THREE.MeshStandardMaterial({ color: '#5f6a40', roughness: 0.9 })
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const leafHeight = 0.42 + (i % 3) * 0.1
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, leafHeight, 5), leafMaterial)
    leaf.position.set(Math.cos(angle) * 0.1, 0.32 + leafHeight / 2, Math.sin(angle) * 0.1)
    leaf.rotation.z = Math.cos(angle) * 0.2
    leaf.rotation.x = Math.sin(angle) * 0.2
    leaf.castShadow = true
    plant.add(leaf)
  }
  plant.position.set(-4.79, 0, -4.79)
  group.add(plant)

  // a sculptural floor vase with dried branches instead of the lamp
  const vase = new THREE.Group()
  const vaseMaterial = new THREE.MeshStandardMaterial({ color: '#45423d', roughness: 0.82, metalness: 0.05 })
  const vaseProfile = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.18, 0.01),
    new THREE.Vector2(0.23, 0.1),
    new THREE.Vector2(0.21, 0.28),
    new THREE.Vector2(0.13, 0.48),
    new THREE.Vector2(0.11, 0.58),
    new THREE.Vector2(0.14, 0.66),
    new THREE.Vector2(0.16, 0.7),
  ]
  const vaseMesh = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 32), vaseMaterial)
  vaseMesh.castShadow = true
  vase.add(vaseMesh)

  const branchMaterial = new THREE.MeshStandardMaterial({ color: '#6b5542', roughness: 0.9 })
  const branches = [
    [
      [0, 0.66, 0],
      [0.08, 0.95, 0.02],
      [-0.1, 1.2, 0.05],
      [0.12, 1.5, 0],
    ],
    [
      [0.03, 0.66, 0.03],
      [0.2, 0.9, 0],
      [0.05, 1.15, -0.08],
      [0.18, 1.35, -0.12],
    ],
    [
      [-0.02, 0.66, 0.02],
      [-0.18, 0.9, 0.05],
      [0.02, 1.1, 0.12],
      [-0.08, 1.3, 0.18],
    ],
  ]
  for (const points of branches) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
    const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.009, 5, false), branchMaterial)
    branch.castShadow = true
    vase.add(branch)
  }

  vase.position.set(-4.79, 0, 4.79)
  vase.scale.setScalar(0.85)
  group.add(vase)

  const bookcase = new THREE.Group()
  bookcase.rotation.y = Math.PI
  const caseMaterial = new THREE.MeshStandardMaterial({ color: '#76573c', roughness: 0.74 })
  const caseSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.12, 0.34), caseMaterial)
  for (const x of [-0.69, 0.69]) {
    const side = caseSide.clone()
    side.position.set(x, 1.06, 0)
    side.castShadow = true
    bookcase.add(side)
  }
  const caseBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.12, 0.055), caseMaterial)
  caseBack.position.set(0, 1.06, -0.14)
  bookcase.add(caseBack)
  const shelfMaterial = new THREE.MeshStandardMaterial({ color: '#987451', roughness: 0.66 })
  for (const y of [0.08, 0.62, 1.16, 1.7, 2.08]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.07, 0.38), shelfMaterial)
    shelf.position.set(0, y, 0)
    shelf.castShadow = true
    bookcase.add(shelf)
  }
  const bookColors = ['#7a4b3b', '#d2bd9c', '#59634d', '#a16b4b', '#dbd0bc']
  const shelfBooks = [
    { x: -0.48, y: 0.4, width: 0.11, height: 0.36, color: 0 },
    { x: -0.35, y: 0.38, width: 0.13, height: 0.32, color: 1 },
    { x: -0.2, y: 0.42, width: 0.12, height: 0.4, color: 2 },
    { x: 0.28, y: 0.92, width: 0.12, height: 0.42, color: 3 },
    { x: 0.42, y: 0.9, width: 0.13, height: 0.38, color: 4 },
    { x: -0.45, y: 1.45, width: 0.13, height: 0.38, color: 4 },
    { x: -0.3, y: 1.43, width: 0.12, height: 0.34, color: 0 },
  ]
  for (const { x, y, width, height, color } of shelfBooks) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.22),
      new THREE.MeshStandardMaterial({ color: bookColors[color], roughness: 0.9 }),
    )
    book.position.set(x, y, 0.01)
    bookcase.add(book)
  }
  const shelfPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: '#b88463', roughness: 0.86 }),
  )
  shelfPot.position.set(0.38, 1.84, 0.03)
  bookcase.add(shelfPot)
  const shelfPlant = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 8),
    new THREE.MeshStandardMaterial({ color: '#69714e', roughness: 0.92 }),
  )
  shelfPlant.scale.set(1, 0.8, 0.8)
  shelfPlant.position.set(0.38, 2.03, 0.03)
  bookcase.add(shelfPlant)
  bookcase.position.set(0, 0, 4.78)
  group.add(bookcase)

  // Extra framed prints fill the remaining stretches of the left wall.
  const smallFrameMaterial = new THREE.MeshStandardMaterial({ color: '#5a4b3e', roughness: 0.65 })
  const printMaterial = new THREE.MeshStandardMaterial({ color: '#e5ddd0', roughness: 0.94 })
  for (const z of [-3, 2.2]) {
    const printFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.065), smallFrameMaterial)
    printFrame.position.set(-4.955, 2.35, z)
    printFrame.rotation.y = Math.PI / 2
    printFrame.castShadow = true
    group.add(printFrame)
    const print = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.06), printMaterial)
    print.position.set(-4.915, 2.35, z)
    print.rotation.y = Math.PI / 2
    group.add(print)
    const motif = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 12),
      new THREE.MeshStandardMaterial({ color: z < 0 ? '#75806b' : '#bc8b6a', roughness: 0.88 }),
    )
    motif.scale.set(1, 1.25, 0.08)
    motif.position.set(-4.86, 2.35, z)
    group.add(motif)
  }

  return group
}

function removeRoot(scene: THREE.Scene, root: THREE.Group) {
  scene.remove(root)
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) {
      if (material.userData.tinted) material.dispose()
    }
  })
}

function Viewer3D({
  src,
  color,
  autoRotate,
  reset,
  label,
  loading,
  errorTitle,
  errorText,
}: {
  src: string
  color: string
  autoRotate: boolean
  reset: number
  label: string
  loading: string
  errorTitle: string
  errorText: string
}) {
  const mount = useRef<HTMLDivElement>(null)
  const scene = useRef<THREE.Scene | null>(null)
  const camera = useRef<THREE.PerspectiveCamera | null>(null)
  const controls = useRef<OrbitControls | null>(null)
  const root = useRef<THREE.Group | null>(null)
  const colorRef = useRef(color)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    const element = mount.current
    if (!element) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      // oxlint-disable-next-line react/set-state-in-effect -- webgl can only be started here, a failure shows the error
      setStatus('error')
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.92
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'
    element.appendChild(renderer.domElement)

    const nextScene = new THREE.Scene()
    const nextCamera = new THREE.PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far)
    nextCamera.position.set(...CAMERA.start)

    const nextControls = new OrbitControls(nextCamera, renderer.domElement)
    nextControls.enableDamping = true
    nextControls.dampingFactor = CONTROLS.damping
    nextControls.enablePan = false
    nextControls.autoRotateSpeed = CONTROLS.rotateSpeed
    nextControls.minDistance = CONTROLS.minDistance
    nextControls.maxDistance = CONTROLS.maxDistance
    nextControls.minPolarAngle = CONTROLS.minPolarAngle
    nextControls.maxPolarAngle = Math.PI / 2 - CONTROLS.floorMargin
    nextControls.target.set(...CONTROLS.target)
    nextControls.update()
    nextControls.saveState()

    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environment = pmrem.fromScene(room, ENVIRONMENT.blur)
    nextScene.environment = environment.texture
    nextScene.environmentIntensity = ENVIRONMENT.intensity
    room.dispose()
    pmrem.dispose()

    const hemisphere = new THREE.HemisphereLight(LIGHTS.sky.sky, LIGHTS.sky.ground, LIGHTS.sky.intensity)
    nextScene.add(hemisphere)

    const key = new THREE.DirectionalLight(LIGHTS.key.color, LIGHTS.key.intensity)
    key.position.set(...LIGHTS.key.position)
    key.castShadow = true
    const shadowMapSize = window.matchMedia('(max-width: 64rem)').matches ? SHADOW_MAP.phone : SHADOW_MAP.desktop
    key.shadow.mapSize.set(shadowMapSize, shadowMapSize)
    key.shadow.camera.left = -LIGHTS.key.shadowArea
    key.shadow.camera.right = LIGHTS.key.shadowArea
    key.shadow.camera.top = LIGHTS.key.shadowArea
    key.shadow.camera.bottom = -LIGHTS.key.shadowArea
    key.shadow.bias = LIGHTS.key.bias
    key.shadow.normalBias = LIGHTS.key.normalBias
    key.shadow.radius = LIGHTS.key.softness
    nextScene.add(key)

    const rim = new THREE.DirectionalLight(LIGHTS.rim.color, LIGHTS.rim.intensity)
    rim.position.set(...LIGHTS.rim.position)
    nextScene.add(rim)

    const roomGroup = buildRoom()
    nextScene.add(roomGroup)

    const blobTexture = shadowTexture()
    const blobMaterial = new THREE.MeshBasicMaterial({
      map: blobTexture,
      transparent: true,
      opacity: FLOOR_SHADOW.opacity,
      depthWrite: false,
    })
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_SHADOW.width, FLOOR_SHADOW.depth), blobMaterial)
    blob.rotation.x = -Math.PI / 2
    blob.position.y = FLOOR_SHADOW.height
    nextScene.add(blob)

    scene.current = nextScene
    camera.current = nextCamera
    controls.current = nextControls

    const resize = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      nextCamera.aspect = width / height
      nextCamera.updateProjectionMatrix()
    }
    resize()

    const observer = new ResizeObserver(resize)
    observer.observe(element)

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      nextControls.update()
      renderer.render(nextScene, nextCamera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      nextControls.dispose()
      environment.texture.dispose()
      disposeGroup(roomGroup)
      blob.geometry.dispose()
      blobMaterial.dispose()
      blobTexture.dispose()
      if (root.current) removeRoot(nextScene, root.current)
      renderer.dispose()
      renderer.domElement.remove()
      scene.current = null
      camera.current = null
      controls.current = null
      root.current = null
    }
  }, [])

  useEffect(() => {
    if (!controls.current) return
    controls.current.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    if (!reset || !controls.current) return
    controls.current.reset()
    controls.current.update()
  }, [reset])

  useEffect(() => {
    colorRef.current = color
    if (root.current) tint(root.current, color)
  }, [color])

  useEffect(() => {
    const nextScene = scene.current
    if (!nextScene) return
    let cancelled = false
    setStatus('loading')

    loadModel(src)
      .then((prepared) => {
        if (cancelled || !scene.current) return

        const next = prepared.clone(true)
        cloneFabric(next, colorRef.current)

        if (root.current) removeRoot(scene.current, root.current)
        root.current = next
        scene.current.add(next)

        if (camera.current && controls.current) frameModel(next, camera.current, controls.current)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [src])

  return (
    <div className="relative h-full w-full" aria-busy={status === 'loading'}>
      <div ref={mount} className="absolute inset-0" />
      <p className="sr-only">{label}</p>

      {status === 'loading' && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span role="status" className="animate-pulse bg-paper/90 px-4 py-2 text-[14px] font-bold backdrop-blur-sm">
            {loading}
          </span>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 grid place-items-center p-5">
          <div className="max-w-sm bg-paper px-6 py-5 text-center">
            <p className="heading text-[1.7rem] leading-tight">{errorTitle}</p>
            <p className="mt-2 text-[14px] leading-snug text-ink-soft">{errorText}</p>
          </div>
        </div>
      )}
    </div>
  )
}
