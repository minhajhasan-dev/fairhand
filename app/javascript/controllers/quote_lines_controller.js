import { Controller } from "@hotwired/stimulus"

// Adds and removes lines, shows the total while typing, and draws the preview.
// The server works the total out again with the same rounding, and its answer is the one kept.
export default class extends Controller {
  static targets = ["list", "line", "template", "total"]
  static values = { symbol: String, taxName: String }

  connect() {
    this.preview = document.getElementById("preview")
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
    const rows = []
    for (const line of this.lineTargets) {
      if (line.hidden) continue
      const value = (name) => line.querySelector(`[data-field=${name}]`).value
      const quantity = this.hundredths(value("quantity"))
      const price = this.hundredths(value("price"))
      const net = quantity === null || price === null ? null : Math.floor((quantity * price + 50) / 100)
      rows.push([line.querySelector("[data-field=description]").value, net])
      if (net === null) continue
      const rate = Number(value("rate"))
      byRate.set(rate, (byRate.get(rate) || 0) + net)
    }

    let subtotal = 0
    let total = 0
    const taxes = [...byRate].sort(([a], [b]) => a - b).map(([rate, net]) => {
      const tax = Math.floor((net * rate + 5000) / 10000)
      subtotal += net
      total += net + tax
      return [`${this.taxNameValue} at ${rate / 100}%`, tax]
    })

    this.totalTarget.textContent = this.money(total)
    this.draw(rows, [["Subtotal", subtotal], ...taxes, ["Total", total]])
  }

  draw(rows, sums) {
    if (!this.preview) return

    const part = (name) => this.preview.querySelector(`[data-preview=${name}]`)
    const customer = this.element.querySelector("#quote_customer_id")
    part("customer").textContent = customer.value ? customer.selectedOptions[0].text : "your customer"
    part("title").textContent = this.element.querySelector("#quote_title").value || "The job"
    part("lines").replaceChildren(...rows.map(([text, net]) =>
      this.pair("li", "span", "span", text || "New line", net === null ? "" : this.money(net), "py-2")))
    part("totals").replaceChildren(...sums.map(([label, amount], index) =>
      this.pair("div", "dt", "dd", label, this.money(amount),
        index === sums.length - 1 ? "border-t-2 border-ink pt-2 text-xl font-semibold" : "")))
  }

  // Built with textContent, so typed text can never become markup.
  pair(row, left, right, label, amount, classes) {
    const element = document.createElement(row)
    element.className = `flex justify-between gap-3 ${classes}`
    for (const [tag, text, name] of [[left, label, "min-w-0 break-words"], [right, amount, "shrink-0"]]) {
      const child = element.appendChild(document.createElement(tag))
      child.className = name
      child.textContent = text
    }
    return element
  }

  money(minor) {
    const units = Math.floor(minor / 100).toLocaleString("en-GB")
    return `${this.symbolValue}${units}.${String(minor % 100).padStart(2, "0")}`
  }

  // "1,5" and "1.5" both become 150, without floating point.
  hundredths(text) {
    const match = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(text.trim())
    return match ? Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0")) : null
  }
}
