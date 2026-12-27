ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

module ActiveSupport
  class TestCase
    # Run tests in parallel with specified workers
    parallelize(workers: :number_of_processors)

    # Setup all fixtures in test/fixtures/*.yml for all tests in alphabetical order.
    fixtures :all

    # Add more helper methods to be used by all tests here...
  end
end

# A saved quote for a fresh demo business.
def new_quote(business = DemoWorkspace.create!, **attributes)
  quote = business.quotes.new({ customer: business.customers.first, title: "Leaking tap", valid_until: business.today + 30 }.merge(attributes))
  quote.line_items.build(description: "Labour", quantity: 2, unit_price: 45_00, tax_rate: 2000)
  quote.save!
  quote
end
