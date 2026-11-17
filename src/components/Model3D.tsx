import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { COLORS, byId } from '../data/sofa'
import { useI18n, type Key } from '../lib/i18n'
import type { Config } from '../types'
import { Choice, Step, Swatch } from './Configurator'
import { Link } from './Link'

// ---------------------------------------------------------------------------
// Variants shown next to the viewer
// ---------------------------------------------------------------------------

type ModelVariantId = 'base' | 'footstool' | 'complete'

interface ModelVariant {
  id: ModelVariantId
  url: string
  label: Key
  meta: Key
  config: Pick<Config, 'seats' | 'left' | 'right' | 'stool'>
}

const MODEL_VARIANTS: ModelVariant[] = [
  {
    id: 'base',
    url: './models/bank.glb',
    label: 'model.basis',
    meta: 'model.basis.meta',
    config: { seats: 2, left: 'arm', right: 'arm', stool: false },
  },
  {
    id: 'footstool',
    url: './models/bank-voetenbank.glb',
    label: 'model.voet',
    meta: 'model.voet.meta',
    config: { seats: 2, left: 'arm', right: 'arm', stool: true },
  },
  {
    id: 'complete',
    url: './models/bank-compleet.glb',
    label: 'model.compleet',
    meta: 'model.compleet.meta',
    config: { seats: 2, left: 'head', right: 'arm', stool: true },
  },
]

export function ModelPage() {
  const { t, pick } = useI18n()
  const [variantId, setVariantId] = useState<ModelVariantId>('base')
  const [colorId, setColorId] = useState('koper')
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion())
  const [resetSignal, setResetSignal] = useState(0)

  const variant = MODEL_VARIANTS.find((item) => item.id === variantId) ?? MODEL_VARIANTS[0]
  const color = byId(COLORS, colorId)
  const colorName = pick(color.label)
  const variantName = t(variant.label)
  const config: Config = { ...variant.config, material: 'basis', color: colorId }

  return (
    <main className="lg:grid lg:min-h-[calc(100dvh-var(--kop))] lg:grid-cols-[minmax(0,1fr)_minmax(24rem,31rem)]">
      <div className="sticky top-(--kop) z-20 h-[50svh] min-h-[21rem] bg-surface transition-[top] duration-300 motion-reduce:transition-none lg:h-[calc(100svh-var(--kop))]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(75% 65% at 50% 38%, var(--paper) 0%, var(--surface) 58%, color-mix(in srgb, var(--surface) 84%, var(--ink)) 100%)',
          }}
        >
          <Viewer3D
            modelUrl={variant.url}
            color={color.hex}
            autoRotate={autoRotate}
            resetSignal={resetSignal}
            label={t('model.beeld', { vorm: variantName.toLowerCase(), kleur: colorName.toLowerCase() })}
            loadingLabel={t('model.laden')}
            errorTitle={t('model.fout.titel')}
            errorMessage={t('model.fout.tekst')}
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
              {t('model.sleep')}
            </p>
            <div className="pointer-events-auto flex flex-wrap gap-2">
              <button type="button" aria-pressed={autoRotate} onClick={() => setAutoRotate((on) => !on)}
                className="min-h-10 bg-paper/90 px-3 py-2 text-[13px] font-bold backdrop-blur-sm transition-colors hover:bg-surface aria-pressed:bg-chosen">
                {autoRotate ? t('model.stop') : t('model.draaien')}
              </button>
              <button type="button" onClick={() => setResetSignal((value) => value + 1)}
                className="min-h-10 bg-paper/90 px-3 py-2 text-[13px] font-bold backdrop-blur-sm transition-colors hover:bg-surface">
                {t('model.reset')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <section className="px-6 pb-2 pt-9 lg:px-10 lg:pt-12">
          <p className="text-[14px] text-ink-soft">{t('model.eyebrow')}</p>
          <h1 className="heading mt-1 text-[clamp(3.2rem,7vw,4.8rem)]">{t('model.titel')}</h1>
          <p className="mt-5 max-w-[42ch] text-[1.18rem] leading-snug">{t('model.lead')}</p>
        </section>

        <Step name="model-shape" title={t('model.vorm')} question={t('model.vorm.vraag')} value={variantName}>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {MODEL_VARIANTS.map((item) => (
              <Choice key={item.id} name="model-shape" checked={variantId === item.id} onSelect={() => setVariantId(item.id)}>
                <span className="block min-h-[6.5rem] px-3 py-4">
                  <span className="heading block text-[1.7rem] leading-none">{t(item.label)}</span>
                  <span className="mt-2 block text-[13px] leading-snug text-ink-soft">{t(item.meta)}</span>
                </span>
              </Choice>
            ))}
          </div>
        </Step>

        <Step name="model-color" title={t('stap.kleur')} question={t('model.kleur.vraag')} value={colorName}>
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-6 sm:grid-cols-6 lg:gap-x-4">
            {COLORS.map((item) => (
              <Choice key={item.id} name="model-color" checked={colorId === item.id} onSelect={() => setColorId(item.id)}>
                <Swatch material="basis" color={item.id} className="aspect-[3/4] w-full" />
                <span className={`mt-2.5 block text-[13px] leading-tight ${colorId === item.id ? 'font-bold text-ink' : 'text-ink-soft'}`}>
                  {pick(item.label)}
                </span>
              </Choice>
            ))}
          </div>
        </Step>

        <section className="mt-6 bg-surface px-6 pb-6 pt-5 lg:sticky lg:bottom-0 lg:z-10 lg:mt-auto lg:px-10">
          <p className="text-[14px] font-bold tabular-nums">{t('model.samenvatting', { vorm: variantName, kleur: colorName })}</p>
          <Link to="kiezen" config={config} className="order mt-4">
            <span className="flex items-center gap-3">
              {t('model.cta')}
              <span className="arrow" aria-hidden="true">→</span>
            </span>
          </Link>
          <p className="mt-2.5 text-[13px] text-ink-soft">{t('model.cta.tekst')}</p>
        </section>
      </div>
    </main>
  )
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isCompactViewport = () => window.matchMedia('(max-width: 64rem)').matches

