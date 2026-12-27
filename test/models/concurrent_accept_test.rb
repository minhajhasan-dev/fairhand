require "test_helper"

# Real threads need real commits, so this test cleans up after itself.
class ConcurrentAcceptTest < ActiveSupport::TestCase
  self.use_transactional_tests = false

  teardown { @business&.destroy! }

  test "two taps at the same moment make one invoice" do
    quote = new_quote
    @business = quote.business
    quote.send_to_customer!

    results = 2.times.map do
      Thread.new do
        ActiveRecord::Base.connection_pool.with_connection do
          Quote.find(quote.id).accept(name: "Priya", version: quote.lock_version)
        end
      end
    end.map(&:value)

    assert_equal [ false, true ], results.sort_by(&:to_s)
    assert_equal 1, Invoice.where(quote_id: quote.id).count
  end
end
