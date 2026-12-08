const sidebar = document.querySelector(".sidebar");
const hamburger = document.getElementById("hamburger");

hamburger.addEventListener("click", () => {
  sidebar.classList.toggle("open");
}); 

const sendBtn = document.getElementById("sendBtn");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");

sendBtn.onclick = () => {
  if (input.value.trim() === "") return;

  const msg = document.createElement("div");
  msg.className = "msg me";
  msg.textContent = input.value;

  messages.appendChild(msg);

  input.value = "";

  messages.scrollTop = messages.scrollHeight;
};

const urlParams = new URLSearchParams(window.location.search);
const doctorName = urlParams.get("doctor") || urlParams.get("patient");

const doctorTitle = document.getElementById("doctor-name");
if (doctorTitle && doctorName) {
  doctorTitle.textContent = `${doctorName}`;
}


/* contact-switch: clicking a contact opens that conversation header */
document.querySelectorAll(".contacts .contact").forEach((el) => {
  el.style.cursor = "pointer";
  el.addEventListener("click", () => {
    const t = document.getElementById("doctor-name");
    const n = el.querySelector("h4");
    if (t && n) t.textContent = n.textContent;
    document.querySelectorAll(".contacts .contact").forEach((x) => x.classList.remove("active"));
    el.classList.add("active");
  });
});