// ---------------------------------------------------------------------------
// Model loading and material preparation
// ---------------------------------------------------------------------------

const MODEL_TARGET_SIZE = 3
const MIN_MODEL_SIZE = 0.001
const WOOD_COLOR = '#5c4433'
const WOOD_MATERIAL_PREFIX = 'Wood'
const FABRIC_MATERIAL_PREFIX = 'White_Cotton'

const modelCache = new Map<string, Promise<THREE.Group>>()
const gltfLoader = new GLTFLoader()

function loadSofaModel(url: string) {
  const cached = modelCache.get(url)
  if (cached) return cached

  const loading = new Promise<THREE.Group>((resolve, reject) => {
    gltfLoader.load(url, (gltf) => resolve(prepareSofaModel(gltf.scene)), undefined, reject)
  })
  modelCache.set(url, loading)
  loading.catch(() => modelCache.delete(url))
  return loading
}

// Give every variant the same footprint and place it on the floor at the origin.
function prepareSofaModel(root: THREE.Group) {
  const bounds = new THREE.Box3().setFromObject(root)
  const size = bounds.getSize(new THREE.Vector3())
  root.scale.setScalar(MODEL_TARGET_SIZE / Math.max(size.x, size.z, MIN_MODEL_SIZE))

  const woodMaterial = (material: THREE.Material) => {
    if (!material.name.startsWith(WOOD_MATERIAL_PREFIX)) return false
    const wood = material as THREE.MeshStandardMaterial
    wood.color.set(WOOD_COLOR)
    wood.roughness = 0.5
    wood.metalness = 0
    wood.needsUpdate = true
    return true
  }
  forEachMaterial(root, woodMaterial)

  const placed = new THREE.Box3().setFromObject(root)
  const center = placed.getCenter(new THREE.Vector3())
  root.position.set(-center.x, -placed.min.y, -center.z)
  return root
}

// Clone the fabric materials before tinting, so the cached model stays untouched.
function cloneFabricMaterials(root: THREE.Object3D, hex: string) {
  const swapped = new Map<THREE.Material, THREE.Material>()
  const swap = (material: THREE.Material): THREE.Material => {
    if (!material.name.startsWith(FABRIC_MATERIAL_PREFIX)) return material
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
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material)
  })
}

// The fabric follows the site colour; the wooden legs keep their own material.
function recolorFabric(root: THREE.Object3D, hex: string) {
  forEachMaterial(root, (material) => {
    if (!material.name.startsWith(FABRIC_MATERIAL_PREFIX)) return false
    const fabric = material as THREE.MeshStandardMaterial
    fabric.color.set(hex)
    return true
  })
}

function enableMeshShadows(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
}

function forEachMaterial(root: THREE.Object3D, visit: (material: THREE.Material) => boolean) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    for (const material of materials) visit(material)
  })
}

// ---------------------------------------------------------------------------
// Camera framing
// ---------------------------------------------------------------------------

