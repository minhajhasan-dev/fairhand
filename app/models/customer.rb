class Customer < ApplicationRecord
  LIMIT = 50 # per demo

  belongs_to :business

  normalizes :name, :phone, :email, with: ->(value) { value.strip }

  validates :name, presence: true, length: { maximum: 80 }
  validates :phone, length: { maximum: 30 }
  validates :email, length: { maximum: 120 }, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :address, length: { maximum: 300 }
  validate :room_in_demo, on: :create

  private
    def room_in_demo
      errors.add(:base, "A demo holds #{LIMIT} customers.") if business && business.customers.count >= LIMIT
    end
end
