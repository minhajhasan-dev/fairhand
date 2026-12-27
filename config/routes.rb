Rails.application.routes.draw do
  root "pages#home"
  get "privacy", to: "pages#privacy"

  get "overview", to: "overview#show"
  resource :demo, only: %i[create destroy]
  resources :quotes do
    post :duplicate, on: :member
    post :deliver, on: :member
    get :pdf, on: :member
  end
  resources :invoices, only: %i[index show] do
    post :paid, on: :member
    post :unpaid, on: :member
    get :pdf, on: :member
  end

  # What the customer sees. The long random token is the only key.
  scope "q/:token", controller: :public_quotes do
    get "", action: :show, as: :public_quote
    get "pdf", action: :pdf, as: :pdf_public_quote
    post "accept", as: :accept_public_quote
    post "decline", as: :decline_public_quote
  end

  resources :customers, only: %i[index new create edit update]
  resource :settings, only: %i[edit update]

  get "up" => "rails/health#show", as: :rails_health_check
end
