class QuotesController < ApplicationController
  include SendsPdf

  before_action :require_business
  before_action :set_quote, only: %i[show edit update destroy duplicate deliver pdf]
  before_action :require_editable, only: %i[edit update]

  def index
    @quotes = current_business.quotes.includes(:customer, :line_items).order(number: :desc)
  end

  def new
    @quote = current_business.quotes.new(valid_until: current_business.today + Quote::VALID_FOR, customer_id: params[:customer_id])
    @quote.line_items.build(quantity: 1, tax_rate: current_business.tax_rates.first)
  end

  def create
    @quote = current_business.quotes.new(quote_params)
    if @quote.save
      redirect_to @quote, notice: "#{@quote.reference} saved."
    else
      render :new, status: :unprocessable_entity
    end
  end

  def show
  end

  def pdf
    send_pdf DocumentPdf.new(@quote)
  end

  def edit
  end

  def update
    if @quote.update(quote_params)
      redirect_to @quote, notice: "#{@quote.reference} saved."
    else
      render :edit, status: :unprocessable_entity
    end
  rescue ActiveRecord::StaleObjectError
    redirect_to @quote, alert: "This quote changed while you were editing it. Check it and try again."
  end

  def destroy
    return redirect_to @quote, alert: "Only a draft can be deleted." unless @quote.draft?

    @quote.destroy!
    redirect_to quotes_path, notice: "#{@quote.reference} deleted.", status: :see_other
  end

  # Marks the quote as sent. The owner shares the link themselves.
  def deliver
    @quote.send_to_customer!
    redirect_to @quote, notice: "#{@quote.reference} is ready to share."
  end

  def duplicate
    copy = @quote.copy
    if copy.save
      redirect_to edit_quote_path(copy), notice: "Copied to #{copy.reference}."
    else
      redirect_to @quote, alert: copy.errors.full_messages.to_sentence
    end
  end

  private
    def set_quote
      @quote = current_business.quotes.find(params[:id])
    end

    def require_editable
      redirect_to @quote, alert: "A quote your customer has answered cannot be changed. Copy it instead." unless @quote.editable?
    end

    def quote_params
      params.expect(quote: [ :customer_id, :title, :notes, :valid_until, :lock_version,
        line_items_attributes: [ %i[id description quantity_text price_text tax_rate _destroy] ] ])
    end
end
