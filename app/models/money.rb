# Money in and out of the app. It is only ever stored as whole pence or cents.
module Money
  SYMBOLS = { "GBP" => "£", "EUR" => "€", "USD" => "$", "CAD" => "$", "AUD" => "$" }.freeze
  # Comma or point for the decimals, because both are normal in Europe.
  INPUT = /\A(\d{1,7})(?:[.,](\d{1,2}))?\z/

  def self.parse(text)
    match = INPUT.match(text.to_s.strip) or return
    match[1].to_i * 100 + match[2].to_s.ljust(2, "0").to_i
  end

  def self.format(minor, currency)
    units, part = minor.abs.divmod(100)
    grouped = units.to_s.reverse.scan(/\d{1,3}/).join(",").reverse
    "#{"-" if minor.negative?}#{SYMBOLS.fetch(currency)}#{grouped}.#{part.to_s.rjust(2, "0")}"
  end

  # For putting a stored amount back into a text field.
  def self.input(minor)
    Kernel.format("%d.%02d", *minor.divmod(100)) if minor
  end
end