const FRAME_DIRECTION = new THREE.Vector3(-0.966, 0.26, 0).normalize()
const FRAME_TARGET_OFFSET = new THREE.Vector3(1.5, 0.3, 0)
const FRAME_MIN_DISTANCE = 4
const FRAME_MAX_DISTANCE = 4.7
const FRAME_PADDING = 1.15
const FRAME_CONTROLS_MIN_RATIO = 0.78
const FRAME_CONTROLS_MAX_RATIO = 1.1

// A camera distance that fits the whole sofa on both portrait and desktop.
function frameCameraOnModel(model: THREE.Object3D, camera: THREE.PerspectiveCamera, controls: OrbitControls) {
  const bounds = new THREE.Box3().setFromObject(model)
  const sphere = bounds.getBoundingSphere(new THREE.Sphere())
  const verticalFov = (camera.fov * Math.PI) / 180
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect)
  const fittedDistance = sphere.radius / Math.sin(Math.min(verticalFov, horizontalFov) / 2)
  const distance = THREE.MathUtils.clamp(fittedDistance * FRAME_PADDING, FRAME_MIN_DISTANCE, FRAME_MAX_DISTANCE)
  const target = sphere.center.clone().add(FRAME_TARGET_OFFSET)

  camera.position.copy(target).addScaledVector(FRAME_DIRECTION, distance)
  controls.target.copy(target)
  controls.minDistance = Math.max(FRAME_MIN_DISTANCE, distance * FRAME_CONTROLS_MIN_RATIO)
  controls.maxDistance = distance * FRAME_CONTROLS_MAX_RATIO
  controls.update()
  controls.saveState()
}

// ---------------------------------------------------------------------------
// Textures and shapes for the room
// ---------------------------------------------------------------------------

// Soft blob so the sofa sits on the floor even when the shadow map is subtle.
function createShadowTexture() {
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

// A warm oak floor, drawn once and repeated.
function createWoodTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const context = canvas.getContext('2d')
  if (context) {
    const plankRows = 8
    const plankHeight = canvas.height / plankRows
    const tones = ['#947c64', '#a08970', '#87705a', '#9c856c', '#8f7760']

    for (let row = 0; row < plankRows; row++) {
      context.fillStyle = tones[row % tones.length]
      context.fillRect(0, row * plankHeight, canvas.width, plankHeight)

      // Subtle grain.
      context.strokeStyle = 'rgba(64, 52, 40, 0.12)'
      context.lineWidth = 1.5
      for (let line = 0; line < 14; line++) {
        const y = row * plankHeight + 8 + Math.random() * (plankHeight - 16)
        context.beginPath()
        context.moveTo(0, y)
        for (let x = 0; x <= canvas.width; x += 64) {
          context.lineTo(x, y + Math.sin((x + line * 53) * 0.008) * 3 + Math.random() * 1.5)
        }
        context.stroke()
      }

      // Seams between the planks.
      context.strokeStyle = 'rgba(60, 48, 36, 0.42)'
      context.lineWidth = 2
      const joint = ((row * 271) % 900) + 60
      context.beginPath()
      context.moveTo(joint, row * plankHeight + 2)
      context.lineTo(joint, row * plankHeight + plankHeight - 2)
      context.stroke()
      context.beginPath()
      context.moveTo(0, row * plankHeight + 1)
      context.lineTo(canvas.width, row * plankHeight + 1)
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

// Abstract print in the house colours.
function createArtTexture() {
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

function createRoundedRectangle(width: number, height: number, radius: number) {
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

function disposeObject3D(root: THREE.Object3D) {
  forEachMaterial(root, (material) => {
    const standard = material as THREE.MeshStandardMaterial
    standard.map?.dispose()
    material.dispose()
    return true
  })
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh) mesh.geometry.dispose()
  })
}

// ---------------------------------------------------------------------------
// The living room, built from separate pieces
// ---------------------------------------------------------------------------

const ROOM_SIZE = 10
const ROOM_HALF = ROOM_SIZE / 2
const ROOM_HEIGHT = 3.6
const FLOOR_SIZE = 30

function buildLivingRoom() {
  const group = new THREE.Group()
  const trimMaterial = new THREE.MeshStandardMaterial({ color: '#e4dfd6', roughness: 0.85 })

  group.add(
    createRoomShell(),
    createWainscoting(),
    createBaseboards(trimMaterial),
    createChairRail(trimMaterial),
    createRug(),
    createWallArt(),
    createTelevision(),
    createSideboard(),
    createWindow(trimMaterial),
    createPlant(),
    createFloorVase(),
    createBookcase(),
    createWallPrints(),
  )
  return group
}

// Oak floor, four walls and a ceiling.
function createRoomShell() {
  const group = new THREE.Group()

  const floorMaterial = new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.88, metalness: 0 })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  group.add(floor)

  const wallMaterial = new THREE.MeshStandardMaterial({ color: '#c9c2b8', roughness: 1, metalness: 0 })
  const addWall = (rotationY: number, x: number, z: number) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_HEIGHT), wallMaterial)
    wall.rotation.y = rotationY
    wall.position.set(x, ROOM_HEIGHT / 2, z)
    wall.receiveShadow = true
    group.add(wall)
  }
  addWall(0, 0, -ROOM_HALF)
  addWall(Math.PI / 2, -ROOM_HALF, 0)
  addWall(-Math.PI / 2, ROOM_HALF, 0)
  addWall(Math.PI, 0, ROOM_HALF)

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE),
    new THREE.MeshBasicMaterial({ color: '#ece9e3' }),
  )
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = ROOM_HEIGHT
  group.add(ceiling)
  return group
}

