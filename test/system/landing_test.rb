require "application_system_test_case"

class LandingTest < ApplicationSystemTestCase
  # Fails if the scene's scripts are blocked, missing or broken.
  test "the 3D story starts on the landing page" do
    visit root_path

    assert_text "Quotes your customers can say yes to."
    assert_selector "[data-scene-state=ready]", wait: 30
    assert_clean_console
  end

  test "on a phone, one card of the story shows at a time and nothing runs off the side" do
    visit root_path
    assert_selector ".story[data-live]"

    { 1 => "Written on your phone", 2 => "Your customer says yes", 3 => "The copy is your invoice" }.each do |step, heading|
      page.execute_script("scrollTo({ top: document.querySelectorAll('.chapter')[#{step}].offsetTop, behavior: 'instant' })")

      assert_selector ".chapter[data-active] h2", text: heading
      assert_selector ".chapter[data-active]", count: 1
    end
    assert_equal 0, page.evaluate_script("document.documentElement.scrollWidth - document.documentElement.clientWidth")
  end
end
