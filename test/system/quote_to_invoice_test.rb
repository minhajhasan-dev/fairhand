require "application_system_test_case"

class QuoteToInvoiceTest < ApplicationSystemTestCase
  test "a quote written on a phone is accepted and becomes an invoice" do
    visit root_path
    click_button "Try the demo"
    click_link "New quote"

    select "Priya Shah", from: "Customer"
    fill_in "Job", with: "Leaking shower"
    fill_line "Replace shower cartridge", quantity: "1.5", price: "60"
    click_button "Add line"
    fill_line "Call-out", quantity: "1", price: "45,50"

    # The total on screen, worked out in the browser, matches the saved one.
    assert_text "£162.60"
    click_button "Save quote"
    assert_text "saved."
    assert_text "Call-out"
    assert_text "£162.60"

    click_button "Send to customer"
    click_link "Open as your customer"
    fill_in "Your name", with: "Priya Shah"
    click_button "Accept quote"
    assert_text "Accepted by Priya Shah"
    assert_text "Invoice INV-"

    click_link "Back to your quote"
    click_link "Invoices"
    assert_text "Owed to you"
    assert_clean_console
  end

  private
    def fill_line(description, quantity:, price:)
      within all("[data-quote-lines-target=list] fieldset").last do
        fill_in "Description", with: description
        fill_in "Qty", with: quantity
        fill_in "Price each", with: price
      end
    end
end
