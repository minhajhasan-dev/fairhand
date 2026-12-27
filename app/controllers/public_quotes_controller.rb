class PublicQuotesController < ApplicationController
  include SendsPdf

  before_action :set_quote
  rate_limit to: 20, within: 1.minute, only: %i[accept decline]

  def show
  end

  # The quote until it is accepted, then the invoice.
  def pdf
    send_pdf DocumentPdf.new(@quote, invoice: @quote.invoice)
  end

  def accept
    if @quote.accept(name: params[:accepted_name], version: params[:version])
      redirect_to public_quote_path(@quote.public_token, stamped: 1)
    else
      again
    end
  end

  def decline
    if @quote.decline(version: params[:version])
      redirect_to public_quote_path(@quote.public_token)
    else
      again
    end
  end

  private
    # A draft has not been sent, so its link does not work yet.
    def set_quote
      @quote = Quote.where.not(status: "draft").find_by!(public_token: params[:token])
    end

    def again
      errors = @quote.errors.dup
      @quote = Quote.find(@quote.id)
      errors.each { |error| @quote.errors.add(error.attribute, error.message) }
      render :show, status: :unprocessable_entity
    end
end
