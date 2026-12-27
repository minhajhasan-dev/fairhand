class DemosController < ApplicationController
  rate_limit to: 10, within: 1.hour, only: :create,
    with: -> { redirect_to root_path, alert: "Too many demos from this connection. Try again in an hour." }

  def create
    remember(current_business || DemoWorkspace.create!)
    redirect_to edit_settings_path, notice: "Your demo is ready. Everything in it is made up."
  end

  def destroy
    DemoWorkspace.remove(current_business) if current_business
    cookies.delete(:demo)
    redirect_to root_path, notice: "Demo deleted.", status: :see_other
  end
end
