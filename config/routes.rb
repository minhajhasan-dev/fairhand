Rails.application.routes.draw do
  root "pages#home"
  get "privacy", to: "pages#privacy"

  get "up" => "rails/health#show", as: :rails_health_check
end
