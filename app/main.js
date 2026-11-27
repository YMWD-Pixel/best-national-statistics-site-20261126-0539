/* Meridian boot: renders the current route, wires the controls, and keeps
   the site working after every navigation. All page controls are handled
   by one delegated listener on #app, so re-rendering never loses a handler. */

(function () {
  "use strict";

  var searchInput = null;
  var searchTimer = null;

  function rerender() {
    MeridianRouter.renderRoute();
  }

  function rerenderKeepingStateFilter() {
    MeridianRouter.renderRoute();
    var filter = document.getElementById("state-filter");
    if (filter) {
      filter.focus();
      var value = filter.value;
      filter.value = "";
      filter.value = value;
    }
  }

  function onAppClick(event) {
    var target = event.target;
    while (target && target !== event.currentTarget) {
      if (target.getAttribute && target.getAttribute("data-action")) break;
      target = target.parentNode;
    }
    if (!target || target === event.currentTarget) return;
    var action = target.getAttribute("data-action");
    var value = target.getAttribute("data-value");
    var state = MeridianViews.state;

    if (action === "range") {
      state.range = value;
      rerender();
    } else if (action === "chart-type") {
      state.chartType = value;
      rerender();
    } else if (action === "tab") {
      state.economyTab = value;
      rerender();
    } else if (action === "sort") {
      if (state.statesSortKey === value) {
        state.statesSortDir = -state.statesSortDir;
      } else {
        state.statesSortKey = value;
        state.statesSortDir = value === "name" ? 1 : -1;
      }
      rerenderKeepingStateFilter();
    }
  }

  function onStateFilterInput(event) {
    MeridianViews.state.statesQuery = event.target.value;
    if (searchTimer) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(rerenderKeepingStateFilter, 180);
  }

  function onSearchInput(event) {
    var query = event.target.value;
    if (query.trim().length >= 2) {
      MeridianRouter.renderRoute(query);
    } else if (query.trim().length === 0) {
      rerender();
    }
  }

  function onSearchKeydown(event) {
    if (event.key === "Escape") {
      searchInput.value = "";
      rerender();
      searchInput.blur();
    }
  }

  function boot() {
    var app = document.getElementById("app");
    app.addEventListener("click", onAppClick);
    app.addEventListener("input", function (event) {
      if (event.target && event.target.id === "state-filter") onStateFilterInput(event);
    });

    searchInput = document.getElementById("site-search");
    searchInput.addEventListener("input", onSearchInput);
    searchInput.addEventListener("keydown", onSearchKeydown);

    window.addEventListener("hashchange", function () {
      if (searchInput) searchInput.value = "";
      window.scrollTo(0, 0);
      rerender();
    });

    rerender();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
