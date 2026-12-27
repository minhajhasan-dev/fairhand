// Renders the still pictures of the 3D scene, shown before it loads and when motion is reduced.
// With the app running:  npm i --no-save puppeteer-core && node tools/render-stills.mjs http://localhost:3000
import { createRequire } from "node:module"
import { writeFileSync } from "node:fs"

const require = createRequire(process.env.PUPPETEER_FROM || import.meta.url)
const puppeteer = require("puppeteer-core")
const base = process.argv[2] || "http://localhost:3000"
const out = new URL("../app/assets/images/scene/", import.meta.url)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true, args: ["--enable-unsafe-swiftshader", "--use-angle=metal"]
})
const page = await browser.newPage()
await page.goto(base, { waitUntil: "networkidle0" })

const shots = [
  ["first-wide", 1440, 900, 1, 0, "story"],
  ["first-tall", 390, 844, 2, 0, "story"],
  ["step-1", 450, 450, 2, 0, "centre"],
  ["step-2", 450, 450, 2, 1, "centre"],
  ["step-3", 450, 450, 2, 2, "centre"],
  ["step-4", 450, 450, 2, 3, "centre"]
]

for (const [name, width, height, ratio, progress, framing] of shots) {
  await page.setViewport({ width, height, deviceScaleFactor: ratio })
  const url = await page.evaluate(async (width, height, progress, framing) => {
    const { createScene, measure } = await import("scene/quote_scene")
    const data = JSON.parse(document.querySelector("[data-controller=story]").dataset.storyDataValue)
    const canvas = document.createElement("canvas")
    canvas.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px`
    document.body.append(canvas)
    // The tall picture leaves the same room for the headline as the live scene.
    const safe = measure([...document.querySelectorAll(".chapter")])
    const scene = await createScene(canvas, data, { framing, safe })
    scene.set(progress)
    const url = canvas.toDataURL("image/webp", 0.86)
    scene.dispose()
    canvas.remove()
    return url
  }, width, height, progress, framing)
  writeFileSync(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64"))
  console.log(name)
}
browser.process().kill("SIGKILL")
process.exit(0)
