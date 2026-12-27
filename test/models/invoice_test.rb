require "test_helper"

class InvoiceTest < ActiveSupport::TestCase
  def accepted_quote
    new_quote.tap do |quote|
      quote.send_to_customer!
      quote.accept(name: "Priya", version: quote.lock_version)
    end
  end

  test "accepting raises one invoice with the quote's total" do
    quote = accepted_quote

    assert_equal quote.totals.total, quote.invoice.totals.total
    assert_equal quote.business.today + 14, quote.invoice.due_on
    assert_not quote.accept(name: "Priya", version: quote.lock_version)
    assert_equal 1, Invoice.where(quote:).count
  end

  test "is overdue the day after it was due, on the business's own calendar" do
    invoice = accepted_quote.invoice
    invoice.update!(due_on: Date.new(2027, 1, 9))
    invoice.business.update!(time_zone: "Australia/Sydney")

    travel_to Time.utc(2027, 1, 9, 14) do
      assert_equal "due", Invoice.find(invoice.id).tap { |i| i.business.time_zone = "Europe/London" }.status
      assert_equal "overdue", Invoice.find(invoice.id).status
    end
  end

  test "can be marked paid and unpaid" do
    invoice = accepted_quote.invoice

    invoice.paid!
    assert_equal "paid", invoice.status
    invoice.unpaid!
    assert_equal "due", invoice.status
  end
end
