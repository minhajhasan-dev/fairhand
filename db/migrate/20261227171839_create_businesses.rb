class CreateBusinesses < ActiveRecord::Migration[8.1]
  def change
    create_table :businesses do |t|
      t.string :demo_token, null: false, index: { unique: true }
      t.string :name, null: false
      t.text :address
      t.string :phone
      t.string :email
      t.string :tax_number
      t.string :currency, null: false, default: "GBP"
      t.string :time_zone, null: false, default: "Europe/London"
      t.string :tax_name, null: false, default: "VAT"
      t.integer :tax_rates, array: true, null: false, default: [ 2000, 500, 0 ]
      t.boolean :clock_24h, null: false, default: true
      t.integer :payment_days, null: false, default: 14
      t.timestamps
    end
    add_index :businesses, :updated_at
  end
end
