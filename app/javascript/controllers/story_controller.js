import { Controller } from "@hotwired/stimulus"

// Drives the 3D scene from the scroll position. The page reads fine without it:
// still pictures show first, and stay if motion is reduced or WebGL is missing.
export default class extends Controller {
  static targets = ["canvas"]
  static values = { data: Object }

  connect() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

    this.gone = false
    const start = () => this.start()
    const idle = window.requestIdleCallback || ((work) => setTimeout(work, 200))
    this.begin = () => idle(start, { timeout: 1500 })
    if (document.readyState === "complete") this.begin()
    else addEventListener("load", this.begin, { once: true })
  }

  disconnect() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    removeEventListener("load", this.begin)
    this.listeners?.abort()
    this.observer?.disconnect()
    this.scene?.dispose()
    delete this.element.dataset.sceneState
  }

  async start() {
    try {
      const { createScene } = await import("scene/quote_scene")
      if (this.gone) return
      this.scene = await createScene(this.canvasTarget, this.dataValue)
    } catch (error) {
      // The still picture stays.
      console.warn("3D scene unavailable", error)
      return
    }

    this.shown = this.wanted()
    this.spin = 0
    this.began = performance.now()
    this.visible = true
    this.listeners = new AbortController()
    const { signal } = this.listeners

    addEventListener("scroll", () => this.wake(), { passive: true, signal })
    addEventListener("resize", () => { this.scene.resize(); this.wake() }, { signal })
    this.canvasTarget.addEventListener("pointerdown", (event) => this.grab(event), { signal })
    this.canvasTarget.addEventListener("pointermove", (event) => this.drag(event), { signal })
    addEventListener("pointerup", () => (this.held = null), { signal })
    this.observer = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.wake() })
    this.observer.observe(this.element)

    this.element.dataset.sceneState = "ready"
    this.wake()
  }

  // Each chapter holds still for a moment, with the change between.
  wanted() {
    const raw = Math.min(3, Math.max(0, -this.element.getBoundingClientRect().top / innerHeight))
    const chapter = Math.floor(raw)
    return chapter + Math.min(1, Math.max(0, (raw - chapter - 0.12) / 0.76))
  }

  grab(event) {
    this.held = event.clientX
    this.canvasTarget.setPointerCapture(event.pointerId)
  }

  drag(event) {
    if (this.held == null) return
    this.spin += (event.clientX - this.held) * 0.01
    this.held = event.clientX
    this.wake()
  }

  wake() {
    if (!this.frame && this.visible) this.frame = requestAnimationFrame((now) => this.tick(now))
  }

  tick(now) {
    this.frame = null
    const target = this.wanted()
    this.shown += (target - this.shown) * 0.14
    if (Math.abs(target - this.shown) < 0.002) this.shown = target

    // A short welcome sway that settles within five seconds, then the scene rests.
    const age = (now - this.began) / 1000
    const sway = age < 4.5 && this.shown < 0.05 ? Math.sin(age * 2.1) * (1 - age / 4.5) : 0

    this.scene.set(this.shown, this.spin, sway)
    if (this.shown !== target || sway !== 0) this.wake()
  }
}
