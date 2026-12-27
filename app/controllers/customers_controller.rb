class CustomersController < ApplicationController
  before_action :require_business
  before_action :set_customer, only: %i[edit update]

  def index
    @customers = current_business.customers.order(:name)
  end

  def new
    @customer = current_business.customers.new
  end

  def create
    @customer = current_business.customers.new(customer_params)
    if @customer.save
      redirect_to customers_path, notice: "#{@customer.name} added."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def edit
  end

  def update
    if @customer.update(customer_params)
      redirect_to customers_path, notice: "#{@customer.name} saved."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private
    # Looked up through the business, so one demo cannot open another's records.
    def set_customer
      @customer = current_business.customers.find(params[:id])
    end

    def customer_params
      params.expect(customer: %i[name phone email address])
    end
end
