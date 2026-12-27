import { Controller } from "@hotwired/stimulus"

// Adds and removes lines, and shows the total while typing.
// The server works the total out again with the same rounding, and its answer is the one kept.
export default class extends Controller {
  static targets = ["list", "line", "template", "total"]
  static values = { symbol: String }

  connect() {
    this.total()
  }

  add() {
    // Digits only: Rails drops nested rows under any other key.
    const html = this.templateTarget.innerHTML.replaceAll("NEW", Date.now())
    this.listTarget.insertAdjacentHTML("beforeend", html)
    this.listTarget.lastElementChild.querySelector("input").focus()
    this.total()
  }

  remove(event) {
    const line = event.target.closest("fieldset")
    line.querySelector("[data-field=destroy]").value = "1"
    line.hidden = true
    this.total()
  }

  total() {
    const byRate = new Map()
    for (const line of this.lineTargets) {
      if (line.hidden) continue
      const value = (name) => line.querySelector(`[data-field=${name}]`).value
      const quantity = this.hundredths(value("quantity"))
      const price = this.hundredths(value("price"))
      if (quantity === null || price === null) continue
      const net = Math.floor((quantity * price + 50) / 100)
      const rate = Number(value("rate"))
      byRate.set(rate, (byRate.get(rate) || 0) + net)
    }

    let total = 0
    for (const [rate, net] of byRate) total += net + Math.floor((net * rate + 5000) / 10000)

    const units = Math.floor(total / 100).toLocaleString("en-GB")
    this.totalTarget.textContent = `${this.symbolValue}${units}.${String(total % 100).padStart(2, "0")}`
  }

  // "1,5" and "1.5" both become 150, without floating point.
  hundredths(text) {
    const match = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(text.trim())
    return match ? Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0")) : null
  }
}
