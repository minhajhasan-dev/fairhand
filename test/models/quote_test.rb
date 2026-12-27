require "test_helper"

class QuoteTest < ActiveSupport::TestCase
  test "numbers each business's quotes in turn" do
    business = DemoWorkspace.create!
    last = business.quotes.maximum(:number)

    assert_equal [ last + 1, last + 2 ], 2.times.map { new_quote(business).number }
  end

  test "keeps its currency when the business changes theirs" do
    quote = new_quote
    quote.business.update!(currency: "EUR")

    assert_equal "GBP", quote.reload.currency
  end

  test "needs a line and a customer of its own business" do
    stranger = DemoWorkspace.create!.customers.first
    quote = DemoWorkspace.create!.quotes.new(customer: stranger, title: "Tap", valid_until: Date.current)

    assert_not quote.valid?
    assert quote.errors[:base].any?
    assert quote.errors[:customer].any?
  end

  test "a changed line moves the version on" do
    quote = new_quote

    assert_changes -> { quote.reload.lock_version } do
      quote.line_items.first.update!(unit_price: 50_00)
    end
  end
end
