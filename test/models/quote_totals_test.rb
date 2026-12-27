require "test_helper"

class QuoteTotalsTest < ActiveSupport::TestCase
  def line(quantity, unit_price, tax_rate = 2000)
    QuoteTotals::Line.new(quantity: quantity, unit_price: unit_price, tax_rate: tax_rate)
  end

  test "adds lines and tax in pence" do
    totals = QuoteTotals.new([ line("2", 4_500), line("1.5", 3_000) ])

    assert_equal 13_500, totals.net
    assert_equal 2_700, totals.tax
    assert_equal 16_200, totals.total
  end

  test "rounds a part penny on a line half up" do
    assert_equal 2, QuoteTotals.new([ line("0.5", 3) ]).net
  end

  test "rounds tax once per rate, not once per line" do
    # Each line carries 0.6p of tax. Rounding per line would give 3p.
    totals = QuoteTotals.new([ line("1", 3) ] * 3)

    assert_equal 2, totals.tax
  end

  test "keeps tax rates apart" do
    totals = QuoteTotals.new([ line("1", 10_000, 2000), line("1", 10_000, 500), line("1", 10_000, 0) ])

    assert_equal({ 0 => 0, 500 => 500, 2000 => 2_000 }, totals.tax_by_rate)
    assert_equal 32_500, totals.total
  end

  test "has zero totals with no lines" do
    assert_equal 0, QuoteTotals.new([]).total
  end

  test "refuses floats, which cannot hold money exactly" do
    assert_raises(ArgumentError) { line(1.5, 3_000) }
    assert_raises(ArgumentError) { line("1", 30.0) }
  end

  test "refuses negative and unreadable values" do
    assert_raises(ArgumentError) { line("-1", 3_000) }
    assert_raises(ArgumentError) { line("two", 3_000) }
    assert_raises(ArgumentError) { line("1", -1) }
    assert_raises(ArgumentError) { line("1", 100, -500) }
  end
end
