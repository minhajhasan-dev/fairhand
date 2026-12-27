require "test_helper"

class SecurityTest < ActionDispatch::IntegrationTest
  test "the policy lets our own inline scripts run, and only those" do
    get root_path
    nonce = response.headers["Content-Security-Policy"][/script-src 'self' 'nonce-([^']+)'/, 1]

    assert nonce, "script-src carries no nonce"
    assert_select "script[type=importmap][nonce=?]", nonce
  end
end