// A subtle tone-on-tone wainscot; the window interrupts the back wall.
function createWainscoting() {
  const group = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color: '#bdb4a8', roughness: 1, metalness: 0 })
  const wallFace = ROOM_HALF - 0.015

  const addPanel = (width: number, x: number, z: number, rotationY = 0) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.94), material)
    panel.rotation.y = rotationY
    panel.position.set(x, 0.59, z)
    panel.receiveShadow = true
    group.add(panel)
  }
  addPanel(6.06, -1.97, -wallFace)
  addPanel(2.46, 3.77, -wallFace)
  addPanel(ROOM_SIZE, -wallFace, 0, Math.PI / 2)
  addPanel(ROOM_SIZE, wallFace, 0, -Math.PI / 2)
  addPanel(ROOM_SIZE, 0, wallFace, Math.PI)
  return group
}

function createBaseboards(trimMaterial: THREE.Material) {
  const group = new THREE.Group()
  const wallFace = ROOM_HALF - 0.02

  const addBaseboard = (width: number, depth: number, x: number, z: number) => {
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, depth), trimMaterial)
    baseboard.position.set(x, 0.06, z)
    group.add(baseboard)
  }
  addBaseboard(ROOM_SIZE, 0.035, 0, -wallFace)
  addBaseboard(0.035, ROOM_SIZE, -wallFace, 0)
  addBaseboard(0.035, ROOM_SIZE, wallFace, 0)
  addBaseboard(ROOM_SIZE, 0.035, 0, wallFace)
  return group
}

// Chair rail, interrupted by the window on the back wall.
function createChairRail(trimMaterial: THREE.Material) {
  const group = new THREE.Group()
  const wallFace = ROOM_HALF - 0.015

  const addRail = (width: number, depth: number, x: number, z: number) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, depth), trimMaterial)
    rail.position.set(x, 1.06, z)
    group.add(rail)
  }
  addRail(6.1, 0.03, -1.95, -wallFace)
  addRail(2.5, 0.03, 3.75, -wallFace)
  addRail(0.03, ROOM_SIZE, -wallFace, 0)
  addRail(0.03, ROOM_SIZE, wallFace, 0)
  addRail(ROOM_SIZE, 0.03, 0, wallFace)
  return group
}

function createRugLayer(width: number, depth: number, radius: number, color: string, y: number) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 1 })
  const rug = new THREE.Mesh(new THREE.ShapeGeometry(createRoundedRectangle(width, depth, radius)), material)
  rug.rotation.x = -Math.PI / 2
  rug.position.set(0, y, 0.25)
  rug.receiveShadow = true
  return rug
}

function createRug() {
  const group = new THREE.Group()
  group.add(createRugLayer(4.9, 3.5, 0.28, '#a9a199', 0.011))
  group.add(createRugLayer(4.62, 3.22, 0.22, '#c9c3b9', 0.013))
  return group
}

// The large framed print on the left wall.
function createWallArt() {
  const group = new THREE.Group()
  const wall = -ROOM_HALF

  const frameMaterial = new THREE.MeshStandardMaterial({ color: '#3f3a33', roughness: 0.62 })
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.12, 0.07), frameMaterial)
  frame.position.set(wall + 0.045, 1.75, -0.5)
  frame.rotation.y = Math.PI / 2
  frame.castShadow = true
  group.add(frame)

  const artMaterial = new THREE.MeshStandardMaterial({ map: createArtTexture(), roughness: 0.9 })
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.96), artMaterial)
  art.position.set(wall + 0.085, 1.75, -0.5)
  art.rotation.y = Math.PI / 2
  group.add(art)
  return group
}

