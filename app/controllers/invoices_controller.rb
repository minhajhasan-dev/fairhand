class InvoicesController < ApplicationController
  include SendsPdf

  before_action :require_business
  before_action :set_invoice, only: %i[show paid unpaid pdf]

  def index
    @invoices = current_business.invoices.includes(quote: %i[customer line_items]).order(number: :desc)
  end

  def show
  end

  def pdf
    send_pdf DocumentPdf.new(@invoice.quote, invoice: @invoice)
  end

  def paid
    @invoice.paid!
    redirect_to @invoice, notice: "#{@invoice.reference} marked as paid."
  end

  def unpaid
    @invoice.unpaid!
    redirect_to @invoice, notice: "#{@invoice.reference} is no longer marked as paid."
  end

  private
    def set_invoice
      @invoice = current_business.invoices.find(params[:id])
    end
end
