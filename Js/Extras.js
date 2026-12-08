/* =====================================================================
   Additional dashboard components
   Rings • Wave chart • Vertical bars • Gauge • Body map • ECG line
   Everything is plain inline SVG (no library needed) and follows the
   light / dark theme through the CSS variables in Styles/Extras.css.

   All numbers are SAMPLE data – edit the CONFIG object below.
   ===================================================================== */
(function () {
  "use strict";

  var CONFIG = {
    rings: [
      { label: "Recovery", value: 29, tone: "blue" },
      { label: "Oxygen", value: 60, tone: "red" },
      { label: "Hydration", value: 32, tone: "purple" },
      { label: "Fitness", value: 80, tone: "red" },
      { label: "Sleep", value: 100, tone: "blue" },
    ],
    wave: {
      label: "Total patients",
      total: 24608832,
      series: [30, 52, 38, 70, 46, 82, 58, 90, 64, 76, 50, 68],
      series2: [18, 34, 26, 48, 32, 56, 40, 62, 44, 52, 34, 46],
    },
    bars: {
      label: "Weekly visits",
      values: [38, 62, 48, 80, 56, 90, 70, 100, 60, 76, 44, 84],
    },
    gauge: { label: "Health score", value: 72 },
    /* Pain-location map: which points are already marked (level 1-10) for each body */
    pain: {
      man: { "shoulder-l": 4, "elbow-r": 5, "knee-l": 7 },
      woman: { neck: 4, "hip-l": 6, "knee-r": 5 },
    },
    ecg: { bpm: 72 },
  };

  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return document.getElementById(id); }
  function fmtInt(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- smooth path (Catmull-Rom -> Bezier) ---------- */
  function smooth(points) {
    var d = "M" + points[0][0] + " " + points[0][1];
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + "," +
        c2x.toFixed(1) + " " + c2y.toFixed(1) + "," + p2[0] + " " + p2[1];
    }
    return d;
  }

  /* ---------- 1) rings ---------- */
  function renderRings() {
    var host = $("xRings");
    if (!host) return;
    var R = 42, C = 2 * Math.PI * R;
    host.innerHTML = CONFIG.rings.map(function (r, i) {
      return (
        '<div class="x-ring tone-' + r.tone + '">' +
        '<p class="x-ring-label">' + r.label + "</p>" +
        '<svg viewBox="0 0 100 100" role="img" aria-label="' + r.label + " " + r.value + '%">' +
        '<circle class="x-ring-track" cx="50" cy="50" r="' + R + '"/>' +
        '<circle class="x-ring-bar" cx="50" cy="50" r="' + R + '" transform="rotate(-90 50 50)"' +
        ' stroke-dasharray="0 ' + C.toFixed(1) + '" data-len="' + ((r.value / 100) * C).toFixed(1) +
        '" data-c="' + C.toFixed(1) + '"/>' +
        '<text x="50" y="56" text-anchor="middle" class="x-ring-text">' + r.value + "%</text>" +
        "</svg></div>"
      );
    }).join("");
    requestAnimationFrame(function () {
      host.querySelectorAll(".x-ring-bar").forEach(function (c) {
        c.setAttribute("stroke-dasharray", c.dataset.len + " " + c.dataset.c);
      });
    });
  }

  /* ---------- 2) wave ---------- */
  function renderWave() {
    var host = $("xWave");
    if (!host) return;
    var W = 400, H = 170, pad = 8;
    function pts(series) {
      return series.map(function (v, i) {
        return [
          +(pad + (i * (W - pad * 2)) / (series.length - 1)).toFixed(1),
          +(H - 14 - (v / 100) * (H - 40)).toFixed(1),
        ];
      });
    }
    var a = pts(CONFIG.wave.series), b = pts(CONFIG.wave.series2);
    var dA = smooth(a), dB = smooth(b);
    host.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Patients trend">' +
      "<defs>" +
      '<linearGradient id="xWaveA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="x-stop-a1"/><stop offset="1" class="x-stop-a2"/></linearGradient>' +
      '<linearGradient id="xWaveB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="x-stop-b1"/><stop offset="1" class="x-stop-b2"/></linearGradient>' +
      "</defs>" +
      '<path d="' + dB + " L" + W + " " + H + " L0 " + H + ' Z" fill="url(#xWaveB)"/>' +
      '<path d="' + dA + " L" + W + " " + H + " L0 " + H + ' Z" fill="url(#xWaveA)"/>' +
      '<path d="' + dA + '" class="x-wave-line" vector-effect="non-scaling-stroke"/>' +
      "</svg>";
    var num = $("xWaveNumber");
    if (num) num.textContent = fmtInt(CONFIG.wave.total);
    var lbl = $("xWaveLabel");
    if (lbl) lbl.textContent = CONFIG.wave.label;
  }

  /* ---------- 3) vertical bars ---------- */
  function renderBars() {
    var host = $("xBars");
    if (!host) return;
    var vals = CONFIG.bars.values;
    var W = 240, H = 170, bw = 8, gap = (W - vals.length * bw) / (vals.length + 1);
    var out = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + CONFIG.bars.label + '">';
    for (var g = 0; g < 4; g++) {
      var gy = 10 + g * 42;
      out += '<line class="x-grid" x1="0" x2="' + W + '" y1="' + gy + '" y2="' + gy + '"/>';
    }
    vals.forEach(function (v, i) {
      var h = (v / 100) * (H - 30);
      var x = gap + i * (bw + gap);
      var y = H - 14 - h;
      out +=
        '<rect class="x-bar-rail" x="' + x + '" y="10" width="' + bw + '" height="' + (H - 24) + '" rx="4"/>' +
        '<rect class="x-bar' + (i === 7 ? " is-hot" : "") + '" x="' + x + '" y="' + y.toFixed(1) +
        '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="4"/>';
    });
    host.innerHTML = out + "</svg>";
  }

  /* ---------- 4) gauge ---------- */
  function renderGauge() {
    var host = $("xGauge");
    if (!host) return;
    var cx = 100, cy = 100, r = 74;
    var START = 135, SWEEP = 270;
    function pt(angle, rad) {
      var a = (angle * Math.PI) / 180;
      return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
    }
    function arc(from, to, rad) {
      var s = pt(from, rad), e = pt(to, rad);
      var large = to - from > 180 ? 1 : 0;
      return "M" + s[0].toFixed(1) + " " + s[1].toFixed(1) +
        " A" + rad + " " + rad + " 0 " + large + " 1 " + e[0].toFixed(1) + " " + e[1].toFixed(1);
    }
    var ticks = "";
    for (var i = 0; i <= 20; i++) {
      var ang = START + (SWEEP * i) / 20;
      var a1 = pt(ang, r - 14), a2 = pt(ang, r - (i % 5 === 0 ? 22 : 18));
      ticks += '<line class="x-tick" x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) +
        '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '"/>';
    }
    var value = Math.max(0, Math.min(100, CONFIG.gauge.value));
    host.innerHTML =
      '<svg viewBox="0 0 200 200" role="img" aria-label="' + CONFIG.gauge.label + " " + value + '%">' +
      '<defs><linearGradient id="xGaugeGrad" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" class="x-stop-g1"/><stop offset="1" class="x-stop-g2"/></linearGradient></defs>' +
      '<path class="x-gauge-track" d="' + arc(START, START + SWEEP, r) + '"/>' +
      '<path class="x-gauge-fill" d="' + arc(START, START + SWEEP, r) + '" pathLength="100"' +
      ' stroke-dasharray="0 100" data-val="' + value + '"/>' +
      ticks +
      '<g class="x-needle" style="transform-origin:100px 100px;transform:rotate(' + (START + 90) + 'deg)" data-angle="' + (START + (SWEEP * value) / 100 + 90) + '">' +
      '<polygon points="100,34 95,100 105,100"/></g>' +
      '<circle class="x-hub" cx="100" cy="100" r="9"/>' +
      '<text x="100" y="150" text-anchor="middle" class="x-gauge-num">' + value + "</text>" +
      '<text x="100" y="168" text-anchor="middle" class="x-gauge-cap">' + CONFIG.gauge.label + "</text>" +
      "</svg>";
    requestAnimationFrame(function () {
      var f = host.querySelector(".x-gauge-fill");
      var n = host.querySelector(".x-needle");
      requestAnimationFrame(function () {
        f.setAttribute("stroke-dasharray", f.dataset.val + " 100");
        n.style.transform = "rotate(" + n.dataset.angle + "deg)";
      });
    });
  }

  /* ---------- 5) PAIN LOCATION body map (man / woman) ---------- */
  function anatomyHalf() {
    var m = function (d, extra) { return '<path class="x-m' + (extra ? " " + extra : "") + '" d="' + d + '"/>'; };
    var f = function (d) { return '<path class="x-fib" d="' + d + '"/>'; };
    var abs = "";
    [124, 136, 148, 160].forEach(function (y) {
      abs += '<rect class="x-m" x="91.6" y="' + y + '" width="7.4" height="10.6" rx="3.2"/>';
    });
    abs += '<rect class="x-m" x="92.6" y="172" width="6.4" height="9" rx="3"/>';
    return (
      /* torso base for depth */
      '<path class="x-base" d="M100 62 L90 66 C74 70 60 74 52 82 C44 96 44 118 50 140 C54 158 64 176 74 194 L100 202 Z"/>' +
      /* lateral torso (lats) */
      m("M54 84 C46 98 46 120 52 142 C57 160 66 178 76 194 L82 188 C74 178 70 160 70 142 L72 124 L63 121 C58 112 58 100 62 90 Z") + f("M52 100 C50 116 52 132 58 150") + f("M56 96 C54 112 56 128 62 146") +
      /* trapezius + clavicle */
      m("M90 68 C78 70 62 74 54 82 L60 88 C70 82 82 78 99 78 L96 68 Z") +
      '<path class="x-bone" d="M99 79 C88 77 74 79 60 87"/>' +
      /* deltoid */
      m("M54 82 C42 82 33 92 32 108 C32 116 35 122 40 126 C45 116 50 104 60 90 Z") +
      f("M52 86 C44 96 40 108 40 122") + f("M48 88 C40 100 37 112 37 122") +
      /* pectoral */
      m("M99 80 C86 78 72 82 62 90 C57 100 58 112 64 120 C74 126 90 124 99 118 Z") +
      f("M98 90 C86 90 73 94 62 100") + f("M98 100 C86 102 74 106 61 108") + f("M98 110 C88 113 76 116 63 117") +
      /* serratus + ribs side */
      m("M62 122 C61 128 61 136 64 144 L72 141 L72 124 Z") + f("M62 128 L72 130") + f("M62 135 L72 136") +
      /* obliques */
      m("M72 124 L91 124 L91 182 L82 188 C74 178 70 160 70 142 Z") + f("M72 134 L91 138") + f("M72 148 L91 152") + f("M73 162 L91 166") +
      /* abs */
      abs +
      /* hip / groin */
      m("M76 190 L100 184 L100 206 C92 212 82 210 76 202 Z") +
      /* upper arm */
      m("M31 116 C28 128 28 140 31 152 L37 152 C35 140 35 128 37 118 Z") +
      m("M37 118 C35 128 35 140 37 152 L44 152 C46 140 46 128 42 122 Z", "x-hi") +
      m("M30 152 C30 158 40 160 44 152 C44 148 30 148 30 152 Z") +
      /* forearm */
      m("M30 156 C26 172 22 186 21 198 L29 200 C33 186 36 172 37 158 Z") +
      m("M37 158 C36 172 33 186 29 200 L36 202 C41 188 43 172 43 158 Z") +
      f("M33 162 C30 176 27 188 25 198") +
      /* hand */
      m("M21 198 L36 202 C34 212 33 220 32 228 C31 234 27 236 25 232 C24 229 22 229 21 233 C18 236 15 232 15 226 C15 218 17 208 21 198 Z") +
      f("M22 220 L21 232") + f("M27 218 L26 231") +
      /* thigh: lateral / rectus / medial */
      m("M76 204 C67 222 65 248 70 276 L81 278 C79 252 80 226 85 208 Z") +
      m("M85 208 C80 226 79 252 81 278 L92 278 C92 252 93 226 93 208 Z", "x-hi") +
      m("M93 208 L100 204 C101 228 99 256 97 274 C95 280 92 280 92 278 C92 252 93 226 93 208 Z") +
      f("M78 203 C84 224 90 252 96 272") + f("M72 214 C70 234 72 254 74 272") +
      /* knee */
      m("M71 280 C70 292 74 298 82 298 C92 298 96 292 95 280 C90 274 76 274 71 280 Z") +
      '<ellipse class="x-m x-hi" cx="84" cy="286" rx="7.5" ry="8.5"/>' +
      /* lower leg */
      m("M68 296 C63 316 63 338 67 358 L74 364 C71 342 71 318 74 298 Z") +
      m("M74 298 C70 318 70 342 74 364 L83 366 C85 342 86 318 88 298 Z", "x-hi") +
      m("M88 298 C95 314 96 338 91 362 L83 366 C85 342 86 318 88 298 Z") +
      f("M79 304 C77 324 78 344 80 360") +
      /* foot */
      m("M70 366 L87 366 L89 392 C89 403 75 409 66 407 C61 402 65 380 70 366 Z") +
      f("M72 400 L72 406") + f("M77 400 L77 407") + f("M82 398 L82 405")
    );
  }

  /* ---- woman: narrower shoulders, defined waist, wider hips ---- */
  function womanHalf() {
    var m = function (d, extra) { return '<path class="x-m' + (extra ? " " + extra : "") + '" d="' + d + '"/>'; };
    var f = function (d) { return '<path class="x-fib" d="' + d + '"/>'; };
    var abs = "";
    [132, 143, 154, 165].forEach(function (y) {
      abs += '<rect class="x-m" x="92.8" y="' + y + '" width="6.2" height="9.4" rx="3"/>';
    });
    return (
      /* torso base (depth) */
      '<path class="x-base" d="M100 62 L91 66 C78 70 68 74 60 82 C54 96 56 114 62 130 C68 142 72 154 72 166 C64 178 58 192 57 206 L58 218 L100 226 Z"/>' +
      /* trapezius + clavicle */
      m("M91 68 C80 70 69 74 61 81 L66 88 C74 83 85 79 99 79 L97 68 Z") +
      '<path class="x-bone" d="M99 80 C88 78 76 80 65 88"/>' +
      /* deltoid */
      m("M61 81 C51 82 45 92 44 104 C44 112 46 118 50 121 C53 112 57 100 66 89 Z") +
      f("M58 86 C50 94 47 106 47 118") +
      /* bust */
      m("M99 84 C90 82 80 86 73 94 C69 104 71 116 79 122 C89 126 96 122 99 116 Z") +
      f("M72 112 C80 122 92 123 99 114") + f("M80 92 C76 100 76 110 80 118") +
      /* ribs / serratus */
      m("M66 100 C64 110 65 122 68 132 L74 130 L75 106 Z") + f("M66 108 L75 110") + f("M67 118 L75 119") +
      /* waist (obliques) */
      m("M70 132 C68 144 71 156 75 168 L83 166 L83 134 Z") + f("M71 142 L83 144") + f("M72 154 L83 156") +
      m("M83 130 L92 130 L92 176 L83 176 Z", "x-hi") +
      abs +
      '<ellipse class="x-fib" cx="99" cy="178" rx="1.6" ry="2.4"/>' +
      /* hips / pelvis */
      m("M75 168 C65 178 59 192 58 206 C60 217 70 221 80 219 L100 213 L100 186 Z") +
      f("M68 198 C76 206 88 210 100 209") +
      /* upper arm */
      m("M46 120 C44 132 44 144 46 154 L52 154 C51 142 51 130 53 122 Z") +
      m("M52 122 C51 132 51 144 52 154 L58 154 C60 142 60 130 57 126 Z", "x-hi") +
      m("M45 154 C45 160 55 162 59 154 C59 150 45 150 45 154 Z") +
      /* forearm */
      m("M45 158 C42 172 38 186 37 198 L44 200 C48 186 51 172 52 160 Z") +
      m("M52 160 C51 172 48 186 44 200 L51 202 C56 188 58 172 58 160 Z") +
      f("M48 164 C45 176 42 188 40 198") +
      /* hand */
      m("M37 198 L51 202 C49 212 48 220 47 228 C46 234 42 236 40 232 C39 229 37 229 36 233 C33 236 30 232 30 226 C30 218 32 208 37 198 Z") +
      f("M38 220 L37 231") + f("M43 218 L42 230") +
      /* thigh: outer / front / inner */
      m("M60 212 C58 238 60 264 66 286 L80 288 C78 262 80 234 86 214 Z") +
      m("M86 214 C80 234 78 262 80 288 L92 288 C93 264 95 236 96 216 Z", "x-hi") +
      m("M96 216 L100 212 C101 234 100 262 98 282 C96 288 93 288 92 288 C93 264 95 236 96 216 Z") +
      f("M64 216 C62 238 64 260 68 280") + f("M84 216 C88 238 92 260 94 280") +
      /* knee */
      m("M68 290 C67 300 72 306 82 306 C92 306 96 300 94 290 C88 284 74 284 68 290 Z") +
      '<ellipse class="x-m x-hi" cx="82" cy="295" rx="7" ry="8"/>' +
      /* lower leg */
      m("M68 306 C64 324 65 344 69 362 L76 368 C73 346 73 324 76 308 Z") +
      m("M76 308 C73 324 73 346 76 368 L85 370 C87 346 88 324 90 308 Z", "x-hi") +
      m("M90 308 C96 322 96 344 92 366 L85 370 C87 346 88 324 90 308 Z") +
      f("M80 312 C78 330 79 348 81 364") +
      /* foot */
      m("M72 370 L88 370 L90 396 C90 406 77 412 68 410 C63 406 67 384 72 370 Z") +
      f("M73 402 L73 408") + f("M78 402 L78 409") + f("M83 400 L83 407")
    );
  }

  /* ---- what every point means (shown when you tap it) ---- */
  var MEANING = {
    head: { label: "Head", cause: "Tension headache, migraine or sinus pressure.", clinic: "Neurology" },
    neck: { label: "Neck", cause: "Muscle strain, poor posture or a pinched nerve.", clinic: "Orthopedics" },
    shoulder: { label: "Shoulder Joint", cause: "Rotator-cuff strain, bursitis or a frozen shoulder.", clinic: "Orthopedics" },
    chest: { label: "Chest", cause: "Muscle strain or reflux, but chest pain can also be cardiac.", clinic: "Cardiology", urgent: true },
    elbow: { label: "Elbow Joint", cause: "Tendon inflammation (tennis / golfer's elbow).", clinic: "Orthopedics" },
    wrist: { label: "Wrist", cause: "Sprain or carpal-tunnel pressure on the nerve.", clinic: "Orthopedics" },
    abdomen: { label: "Abdomen", cause: "Indigestion, gastritis or cramps.", clinic: "Gastroenterology" },
    hip: { label: "Hip Joint", cause: "Bursitis, arthritis or a muscle strain.", clinic: "Orthopedics" },
    knee: { label: "Knee Joint", cause: "Ligament or meniscus strain, or arthritis.", clinic: "Orthopedics" },
    ankle: { label: "Ankle Joint", cause: "Sprain or Achilles-tendon strain.", clinic: "Orthopedics" },
  };

  /* point positions on the 200 x 416 figure. "l" = left of the screen (the patient's RIGHT side) */
  var POINTS = {
    man: [
      ["head", 100, 30, "r"], ["neck", 100, 66, "r"], ["chest", 100, 104, "r"], ["abdomen", 100, 150, "r"],
      ["shoulder-l", 46, 98], ["shoulder-r", 154, 98], ["elbow-l", 36, 152], ["elbow-r", 164, 152],
      ["wrist-l", 27, 200], ["wrist-r", 173, 200], ["hip-l", 80, 206], ["hip-r", 120, 206],
      ["knee-l", 83, 288], ["knee-r", 117, 288], ["ankle-l", 78, 366], ["ankle-r", 122, 366],
    ],
    woman: [
      ["head", 100, 30, "r"], ["neck", 100, 66, "r"], ["chest", 100, 104, "r"], ["abdomen", 100, 152, "r"],
      ["shoulder-l", 51, 98], ["shoulder-r", 149, 98], ["elbow-l", 45, 154], ["elbow-r", 155, 154],
      ["wrist-l", 34, 200], ["wrist-r", 166, 200], ["hip-l", 72, 206], ["hip-r", 128, 206],
      ["knee-l", 82, 294], ["knee-r", 118, 294], ["ankle-l", 79, 368], ["ankle-r", 121, 368],
    ],
  };

  function regionInfo(id) {
    var key = id.split("-")[0], side = id.split("-")[1];
    var m = MEANING[key];
    var who = side === "l" ? "Right " : side === "r" ? "Left " : "";
    return { key: key, label: m.label, full: who + m.label.toLowerCase().replace(/^./, function (c) { return who ? c : c.toUpperCase(); }), cause: m.cause, clinic: m.clinic, urgent: !!m.urgent };
  }
  function levelName(n) { return n <= 3 ? "Mild" : n <= 6 ? "Moderate" : "Severe"; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function renderBody() {
    var host = $("xBody");
    if (!host) return;
    var sex = "man", selected = null;
    var pins = {
      man: Object.assign({}, CONFIG.pain.man),
      woman: Object.assign({}, CONFIG.pain.woman),
    };
    var panel = $("xPain"), segMan = $("xSexMan"), segWoman = $("xSexWoman"), submit = $("xSubmit"), note = $("xBodyCaption");
    var OFF = 90, VW = 380, VH = 430;

    function figure() {
      var isW = sex === "woman";
      var head =
        (isW ? '<path class="x-hair" d="M100 8 C123 8 129 28 127 46 C125 58 121 64 117 72 L111 60 L111 40 L89 40 L89 60 L83 72 C79 64 75 58 73 46 C71 28 77 8 100 8 Z"/>' : "") +
        '<path class="x-base" d="M90 54 L110 54 L113 72 L87 72 Z"/>' +
        '<path class="x-m" d="M90 56 L100 78 L110 56 L112 70 L100 80 L88 70 Z"/>' +
        '<ellipse class="x-skull" cx="84" cy="33" rx="2.6" ry="5.5"/><ellipse class="x-skull" cx="116" cy="33" rx="2.6" ry="5.5"/>' +
        '<path class="x-skull" d="M100 11 C112 11 118 22 117 34 C116 46 108 55 100 55 C92 55 84 46 83 34 C82 22 88 11 100 11 Z"/>' +
        (isW ? '<path class="x-hair" d="M83 32 C83 16 93 10 100 10 C107 10 117 16 117 32 C112 23 106 20 100 20 C94 20 88 23 83 32 Z"/>' : "") +
        '<path class="x-fib" d="M90 30 Q94 28 97 30 M103 30 Q106 28 110 30 M100 32 L98 40 L102 40 M94 47 Q100 50 106 47"/>';
      return (
        "<defs>" +
        '<linearGradient id="xMus" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="x-stop-bd2"/><stop offset="1" class="x-stop-bd1"/></linearGradient>' +
        '<radialGradient id="xSkin" cx=".45" cy=".4" r=".7"><stop offset="0" class="x-stop-bd2"/><stop offset="1" class="x-stop-bd1"/></radialGradient>' +
        '<g id="xHalf">' + (isW ? womanHalf() : anatomyHalf()) + "</g></defs>" +
        head +
        '<use href="#xHalf"/><use href="#xHalf" transform="translate(200 0) scale(-1 1)"/>'
      );
    }

    function draw() {
      var list = POINTS[sex], own = pins[sex];
      var out = '<svg viewBox="0 0 ' + VW + " " + VH + '" role="img" aria-label="Pain location map, ' + sex + '" class="x-anat">';
      out += '<g transform="translate(' + OFF + ' 6)">' + figure();

      /* tap targets */
      list.forEach(function (p) {
        var id = p[0], x = p[1], y = p[2], on = own[id] != null;
        out +=
          '<g class="x-pt' + (on ? " is-on" : "") + (selected === id ? " is-sel" : "") + '" tabindex="0" role="button" data-id="' + id +
          '" aria-pressed="' + on + '" aria-label="' + esc(regionInfo(id).full) + (on ? ", pain " + own[id] + " of 10" : "") + '">' +
          '<circle class="x-hit" cx="' + x + '" cy="' + y + '" r="13"/>' +
          (on
            ? '<circle class="x-spot-pulse" cx="' + x + '" cy="' + y + '" r="15"/>' +
              '<circle class="x-pin" cx="' + x + '" cy="' + y + '" r="' + (13 + own[id] * 0.5) + '" style="fill-opacity:' + (0.35 + own[id] * 0.05).toFixed(2) + '"/>' +
              '<circle class="x-core" cx="' + x + '" cy="' + y + '" r="4"/>'
            : '<circle class="x-dot" cx="' + x + '" cy="' + y + '" r="4"/>') +
          "</g>";
      });
      out += "</g>";

      /* leader lines + labels (Figma style: label, line, then to the point) */
      var pinned = list.filter(function (p) { return own[p[0]] != null; }).map(function (p) {
        var side = p[3] || (p[1] < 100 ? "l" : "r");
        return { id: p[0], x: p[1] + OFF, y: p[2] + 6, side: side };
      });
      ["l", "r"].forEach(function (sd) {
        var g = pinned.filter(function (q) { return q.side === sd; }).sort(function (a, b) { return a.y - b.y; });
        var last = -99;
        g.forEach(function (q) {
          var ly = Math.max(q.y, last + 42);
          last = ly;
          var info = regionInfo(q.id), r = 13 + own[q.id] * 0.5;
          var edge = sd === "l" ? 4 : VW - 4, turn = sd === "l" ? 84 : VW - 84;
          var ex = q.x + (sd === "l" ? -r : r);
          out +=
            '<g class="x-lead" data-id="' + q.id + '">' +
            '<text class="x-lbl" x="' + edge + '" y="' + (ly - 8) + '" text-anchor="' + (sd === "l" ? "start" : "end") + '">' + esc(info.label) + "</text>" +
            '<path class="x-line" d="M' + edge + " " + ly + " H" + turn + " L" + ex.toFixed(1) + " " + q.y + '"/></g>';
        });
      });
      out += "</svg>";
      host.innerHTML = out;

      host.querySelectorAll(".x-pt").forEach(function (g) {
        g.addEventListener("click", function () { tap(g.dataset.id); });
        g.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(g.dataset.id); }
        });
      });
    }

    function tap(id) {
      var own = pins[sex];
      if (own[id] == null) own[id] = 3;     /* new point: start as mild */
      selected = id;
      draw();
      info();
    }

    function info() {
      var own = pins[sex];
      if (!selected || own[selected] == null) {
        var n = Object.keys(own).length;
        panel.innerHTML = '<p class="x-hint">' + (n ? "Tap a red point to see what it means, or tap any small dot to mark new pain." : "Tap anywhere on the body to mark where it hurts.") + "</p>";
        return;
      }
      var i = regionInfo(selected), lvl = own[selected], nm = levelName(lvl).toLowerCase();
      panel.innerHTML =
        '<div class="x-pain-head"><strong>' + esc(i.full) + '</strong>' +
        '<span class="x-badge is-' + nm + '">' + levelName(lvl) + " · " + lvl + "/10</span></div>" +
        '<input class="x-range" id="xLevel" type="range" min="1" max="10" value="' + lvl + '" aria-label="Pain level for ' + esc(i.full) + '"/>' +
        '<p class="x-meaning"><b>What it may mean:</b> ' + esc(i.cause) + "</p>" +
        '<p class="x-meaning"><b>Suggested clinic:</b> ' + esc(i.clinic) + "</p>" +
        (lvl >= 8 || i.urgent ? '<p class="x-urgent">' + (i.urgent ? "Chest pain should be checked quickly." : "Severe pain – book an urgent visit.") + "</p>" : "") +
        '<button type="button" class="x-remove" id="xRemove">Remove this point</button>';
      $("xLevel").addEventListener("input", function (e) {
        own[selected] = +e.target.value;
        draw();
        info();
        $("xLevel").focus();
      });
      $("xRemove").addEventListener("click", function () { delete own[selected]; selected = null; draw(); info(); });
    }

    function setSex(next) {
      sex = next; selected = null;
      segMan.classList.toggle("on", sex === "man");
      segWoman.classList.toggle("on", sex === "woman");
      segMan.setAttribute("aria-pressed", sex === "man");
      segWoman.setAttribute("aria-pressed", sex === "woman");
      if (note) note.textContent = "";
      draw();
      info();
    }
    segMan.addEventListener("click", function () { setSex("man"); });
    segWoman.addEventListener("click", function () { setSex("woman"); });

    submit.addEventListener("click", function () {
      var own = pins[sex], ids = Object.keys(own);
      if (!ids.length) { note.innerHTML = "<strong>Nothing to submit</strong> · mark at least one point first"; return; }
      var worst = ids.sort(function (a, b) { return own[b] - own[a]; })[0];
      var clinics = {};
      ids.forEach(function (id) { var c = regionInfo(id).clinic; clinics[c] = (clinics[c] || 0) + 1; });
      var top = Object.keys(clinics).sort(function (a, b) { return clinics[b] - clinics[a]; })[0];
      note.innerHTML =
        "<strong>Submitted</strong> · " + ids.length + " point" + (ids.length > 1 ? "s" : "") + " (" + sex + ") · worst: " +
        esc(regionInfo(worst).full) + " " + own[worst] + "/10 · suggested clinic: " + esc(top);
      try {
        var all = JSON.parse(localStorage.getItem("painReports") || "[]");
        all.push({ sex: sex, date: new Date().toISOString(), points: ids.map(function (id) { return { id: id, level: own[id] }; }) });
        localStorage.setItem("painReports", JSON.stringify(all));
      } catch (e) { /* storage blocked – the on-screen summary still works */ }
    });

    setSex("man");
  }

  /* ---------- 6) ECG ---------- */
  function renderEcg() {
    var host = $("xEcg");
    if (!host) return;
    var beat = "l20 0 l5 -8 l5 8 l8 0 l4 10 l6 -60 l6 74 l4 -24 l10 0 l6 -10 l8 10 l18 0";
    var d = "M0 70";
    for (var i = 0; i < 7; i++) d += " " + beat;
    host.innerHTML =
      '<svg viewBox="0 0 700 140" preserveAspectRatio="none" role="img" aria-label="Heart rate">' +
      '<defs><pattern id="xEcgGrid" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '<path d="M20 0H0V20" class="x-ecg-grid"/></pattern></defs>' +
      '<rect width="700" height="140" fill="url(#xEcgGrid)"/>' +
      '<path class="x-ecg-ghost" d="' + d + '" vector-effect="non-scaling-stroke"/>' +
      '<path class="x-ecg-line' + (reduceMotion ? " is-static" : "") + '" d="' + d +
      '" pathLength="100" vector-effect="non-scaling-stroke"/>' +
      "</svg>";
    var bpm = $("xBpm");
    if (bpm) bpm.textContent = CONFIG.ecg.bpm;
  }

  function init() {
    renderRings();
    renderWave();
    renderBars();
    renderGauge();
    renderBody();
    renderEcg();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
