// The phone and the rubber stamp, built from simple shapes so there are no model files to licence.
import * as T from "three"

export const PHONE = { width: 2.3, height: 4.818, depth: 0.258, screenWidth: 2.149, screenHeight: 4.668 }

function mesh(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const m = new T.Mesh(geometry, material)
  m.position.set(...position)
  m.rotation.set(...rotation)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

function rounded(width, height, radius) {
  const x = width / 2
  const y = height / 2
  const shape = new T.Shape()
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y)
  shape.quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius)
  shape.quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y)
  shape.quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius)
  shape.quadraticCurveTo(-x, -y, -x + radius, -y)
  return shape
}

// A flat rounded face whose texture covers it edge to edge.
function face(width, height, radius) {
  const geometry = new T.ShapeGeometry(rounded(width, height, radius), 12)
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5)
  return geometry
}

// A slab with rounded corners in the XY plane and softened edges, centred on Z.
function slab(width, height, radius, depth, bevel) {
  const geometry = new T.ExtrudeGeometry(rounded(width - bevel * 2, height - bevel * 2, radius - bevel), {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24
  })
  geometry.translate(0, 0, -(depth - bevel * 2) / 2)
  return geometry
}

// A soft diagonal reflection, so the screen reads as glass.
function sheen() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const c = canvas.getContext("2d")
  const light = c.createLinearGradient(0, 0, 256, 140)
  light.addColorStop(0.3, "rgba(255,255,255,0)")
  light.addColorStop(0.46, "rgba(255,255,255,0.13)")
  light.addColorStop(0.62, "rgba(255,255,255,0)")
  c.fillStyle = light
  c.fillRect(0, 0, 256, 256)
  return new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false, toneMapped: false })
}

// Modelled on the iPhone 18 Pro Max in its Glacier finish, to Apple's published
// proportions (163.4 x 78 x 8.75 mm, 1320 x 2868 screen). No Apple logo.
export function makePhone(screenTexture) {
  const g = new T.Group()
  const aluminium = new T.MeshStandardMaterial({ color: 0xa9c1d8, metalness: 0.9, roughness: 0.3 })
  const polished = new T.MeshStandardMaterial({ color: 0xd6e4f2, metalness: 1, roughness: 0.14 })
  const glass = new T.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.06, metalness: 0, clearcoat: 1 })
  const frosted = new T.MeshPhysicalMaterial({ color: 0x9fbad4, roughness: 0.42, metalness: 0.15, clearcoat: 0.6 })
  const lens = new T.MeshPhysicalMaterial({ color: 0x0b1630, roughness: 0.03, metalness: 0.4, clearcoat: 1 })
  const { width, height, depth, screenWidth, screenHeight } = PHONE
  const front = depth / 2
  const back = -depth / 2

  // Unibody frame, a thin polished rim, then the black glass with its even border.
  g.add(
    mesh(slab(width, height, 0.39, depth, 0.07), aluminium),
    mesh(face(width - 0.09, height - 0.09, 0.345), polished, [0, 0, front + 0.001]),
    mesh(face(width - 0.11, height - 0.11, 0.335), glass, [0, 0, front + 0.002]),
    mesh(face(screenWidth, screenHeight, 0.3), new T.MeshBasicMaterial({ map: screenTexture, toneMapped: false }), [0, 0, front + 0.003]),
    mesh(face(0.44, 0.165, 0.082), glass, [0, screenHeight / 2 - 0.15, front + 0.005]),
    mesh(new T.CylinderGeometry(0.038, 0.038, 0.004, 24), lens, [0.13, screenHeight / 2 - 0.15, front + 0.007], [Math.PI / 2, 0, 0]),
    mesh(face(screenWidth, screenHeight, 0.3), sheen(), [0, 0, front + 0.009])
  )

  // Action button and volume on the left; side button and Camera Control on the right.
  const button = (side, y, length, material = aluminium, proud = 0.03) => {
    const geometry = slab(0.11, length, 0.05, proud * 2, 0.012)
    g.add(mesh(geometry, material, [side * width / 2, y, 0], [0, Math.PI / 2, 0]))
  }
  button(-1, 1.45, 0.22)
  button(-1, 0.98, 0.44)
  button(-1, 0.46, 0.44)
  button(1, 0.85, 0.68)
  button(1, -0.78, 0.5, glass, 0.012)

  // The back: a full-width camera plateau over a frosted glass panel.
  const top = height / 2 - 0.78
  g.add(
    mesh(slab(width - 0.1, 1.42, 0.36, 0.13, 0.05), aluminium, [0, top, back - 0.03]),
    mesh(face(width - 0.24, 2.85, 0.24), frosted, [0, -0.76, back - 0.002], [0, Math.PI, 0])
  )
  const disc = (radius, thickness, material, x, y, z) =>
    g.add(mesh(new T.CylinderGeometry(radius, radius, thickness, 40), material, [x, y, z], [Math.PI / 2, 0, 0]))
  // Seen from behind, the three lenses sit on the left, flash and scanner on the right.
  const surface = back - 0.095
  for (const [x, y] of [[0.68, top + 0.31], [0.68, top - 0.31], [0.12, top]]) {
    disc(0.29, 0.09, polished, x, y, surface - 0.03)
    disc(0.235, 0.1, glass, x, y, surface - 0.035)
    disc(0.11, 0.104, lens, x, y, surface - 0.037)
  }
  disc(0.1, 0.02, frosted, -0.72, top + 0.3, surface)
  disc(0.1, 0.02, glass, -0.72, top - 0.3, surface)
  return g
}

export function makeStamp() {
  const g = new T.Group()
  const wood = new T.MeshStandardMaterial({ color: 0x5a3218, roughness: 0.34 })
  const rubber = new T.MeshStandardMaterial({ color: 0x14161b, roughness: 0.8 })
  const steel = new T.MeshStandardMaterial({ color: 0xc9ced8, metalness: 1, roughness: 0.22 })
  const profile = [[0, 0.3], [0.34, 0.3], [0.34, 0.4], [0.16, 0.55], [0.13, 0.85], [0.2, 1.05], [0.33, 1.28], [0.31, 1.45], [0.18, 1.56], [0, 1.58]]
  // The handle stands along +Z, out of the paper.
  g.add(
    mesh(new T.BoxGeometry(1.75, 0.8, 0.14), rubber, [0, 0, 0.07]),
    mesh(new T.BoxGeometry(1.85, 0.9, 0.2), wood, [0, 0, 0.24]),
    mesh(new T.LatheGeometry(profile.map((p) => new T.Vector2(...p)), 40), wood, [0, 0, 0], [Math.PI / 2, 0, 0]),
    mesh(new T.CylinderGeometry(0.19, 0.19, 0.09, 40), steel, [0, 0, 0.62], [Math.PI / 2, 0, 0])
  )
  return g
}
