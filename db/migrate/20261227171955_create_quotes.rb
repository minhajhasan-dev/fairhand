class CreateQuotes < ActiveRecord::Migration[8.1]
  def change
    create_table :quotes do |t|
      t.references :business, null: false, foreign_key: { on_delete: :cascade }
      t.references :customer, null: false, foreign_key: { on_delete: :cascade }
      t.integer :number, null: false
      t.string :title, null: false
      t.text :notes
      t.string :status, null: false, default: "draft"
      # Copied from the business, so changing settings never changes a quote already written.
      t.string :currency, null: false
      t.string :tax_name, null: false
      t.date :valid_until, null: false
      t.string :public_token, null: false, index: { unique: true }
      t.datetime :sent_at
      t.datetime :accepted_at
      t.datetime :declined_at
      t.string :accepted_name
      t.jsonb :issued_to
      t.integer :lock_version, null: false, default: 0
      t.timestamps
    end
    add_index :quotes, %i[business_id number], unique: true
    add_check_constraint :quotes, "status IN ('draft', 'sent', 'accepted', 'declined')", name: "known_status"

    create_table :line_items do |t|
      t.references :quote, null: false, foreign_key: { on_delete: :cascade }
      t.string :description, null: false
      t.decimal :quantity, precision: 6, scale: 2, null: false
      t.integer :unit_price, null: false
      t.integer :tax_rate, null: false
      t.timestamps
    end
    add_check_constraint :line_items, "quantity > 0 AND unit_price >= 0 AND tax_rate >= 0", name: "no_negative_amounts"
  end
end
