// Draws the quote and its yellow copy onto canvases, which become the paper's surface.
export const PAGE = { width: 1024, height: 1344, firstRow: 430, rowGap: 130, stamp: [630, 1185] }

const ink = "#12141a"
const soft = "#52576a"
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
  c.fillRect(70, y, 884, weight)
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

// `landed` is how many parts have reached the page; each brings its line with it.
export function drawQuote(c, data, landed, stamped) {
  c.fillStyle = "#ffffff"
  c.fillRect(0, 0, PAGE.width, PAGE.height)
  head(c, data, `Quote ${data.reference}`, data.date)

  data.lines.forEach(([description, amount], index) => {
    const y = PAGE.firstRow + index * PAGE.rowGap
    if (index < landed) {
      text(c, description, 235, y + 14, body(38), ink, "left", 500)
      text(c, money(amount, data.symbol), 954, y + 14, body(38, 600), ink, "right")
    }
    rule(c, y + 62, "#dfddd4")
  })

  const complete = landed >= data.lines.length
  const running = data.lines.slice(0, landed).reduce((sum, [, amount]) => sum + amount, 0)
  if (complete && data.tax) {
    text(c, data.tax[0], 70, 950, body(36), soft)
    text(c, money(data.tax[1], data.symbol), 954, 950, body(36), soft, "right")
  }
  rule(c, 985, ink, 5)
  text(c, "Total", 70, 1070, display(56))
  text(c, money(complete ? data.total : running, data.symbol), 954, 1070, display(76), ink, "right")
  if (stamped) mark(c, PAGE.stamp, "Accepted", data.accepted, "#b42318")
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
