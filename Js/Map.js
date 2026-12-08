/* =====================================================================
   Interactive world map (COVID 19 PANDEMIC card)
   - Click a country on the map, use the quick buttons, or the select box.
   - The 4 zone numbers on the right update for the chosen country.
   - Click the same country again (or choose "Select the countries")
     to go back to the worldwide numbers.

   Needs: jsvectormap + world map (loaded from the CDN in the HTML page).

   NOTE: the numbers below are SAMPLE data (values in millions).
   Replace them with real data / an API call whenever you have it.
   ===================================================================== */
(function () {
  "use strict";

  // [recovery, neutral, affected, safe] in millions
  var DATA = {
    WORLD: { name: "Worldwide", v: [12, 5, 18, 2] },
    CA: { name: "Canada", v: [3.4, 1.2, 2.1, 0.9] },
    GB: { name: "UK", v: [4.8, 1.9, 3.6, 1.1] },
    DE: { name: "Germany", v: [5.6, 2.2, 4.1, 1.4] },
    JP: { name: "Japan", v: [6.2, 2.8, 3.3, 1.8] },
    US: { name: "United States", v: [9.4, 4.1, 12.7, 2.6] },
    EG: { name: "Egypt", v: [1.9, 0.8, 1.4, 0.5] },
    NG: { name: "Nigeria", v: [1.2, 0.7, 1.8, 0.4] },
    FR: { name: "France", v: [4.9, 2.0, 3.9, 1.2] },
    IT: { name: "Italy", v: [4.1, 1.7, 3.2, 1.0] },
    ES: { name: "Spain", v: [3.8, 1.5, 2.9, 0.9] },
    IN: { name: "India", v: [8.7, 3.6, 7.9, 2.2] },
    CN: { name: "China", v: [7.3, 3.1, 4.4, 3.4] },
    BR: { name: "Brazil", v: [5.2, 2.4, 6.1, 1.3] },
    AU: { name: "Australia", v: [2.1, 0.9, 1.2, 1.1] },
    ZA: { name: "South Africa", v: [1.7, 0.8, 1.6, 0.6] },
    SA: { name: "Saudi Arabia", v: [1.4, 0.6, 0.9, 0.7] },
    RU: { name: "Russia", v: [5.9, 2.6, 5.4, 1.5] },
    MX: { name: "Mexico", v: [3.1, 1.4, 3.5, 0.8] },
    TR: { name: "Türkiye", v: [3.6, 1.6, 2.8, 0.9] },
  };

  var ZONE_KEYS = ["recovery", "neutral", "affected", "safe"];
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.getElementById("world-map");
  var panelName = document.getElementById("geoRegion");
  var select = document.getElementById("countrySelect");
  var quick = document.querySelectorAll(".geo-quick button");
  if (!root || !panelName || !select) return;

  var current = "WORLD";
  var shown = [12, 5, 18, 2]; // numbers currently displayed (for count-up)
  var rafId = null;

  /* ---------- helpers ---------- */
  function fmt(n) {
    if (n >= 1) return (Math.round(n * 10) / 10).toString().replace(/\.0$/, "") + "M";
    return Math.round(n * 1000) + "K";
  }

  // Countries that are not in DATA still get (stable) placeholder numbers,
  // so every country on the map responds when clicked.
  function placeholder(code, name) {
    var seed = 0;
    for (var i = 0; i < code.length; i++) seed = seed * 31 + code.charCodeAt(i);
    function r(n) {
      return ((Math.sin(seed + n * 97) * 10000) % 1 + 1) % 1;
    }
    return {
      name: name || code,
      v: [0.1 + r(1) * 1.4, 0.05 + r(2) * 0.7, 0.1 + r(3) * 1.6, 0.02 + r(4) * 0.5],
    };
  }

  function getInfo(code, regionName) {
    return DATA[code] || placeholder(code, regionName);
  }

  function setNumbers(values) {
    var els = ZONE_KEYS.map(function (k) {
      return document.querySelector('[data-zone="' + k + '"]');
    });
    if (reduceMotion) {
      els.forEach(function (el, i) { if (el) el.textContent = fmt(values[i]); });
      shown = values.slice();
      return;
    }
    var from = shown.slice();
    var start = null;
    var dur = 450;
    cancelAnimationFrame(rafId);
    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / dur, 1);
      var e = 1 - Math.pow(1 - t, 3);
      els.forEach(function (el, i) {
        if (el) el.textContent = fmt(from[i] + (values[i] - from[i]) * e);
      });
      if (t < 1) rafId = requestAnimationFrame(step);
      else shown = values.slice();
    }
    rafId = requestAnimationFrame(step);
  }

  function highlight(code) {
    root.querySelectorAll("path[data-selected]").forEach(function (p) {
      p.removeAttribute("data-selected");
    });
    if (code === "WORLD") return;
    var p = root.querySelector('path[data-code="' + code + '"]');
    if (p) p.setAttribute("data-selected", "true");
  }

  function syncControls(code) {
    select.value = DATA[code] ? code : "";
    quick.forEach(function (b) {
      var on = b.getAttribute("data-country") === code;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function choose(code, regionName) {
    if (!code || code === current) code = "WORLD"; // same one again = back to world
    var info = getInfo(code, regionName);
    current = code;
    panelName.textContent = info.name.toUpperCase();
    setNumbers(info.v);
    highlight(code);
    syncControls(code);
  }

  /* ---------- select box + quick buttons ---------- */
  select.innerHTML =
    '<option value="">Select the countries</option>' +
    Object.keys(DATA)
      .filter(function (c) { return c !== "WORLD"; })
      .sort(function (a, b) { return DATA[a].name.localeCompare(DATA[b].name); })
      .map(function (c) { return '<option value="' + c + '">' + DATA[c].name + "</option>"; })
      .join("");

  select.addEventListener("change", function () {
    if (!select.value) current = "x"; // force reset to WORLD
    choose(select.value || "WORLD");
  });

  quick.forEach(function (b) {
    b.addEventListener("click", function () {
      choose(b.getAttribute("data-country"));
    });
  });

  /* ---------- the map itself ---------- */
  function showMapError() {
    root.innerHTML =
      '<p class="geo-error">The map could not be loaded. Check your internet connection — ' +
      "you can still pick a country from the list.</p>";
  }

  if (typeof jsVectorMap === "undefined") {
    showMapError();
    return;
  }

  try {
    var map = new jsVectorMap({
      selector: "#world-map",
      map: "world",
      backgroundColor: "transparent",
      zoomButtons: false,
      zoomOnScroll: false,
      regionsSelectable: false, // selection is handled by choose() below
      onRegionClick: function (event, code) {
        var paths = map && map.mapData && map.mapData.paths;
        var name = paths && paths[code] ? paths[code].name : code;
        choose(code, name);
      },
    });
    highlight(current);
  } catch (err) {
    console.error(err);
    showMapError();
  }
})();
