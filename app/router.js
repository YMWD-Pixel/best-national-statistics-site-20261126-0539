/* Meridian router: reads the hash, picks a section, renders it into #app
   and marks the matching nav link. Routes are "#/" plus a section name,
   so every page of the site is reached by a link, as the brief requires. */

(function () {
  "use strict";

  var SECTIONS = ["overview", "economy", "population", "labour", "prices", "trade", "regions", "sources"];

  function currentRoute() {
    var hash = window.location.hash || "#/";
    var name = hash.replace(/^#\/?/, "").split("?")[0].split("/")[0];
    return SECTIONS.indexOf(name) !== -1 ? name : "overview";
  }

  function renderRoute(searchQuery) {
    var route = currentRoute();
    var app = document.getElementById("app");
    app.innerHTML = MeridianViews.render(route, searchQuery || null);
    var links = document.querySelectorAll(".main-nav a");
    for (var i = 0; i < links.length; i += 1) {
      var link = links[i];
      if (link.getAttribute("data-route") === route && !searchQuery) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    }
    document.title = "Meridian — " + route.charAt(0).toUpperCase() + route.slice(1) +
      " | National Statistics of the United States";
  }

  window.MeridianRouter = {
    currentRoute: currentRoute,
    renderRoute: renderRoute
  };
})();
