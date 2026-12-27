class LineItem < ApplicationRecord
  # Touching moves the quote's version on, so a customer cannot accept lines they have not seen.
  belongs_to :quote, inverse_of: :line_items, touch: true

  normalizes :description, with: ->(value) { value.strip }

  validates :description, presence: true, length: { maximum: 200 }
  validates :quantity, presence: { message: "needs a number" }, numericality: { greater_than: 0, less_than: 10_000, allow_nil: true }
  validates :unit_price, presence: { message: "needs an amount such as 45.50" }
  validates :tax_rate, presence: true, numericality: { only_integer: true, in: 0..5_000 }
  validate :two_decimal_places

  # Typed values are kept so that a mistake is shown back as it was typed.
  def price_text
    @price_text || Money.input(unit_price)
  end

  def price_text=(text)
    @price_text = text
    self.unit_price = Money.parse(text)
  end

  def quantity_text
    @quantity_text || (quantity && quantity.to_s("F").delete_suffix(".0"))
  end

  def quantity_text=(text)
    @quantity_text = text
    @too_precise = text.to_s.strip.match?(/[.,]\d{3,}\z/)
    self.quantity = text.to_s.strip.match?(/\A\d{1,4}([.,]\d{1,2})?\z/) ? BigDecimal(text.strip.tr(",", ".")) : nil
  end

  def total_line
    QuoteTotals::Line.new(quantity: quantity, unit_price: unit_price, tax_rate: tax_rate)
  end

  private
    def two_decimal_places
      errors.add(:quantity, "can have two decimal places at most") if @too_precise
    end
end
