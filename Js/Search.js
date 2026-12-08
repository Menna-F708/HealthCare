/* Header search – works on every page.
   1) filters what is on the page (doctor / patient cards, chat contacts, appointments, tables)
   2) shows a dropdown with matching pages + doctors (patient side) or patients (doctor side)
   Enter opens the first result. Esc clears. */
(function () {
  "use strict";
  var input = document.querySelector('.header input[type="text"]');
  if (!input) return;

  var isDoctorSide = /DoctorePages/i.test(location.pathname);
  var pages = isDoctorSide
    ? [
        ["Overview", "Overview.html", "dashboard home stats charts"],
        ["Appointments", "Appointmentsdoctore.html", "appointment calendar booking schedule"],
        ["Patients", "Patientsdoctore.html", "patients list records"],
        ["Chats", "Chatsdoctore.html", "chat messages"],
        ["Components", "Componentsdoctore.html", "additional dashboard components body heart rate gauge"],
        ["Settings", "Settingsdoctore.html", "settings profile account"],
        ["Logout", "Logoutdoctore.html", "sign out logout"],
      ]
    : [
        ["Overview", "overview.html", "dashboard home stats charts"],
        ["Appointments", "Appoinment.html", "appointment calendar booking schedule"],
        ["Doctors", "Doctore.html", "doctors specialists"],
        ["Chats", "Chats.html", "chat messages"],
        ["Components", "Components.html", "additional dashboard components body heart rate gauge"],
        ["Settings", "Setting.html", "settings profile account"],
        ["Logout", "Logout.html", "sign out logout"],
      ];
  var inDoctorsFolder = /DoctorePages/i.test(location.pathname);
  var base = "./"; // all pages live in the same folder as the page being viewed

  function people() {
    if (isDoctorSide) {
      return (window.APP_PATIENTS || []).map(function (p) {
        return { title: p.name, sub: p.condition, text: (p.name + " " + p.condition + " " + p.status).toLowerCase(), href: base + "Patientsdoctore.html?q=" + encodeURIComponent(p.name) };
      });
    }
    return (window.APP_DOCTORS || []).map(function (d) {
      return { title: d.name, sub: d.specialty, text: (d.name + " " + d.specialty + " " + d.clinic).toLowerCase(), href: base + "Doctore.html?q=" + encodeURIComponent(d.name) };
    });
  }

  /* ---------- dropdown ---------- */
  var style = document.createElement("style");
  style.textContent =
    ".gs-panel{position:fixed;z-index:9999;background:#fff;border:1px solid #e5e5e5;border-radius:12px;box-shadow:0 14px 34px rgba(16,13,177,.16);max-height:340px;overflow:auto;padding:6px;display:none;font-family:inherit}" +
    ".gs-panel.show{display:block}" +
    ".gs-group{font-size:11px;font-weight:600;color:#8a8a98;padding:8px 10px 4px;letter-spacing:.3px}" +
    ".gs-item{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;text-decoration:none;color:#343434;font-size:13px;cursor:pointer}" +
    ".gs-item small{color:#f80d38;font-size:11px;white-space:nowrap}" +
    ".gs-item:hover,.gs-item.active{background:#eef0ff}" +
    ".gs-empty{padding:14px 10px;color:#8a8a98;font-size:13px}" +
    ".gs-hide{display:none!important}" +
    ".gs-none{grid-column:1/-1;text-align:center;padding:30px 10px;color:#8a8a98;font-size:14px}" +
    "body.dark-mode .gs-panel{background:#0c0c2b;border-color:#3d3d3d}" +
    "body.dark-mode .gs-item{color:#fff}" +
    "body.dark-mode .gs-item:hover,body.dark-mode .gs-item.active{background:#1a1a4a}";
  document.head.appendChild(style);

  var panel = document.createElement("div");
  panel.className = "gs-panel";
  panel.setAttribute("role", "listbox");
  document.body.appendChild(panel);

  var results = [];
  var active = -1;

  function place() {
    var r = input.getBoundingClientRect();
    panel.style.left = r.left + "px";
    panel.style.top = r.bottom + 6 + "px";
    panel.style.width = Math.max(r.width, 260) + "px";
  }

  function render(q) {
    var out = [];
    var html = "";
    var pg = pages.filter(function (p) { return (p[0] + " " + p[2]).toLowerCase().indexOf(q) !== -1; });
    var pp = people().filter(function (p) { return p.text.indexOf(q) !== -1; }).slice(0, 6);
    if (pg.length) {
      html += '<div class="gs-group">Pages</div>';
      pg.forEach(function (p) { out.push(base + p[1]); html += '<a class="gs-item" href="' + base + p[1] + '"><span>' + p[0] + "</span><small>Open</small></a>"; });
    }
    if (pp.length) {
      html += '<div class="gs-group">' + (isDoctorSide ? "Patients" : "Doctors") + "</div>";
      pp.forEach(function (p) { out.push(p.href); html += '<a class="gs-item" href="' + p.href + '"><span>' + p.title + "</span><small>" + p.sub + "</small></a>"; });
    }
    if (!out.length) html = '<div class="gs-empty">No results for “' + q.replace(/</g, "&lt;") + "”</div>";
    results = out;
    active = -1;
    panel.innerHTML = html;
    place();
    panel.classList.add("show");
  }

  /* ---------- in-page filtering ---------- */
  var SELECTORS = ".box-doc, .contacts .contact, table tbody tr, .upcoming .person, .showappoinment";
  function filterPage(q) {
    var items = document.querySelectorAll(SELECTORS);
    var shown = 0;
    items.forEach(function (el) {
      var text = (el.dataset.search || el.textContent).toLowerCase();
      var hit = !q || text.indexOf(q) !== -1;
      el.classList.toggle("gs-hide", !hit);
      if (hit) shown++;
    });
    var host = document.querySelector("#doctor-info");
    var old = document.getElementById("gsNone");
    if (old) old.remove();
    if (host && q && items.length && !shown) {
      var n = document.createElement("div");
      n.id = "gsNone"; n.className = "gs-none"; n.textContent = "No matches for “" + q + "”";
      host.appendChild(n);
    }
  }

  function onInput() {
    var q = input.value.trim().toLowerCase();
    filterPage(q);
    if (!q) { panel.classList.remove("show"); return; }
    render(q);
  }

  input.addEventListener("input", onInput);
  input.addEventListener("focus", function () { if (input.value.trim()) onInput(); });
  input.addEventListener("keydown", function (e) {
    var links = panel.querySelectorAll(".gs-item");
    if (e.key === "ArrowDown" && links.length) { e.preventDefault(); active = (active + 1) % links.length; }
    else if (e.key === "ArrowUp" && links.length) { e.preventDefault(); active = (active - 1 + links.length) % links.length; }
    else if (e.key === "Enter") {
      e.preventDefault();
      var go = links[active >= 0 ? active : 0];
      if (go) location.href = go.getAttribute("href");
      return;
    } else if (e.key === "Escape") { input.value = ""; onInput(); return; }
    else return;
    links.forEach(function (l, i) { l.classList.toggle("active", i === active); });
  });
  document.addEventListener("click", function (e) {
    if (e.target !== input && !panel.contains(e.target)) panel.classList.remove("show");
  });
  window.addEventListener("resize", place);
  window.addEventListener("scroll", function () { if (panel.classList.contains("show")) place(); }, true);

  /* a link from the dropdown on another page arrives as ?q=name */
  var q0 = new URLSearchParams(location.search).get("q");
  if (q0) {
    input.value = q0;
    // wait for cards / appointments to be rendered by the page scripts
    window.addEventListener("load", function () { filterPage(q0.toLowerCase()); });
    setTimeout(function () { filterPage(q0.toLowerCase()); }, 400);
  }
  // appointments are rendered later by their own scripts – re-apply the filter after clicks/changes
  var obs = new MutationObserver(function () {
    var q = input.value.trim().toLowerCase();
    if (q) filterPage(q);
    obs.takeRecords(); // ignore the changes the filter itself just made
  });
  var mainEl = document.querySelector(".main-content, main") || document.body;
  obs.observe(mainEl, { childList: true, subtree: true });
})();
