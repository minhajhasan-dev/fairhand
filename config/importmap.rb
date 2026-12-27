# Pin npm packages by running ./bin/importmap

pin "application"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"
# The 3D scene is large, so it is fetched only by the pages that show it.
pin "three", to: "three.min.js", preload: false
pin_all_from "app/javascript/scene", under: "scene", preload: false
