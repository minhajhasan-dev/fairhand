# Each visitor gets their own made-up business, so the demo needs no account.
module DemoWorkspace
  def self.create!
    remove_stale
    Business.create!(
      name: "Calder & Daughter Plumbing",
      address: "14 Weir Street\nHebden Bridge\nHX7 8AB",
      phone: "01632 960214",
      email: "hello@calderplumbing.example",
      tax_number: "GB 000 0000 00"
    )
  end

  def self.remove(business)
    business.destroy!
  end

  # A small web server has no job runner, so old demos go when new ones start.
  def self.remove_stale
    Business.stale.limit(20).each { |business| remove(business) }
  end
end
