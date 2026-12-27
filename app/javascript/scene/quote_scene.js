// One scene tells the story. Progress runs from 0 to 3:
//   0 the parts   1 the quote   2 accepted   3 the invoice
import * as T from "three"
import { makeParts, makeStamp } from "scene/parts"
import { PAGE, drawQuote, drawInvoice } from "scene/documents"

const W = 3.2
const H = 4.2
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t) }
const between = (p, from, to) => ease((p - from) / (to - from))
const mix = T.MathUtils.lerp

// Where the parts sit while they are still a job to be done.
const CLUSTER = [
  { at: [-0.55, 0.62, 0.1], turn: [0.1, -0.35, 0], size: 1.25 },
  { at: [0.8, 0.72, -0.5], turn: [0.2, 0.3, -0.25], size: 1.05 },
  { at: [0.55, -0.72, 0.35], turn: [0.35, -0.3, 0.1], size: 1.15 },
  { at: [-0.78, -0.8, -0.15], turn: [0.15, 0.4, 0.2], size: 0.95 }
]

function page(draw) {
  const canvas = document.createElement("canvas")
  canvas.width = PAGE.width
  canvas.height = PAGE.height
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  let drawn
  return {
    texture,
    update(...state) {
      const key = state.join()
      if (key === drawn) return
      drawn = key
      draw(canvas.getContext("2d"), ...state)
      texture.needsUpdate = true
    }
  }
}