// The sofa faces +X, so the TV belongs centered on the opposite right wall.
function createTelevision() {
  const group = new THREE.Group()

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.96, 0.07),
    new THREE.MeshStandardMaterial({ color: '#242321', roughness: 0.42, metalness: 0.12 }),
  )
  frame.castShadow = true
  group.add(frame)

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 0.86),
    new THREE.MeshStandardMaterial({ color: '#101315', roughness: 0.28, metalness: 0.08 }),
  )
  screen.position.z = 0.036
  group.add(screen)

  const standbyLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#684538' }),
  )
  standbyLight.position.set(0.68, -0.445, 0.04)
  group.add(standbyLight)

  group.position.set(ROOM_HALF - 0.12, 1.55, 0)
  group.rotation.y = -Math.PI / 2
  return group
}

// Low wooden cabinet under the television, with two doors and handles.
function createSideboard() {
  const group = new THREE.Group()
  const wood = new THREE.MeshStandardMaterial({ color: '#76573c', roughness: 0.68 })

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.48), wood)
  top.position.y = 0.66
  top.castShadow = true
  group.add(top)

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.42, 0.42), wood)
  body.position.set(0, 0.41, 0)
  body.castShadow = true
  group.add(body)

  const doorMaterial = new THREE.MeshStandardMaterial({ color: '#846344', roughness: 0.72 })
  for (const x of [-0.42, 0.42]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 0.025), doorMaterial)
    door.position.set(x, 0.41, 0.222)
    group.add(door)

    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.018, 0.018),
      new THREE.MeshStandardMaterial({ color: '#b59a72', metalness: 0.65, roughness: 0.38 }),
    )
    handle.position.set(x, 0.42, 0.245)
    group.add(handle)
  }

  const legMaterial = new THREE.MeshStandardMaterial({ color: '#3e3329', roughness: 0.55, metalness: 0.12 })
  for (const x of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.045), legMaterial)
    leg.position.set(x, 0.08, 0.13)
    group.add(leg)
  }

  group.rotation.y = -Math.PI / 2
  group.position.set(ROOM_HALF - 0.3, 0, 0)
  return group
}

// A window on the back wall with warm daylight, soft curtains and a rod.
function createWindow(trimMaterial: THREE.Material) {
  const group = new THREE.Group()
  const wall = -ROOM_HALF

  const paneMaterial = new THREE.MeshStandardMaterial({
    color: '#f2f2ed', emissive: '#e8eceb', emissiveIntensity: 0.35, roughness: 0.65,
  })
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), paneMaterial)
  pane.position.set(2.75, 1.55, wall + 0.01)
  group.add(pane)

  const frame = new THREE.Group()
  const addBar = (width: number, height: number, x: number, y: number, z: number, depth = 0.07) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), trimMaterial)
    bar.position.set(x, y, z)
    frame.add(bar)
  }
  addBar(1.54, 0.06, 2.75, 2.33, wall + 0.045)
  addBar(1.54, 0.06, 2.75, 0.77, wall + 0.045)
  addBar(0.06, 1.62, 2.01, 1.55, wall + 0.045)
  addBar(0.06, 1.62, 3.49, 1.55, wall + 0.045)
  addBar(0.035, 1.5, 2.75, 1.55, wall + 0.04, 0.06)
  addBar(1.4, 0.035, 2.75, 1.55, wall + 0.04, 0.06)
  addBar(1.6, 0.06, 2.75, 0.74, wall + 0.09, 0.18)
  group.add(frame)

  const curtainMaterial = new THREE.MeshStandardMaterial({
    color: '#d8d0c5', roughness: 0.96, metalness: 0, side: THREE.DoubleSide,
  })
  const addCurtain = (x: number) => {
    const geometry = new THREE.PlaneGeometry(0.4, 2.15, 12, 1)
    const position = geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      const across = (position.getX(i) + 0.2) / 0.4
      position.setZ(i, Math.sin(across * Math.PI * 4) * 0.024)
    }
    geometry.computeVertexNormals()
    const curtain = new THREE.Mesh(geometry, curtainMaterial)
    curtain.position.set(x, 1.22, wall + 0.09)
    curtain.castShadow = true
    group.add(curtain)
  }
  addCurtain(1.83)
  addCurtain(3.67)

  const rodMaterial = new THREE.MeshStandardMaterial({ color: '#4c4a45', roughness: 0.5, metalness: 0.45 })
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.4, 12), rodMaterial)
  rod.rotation.z = Math.PI / 2
  rod.position.set(2.75, 2.33, wall + 0.12)
  group.add(rod)
  return group
}

