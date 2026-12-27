class Quote < ApplicationRecord
  LIMIT = 50 # per demo
  MAX_LINES = 30
  VALID_FOR = 30.days

  belongs_to :business
  belongs_to :customer
  has_many :line_items, -> { order(:id) }, inverse_of: :quote, dependent: :delete_all

  accepts_nested_attributes_for :line_items, allow_destroy: true,
    reject_if: ->(line) { line.values_at(:description, :price_text).all?(&:blank?) && line[:id].blank? }

  has_secure_token :public_token

  normalizes :title, :notes, with: ->(value) { value.strip }

  validates :title, presence: true, length: { maximum: 100 }
  validates :notes, length: { maximum: 1_000 }
  validates :valid_until, presence: true
  validate :has_lines
  validate :customer_is_ours
  validate :room_in_demo, on: :create

  before_validation :copy_from_business, on: :create
  before_create :take_number

  enum :status, %w[draft sent accepted declined].index_by(&:itself)

  # A quote the customer has answered is a record. A change means a new quote.
  def editable?
    draft? || sent?
  end

  def expired?
    sent? && valid_until < business.today
  end

  def reference
    "Q-#{number.to_s.rjust(4, "0")}"
  end

  def totals
    QuoteTotals.new(line_items.reject(&:marked_for_destruction?).map(&:total_line))
  end

  def copy
    business.quotes.new(customer:, title:, notes:, valid_until: business.today + VALID_FOR).tap do |quote|
      line_items.each { |line| quote.line_items.build(line.slice(:description, :quantity, :unit_price, :tax_rate)) }
    end
  end

  private
    def copy_from_business
      return unless business
      self.currency ||= business.currency
      self.tax_name ||= business.tax_name
    end

    # Locking the business stops two quotes taking the same number.
    def take_number
      business.lock!
      self.number = business.quotes.maximum(:number).to_i + 1
    end

    def has_lines
      count = line_items.reject(&:marked_for_destruction?).size
      errors.add(:base, "Add at least one line.") if count.zero?
      errors.add(:base, "A quote holds #{MAX_LINES} lines at most.") if count > MAX_LINES
    end

    def customer_is_ours
      errors.add(:customer, "must be one of yours") if customer && customer.business_id != business_id
    end

    def room_in_demo
      errors.add(:base, "A demo holds #{LIMIT} quotes.") if business && business.quotes.count >= LIMIT
    end
end
