module IconsHelper
  # Lucide icons, inlined so they take the text colour and need no script.
  # They are decoration: the words beside them carry the meaning.
  def icon(name, **options)
    svg = Rails.root.join("app/assets/images/icons/#{name}.svg").read
    svg = svg.sub(/<!--.*?-->\s*/m, "").sub("<svg", %(<svg aria-hidden="true" focusable="false"))
    svg = svg.sub(/class="[^"]*"/, %(class="#{ERB::Util.html_escape(options[:class])}")) if options[:class]
    svg.html_safe
  end
end
