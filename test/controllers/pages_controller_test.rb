require "test_helper"

class PagesControllerTest < ActionDispatch::IntegrationTest
  test "shows the landing and privacy pages" do
    get root_path
    assert_select "h1", /say yes/

    get privacy_path
    assert_select "h1", "Privacy"
  end
end
