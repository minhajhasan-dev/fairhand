require "test_helper"

class QuoteAnswerTest < ActiveSupport::TestCase
  setup do
    @quote = new_quote
    @quote.send_to_customer!
  end

  test "records who accepted and freezes the names" do
    assert @quote.accept(name: " Priya ", version: @quote.lock_version)
    @quote.customer.update!(name: "Someone else")

    assert_equal "Priya", @quote.accepted_name
    assert_not_equal "Someone else", @quote.issued_to.dig("customer", "name")
  end

  test "refuses a version the customer did not see" do
    seen = @quote.lock_version
    @quote.line_items.first.update!(unit_price: 99_00)

    assert_not @quote.accept(name: "Priya", version: seen)
    assert @quote.reload.sent?
  end

  test "refuses an out of date quote" do
    @quote.update_columns(valid_until: Date.current - 2)

    assert_not @quote.accept(name: "Priya", version: @quote.lock_version)
  end

  test "can only be answered once" do
    assert @quote.decline(version: @quote.lock_version)
    assert_not @quote.accept(name: "Priya", version: @quote.lock_version)
  end

  # These go round the model, to prove the database itself holds the line.
  test "the database refuses to change an accepted quote or its lines" do
    @quote.accept(name: "Priya", version: @quote.lock_version)
    line = @quote.line_items.first

    [ -> { @quote.update_columns(title: "Cheaper") },
      -> { line.update_columns(unit_price: 1) },
      -> { line.delete },
      -> { LineItem.insert!(line.attributes.except("id")) } ].each do |change|
      assert_raises(ActiveRecord::StatementInvalid) do
        ActiveRecord::Base.transaction(requires_new: true) { change.call }
      end
    end
  end

  test "an accepted quote can still be deleted with its demo" do
    @quote.accept(name: "Priya", version: @quote.lock_version)

    assert_difference -> { Business.count }, -1 do
      DemoWorkspace.remove(@quote.business)
    end
  end
end
