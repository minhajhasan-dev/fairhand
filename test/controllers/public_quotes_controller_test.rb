require "test_helper"

class PublicQuotesControllerTest < ActionDispatch::IntegrationTest
  setup { @quote = new_quote }

  test "a draft has no public page" do
    get public_quote_path(@quote.public_token)

    assert_response :not_found
  end

  test "a customer accepts with no account" do
    @quote.send_to_customer!
    get public_quote_path(@quote.public_token)
    assert_select "meta[name=robots][content=noindex]"

    post accept_public_quote_path(@quote.public_token), params: { accepted_name: "", version: @quote.lock_version }
    assert_response :unprocessable_entity

    post accept_public_quote_path(@quote.public_token), params: { accepted_name: "Priya Shah", version: @quote.lock_version }
    follow_redirect!
    assert_select ".stamp", /Accepted/
  end

  test "the owner cannot edit once it is accepted" do
    post demo_path
    quote = Business.order(:id).last.quotes.first
    quote.send_to_customer!
    quote.accept(name: "Priya", version: quote.lock_version)

    patch quote_path(quote), params: { quote: { title: "Changed" } }

    assert_redirected_to quote_path(quote)
    assert_not_equal "Changed", quote.reload.title
  end
end
