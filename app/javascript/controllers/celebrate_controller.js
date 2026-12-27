import { Controller } from "@hotwired/stimulus"

// Plays the stamp and the yellow copy once, when a customer has just accepted.
export default class extends Controller {
  static targets = ["canvas"]
  static values = { data: Object }

  async connect() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    this.gone = false
    this.element.hidden = false

    try {
      const { createScene } = await import("scene/quote_scene")
      this.scene = await createScene(this.canvasTarget, this.dataValue, { framing: "centre" })
    } catch (error) {
      console.warn("3D scene unavailable", error)
      this.element.hidden = true
      return
    }
    if (this.gone) return this.scene.dispose()

    const began = performance.now()
    const tick = (now) => {
      const seconds = (now - began) / 1000
      // Stamp for two seconds, pause, then pull out the copy.
      const progress = seconds < 2.2 ? 1 + seconds / 2.2 : Math.min(3, 2 + Math.max(0, seconds - 2.6) / 1.8)
      this.scene.set(progress)
      if (progress < 3) this.frame = requestAnimationFrame(tick)
      else this.element.dataset.sceneState = "done"
    }
    this.frame = requestAnimationFrame(tick)
  }

  disconnect() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    this.scene?.dispose()
  }
}
