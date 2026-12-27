import { Controller } from "@hotwired/stimulus"

// Uses the phone's share sheet where there is one, and copies the link otherwise.
export default class extends Controller {
  static targets = ["field", "button", "status"]
  static values = { url: String, title: String }

  connect() {
    if (navigator.share) this.buttonTarget.textContent = "Share link"
  }

  select() {
    this.fieldTarget.select()
  }

  async share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: this.titleValue, url: this.urlValue })
      } else {
        await navigator.clipboard.writeText(this.urlValue)
        this.statusTarget.textContent = "Link copied."
      }
    } catch (error) {
      if (error.name === "AbortError") return
      this.select()
      this.statusTarget.textContent = "Press and hold the link to copy it."
    }
  }
}
