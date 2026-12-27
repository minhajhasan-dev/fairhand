class CreateCustomers < ActiveRecord::Migration[8.1]
  def change
    create_table :customers do |t|
      t.references :business, null: false, foreign_key: { on_delete: :cascade }
      t.string :name, null: false
      t.string :phone
      t.string :email
      t.text :address
      t.timestamps
    end
  end
end
