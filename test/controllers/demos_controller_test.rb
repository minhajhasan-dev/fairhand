require "test_helper"

class DemosControllerTest < ActionDispatch::IntegrationTest
  test "gives each visitor their own business and lets them delete it" do
    assert_difference -> { Business.count }, 1 do
      post demo_path
      post demo_path # a second tap reuses it
    end
    follow_redirect!
    assert_select "h1", "Customers"

    assert_difference -> { Business.count }, -1 do
      delete demo_path
    end
  end

  test "sends visitors without a demo to the start" do
    get edit_settings_path

    assert_redirected_to root_path
  end

  test "removes demos nobody has used for a week" do
    old = DemoWorkspace.create!
    old.update_column(:updated_at, 8.days.ago)

    post demo_path

    assert_not Business.exists?(old.id)
  end
end
