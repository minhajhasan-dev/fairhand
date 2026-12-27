# What the 3D scene writes on its paper.
module SceneHelper
  # Matches the four parts: tap, pipe, valve and float.
  def sample_scene
    lines = [ [ "Kitchen mixer tap, fitted", 186_00 ], [ "New copper pipe run", 64_00 ],
              [ "Isolating valve", 48_50 ], [ "Cistern float valve", 37_50 ] ]
    net = lines.sum(&:last)
    tax = net / 5

    { business: "Calder & Daughter", customer: "Priya Shah", reference: "Q-0041", date: "12 January",
      accepted: "14 January", invoice: "INV-0017", due: "28 January", symbol: "£",
      lines: lines, tax: [ "VAT at 20%", tax ], total: net + tax, paid: true }
  end

  def quote_scene(quote)
    business = quote.business
    accepted = quote.accepted_at.in_time_zone(business.time_zone).to_date
    totals = quote.totals
    lines = quote.line_items.map { |line| [ line.description, line.total_line.net ] }
    # The page holds four lines, so longer quotes gather the rest into the last.
    lines = lines.first(3) << [ "and #{lines.size - 3} more lines", lines.drop(3).sum(&:last) ] if lines.size > 4

    { business: quote.issued_to.dig("business", "name"), customer: quote.issued_to.dig("customer", "name"),
      reference: quote.reference, date: day(accepted), accepted: day(accepted),
      invoice: quote.invoice.reference, due: day(quote.invoice.due_on), symbol: Money::SYMBOLS.fetch(quote.currency),
      lines: lines, tax: [ quote.tax_name, totals.tax ], total: totals.total, paid: false }
  end
end
