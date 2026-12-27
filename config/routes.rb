Rails.application.routes.draw do
  root "pages#home"
  get "privacy", to: "pages#privacy"

  resource :demo, only: %i[create destroy]
  resources :quotes do
    post :duplicate, on: :member
  end
  resources :customers, only: %i[index new create edit update]
  resource :settings, only: %i[edit update]

  get "up" => "rails/health#show", as: :rails_health_check
end
