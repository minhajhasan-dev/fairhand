require "test_helper"

class QuotesControllerTest < ActionDispatch::IntegrationTest
  setup do
    post demo_path
    @business = Business.order(:id).last
  end

  def quote_params(**line)
    { quote: { customer_id: @business.customers.first.id, title: "Outside tap", valid_until: "2030-01-09",
      line_items_attributes: { "0" => { description: "Fit tap", quantity_text: "1,5", price_text: "60", tax_rate: "2000" }.merge(line) } } }
  end

  test "writes a quote and totals it" do
    post quotes_path, params: quote_params
    follow_redirect!

    assert_select "dd", "£108.00"
  end

  test "shows a mistyped price back" do
    post quotes_path, params: quote_params(price_text: "sixty")

    assert_response :unprocessable_entity
    assert_select "input[value=sixty]"
  end

  test "lists and copies quotes" do
    get quotes_path
    assert_response :success

    assert_difference -> { @business.quotes.count }, 1 do
      post duplicate_quote_path(@business.quotes.first)
    end
  end

  test "hides another demo's quote" do
    get quote_path(new_quote)

    assert_response :not_found
  end
end
