# The PDF of a quote, or of the invoice raised from it.
class DocumentPdf
  include ApplicationHelper

  FONTS = Rails.root.join("app/assets/fonts")
  INK = "1B2340"

  def initialize(quote, invoice: nil)
    @quote = quote
    @invoice = invoice
  end

  def filename
    "#{(@invoice || @quote).reference}.pdf"
  end

  def render
    @pdf = Prawn::Document.new(page_size: paper, margin: 48, info: { Title: title })
    # An embedded font, so names with accents print correctly.
    @pdf.font_families.update("Plex" => { normal: FONTS.join("IBMPlexSans-Regular.ttf").to_s, bold: FONTS.join("IBMPlexSans-SemiBold.ttf").to_s })
    @pdf.font "Plex", size: 10
    @pdf.fill_color INK
    heading
    lines
    totals
    footer
    @pdf.render
  end

  private
    attr_reader :quote, :invoice, :pdf

    def paper
      quote.currency.in?(%w[USD CAD]) ? "LETTER" : "A4"
    end

    def title
      "#{invoice ? "Invoice" : "Quote"} #{(invoice || quote).reference}"
    end

    def party(key, record)
      quote.issued_to&.dig(key) || record.attributes
    end

    def heading
      from = party("business", quote.business)
      to = party("customer", quote.customer)
      pdf.text from["name"], size: 18, style: :bold
      [ from["address"], from["phone"], from["email"],
        ("#{quote.tax_name} number #{from["tax_number"]}" if from["tax_number"].present?) ].compact_blank.each { |line| pdf.text line }

      pdf.move_down 18
      pdf.text title, size: 14, style: :bold
      if invoice
        pdf.text "Issued #{day invoice.issued_on}"
        pdf.text "Due #{day invoice.due_on}", style: :bold
        pdf.text "Paid #{day invoice.paid_on}" if invoice.paid_on
      else
        pdf.text "Valid until #{day quote.valid_until}"
      end

      pdf.move_down 12
      pdf.text invoice ? "To" : "For", style: :bold
      [ to["name"], to["address"] ].compact_blank.each { |line| pdf.text line }
      pdf.move_down 18
      pdf.text quote.title, size: 12, style: :bold
      pdf.move_down 6
    end

    def lines
      rows = [ [ "Description", "Qty", "Price each", quote.tax_name, "Amount" ] ]
      rows += quote.line_items.map do |line|
        [ line.description, line.quantity_text, money(line.unit_price, quote.currency),
          "#{Business.percent(line.tax_rate)}%", money(line.total_line.net, quote.currency) ]
      end

      width = pdf.bounds.width
      pdf.table(rows, header: true, width: width, column_widths: { 1 => 40, 2 => 80, 3 => 45, 4 => 80 },
        cell_style: { borders: [ :bottom ], border_color: "C3CCE6", padding: [ 6, 4 ] }) do
        row(0).font_style = :bold
        columns(1..4).align = :right
      end
    end

    def totals
      sums = quote.totals
      rows = [ [ "Subtotal", money(sums.net, quote.currency) ] ]
      sums.tax_by_rate.each { |rate, amount| rows << [ "#{quote.tax_name} at #{Business.percent(rate)}%", money(amount, quote.currency) ] }
      rows << [ "Total", money(sums.total, quote.currency) ]

      pdf.move_down 8
      pdf.table(rows, position: :right, column_widths: [ 120, 90 ], cell_style: { borders: [], padding: [ 3, 4 ] }) do
        column(1).align = :right
        row(-1).font_style = :bold
        row(-1).size = 13
      end
    end

    def footer
      pdf.move_down 18
      pdf.text quote.notes if quote.notes.present? && !invoice
      if quote.accepted?
        pdf.move_down 8
        pdf.text "Accepted by #{quote.accepted_name} on #{moment quote.accepted_at, quote.business}."
      end
      pdf.move_down 24
      pdf.text "A sample document from Fairhand, a concept project. Not a real bill.", size: 8
    end
end
