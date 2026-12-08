/* Doctor side – list of patients */
const doctorsDiv = document.getElementById("doctor-info");

window.APP_PATIENTS.forEach((p) => {
  const card = document.createElement("div");
  card.classList.add("box-doc", "person-card");
  const tone = p.status.toLowerCase().replace(/[^a-z]/g, "");
  card.innerHTML = `
    <div class="pc-banner"></div>
    <img class="pc-photo" src="${p.photo}" alt="${p.name}" loading="lazy" />
    <span class="pc-badge st-${tone}">${p.status}</span>
    <div class="text-doc">
      <p class="dr">${p.name}</p>
      <p class="family">${p.condition}</p>
    </div>
    <ul class="pc-meta">
      <li><strong>${p.age}</strong><span>years</span></li>
      <li><strong>${p.last}</strong><span>last visit</span></li>
    </ul>
    <div class="btns">
      <button class="chat"><a href="../DoctorePages/Chatsdoctore.html?patient=${encodeURIComponent(p.name)}">Chat</a></button>
      <button class="book"><a href="../DoctorePages/Appointmentsdoctore.html">Schedule</a></button>
    </div>
  `;
  const img = card.querySelector(".pc-photo");
  img.addEventListener("error", () => { img.src = window.initialsAvatar(p.name); }, { once: true });
  card.dataset.search = (p.name + " " + p.condition + " " + p.status).toLowerCase();
  doctorsDiv.appendChild(card);
});

const sidebar = document.querySelector(".sidebar");
const hamburger = document.getElementById("hamburger");
hamburger.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});
