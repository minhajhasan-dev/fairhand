require "test_helper"

class NavigationTest < ActionDispatch::IntegrationTest
  test "every tab leads to a page" do
    post demo_path
    get quotes_path
    links = css_select("nav a").map { |link| link["href"] }

    assert_equal 4, links.size
    links.each do |href|
      get href
      assert_response :success, href
    end
  end
end
