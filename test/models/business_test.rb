require "test_helper"

class BusinessTest < ActiveSupport::TestCase
  test "reads tax rates typed as percentages" do
    business = Business.new(name: "Test", tax_rates_text: "20, 5%, 8.25, 0")

    assert business.valid?
    assert_equal [ 2000, 500, 825, 0 ], business.tax_rates
    assert_equal "20, 5, 8.25, 0", business.tap { |b| b.instance_variable_set(:@tax_rates_text, nil) }.tax_rates_text
  end

  test "rejects tax rates it cannot read" do
    [ "", "twenty", "20, x", "90" ].each do |text|
      assert_not Business.new(name: "Test", tax_rates_text: text).valid?, text
    end
  end
end
