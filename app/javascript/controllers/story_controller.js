import { Controller } from "@hotwired/stimulus"

const clamp = (x) => Math.min(1, Math.max(0, x))

// Drives the landing page from the scroll position: which text shows on a narrow
// screen, and the 3D scene behind it. The page reads fine without either. Still
// pictures show first, and take over if motion is reduced or WebGL is missing.
export default class extends Controller {
  static targets = ["canvas", "chapter"]
  static values = { data: Object }

  connect() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return

    this.gone = false
    this.visible = true
    this.listeners = new AbortController()
    const { signal } = this.listeners
    addEventListener("scroll", () => this.follow(), { passive: true, signal })
    addEventListener("resize", () => this.refit(), { signal })
    this.element.dataset.live = ""
    this.follow()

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
    this.scene = null
    delete this.element.dataset.sceneState
    delete this.element.dataset.live
  }

  async start() {
    try {
      const { createScene, measure } = await import("scene/quote_scene")
      if (this.gone) return
      this.measure = () => measure(this.chapterTargets)
      this.scene = await createScene(this.canvasTarget, this.dataValue, { safe: this.measure() })
    } catch (error) {
      console.warn("3D scene unavailable", error)
      this.listeners.abort()
      delete this.element.dataset.live
      this.element.dataset.sceneState = "still"
      return
    }

    this.shown = this.wanted()
    this.spin = 0
    this.began = performance.now()
    const { signal } = this.listeners
    this.canvasTarget.addEventListener("pointerdown", (event) => this.grab(event), { signal })
    this.canvasTarget.addEventListener("pointermove", (event) => this.drag(event), { signal })
    addEventListener("pointerup", () => (this.held = null), { signal })
    this.observer = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.wake() })
    this.observer.observe(this.element)

    this.element.dataset.sceneState = "ready"
    this.wake()
  }

  // How many chapters have scrolled past, from 0 to 3.
  scrolled() {
    return this.chapterTargets.slice(0, -1).reduce((total, chapter) => {
      const box = chapter.getBoundingClientRect()
      return total + clamp(-box.top / box.height)
    }, 0)
  }

  // Each chapter holds still for a moment, with the change between.
  wanted() {
    const raw = this.scrolled()
    const chapter = Math.floor(raw)
    return chapter + clamp((raw - chapter - 0.12) / 0.76)
  }

  follow() {
    const current = Math.round(this.wanted())
    this.chapterTargets.forEach((chapter, index) => chapter.toggleAttribute("data-active", index === current))
    // The headline fades as it leaves, and the last card leaves with the story.
    this.element.style.setProperty("--intro", clamp(1 - this.scrolled() * 4))
    this.element.style.setProperty("--past", Math.max(0, innerHeight - this.element.getBoundingClientRect().bottom))
    this.wake()
  }

  refit() {
    this.scene?.resize(this.measure())
    this.follow()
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
    if (this.scene && !this.frame && this.visible) this.frame = requestAnimationFrame((now) => this.tick(now))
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
