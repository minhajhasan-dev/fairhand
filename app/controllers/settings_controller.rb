class SettingsController < ApplicationController
  before_action :require_business

  def edit
  end

  def update
    if current_business.update(settings_params)
      redirect_to edit_settings_path, notice: "Settings saved."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private
    def settings_params
      params.expect(business: %i[name address phone email tax_number currency time_zone tax_name tax_rates_text clock_24h payment_days])
    end
end
