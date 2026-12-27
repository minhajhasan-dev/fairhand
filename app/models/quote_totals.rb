# Totals for a quote or invoice.
#
# Money is a whole number of minor units (pence, cents). Tax rates are basis
# points, so 2000 means 20%. Each line is rounded to a whole unit, then tax is
# worked out once per rate on the sum of those lines. Halves round up.
class QuoteTotals
  class Line
    attr_reader :quantity, :unit_price, :tax_rate

    def initialize(quantity:, unit_price:, tax_rate:)
      raise ArgumentError, "quantity must not be a float" if quantity.is_a?(Float)
      unless [ unit_price, tax_rate ].all? { |value| value.is_a?(Integer) && !value.negative? }
        raise ArgumentError, "unit price and tax rate must be whole numbers, zero or more"
      end

      @quantity = BigDecimal(quantity.to_s)
      raise ArgumentError, "quantity must be zero or more" unless @quantity.finite? && !@quantity.negative?

      @unit_price = unit_price
      @tax_rate = tax_rate
    end

    def net
      (quantity * unit_price).round(0, :half_up).to_i
    end
  end

  def initialize(lines)
    @lines = lines
  end

  def net
    @lines.sum(&:net)
  end

  def tax_by_rate
    @lines.group_by(&:tax_rate).sort.to_h do |rate, lines|
      [ rate, (BigDecimal(lines.sum(&:net) * rate) / 10_000).round(0, :half_up).to_i ]
    end
  end

  def tax
    tax_by_rate.values.sum
  end

  def total
    net + tax
  end
end
