Rails.application.routes.draw do
  root "pages#home"
  get "privacy", to: "pages#privacy"

  resource :demo, only: %i[create destroy]
  resource :settings, only: %i[edit update]

  get "up" => "rails/health#show", as: :rails_health_check
end
