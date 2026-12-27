require "test_helper"

class CustomersControllerTest < ActionDispatch::IntegrationTest
  setup { post demo_path }

  test "adds a customer and shows what was wrong" do
    post customers_path, params: { customer: { name: "" } }
    assert_response :unprocessable_entity

    post customers_path, params: { customer: { name: "Sam Okafor" } }
    assert_redirected_to customers_path
  end

  test "keeps one demo's customers from another" do
    stranger = DemoWorkspace.create!.customers.first

    get edit_customer_path(stranger)

    assert_response :not_found
  end
end
