class CreateInvoices < ActiveRecord::Migration[8.1]
  def change
    create_table :invoices do |t|
      t.references :business, null: false, foreign_key: { on_delete: :cascade }
      # One invoice for each accepted quote, however many times Accept is tapped.
      t.references :quote, null: false, index: { unique: true }, foreign_key: { on_delete: :cascade }
      t.integer :number, null: false
      t.date :issued_on, null: false
      t.date :due_on, null: false
      t.date :paid_on
      t.timestamps
    end
    add_index :invoices, %i[business_id number], unique: true
  end
end
