# Each visitor gets their own made-up business, so the demo needs no account.
module DemoWorkspace
  def self.create!
    remove_stale
    business = Business.create!(
      name: "Calder & Daughter Plumbing",
      address: "14 Weir Street\nHebden Bridge\nHX7 8AB",
      phone: "01632 960214",
      email: "hello@calderplumbing.example",
      tax_number: "GB 000 0000 00"
    )
    add_quotes(business, add_customers(business))
    business
  end

  def self.add_customers(business)
    [
      [ "Priya Shah", "7 Mill Lane, Hebden Bridge", "01632 960371" ],
      [ "Tom and Ellie Brearley", "22 Church Terrace, Mytholmroyd", "01632 960882" ],
      [ "The Old Chapel Café", "3 Market Street, Todmorden", "01632 960145" ]
    ].map { |name, address, phone| business.customers.create!(name:, address:, phone:) }
  end

  def self.add_quotes(business, (shah, brearley, cafe))
    # One of each state, so every screen has something on it.
    fence = quote(business, cafe, "Outside tap and drain", [ "Fit an outside tap", 1, 120_00 ], [ "Clear the yard drain", 1, 85_00 ])
    accept(fence, "Dana Cole", days_ago: 40)
    paid = quote(business, brearley, "Replace toilet cistern", [ "New cistern, fitted", 1, 165_00 ])
    accept(paid, "Ellie Brearley", days_ago: 21)
    paid.invoice.update!(paid_on: business.today - 9)

    waiting = quote(business, shah, "Kitchen tap and hall radiator",
      [ "Supply and fit a kitchen mixer tap", 1, 186_00 ], [ "Move the hallway radiator", 1, 240_00 ])
    waiting.send_to_customer!
    quote(business, brearley, "Boiler service and two valves",
      [ "Annual boiler service", 1, 95_00 ], [ "Thermostatic radiator valve, fitted", 2, 48_50 ])
    quote(business, cafe, "New sink for the café kitchen",
      [ "Stainless double sink", 1, 312_00 ], [ "Labour, per hour", BigDecimal("4.5"), 46_00 ])
  end

  # Accepts a sample quote, then moves it into the past.
  def self.accept(quote, name, days_ago:)
    quote.send_to_customer!
    quote.accept(name:, version: quote.lock_version)
    issued_on = quote.business.today - days_ago
    quote.invoice.update!(issued_on:, due_on: issued_on + quote.business.payment_days)
  end

  def self.quote(business, customer, title, *lines)
    business.quotes.new(customer:, title:, valid_until: business.today + Quote::VALID_FOR).tap do |quote|
      lines.each do |description, quantity, unit_price|
        quote.line_items.build(description:, quantity:, unit_price:, tax_rate: business.tax_rates.first)
      end
      quote.save!
    end
  end

  def self.remove(business)
    business.destroy!
  end

  # A small web server has no job runner, so old demos go when new ones start.
  def self.remove_stale
    Business.stale.limit(20).each { |business| remove(business) }
  end
end
