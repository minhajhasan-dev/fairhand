require "application_system_test_case"

class LandingTest < ApplicationSystemTestCase
  # Fails if the scene's scripts are blocked, missing or broken.
  test "the 3D story starts on the landing page" do
    visit root_path

    assert_text "Quotes your customers can say yes to."
    assert_selector "[data-scene-state=ready]", wait: 30
    assert_clean_console
  end
end
