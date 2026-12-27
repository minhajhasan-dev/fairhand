require "test_helper"

# Capybara 3.40 ends each test by clearing storage for the origin "*", which
# Chrome 159 rejects. Clearing the cookies does the job the app needs.
module ResetWithoutWildcardOrigin
  private
    def execute_cdp(command, params = {})
      return super("Network.clearBrowserCookies") if params[:origin] == "*"

      super
    end
end

class ApplicationSystemTestCase < ActionDispatch::SystemTestCase
  # Loading the driver class needs selenium first, which Capybara does on demand.
  require "selenium-webdriver"
  require "capybara/selenium/driver"
  require "capybara/selenium/driver_specializations/chrome_driver"
  Capybara::Selenium::Driver::ChromeDriver.prepend(ResetWithoutWildcardOrigin)

  # A phone-sized window, since that is where the app is used.
  driven_by :selenium, using: :headless_chrome, screen_size: [ 375, 812 ] do |options|
    options.logging_prefs = { browser: "ALL" }
    # Lets a machine with no graphics card draw the 3D scene in software.
    options.add_argument("--enable-unsafe-swiftshader")
  end

  # Catches blocked scripts and failed requests that a passing page can hide.
  def assert_clean_console
    errors = page.driver.browser.logs.get(:browser).select { |entry| entry.level == "SEVERE" }

    assert_empty errors.map(&:message)
  end
end
