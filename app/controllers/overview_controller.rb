class OverviewController < ApplicationController
  before_action :require_business

  def show
    invoices = current_business.invoices.includes(:business, quote: %i[customer line_items]).order(:due_on)
    @unpaid = invoices.reject(&:paid_on)
    @overdue = @unpaid.select { |invoice| invoice.status == "overdue" }
    @waiting = current_business.quotes.sent.includes(:customer, :line_items).order(:valid_until)
    @drafts = current_business.quotes.draft.includes(:customer, :line_items).order(number: :desc)
  end
end
