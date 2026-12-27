module SendsPdf
  private
    def send_pdf(document)
      send_data document.render, filename: document.filename, type: "application/pdf", disposition: "inline"
    end
end
