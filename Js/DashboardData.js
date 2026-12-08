/* =====================================================================
   DashboardData.js  –  ONE place that feeds every chart on Overview.

   Every chart / bar / number on the doctor Overview page is built from
   this object, so to change the dashboard you only edit these values
   (or replace the object with the result of fetch("/api/dashboard")).

   The numbers are SAMPLE data.
   ===================================================================== */
window.DASHBOARD_DATA = {
  /* Diagnostics ring + Patients rings + the three progress rows */
  patients: {
    total: "187.2K",
    groups: [
      { key: "men", label: "MEN", value: 90, color: "#100DB1" },
      { key: "women", label: "WOMEN", value: 50, color: "#F80D38" },
      { key: "children", label: "CHILDREN", value: 15, color: "#FECA57" },
    ],
    /* the segmented ring: one number per segment, colours repeat */
    ringSegments: [
      { label: "Malaria", color: "#100DB1" },
      { label: "Cold", color: "#FECA57" },
      { label: "Typhoid", color: "#763CEF" },
      { label: "Others", color: "#F80D38" },
    ],
    ringCount: 24,
  },

  /* Health index card (area + bars) */
  health: {
    rate: 75,
    caption: "Patient health rate",
    months: ["June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"],
    values: [30, 38, 52, 62, 46, 66, 74],
    highlight: 5, // index of the red marker (Nov)
  },

  /* Overall appointments (stacked columns) */
  appointments: {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    series: [
      { name: "Examination", color: "#F80D38", data: [44, 55, 41, 67, 22, 43, 38, 52, 47, 61, 35, 49] },
      { name: "Consultation", color: "#100DB1", data: [13, 23, 20, 8, 13, 27, 18, 21, 25, 14, 19, 22] },
      { name: "Emergency", color: "#763CEF", data: [11, 17, 15, 15, 21, 14, 12, 19, 16, 13, 18, 15] },
    ],
  },

  /* Company growth – changes with the year select */
  growth: {
    2019: 45,
    2020: 58,
    2021: 80,
    2022: 67,
    2023: 91,
  },
  growthDefaultYear: 2021,
};
