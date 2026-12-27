// The phone and the rubber stamp, built from simple shapes so there are no model files to licence.
import * as T from "three"

export const PHONE = { width: 2.3, height: 4.75, depth: 0.22, screenWidth: 2.14, screenHeight: 4.59 }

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

export function makePhone(screenTexture) {
  const g = new T.Group()
  const titanium = new T.MeshStandardMaterial({ color: 0xaab2c0, metalness: 1, roughness: 0.26 })
  const glass = new T.MeshPhysicalMaterial({ color: 0x07090d, roughness: 0.08, metalness: 0, clearcoat: 1 })
  const { width, height, depth, screenWidth, screenHeight } = PHONE
  const bevel = 0.045

  const body = new T.ExtrudeGeometry(rounded(width - bevel * 2, height - bevel * 2, 0.34), {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16
  })
  body.translate(0, 0, -(depth - bevel * 2) / 2)
  const front = depth / 2

  g.add(
    mesh(body, titanium),
    mesh(face(width - 0.07, height - 0.07, 0.34), glass, [0, 0, front + 0.001]),
    mesh(face(screenWidth, screenHeight, 0.29), new T.MeshBasicMaterial({ map: screenTexture, toneMapped: false }), [0, 0, front + 0.002]),
    mesh(face(0.62, 0.18, 0.09), glass, [0, screenHeight / 2 - 0.17, front + 0.004]),
    mesh(new T.BoxGeometry(0.05, 0.62, 0.09), titanium, [width / 2 + 0.01, 0.72, 0]),
    mesh(new T.BoxGeometry(0.05, 0.42, 0.09), titanium, [-width / 2 - 0.01, 1.05, 0]),
    mesh(new T.BoxGeometry(0.05, 0.42, 0.09), titanium, [-width / 2 - 0.01, 0.52, 0])
  )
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