// Potted plant in the back-left corner.
function createPlant() {
  const group = new THREE.Group()
  const corner = -ROOM_HALF + 0.21

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.15, 0.32, 20),
    new THREE.MeshStandardMaterial({ color: '#a66a4a', roughness: 0.92 }),
  )
  pot.position.y = 0.16
  pot.castShadow = true
  group.add(pot)

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: '#3f3228', roughness: 1 }),
  )
  soil.position.y = 0.31
  group.add(soil)

  const leafMaterial = new THREE.MeshStandardMaterial({ color: '#5f6a40', roughness: 0.9 })
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const leafHeight = 0.42 + (i % 3) * 0.1
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, leafHeight, 5), leafMaterial)
    leaf.position.set(Math.cos(angle) * 0.1, 0.32 + leafHeight / 2, Math.sin(angle) * 0.1)
    leaf.rotation.z = Math.cos(angle) * 0.2
    leaf.rotation.x = Math.sin(angle) * 0.2
    leaf.castShadow = true
    group.add(leaf)
  }

  group.position.set(corner, 0, corner)
  return group
}

// A sculptural floor vase with dried branches in the front-left corner.
function createFloorVase() {
  const group = new THREE.Group()
  const corner = ROOM_HALF - 0.21

  const vaseOutline = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.18, 0.01),
    new THREE.Vector2(0.23, 0.1),
    new THREE.Vector2(0.21, 0.28),
    new THREE.Vector2(0.13, 0.48),
    new THREE.Vector2(0.11, 0.58),
    new THREE.Vector2(0.14, 0.66),
    new THREE.Vector2(0.16, 0.7),
  ]
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(vaseOutline, 32),
    new THREE.MeshStandardMaterial({ color: '#45423d', roughness: 0.82, metalness: 0.05 }),
  )
  vase.castShadow = true
  group.add(vase)

  const branchMaterial = new THREE.MeshStandardMaterial({ color: '#6b5542', roughness: 0.9 })
  const branches = [
    [[0, 0.66, 0], [0.08, 0.95, 0.02], [-0.1, 1.2, 0.05], [0.12, 1.5, 0]],
    [[0.03, 0.66, 0.03], [0.2, 0.9, 0], [0.05, 1.15, -0.08], [0.18, 1.35, -0.12]],
    [[-0.02, 0.66, 0.02], [-0.18, 0.9, 0.05], [0.02, 1.1, 0.12], [-0.08, 1.3, 0.18]],
  ]
  for (const points of branches) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
    const branch = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.009, 5, false), branchMaterial)
    branch.castShadow = true
    group.add(branch)
  }

  group.position.set(-corner, 0, corner)
  group.scale.setScalar(0.85)
  return group
}

// Bookcase with a few books and a small plant, against the front wall.
function createBookcase() {
  const group = new THREE.Group()
  group.rotation.y = Math.PI

  const wood = new THREE.MeshStandardMaterial({ color: '#76573c', roughness: 0.74 })
  const sideGeometry = new THREE.BoxGeometry(0.1, 2.12, 0.34)
  for (const x of [-0.69, 0.69]) {
    const side = new THREE.Mesh(sideGeometry, wood)
    side.position.set(x, 1.06, 0)
    side.castShadow = true
    group.add(side)
  }

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.12, 0.055), wood)
  back.position.set(0, 1.06, -0.14)
  group.add(back)

  const shelfMaterial = new THREE.MeshStandardMaterial({ color: '#987451', roughness: 0.66 })
  for (const y of [0.08, 0.62, 1.16, 1.7, 2.08]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.07, 0.38), shelfMaterial)
    shelf.position.set(0, y, 0)
    shelf.castShadow = true
    group.add(shelf)
  }

  const bookColors = ['#7a4b3b', '#d2bd9c', '#59634d', '#a16b4b', '#dbd0bc']
  const books = [
    { x: -0.48, y: 0.4, width: 0.11, height: 0.36, color: 0 },
    { x: -0.35, y: 0.38, width: 0.13, height: 0.32, color: 1 },
    { x: -0.2, y: 0.42, width: 0.12, height: 0.4, color: 2 },
    { x: 0.28, y: 0.92, width: 0.12, height: 0.42, color: 3 },
    { x: 0.42, y: 0.9, width: 0.13, height: 0.38, color: 4 },
    { x: -0.45, y: 1.45, width: 0.13, height: 0.38, color: 4 },
    { x: -0.3, y: 1.43, width: 0.12, height: 0.34, color: 0 },
  ]
  for (const { x, y, width, height, color } of books) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.22),
      new THREE.MeshStandardMaterial({ color: bookColors[color], roughness: 0.9 }),
    )
    book.position.set(x, y, 0.01)
    group.add(book)
  }

  const smallPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: '#b88463', roughness: 0.86 }),
  )
  smallPot.position.set(0.38, 1.84, 0.03)
  group.add(smallPot)

  const smallPlant = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 8),
    new THREE.MeshStandardMaterial({ color: '#69714e', roughness: 0.92 }),
  )
  smallPlant.scale.set(1, 0.8, 0.8)
  smallPlant.position.set(0.38, 2.03, 0.03)
  group.add(smallPlant)

  group.position.set(0, 0, ROOM_HALF - 0.22)
  return group
}

