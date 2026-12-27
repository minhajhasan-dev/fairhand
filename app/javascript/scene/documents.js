// Draws the quote and its yellow copy onto canvases, which become the paper's surface.
export const SCREEN = { width: 720, height: 1564 }
export const PAGE = { width: 1024, height: 1344, firstRow: 430, rowGap: 130, stamp: [630, 1185] }

const ink = "#0e1a2f"
const soft = "#4d5870"
const display = (size) => `800 ${size}px "Bricolage Grotesque", sans-serif`
const body = (size, weight = 400) => `${weight} ${size}px "IBM Plex Sans", sans-serif`

export function money(minor, symbol) {
  return `${symbol}${Math.floor(minor / 100).toLocaleString("en-GB")}.${String(minor % 100).padStart(2, "0")}`
}

function text(c, value, x, y, font, color = ink, align = "left", max = 900) {
  c.font = font
  c.fillStyle = color
  c.textAlign = align
  let shown = value
  while (c.measureText(shown).width > max && shown.length > 4) shown = `${shown.slice(0, -2).trimEnd()}…`
  c.fillText(shown, x, y)
}

function rule(c, y, color, weight = 3) {
  c.fillStyle = color
  c.fillRect(70, y, c.canvas.width - 140, weight)
}

function mark(c, [x, y], words, detail, colour) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.12)
  c.strokeStyle = colour
  c.globalAlpha = 0.92
  c.lineWidth = 9
  c.strokeRect(-230, -90, 460, 180)
  c.lineWidth = 3
  c.strokeRect(-212, -73, 424, 146)
  text(c, words, 0, detail ? 5 : 30, display(84), colour, "center", 400)
  if (detail) text(c, detail, 0, 55, body(36, 600), colour, "center", 400)
  c.restore()
}

function head(c, data, title, detail) {
  text(c, data.business, 70, 130, display(58))
  text(c, title, 70, 215, body(40, 600))
  text(c, detail, 954, 215, body(36), soft, "right")
  text(c, `For ${data.customer}`, 70, 275, body(36), soft)
  rule(c, 325, ink, 5)
}

export function drawQuote(c, data, stamped) {
  c.fillStyle = "#ffffff"
  c.fillRect(0, 0, PAGE.width, PAGE.height)
  head(c, data, `Quote ${data.reference}`, data.date)

  data.lines.forEach(([description, amount], index) => {
    const y = PAGE.firstRow + index * PAGE.rowGap
    text(c, description, 70, y + 14, body(38), ink, "left", 660)
    text(c, money(amount, data.symbol), 954, y + 14, body(38, 600), ink, "right")
    rule(c, y + 62, "#dde2ea")
  })

  if (data.tax) {
    text(c, data.tax[0], 70, 950, body(36), soft)
    text(c, money(data.tax[1], data.symbol), 954, 950, body(36), soft, "right")
  }
  rule(c, 985, ink, 5)
  text(c, "Total", 70, 1070, display(56))
  text(c, money(data.total, data.symbol), 954, 1070, display(76), ink, "right")
  if (stamped) mark(c, PAGE.stamp, "Accepted", data.accepted, "#b42318")
}

function box(c, x, y, width, height, radius, fill, stroke) {
  c.beginPath()
  c.roundRect(x, y, width, height, radius)
  c.fillStyle = fill
  c.fill()
  if (!stroke) return
  c.strokeStyle = stroke
  c.lineWidth = 3
  c.stroke()
}

function field(c, label, value, y) {
  text(c, label, 48, y, body(28, 600))
  box(c, 48, y + 18, 624, 88, 20, "#ffffff", "#dde2ea")
  text(c, value, 76, y + 74, body(34), ink, "left", 560)
}

// The quote being written, as the app shows it on a phone.
// The time on the left of the island; signal, Wi-Fi and battery on the right.
function statusBar(c) {
  text(c, "9:41", 108, 73, body(34, 600), ink, "center")
  for (let bar = 0; bar < 4; bar++) box(c, 520 + bar * 12, 67 - bar * 6, 8, 8 + bar * 6, 2, ink)
  c.strokeStyle = ink
  c.lineCap = "round"
  c.lineWidth = 6
  for (const radius of [7, 17]) {
    c.beginPath()
    c.arc(592, 72, radius, Math.PI * 1.27, Math.PI * 1.73)
    c.stroke()
  }
  c.lineWidth = 2
  c.strokeRect(623, 48, 50, 26)
  box(c, 627, 52, 40, 18, 3, ink)
  box(c, 675, 55, 5, 12, 2, ink)
}

export function drawScreen(c, data) {
  c.fillStyle = "#f4f6f9"
  c.fillRect(0, 0, SCREEN.width, SCREEN.height)
  statusBar(c)
  text(c, "New quote", 48, 190, display(72))
  field(c, "Customer", data.customer, 260)
  field(c, "Job", "Kitchen tap and pipework", 420)

  text(c, "Lines", 48, 610, display(44))
  data.lines.forEach(([description, amount], index) => {
    const y = 640 + index * 128
    box(c, 48, y, 624, 112, 20, "#ffffff")
    text(c, description, 76, y + 48, body(30, 600), ink, "left", 560)
    text(c, money(amount, data.symbol), 644, y + 90, body(30), soft, "right")
  })

  box(c, 0, 1310, SCREEN.width, SCREEN.height - 1310, 0, "#ffffff")
  rule(c, 1310, "#dde2ea")
  text(c, "Total", 48, 1375, body(30), soft)
  text(c, money(data.total, data.symbol), 48, 1440, display(58))
  box(c, 396, 1356, 276, 100, 24, "#2563eb")
  text(c, "Send quote", 534, 1418, body(34, 600), "#ffffff", "center")
  box(c, 232, 1526, 256, 10, 5, ink)
}

export function drawInvoice(c, data, paid) {
  c.fillStyle = "#ffe27a"
  c.fillRect(0, 0, PAGE.width, PAGE.height)
  head(c, data, `Invoice ${data.invoice}`, `Due ${data.due}`)
  data.lines.forEach(([description, amount], index) => {
    const y = PAGE.firstRow + index * PAGE.rowGap
    text(c, description, 70, y + 14, body(38), ink, "left", 660)
    text(c, money(amount, data.symbol), 954, y + 14, body(38, 600), ink, "right")
    rule(c, y + 62, "#d8b73f")
  })
  rule(c, 985, ink, 5)
  text(c, "To pay", 70, 1070, display(56))
  text(c, money(data.total, data.symbol), 954, 1070, display(76), ink, "right")
  if (paid) mark(c, PAGE.stamp, "Paid", null, "#14663f")
}
