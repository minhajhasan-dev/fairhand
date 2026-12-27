class Business < ApplicationRecord
  KEPT_FOR = 7.days
  TIME_ZONES = %w[
    Europe/London Europe/Dublin Europe/Paris Europe/Berlin Europe/Madrid Europe/Amsterdam
    America/New_York America/Chicago America/Denver America/Los_Angeles America/Toronto America/Vancouver
    Australia/Sydney Australia/Brisbane Australia/Adelaide Australia/Perth
  ].freeze

  has_secure_token :demo_token

  has_many :invoices, dependent: :delete_all
  has_many :quotes, dependent: :delete_all
  has_many :customers, dependent: :delete_all

  normalizes :name, :phone, :email, :tax_number, :tax_name, with: ->(value) { value.strip }

  validates :name, presence: true, length: { maximum: 80 }
  validates :address, length: { maximum: 300 }
  validates :phone, :tax_number, length: { maximum: 30 }
  validates :email, length: { maximum: 120 }, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :currency, inclusion: { in: Money::SYMBOLS.keys }
  validates :time_zone, inclusion: { in: TIME_ZONES }
  validates :tax_name, presence: true, length: { maximum: 12 }
  validates :payment_days, numericality: { only_integer: true, in: 0..90 }
  validate :tax_rates_are_sensible

  scope :stale, -> { where(updated_at: ...KEPT_FOR.ago) }

  # Rates are typed as percentages, such as "20, 5, 0".
  def tax_rates_text
    @tax_rates_text || tax_rates.map { |rate| self.class.percent(rate) }.join(", ")
  end

  def tax_rates_text=(text)
    @tax_rates_text = text
    parts = text.to_s.split(/[,;\s]+/).reject(&:blank?)
    rates = parts.map { |part| BigDecimal(part.delete_suffix("%")) * 100 if part.match?(/\A\d{1,3}(\.\d{1,2})?%?\z/) }
    self.tax_rates = rates.any?(&:nil?) ? [] : rates.map(&:to_i).uniq
  end

  def self.percent(rate)
    (BigDecimal(rate) / 100).to_s("F").delete_suffix(".0")
  end

  def today
    Time.current.in_time_zone(time_zone).to_date
  end

  private
    def tax_rates_are_sensible
      return if tax_rates.size.between?(1, 6) && tax_rates.all? { |rate| rate.between?(0, 5_000) }

      errors.add(:tax_rates_text, "needs one to six percentages between 0 and 50, such as 20, 5, 0")
    end
end
