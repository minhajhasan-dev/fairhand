class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  # Changes to the importmap will invalidate the etag for HTML responses
  stale_when_importmap_changes

  helper_method :current_business

  private
    def current_business
      return @current_business if defined?(@current_business)

      token = cookies.signed[:demo]
      @current_business = token && Business.find_by(demo_token: token)
    end

    def require_business
      return redirect_to root_path, alert: "Your demo has ended. Start a new one below." unless current_business

      # Using a demo keeps it. Once a day is enough, and saves writes.
      current_business.touch if current_business.updated_at < 1.day.ago
    end

    def remember(business)
      cookies.signed[:demo] = { value: business.demo_token, expires: Business::KEPT_FOR, httponly: true, same_site: :lax }
    end
end
