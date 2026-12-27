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
    add_customers(business)
    business
  end

  def self.add_customers(business)
    [
      [ "Priya Shah", "7 Mill Lane, Hebden Bridge", "01632 960371" ],
      [ "Tom and Ellie Brearley", "22 Church Terrace, Mytholmroyd", "01632 960882" ],
      [ "The Old Chapel Café", "3 Market Street, Todmorden", "01632 960145" ]
    ].map { |name, address, phone| business.customers.create!(name:, address:, phone:) }
  end

  def self.remove(business)
    business.destroy!
  end

  # A small web server has no job runner, so old demos go when new ones start.
  def self.remove_stale
    Business.stale.limit(20).each { |business| remove(business) }
  end
end
