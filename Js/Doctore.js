/* Patient side – list of doctors */
const doctorsDiv = document.getElementById("doctor-info");

window.APP_DOCTORS.forEach((doctor) => {
  const card = document.createElement("div");
  card.classList.add("box-doc", "person-card");
  const photo = doctor.photo.startsWith("http") ? doctor.photo + "?w=240&h=240&fit=crop&crop=faces" : doctor.photo;
  card.innerHTML = `
    <div class="pc-banner"></div>
    <img class="pc-photo" src="${photo}" alt="${doctor.name}" loading="lazy" />
    <span class="pc-badge ${doctor.available ? "is-on" : "is-off"}">${doctor.available ? "Available today" : "Fully booked"}</span>
    <div class="text-doc">
      <p class="dr">${doctor.name}</p>
      <p class="family">${doctor.specialty}</p>
    </div>
    <ul class="pc-meta">
      <li><strong>${doctor.years}</strong><span>years</span></li>
      <li><strong>${doctor.rating.toFixed(1)}</strong><span>rating</span></li>
    </ul>
    <p class="pc-sub">${doctor.clinic}</p>
    <div class="btns">
      <button class="chat"><a href="../PatientPages/Chats.html?doctor=${encodeURIComponent(doctor.name)}">Chat</a></button>
      <button class="book"><a href="../PatientPages/Appoinment.html">Book</a></button>
    </div>
  `;
  const img = card.querySelector(".pc-photo");
  img.addEventListener("error", () => { img.src = window.initialsAvatar(doctor.name); }, { once: true });
  card.dataset.search = (doctor.name + " " + doctor.specialty + " " + doctor.clinic).toLowerCase();
  doctorsDiv.appendChild(card);
});

const sidebar = document.querySelector(".sidebar");
const hamburger = document.getElementById("hamburger");
hamburger.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});
