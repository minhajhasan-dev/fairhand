require "test_helper"

class PdfTest < ActionDispatch::IntegrationTest
  test "gives the customer the quote, then the invoice" do
    quote = new_quote
    quote.customer.update!(name: "Zoë Łukasiewicz-O’Brien")
    quote.send_to_customer!

    get pdf_public_quote_path(quote.public_token)
    assert_equal "application/pdf", response.media_type
    assert_match "Q-", response.headers["content-disposition"]
    assert response.body.start_with?("%PDF")

    quote.accept(name: "Zoë", version: quote.lock_version)
    get pdf_public_quote_path(quote.public_token)
    assert_match "INV-", response.headers["content-disposition"]
  end

  test "owners can print their own documents only" do
    post demo_path
    business = Business.order(:id).last

    get pdf_invoice_path(business.invoices.first)
    assert_response :success

    get pdf_quote_path(new_quote)
    assert_response :not_found
  end
end
