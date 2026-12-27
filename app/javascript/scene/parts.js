// The four plumbing parts, built from simple shapes so there are no model files to licence.
import * as T from "three"

const metal = (color, roughness) => new T.MeshStandardMaterial({ color, metalness: 1, roughness })
const chrome = metal(0xe9edf2, 0.12)
const copper = metal(0xd9825b, 0.28)
const brass = metal(0xcfa24a, 0.3)
const red = new T.MeshStandardMaterial({ color: 0xc4251a, roughness: 0.35, metalness: 0.2 })

function mesh(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const m = new T.Mesh(geometry, material)
  m.position.set(...position)
  m.rotation.set(...rotation)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

const cylinder = (top, bottom, height, material, position, rotation, sides = 40) =>
  mesh(new T.CylinderGeometry(top, bottom, height, sides), material, position, rotation)

const tube = (points, radius, material, tension = 0.2) =>
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), false, "catmullrom", tension), 80, radius, 24), material)

function tap() {
  const g = new T.Group()
  g.add(
    cylinder(0.24, 0.27, 0.09, chrome, [-0.2, -0.55, 0]),
    cylinder(0.14, 0.16, 0.7, chrome, [-0.2, -0.17, 0]),
    tube([[-0.2, 0.15, 0], [-0.2, 0.5, 0], [0, 0.68, 0], [0.3, 0.6, 0], [0.38, 0.3, 0]], 0.085, chrome, 0.5),
    cylinder(0.11, 0.11, 0.14, chrome, [0.385, 0.24, 0], [0, 0, 0.08]),
    cylinder(0.17, 0.17, 0.14, chrome, [-0.2, 0.2, 0]),
    mesh(new T.CapsuleGeometry(0.055, 0.42, 6, 16), chrome, [-0.42, 0.38, 0], [0, 0, 0.95])
  )
  return g
}

function pipe() {
  const g = new T.Group()
  g.add(
    tube([[-0.7, 0.35, 0], [0, 0.35, 0], [0.26, 0.26, 0], [0.35, 0, 0], [0.35, -0.55, 0]], 0.13, copper),
    cylinder(0.175, 0.175, 0.2, brass, [-0.68, 0.35, 0], [0, 0, Math.PI / 2]),
    cylinder(0.175, 0.175, 0.2, brass, [0.35, -0.53, 0])
  )
  return g
}

function valve() {
  const g = new T.Group()
  const side = [0, 0, Math.PI / 2]
  g.add(
    cylinder(0.17, 0.17, 0.9, brass, [0, -0.2, 0], side),
    mesh(new T.SphereGeometry(0.27, 40, 24), brass, [0, -0.2, 0]),
    cylinder(0.24, 0.24, 0.17, brass, [-0.48, -0.2, 0], side, 6),
    cylinder(0.24, 0.24, 0.17, brass, [0.48, -0.2, 0], side, 6),
    cylinder(0.07, 0.07, 0.4, chrome, [0, 0.14, 0])
  )
  const wheel = new T.Group()
  wheel.add(mesh(new T.TorusGeometry(0.34, 0.065, 20, 56), red), cylinder(0.1, 0.1, 0.1, red, [0, 0, 0], [Math.PI / 2, 0, 0]))
  for (let i = 0; i < 3; i++) wheel.add(mesh(new T.BoxGeometry(0.66, 0.06, 0.05), red, [0, 0, 0], [0, 0, (i * Math.PI) / 3]))
  wheel.position.set(0, 0.38, 0)
  wheel.rotation.x = -Math.PI / 2 + 0.45
  g.add(wheel)
  return g
}

function float() {
  const g = new T.Group()
  g.add(
    mesh(new T.SphereGeometry(0.42, 48, 32), copper, [0.35, -0.1, 0]),
    mesh(new T.TorusGeometry(0.42, 0.012, 12, 64), brass, [0.35, -0.1, 0], [Math.PI / 2, 0, 0]),
    tube([[-0.05, -0.02, 0], [-0.35, 0.2, 0], [-0.62, 0.22, 0]], 0.045, brass),
    cylinder(0.12, 0.12, 0.3, brass, [-0.66, 0.22, 0], [Math.PI / 2, 0, 0]),
    cylinder(0.06, 0.06, 0.45, chrome, [-0.66, 0.42, 0])
  )
  return g
}

export const makeParts = () => [tap(), pipe(), valve(), float()]

export function makeStamp() {
  const g = new T.Group()
  const wood = new T.MeshStandardMaterial({ color: 0x8a4a1f, roughness: 0.38 })
  const rubber = new T.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.8 })
  const profile = [[0, 0.3], [0.34, 0.3], [0.34, 0.4], [0.16, 0.55], [0.13, 0.85], [0.2, 1.05], [0.33, 1.28], [0.31, 1.45], [0.18, 1.56], [0, 1.58]]
  // The handle stands along +Z, out of the paper.
  g.add(
    mesh(new T.BoxGeometry(1.75, 0.8, 0.14), rubber, [0, 0, 0.07]),
    mesh(new T.BoxGeometry(1.85, 0.9, 0.2), wood, [0, 0, 0.24]),
    mesh(new T.LatheGeometry(profile.map((p) => new T.Vector2(...p)), 40), wood, [0, 0, 0], [Math.PI / 2, 0, 0]),
    cylinder(0.19, 0.19, 0.09, brass, [0, 0, 0.62], [Math.PI / 2, 0, 0])
  )
  return g
}
