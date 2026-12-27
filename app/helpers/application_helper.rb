module ApplicationHelper
  def money(minor, currency = current_business.currency)
    Money.format(minor, currency)
  end

  # Month as a word, because 09/01 means different days in the US and UK.
  # Records keep the currency they were written in, so totals are split by it.
  def totals_by_currency(records)
    return money(0) if records.empty?

    records.group_by(&:currency).map { |currency, list| money(list.sum { |record| record.totals.total }, currency) }.join(" and ")
  end

  def day(date)
    date.strftime("%-d %B %Y")
  end

  def moment(time, business)
    local = time.in_time_zone(business.time_zone)
    "#{day(local)}, #{local.strftime(business.clock_24h ? "%H:%M" : "%-l:%M %P")}"
  end

  def nav_link(text, path, icon_name)
    section = path.split("/")[1]
    current = request.path.split("/")[1] == section
    link_to path, aria: { current: ("page" if current) } do
      safe_join([ icon(icon_name), tag.span(text) ])
    end
  end

  # An input with its label and its error, tied together for screen readers.
  def field(form, attribute, label: nil, hint: nil, as: :text_field, **options)
    errors = form.object.errors[attribute]
    id = form.field_id(attribute)
    described = [ ("#{id}_hint" if hint), ("#{id}_error" if errors.any?) ].compact.join(" ").presence
    options = options.reverse_merge(class: "input", "aria-invalid": errors.any?.presence, "aria-describedby": described)

    tag.div class: "field" do
      safe_join([
        form.label(attribute, label),
        form.public_send(as, attribute, **options),
        (tag.p(hint, id: "#{id}_hint", class: "hint") if hint),
        (tag.p(errors.to_sentence.upcase_first, id: "#{id}_error", class: "text-sm font-semibold text-stamp") if errors.any?)
      ].compact)
    end
  end
end