// `framing` is "story" for the landing page, where text shares the screen, or "centre".
export async function createScene(canvas, data, { framing = "story" } = {}) {
  await Promise.all([
    document.fonts.load('800 40px "Bricolage Grotesque"'),
    document.fonts.load('400 30px "IBM Plex Sans"'),
    document.fonts.load('600 30px "IBM Plex Sans"')
  ])

  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap

  const scene = new T.Scene()
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture
  pmrem.dispose()

  const sun = new T.DirectionalLight(0xffffff, 1.6)
  sun.position.set(-3, 4, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 })
  sun.shadow.radius = 4
  scene.add(sun)

  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100)

  // The white quote, with a layer above it that only catches shadows.
  const quotePage = page((c, landed, stamped) => drawQuote(c, data, landed, stamped))
  const quote = new T.Group()
  const sheet = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: quotePage.texture, toneMapped: false }))
  const shade = new T.Mesh(new T.PlaneGeometry(W, H), new T.ShadowMaterial({ opacity: 0.14 }))
  shade.position.z = 0.004
  shade.receiveShadow = true
  quote.add(sheet, shade)
  scene.add(quote)

  // The yellow copy bends, so it has enough rows to curl smoothly.
  const invoicePage = page((c, paid) => drawInvoice(c, data, paid))
  const bend = new T.PlaneGeometry(W, H, 1, 80)
  const flat = Float32Array.from(bend.attributes.position.array)
  const copy = new T.Group()
  copy.add(
    new T.Mesh(bend, new T.MeshBasicMaterial({ map: invoicePage.texture, toneMapped: false })),
    new T.Mesh(bend, new T.MeshBasicMaterial({ color: 0xf2cf55, side: T.BackSide, toneMapped: false }))
  )
  copy.children[1].position.z = -0.002
  scene.add(copy)

  function curl(amount) {
    const radius = 0.3
    const start = -H / 2 + amount
    const position = bend.attributes.position
    for (let i = 0; i < position.count; i++) {
      const y = flat[i * 3 + 1]
      const past = start - y
      if (past <= 0 || amount === 0) {
        position.setXYZ(i, flat[i * 3], y, 0)
      } else {
        const angle = Math.min(past / radius, Math.PI * 0.9)
        position.setXYZ(i, flat[i * 3], start - radius * Math.sin(angle), radius * (1 - Math.cos(angle)))
      }
    }
    position.needsUpdate = true
  }

  const parts = makeParts().slice(0, Math.max(1, data.lines.length))
  parts.forEach((part) => scene.add(part))
  const stamp = makeStamp()
  quote.add(stamp)

  let progress = 0
  let spin = 0
  let sway = 0
  let width = 1
  let height = 1

  // Keeps the subject in the part of the screen the text leaves free.
  function frame(p) {
    const wide = width / height > 1.05
    const later = between(p, 0, 0.8)
    let cx = 0.5, cy = 0.5, fw = 0.92, fh = 0.92
    let boxW = mix(3.2, 3.5, later), boxH = mix(3, 4.5, later)

    if (framing === "story" && wide) {
      cx = 0.71; fw = 0.48; fh = 0.8
    } else if (framing === "story") {
      cy = mix(0.75, 0.33, later); fh = mix(0.42, 0.55, later); fw = 0.92
    }
    // Room for the copy as it comes out below the quote.
    const out = between(p, 2, 3)
    boxH += out * (framing === "centre" ? 1.4 : 0.6)
    cy -= out * (framing === "centre" ? 0.08 : 0.03)

    const tan = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const distance = Math.max(boxH / (2 * tan * fh), boxW / (2 * tan * camera.aspect * fw))
    camera.position.set(0, 0, distance)
    camera.setViewOffset(width, height, (0.5 - cx) * width, (0.5 - cy) * height, width, height)
  }

  function render() {
    const p = progress
    const toPaper = between(p, 0.05, 0.95)
    const tilt = between(p, 1.05, 1.45) - between(p, 1.9, 2.3)
    const peel = between(p, 2.05, 2.85)

    quote.position.set(peel * -0.5, mix(-9, 0, between(p, 0, 0.7)) + peel * 0.75, peel * -1.1)
    quote.rotation.set(tilt * -0.82, 0, tilt * -0.05 + peel * 0.09)
    quote.updateMatrixWorld()

    // The copy waits under the quote, then slides out, curls and comes forward.
    const out = Math.sin(clamp(peel) * Math.PI)
    copy.visible = p > 0.9
    copy.position.copy(quote.position)
    copy.rotation.copy(quote.rotation)
    copy.translateZ(-0.03)
    copy.position.x += peel * 0.75
    copy.position.y += peel * -1.25 - out * 0.35
    copy.position.z += peel * 1.35
    copy.rotation.z += peel * -0.17
    curl(out * 1.5 + peel * 0.22)

    let landed = 0
    parts.forEach((part, index) => {
      const { at, turn, size } = CLUSTER[index]
      const t = ease((toPaper - index * 0.09) / 0.73)
      if (t > 0.92) landed = index + 1
      const row = PAGE.firstRow + index * PAGE.rowGap
      const slot = quote.localToWorld(new T.Vector3((140 / PAGE.width - 0.5) * W, (0.5 - row / PAGE.height) * H, 0.12))
      const turned = new T.Vector3(...at).applyAxisAngle(new T.Vector3(0, 1, 0), spin + sway * 0.25)

      part.position.lerpVectors(turned, slot, t)
      part.position.z += Math.sin(t * Math.PI) * 0.9
      part.rotation.set(
        mix(turn[0], quote.rotation.x + 0.25, t),
        mix(turn[1] + spin + sway * 0.4, -0.25, t),
        mix(turn[2], quote.rotation.z, t))
      part.scale.setScalar(mix(size, 0.27, t))
    })

    // The stamp comes down, strikes, and lifts away.
    const [sx, sy] = PAGE.stamp
    const down = between(p, 1.15, 1.55)
    const up = between(p, 1.62, 1.95)
    stamp.visible = p > 1.1 && p < 1.98
    stamp.position.set((sx / PAGE.width - 0.5) * W, (0.5 - sy / PAGE.height) * H + up * 0.8, mix(3.4, 0.02, down * down) + up * 3.4)
    stamp.rotation.set(0, 0, -0.12 + (1 - down) * 0.5)

    quotePage.update(landed, p >= 1.56)
    invoicePage.update(Boolean(data.paid) && p > 2.9)
    frame(p)
    renderer.render(scene, camera)
  }

  function resize() {
    const box = canvas.getBoundingClientRect()
    width = Math.max(1, Math.round(box.width))
    height = Math.max(1, Math.round(box.height))
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    render()
  }

  resize()

  return {
    resize,
    render,
    set(next, turned = spin, swaying = 0) {
      progress = next
      spin = turned
      sway = swaying
      render()
    },
    dispose() {
      scene.traverse((object) => {
        object.geometry?.dispose()
        object.material?.map?.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
    }
  }
}