// Extra framed prints fill the remaining stretches of the left wall.
function createWallPrints() {
  const group = new THREE.Group()
  const wall = -ROOM_HALF
  const frameMaterial = new THREE.MeshStandardMaterial({ color: '#5a4b3e', roughness: 0.65 })
  const printMaterial = new THREE.MeshStandardMaterial({ color: '#e5ddd0', roughness: 0.94 })

  for (const z of [-3, 2.2]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.065), frameMaterial)
    frame.position.set(wall + 0.045, 2.35, z)
    frame.rotation.y = Math.PI / 2
    frame.castShadow = true
    group.add(frame)

    const print = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.06), printMaterial)
    print.position.set(wall + 0.085, 2.35, z)
    print.rotation.y = Math.PI / 2
    group.add(print)

    const motif = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 12),
      new THREE.MeshStandardMaterial({ color: z < 0 ? '#75806b' : '#bc8b6a', roughness: 0.88 }),
    )
    motif.scale.set(1, 1.25, 0.08)
    motif.position.set(wall + 0.14, 2.35, z)
    group.add(motif)
  }
  return group
}

// ---------------------------------------------------------------------------
// Viewer
// ---------------------------------------------------------------------------

const CAMERA_FOV = 50
const CAMERA_NEAR = 0.1
const CAMERA_FAR = 100
const CAMERA_START = new THREE.Vector3(3.4, 1.8, 4.2)
const CAMERA_TARGET = new THREE.Vector3(0, 0.55, 0)
const CAMERA_MIN_DISTANCE = 3
const CAMERA_MAX_DISTANCE = 4.8
const CAMERA_MIN_POLAR_ANGLE = 0.95
const CAMERA_MAX_POLAR_ANGLE = Math.PI / 2 - 0.04
const AUTO_ROTATE_SPEED = 0.9
const DAMPING_FACTOR = 0.06
const MAX_PIXEL_RATIO = 2
const TONE_MAPPING_EXPOSURE = 0.92
const ENVIRONMENT_INTENSITY = 0.5
const COMPACT_SHADOW_MAP_SIZE = 1024
const DESKTOP_SHADOW_MAP_SIZE = 2048

type ViewerStatus = 'loading' | 'ready' | 'error'

interface Viewer3DProps {
  modelUrl: string
  color: string
  autoRotate: boolean
  resetSignal: number
  label: string
  loadingLabel: string
  errorTitle: string
  errorMessage: string
}

