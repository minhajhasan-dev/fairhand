# The lines and amounts are the accepted quote's, which can no longer change.
class Invoice < ApplicationRecord
  belongs_to :business
  belongs_to :quote

  delegate :customer, :currency, :totals, :title, to: :quote

  def self.raise_for!(quote)
    business = quote.business.lock!
    issued_on = quote.accepted_at.in_time_zone(business.time_zone).to_date
    create!(quote:, business:, issued_on:, due_on: issued_on + business.payment_days,
      number: business.invoices.maximum(:number).to_i + 1)
  end

  def reference
    "INV-#{number.to_s.rjust(4, "0")}"
  end

  def status
    return "paid" if paid_on

    due_on < business.today ? "overdue" : "due"
  end

  def paid!
    update!(paid_on: business.today) unless paid_on
  end

  def unpaid!
    update!(paid_on: nil)
  end
end
