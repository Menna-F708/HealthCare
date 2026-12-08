/* =====================================================================
   Overview (doctor) – every chart is built from window.DASHBOARD_DATA
   (see Js/DashboardData.js). Text is bold + large, charts are centred in
   their cards, and everything re-colours when the light/dark switch changes.
   ===================================================================== */
const sidebar = document.querySelector(".sidebar");
const hamburger = document.getElementById("hamburger");

document.querySelectorAll(".menu a").forEach((link) => {
  link.addEventListener("click", () => sidebar.classList.remove("open"));
});
hamburger.addEventListener("click", () => sidebar.classList.toggle("open"));

(function () {
  "use strict";
  const D = window.DASHBOARD_DATA;
  const $ = (s) => document.querySelector(s);
  const isDark = () => document.body.classList.contains("dark-mode");
  const ink = () => ({
    text: isDark() ? "#ffffff" : "#1b1b3a",
    muted: isDark() ? "#d2d2ee" : "#343434",
    grid: isDark() ? "rgba(255,255,255,.14)" : "#e6e6f0",
    card: isDark() ? "#0c0c35" : "#ffffff",
  });
  const FONT = "Segoe UI, Tahoma, Arial, sans-serif";

  /* ---------- 1) progress rows (MEN / WOMEN / CHILDREN) from data ---------- */
  function renderRows() {
    const cls = { men: "bluee", women: "redd", children: "yelloww" };
    document.querySelectorAll(".chart-data").forEach((box) => {
      box.innerHTML = D.patients.groups
        .map(
          (g) => `<div class="data-row">
            <span class="dot ${cls[g.key]}"></span><p>${g.label}</p>
            <div class="progress"><span class="fill ${cls[g.key]}" style="width:${g.value}%"></span></div>
            <span class="percent">${g.value}%</span></div>`,
        )
        .join("");
    });
  }

  /* ---------- 2) Diagnostics – segmented doughnut (Chart.js) ---------- */
  let diag;
  Chart.register({
    id: "centerText",
    afterDraw(chart, args, opts) {
      const { ctx, chartArea: a } = chart;
      const cx = (a.left + a.right) / 2, cy = (a.top + a.bottom) / 2;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = opts.color;
      ctx.font = `800 ${opts.big}px ${FONT}`;
      ctx.fillText(opts.title, cx, cy - 8);
      ctx.font = `800 ${opts.small}px ${FONT}`;
      ctx.fillText(opts.sub, cx, cy + opts.big * 0.55);
      ctx.restore();
    },
  });
  function renderDiagnostics() {
    const P = D.patients;
    const segs = Array.from({ length: P.ringCount }, (_, i) => P.ringSegments[i % P.ringSegments.length]);
    if (diag) diag.destroy();
    diag = new Chart($("#diagnosticschart").getContext("2d"), {
      type: "doughnut",
      data: {
        labels: segs.map((s) => s.label),
        datasets: [{
          data: segs.map(() => 1),
          backgroundColor: segs.map((s) => s.color),
          borderWidth: 0,
          spacing: 3,
          borderRadius: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        layout: { padding: 8 },
        animation: { animateRotate: true, duration: 1100 },
        plugins: {
          legend: { display: false },
          tooltip: { bodyFont: { size: 14, weight: "bold" }, callbacks: { label: (c) => " " + c.label } },
          centerText: { title: P.total, sub: "PATIENTS", big: 30, small: 14, color: "#100DB1" },
        },
      },
    });
    if (isDark()) diag.options.plugins.centerText.color = "#8a8cff", diag.update("none");
  }

  /* ---------- Apex base options shared by every Apex chart ---------- */
  const apexBase = () => ({
    chart: { fontFamily: FONT, foreColor: ink().muted, toolbar: { show: false }, animations: { enabled: true, speed: 900 } },
    tooltip: { theme: isDark() ? "dark" : "light", style: { fontSize: "14px" } },
  });

  /* ---------- 3) Patients – three rings, centred ---------- */
  let ringsChart;
  function renderRings() {
    const g = D.patients.groups;
    if (ringsChart) ringsChart.destroy();
    ringsChart = new ApexCharts($("#patients"), {
      ...apexBase(),
      chart: { ...apexBase().chart, type: "radialBar", height: 270, width: "100%", sparkline: { enabled: false } },
      series: g.map((x) => x.value),
      labels: g.map((x) => x.label),
      colors: g.map((x) => x.color),
      plotOptions: {
        radialBar: {
          startAngle: -90, endAngle: 270, offsetY: 0, offsetX: 0,
          hollow: { size: "34%", margin: 4, background: "transparent" },
          track: { background: isDark() ? "#1b1b4d" : "#f1f1f6", margin: 3, strokeWidth: "100%" },
          dataLabels: {
            name: { show: true, fontSize: "14px", fontWeight: 800, color: ink().text, offsetY: 18 },
            value: { show: true, fontSize: "30px", fontWeight: 800, color: ink().text, offsetY: -14, formatter: (v) => v + "%" },
            total: { show: true, label: "AVERAGE", fontSize: "14px", fontWeight: 800, color: ink().text,
              formatter: (w) => Math.round(w.globals.seriesTotals.reduce((a, b) => a + b, 0) / w.globals.seriesTotals.length) + "%" },
          },
        },
      },
      stroke: { lineCap: "round" },
      legend: { show: false },
    });
    ringsChart.render();
  }

  /* ---------- 4) Health index – area + bars, built from data ---------- */
  function renderHealth() {
    const H = D.health, box = $("#healthChart");
    if (!box) return;
    const n = H.values.length, W = 700, T = 300;
    const xs = H.values.map((_, i) => ((i + 0.5) / n) * W);
    const ys = H.values.map((v) => T - 40 - (v / 100) * (T - 90));
    let d = `M0 ${ys[0]}`;
    for (let i = 0; i < n - 1; i++) {
      const x0 = i === 0 ? 0 : xs[i], y0 = ys[i], x1 = xs[i + 1], y1 = ys[i + 1], mx = (x0 + x1) / 2;
      d += ` C${mx} ${y0},${mx} ${y1},${x1} ${y1}`;
    }
    d += ` L${W} ${ys[n - 1] - 6} L${W} ${T} L0 ${T} Z`;
    const bars = xs.map((x, i) =>
      `<rect class="hbar" data-i="${i}" x="${x - 3}" y="${ys[i] + 6}" width="6" height="${T - 40 - ys[i] - 6}" rx="3" fill="#4fc3ff"/>`).join("");
    const hi = H.highlight;
    box.innerHTML = `
      <svg viewBox="0 0 ${W} ${T}" preserveAspectRatio="none" role="img" aria-label="Health index by month">
        <defs><linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1f3bff"/><stop offset="100%" stop-color="#0a0f5c"/></linearGradient></defs>
        <path d="${d}" fill="url(#blueGradient)"/>${bars}
      </svg>
      <span class="hmark" style="left:${(xs[hi] / W) * 100}%;top:${((ys[hi] - 4) / T) * 100}%"></span>
      <div class="hhover" id="healthTip"></div>
      <div class="months">${H.months.map((m) => `<span>${m}</span>`).join("")}</div>`;
    const tip = $("#healthTip");
    const mark = box.querySelector(".hmark");
    box.querySelectorAll(".hbar").forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener("mouseenter", () => {
        tip.textContent = H.months[i] + ": " + H.values[i] + "%";
        tip.style.left = (xs[i] / W) * 100 + "%";
        tip.style.top = ((ys[i] - 10) / T) * 100 + "%";
        tip.classList.add("show");
        mark.style.left = (xs[i] / W) * 100 + "%";
        mark.style.top = ((ys[i] - 4) / T) * 100 + "%";
      });
      b.addEventListener("mouseleave", () => tip.classList.remove("show"));
    });
    const num = $(".text-health-index .number"), cap = $(".text-health-index .Patience");
    if (num) num.textContent = H.rate + "%";
    if (cap) cap.textContent = H.caption;
  }

  /* ---------- 5) Overall appointments – stacked columns ---------- */
  let apptChart;
  function renderAppointments() {
    const A = D.appointments, range = +($("#apptRange") ? $("#apptRange").value : 6);
    const cats = A.months.slice(0, range);
    const opts = {
      ...apexBase(),
      chart: { ...apexBase().chart, type: "bar", height: 360, stacked: true },
      series: A.series.map((s) => ({ name: s.name, data: s.data.slice(0, range) })),
      colors: A.series.map((s) => s.color),
      plotOptions: { bar: { columnWidth: range > 6 ? "70%" : "55%", borderRadius: 10, borderRadiusApplication: "end", borderRadiusWhenStacked: "last" } },
      dataLabels: { enabled: true, style: { fontSize: range > 6 ? "11px" : "14px", fontWeight: 800, colors: ["#fff"] } },
      xaxis: { categories: cats, labels: { style: { fontSize: "14px", fontWeight: 800, colors: cats.map(() => ink().text) } }, axisBorder: { show: false }, axisTicks: { show: false } },
      yaxis: { labels: { style: { fontSize: "14px", fontWeight: 800, colors: [ink().text] } } },
      grid: { borderColor: ink().grid, strokeDashArray: 4 },
      legend: { position: "bottom", fontSize: "15px", fontWeight: 800, labels: { colors: ink().text }, itemMargin: { horizontal: 12, vertical: 6 }, markers: { width: 14, height: 14, radius: 4 } },
      fill: { opacity: 1 },
    };
    if (apptChart) apptChart.destroy();
    apptChart = new ApexCharts($("#appointments"), opts);
    apptChart.render();
  }

  /* ---------- 6) Company growth – radial gauge + working year select ---------- */
  let growthChart;
  function growthText(year) {
    const v = D.growth[year], prev = D.growth[year - 1];
    const delta = prev == null ? "" : ` (${v - prev >= 0 ? "+" : ""}${v - prev}% vs ${year - 1})`;
    $(".growth-text").textContent = `${v}% Growth in the company in ${year}${delta}`;
  }
  function renderGrowth(year) {
    year = year || +$("#growthYear").value;
    if (growthChart) growthChart.destroy();
    growthChart = new ApexCharts($("#growth"), {
      ...apexBase(),
      chart: { ...apexBase().chart, type: "radialBar", height: 300, width: "100%" },
      series: [D.growth[year]],
      labels: ["GROWTH"],
      plotOptions: {
        radialBar: {
          startAngle: -135, endAngle: 135, hollow: { size: "58%" },
          track: { background: isDark() ? "#1b1b4d" : "#eceaf8", strokeWidth: "100%" },
          dataLabels: {
            name: { show: true, offsetY: 26, fontSize: "15px", fontWeight: 800, color: isDark() ? "#8a8cff" : "#1f3bff" },
            value: { show: true, offsetY: -16, fontSize: "36px", fontWeight: 800, color: isDark() ? "#ffffff" : "#1f3bff", formatter: (v) => v + "%" },
          },
        },
      },
      fill: { type: "gradient", gradient: { shade: "light", type: "horizontal", gradientToColors: ["#ff2d55"], inverseColors: false, stops: [0, 100] } },
      stroke: { dashArray: 4 },
    });
    growthChart.render();
    growthText(year);
  }
  function setupGrowthSelect() {
    const sel = $("#growthYear");
    sel.innerHTML = Object.keys(D.growth).map((y) => `<option value="${y}">${y}</option>`).join("");
    sel.value = D.growthDefaultYear;
    sel.addEventListener("change", () => {
      const y = +sel.value;
      growthChart.updateSeries([D.growth[y]], true); // animates from old value to new
      growthText(y);
    });
  }

  /* ---------- go ---------- */
  function renderAll() {
    renderRows();
    renderDiagnostics();
    renderRings();
    renderHealth();
    renderAppointments();
    renderGrowth();
  }
  setupGrowthSelect();
  const rng = $("#apptRange");
  if (rng) rng.addEventListener("change", renderAppointments);
  renderAll();

  /* re-draw when the light / dark switch is used */
  new MutationObserver(() => {
    renderDiagnostics();
    renderRings();
    renderAppointments();
    renderGrowth(+$("#growthYear").value);
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
})();

let allPatients = JSON.parse(localStorage.getItem("appointments")) || [];

let upcomingContainer = document.querySelector(".upcoming");

if (upcomingContainer && allPatients.length) {
  let content = "";

  allPatients.forEach((p) => {
    content += `
      <div class="person">
        <div class="avatar"></div>
        <div class="info">
          <p>${p.patientName}</p>
<span style="color: ${getDepartmentColor(p.department)}; font-weight: bold; font-size:  0.8rem;">
        ${p.department} 
          </span>
        </div> 
      </div>
    `;
  });

  upcomingContainer.innerHTML = "<h3>UPCOMING APPOINTMENTS</h3>" + content; // keep the title, only swap the list
}
function getDepartmentColor(dept) {
  switch (dept) {
    case "Eye Care":
      return "#3b82f6";
    case "Dental":
      return "#10b981";
    case "Cardiology":
      return "#ef4444";
    case "Gynecologist":
      return "#f59e0b";
    case "Psychotherapist":
      return "#8b5cf6";
    case "Urologist":
      return "#14b8a6";
    case "Neurologist":
      return "#ec4899";
    default:
      return "#4f46e5";
  }
}