function Viewer3D({ modelUrl, color, autoRotate, resetSignal, label, loadingLabel, errorTitle, errorMessage }: Viewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const modelRef = useRef<THREE.Group | null>(null)
  const latestColorRef = useRef(color)
  const [status, setStatus] = useState<ViewerStatus>('loading')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = createRenderer(container)
    } catch {
      setStatus('error')
      return
    }

    const scene = new THREE.Scene()
    const camera = createCamera()
    const controls = createOrbitControls(camera, renderer.domElement)
    const environmentTexture = setupEnvironment(renderer, scene)
    addLights(scene)

    const room = buildLivingRoom()
    scene.add(room)

    const shadowBlob = createShadowBlob()
    scene.add(shadowBlob.mesh)

    sceneRef.current = scene
    cameraRef.current = camera
    controlsRef.current = controls

    const resize = () => resizeRenderer(renderer, camera, container)
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(container)

    let animationFrame = 0
    const animate = () => {
      animationFrame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animationFrame)
      observer.disconnect()
      controls.dispose()
      environmentTexture.dispose()
      disposeObject3D(room)
      shadowBlob.mesh.geometry.dispose()
      shadowBlob.material.dispose()
      shadowBlob.texture.dispose()
      if (modelRef.current) removeSofaModel(scene, modelRef.current)
      renderer.dispose()
      renderer.domElement.remove()
      sceneRef.current = null
      cameraRef.current = null
      controlsRef.current = null
      modelRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!controlsRef.current) return
    controlsRef.current.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    if (!resetSignal || !controlsRef.current) return
    controlsRef.current.reset()
    controlsRef.current.update()
  }, [resetSignal])

  useEffect(() => {
    latestColorRef.current = color
    if (modelRef.current) recolorFabric(modelRef.current, color)
  }, [color])

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    let cancelled = false
    setStatus('loading')

    loadSofaModel(modelUrl)
      .then((prepared) => {
        if (cancelled || !sceneRef.current) return

        const model = prepared.clone(true)
        enableMeshShadows(model)
        cloneFabricMaterials(model, latestColorRef.current)

        if (modelRef.current) removeSofaModel(sceneRef.current, modelRef.current)
        modelRef.current = model
        sceneRef.current.add(model)

        if (cameraRef.current && controlsRef.current) frameCameraOnModel(model, cameraRef.current, controlsRef.current)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [modelUrl])

  return (
    <div className="relative h-full w-full" aria-busy={status === 'loading'}>
      <div ref={containerRef} className="absolute inset-0" />
      <p className="sr-only">{label}</p>

      {status === 'loading' && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span role="status" className="animate-pulse bg-paper/90 px-4 py-2 text-[14px] font-bold backdrop-blur-sm">
            {loadingLabel}
          </span>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 grid place-items-center p-5">
          <div className="max-w-sm bg-paper px-6 py-5 text-center">
            <p className="heading text-[1.7rem] leading-tight">{errorTitle}</p>
            <p className="mt-2 text-[14px] leading-snug text-ink-soft">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function createRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = TONE_MAPPING_EXPOSURE
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  Object.assign(renderer.domElement.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    touchAction: 'none',
  })
  container.appendChild(renderer.domElement)
  return renderer
}

function createCamera() {
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, CAMERA_NEAR, CAMERA_FAR)
  camera.position.copy(CAMERA_START)
  return camera
}

function createOrbitControls(camera: THREE.PerspectiveCamera, domElement: HTMLElement) {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.dampingFactor = DAMPING_FACTOR
  controls.enablePan = false
  controls.autoRotateSpeed = AUTO_ROTATE_SPEED
  controls.minDistance = CAMERA_MIN_DISTANCE
  controls.maxDistance = CAMERA_MAX_DISTANCE
  controls.minPolarAngle = CAMERA_MIN_POLAR_ANGLE
  controls.maxPolarAngle = CAMERA_MAX_POLAR_ANGLE
  controls.target.copy(CAMERA_TARGET)
  controls.update()
  controls.saveState()
  return controls
}

function setupEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer)
  const roomEnvironment = new RoomEnvironment()
  const environmentTarget = pmremGenerator.fromScene(roomEnvironment, 0.04)
  scene.environment = environmentTarget.texture
  scene.environmentIntensity = ENVIRONMENT_INTENSITY
  roomEnvironment.dispose()
  pmremGenerator.dispose()
  return environmentTarget.texture
}

function addLights(scene: THREE.Scene) {
  const hemisphereLight = new THREE.HemisphereLight(0xf4f1ea, 0xb3aca2, 0.6)
  scene.add(hemisphereLight)

  const keyLight = new THREE.DirectionalLight(0xfff6ec, 1.6)
  keyLight.position.set(4.4, 5.6, 4.2)
  keyLight.castShadow = true
  const shadowMapSize = isCompactViewport() ? COMPACT_SHADOW_MAP_SIZE : DESKTOP_SHADOW_MAP_SIZE
  keyLight.shadow.mapSize.set(shadowMapSize, shadowMapSize)
  keyLight.shadow.camera.left = -5
  keyLight.shadow.camera.right = 5
  keyLight.shadow.camera.top = 5
  keyLight.shadow.camera.bottom = -5
  keyLight.shadow.bias = -0.0004
  keyLight.shadow.normalBias = 0.02
  keyLight.shadow.radius = 4
  scene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xdfe6ea, 0.35)
  rimLight.position.set(-4, 3.5, -3)
  scene.add(rimLight)
}

function createShadowBlob() {
  const texture = createShadowTexture()
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.38, depthWrite: false })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.022
  return { mesh, material, texture }
}

function resizeRenderer(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, container: HTMLElement) {
  const width = container.clientWidth
  const height = container.clientHeight
  if (!width || !height) return
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}

// Geometry is shared with the cached model; only the cloned fabric materials are disposed.
function removeSofaModel(scene: THREE.Scene, model: THREE.Group) {
  scene.remove(model)
  forEachMaterial(model, (material) => {
    if (material.userData.tinted) material.dispose()
    return true
  })
}
