// One scene tells the story. Progress runs from 0 to 3:
//   0 the phone   1 the quote   2 accepted   3 the invoice
import * as T from "three"
import { PHONE, makePhone, makeStamp } from "scene/objects"
import { PAGE, SCREEN, drawScreen, drawQuote, drawInvoice } from "scene/documents"

const W = 3.2
const H = 4.2
const DISTANCE = 13
const clamp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t) }
const between = (p, from, to) => ease((p - from) / (to - from))
const mix = T.MathUtils.lerp

function page(draw, size = PAGE) {
  const canvas = document.createElement("canvas")
  canvas.width = size.width
  canvas.height = size.height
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

// The room the landing page's text takes on a narrow screen, in CSS pixels.
export function measure(chapters) {
  const [first, ...rest] = chapters
  const card = (chapter) => chapter.querySelector(":scope > div")
  return {
    intro: card(first).getBoundingClientRect().bottom - first.getBoundingClientRect().top,
    cards: Math.max(...rest.map((chapter) => card(chapter).offsetHeight)) + 12
  }
}

// `framing` is "story" for the landing page, where text shares the screen, "centre",
// or "poster" for the still phone shown while the landing page loads.
export async function createScene(canvas, data, { framing = "story", safe = { intro: 0, cards: 0 } } = {}) {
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
  const rim = new T.DirectionalLight(0x8fb4ff, 2.2)
  rim.position.set(5, 1, -2)
  scene.add(rim)

  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100)

  // The white quote, with a layer above it that only catches shadows.
  const quotePage = page((c, stamped) => drawQuote(c, data, stamped))
  const quote = new T.Group()
  const paper = new T.MeshBasicMaterial({ map: quotePage.texture, toneMapped: false, transparent: true })
  const sheet = new T.Mesh(new T.PlaneGeometry(W, H), paper)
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

  const screenPage = page((c) => drawScreen(c, data), SCREEN)
  screenPage.update()
  const phone = makePhone(screenPage.texture)
  scene.add(phone)
  const stamp = makeStamp()
  quote.add(stamp)

  let progress = 0
  let spin = 0
  let sway = 0
  let width = 1
  let height = 1

  // Where the subject goes on a narrow screen: the phone below the headline,
  // then the paper above the card that holds the text.
  function stacked(later) {
    const area = (top, bottom, least) => {
      const from = Math.min(top, bottom - least * height)
      return [(from + bottom) / 2 / height, (bottom - from) / height]
    }
    const [y0, h0] = area(safe.intro + 12, height * 1.08, 0.25)
    const [y1, h1] = area(16, height - safe.cards - 16, 0.4)
    return [mix(y0, y1, later), mix(h0, h1, later)]
  }

  // Keeps the subject in the part of the screen the text leaves free.
  function frame(p) {
    const split = width / height >= 1.05
    const later = between(p, 0, 0.8)
    // Room for the copy as it comes out below the quote.
    const out = between(p, 2, 3)
    let cx = 0.5, cy = 0.5, fw = 0.92, fh = 0.92
    let boxW = mix(3, 3.5, later), boxH = mix(5.1, 4.5, later)

    if (framing === "poster") {
      // The box plus a margin, so the CSS can lay the picture over the same box.
      fw = fh = 1 / 1.15
    } else if (framing === "centre") {
      boxH += out * 1.4
      cy -= out * 0.08
    } else if (split) {
      cx = 0.71; fw = 0.48; fh = mix(0.9, 0.8, later)
      boxH += out * 0.9
      boxW += out * 0.5
    } else {
      [cy, fh] = stacked(later)
      boxH += out * 1.5
      boxW += out * 1.1
    }

    // The camera stays put and the lens changes, so the phone keeps the same
    // perspective on every screen and matches its still picture.
    const tan = Math.max(boxH / fh, boxW / (camera.aspect * fw)) / (2 * DISTANCE)
    camera.fov = 2 * T.MathUtils.radToDeg(Math.atan(tan))
    camera.position.set(0, 0, DISTANCE)
    camera.setViewOffset(width, height, (0.5 - cx) * width, (0.5 - cy) * height, width, height)
  }

  function render() {
    const p = progress
    const lift = between(p, 0.08, 0.85)
    const tilt = between(p, 1.05, 1.45) - between(p, 1.9, 2.3)
    const peel = between(p, 2.05, 2.85)

    // The phone turns to face you, then drops away as the quote lifts off its screen.
    const face = between(p, 0, 0.35)
    const leave = between(p, 0.2, 0.95)
    phone.visible = p < 0.97
    phone.position.set(0, leave * -7.5, leave * -2.5)
    phone.rotation.set(
      mix(0.08, 0, face) - leave * 0.5,
      mix(-0.42, 0, face) + (spin + sway * 0.2) * (1 - face),
      mix(0.07, 0, face))

    const fitted = PHONE.screenWidth / W
    quote.visible = p > 0.08
    paper.opacity = between(p, 0.08, 0.17)
    shade.visible = p > 0.3
    quote.scale.setScalar(mix(fitted, 1, lift))
    quote.position.set(peel * -0.5, peel * 0.75, mix(PHONE.depth / 2 + 0.02, 0, lift) + Math.sin(lift * Math.PI) * 0.8 + peel * -1.1)
    quote.rotation.set(tilt * -0.82, 0, tilt * -0.05 + peel * 0.09)
    quote.updateMatrixWorld()

    // The copy waits under the quote, then slides out, curls and comes forward.
    const out = Math.sin(clamp(peel) * Math.PI)
    copy.visible = p > 2.02
    copy.position.copy(quote.position)
    copy.rotation.copy(quote.rotation)
    copy.translateZ(-0.03)
    copy.position.x += peel * 0.75
    copy.position.y += peel * -1.25 - out * 0.35
    copy.position.z += peel * 1.35
    copy.rotation.z += peel * -0.17
    curl(out * 1.5 + peel * 0.22)

    // The stamp comes down, strikes, and lifts away.
    const [sx, sy] = PAGE.stamp
    const down = between(p, 1.15, 1.55)
    const up = between(p, 1.62, 1.95)
    stamp.visible = p > 1.1 && p < 1.98
    stamp.position.set((sx / PAGE.width - 0.5) * W, (0.5 - sy / PAGE.height) * H + up * 0.8, mix(3.4, 0.02, down * down) + up * 3.4)
    stamp.rotation.set(0, 0, -0.12 + (1 - down) * 0.5)

    quotePage.update(p >= 1.56)
    invoicePage.update(Boolean(data.paid) && p > 2.9)
    frame(p)
    renderer.render(scene, camera)
  }

  function resize(room = safe) {
    safe = room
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
