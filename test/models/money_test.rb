require "test_helper"

class MoneyTest < ActiveSupport::TestCase
  test "reads typed amounts as whole pence" do
    assert_equal 4550, Money.parse("45.50")
    assert_equal 4550, Money.parse(" 45,5 ")
    assert_equal 4500, Money.parse("45")
  end

  test "refuses amounts it cannot read exactly" do
    [ "", "-1", "1.234", "1,000.00", "£5", "abc" ].each { |text| assert_nil Money.parse(text), text }
  end

  test "writes amounts with the business's symbol" do
    assert_equal "£1,234,567.05", Money.format(123_456_705, "GBP")
    assert_equal "€0.09", Money.format(9, "EUR")
  end
end
