/* Shared sample data: doctors + patients (used by the cards, chats and search) */
window.APP_DOCTORS = [
  { name: "Dr. Karim El-Sayed", specialty: "Cardiology", years: 14, rating: 4.9, clinic: "Heart Center, Floor 3", available: true, photo: "../images/Doctor in Hospital Hallway.png" },
  { name: "Dr. Mariam Abdelrahman", specialty: "Dermatology", years: 9, rating: 4.8, clinic: "Skin Clinic, Floor 2", available: true, photo: "../images/Confident Healthcare Professional.png" },
  { name: "Dr. Hassan Mansour", specialty: "Pediatrics", years: 22, rating: 4.9, clinic: "Children's Wing", available: false, photo: "../images/Professional Doctor Portrait.png" },
  { name: "Dr. Hagar Shawky", specialty: "Neurology", years: 11, rating: 4.7, clinic: "Neuro Unit, Floor 4", available: true, photo: "../images/Medical Professional Portrait (1).png" },
  { name: "Dr. Yasmin Tarek", specialty: "Orthopedics", years: 8, rating: 4.6, clinic: "Bone & Joint Clinic", available: true, photo: "../images/Medical Professional Portrait (2).png" },
  { name: "Dr. Rana El-Gendy", specialty: "Gynecology", years: 16, rating: 4.9, clinic: "Women's Health, Floor 1", available: false, photo: "../images/Medical Professional Portrait (3).png" },
  { name: "Dr. Omar Fouad", specialty: "Oncology", years: 13, rating: 4.8, clinic: "Oncology Center", available: true, photo: "../images/Smiling Medical Professional.png" },
  { name: "Dr. Aya Hamdy", specialty: "Dentistry", years: 7, rating: 4.7, clinic: "Dental Suite, Floor 1", available: true, photo: "../images/Medical Professional Portrait.png" },
  { name: "Dr. Tarek Nassar", specialty: "Cardiology", years: 18, rating: 4.8, clinic: "Heart Center, Floor 3", available: true, photo: "https://images.unsplash.com/photo-1537368910025-700350fe46c7" },
  { name: "Dr. Reem Abou Zeid", specialty: "Endocrinology", years: 10, rating: 4.7, clinic: "Diabetes Clinic", available: false, photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2" },
  { name: "Dr. Sherif Wahba", specialty: "Psychiatry", years: 12, rating: 4.6, clinic: "Mind Care, Floor 5", available: true, photo: "https://images.unsplash.com/photo-1607746882042-944635dfe10e" },
  { name: "Dr. Amr Ezzat", specialty: "Urology", years: 15, rating: 4.7, clinic: "Urology Clinic", available: true, photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d" },
  { name: "Dr. Nada Lotfy", specialty: "Pediatrics", years: 6, rating: 4.8, clinic: "Children's Wing", available: true, photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54" },
  { name: "Dr. Ziad Ramadan", specialty: "Dermatology", years: 9, rating: 4.5, clinic: "Skin Clinic, Floor 2", available: false, photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d" },
];

window.APP_PATIENTS = [
  { name: "Mahmoud Gamal", age: 38, condition: "Hypertension", status: "Stable", last: "Dec 2, 2026", photo: "https://randomuser.me/api/portraits/men/10.jpg" },
  { name: "Salma Ashraf", age: 29, condition: "Chronic migraine", status: "Follow-up", last: "Dec 5, 2026", photo: "https://randomuser.me/api/portraits/women/20.jpg" },
  { name: "Youssef Hany", age: 45, condition: "Type 2 diabetes", status: "Follow-up", last: "Nov 28, 2026", photo: "https://randomuser.me/api/portraits/men/30.jpg" },
  { name: "Nourhan Medhat", age: 34, condition: "Asthma", status: "Stable", last: "Nov 21, 2026", photo: "https://randomuser.me/api/portraits/women/21.jpg" },
  { name: "Mostafa Lotfy", age: 52, condition: "Knee arthritis", status: "Follow-up", last: "Dec 1, 2026", photo: "https://randomuser.me/api/portraits/men/31.jpg" },
  { name: "Hoda Sabry", age: 61, condition: "Osteoporosis", status: "Stable", last: "Nov 15, 2026", photo: "https://randomuser.me/api/portraits/women/22.jpg" },
  { name: "Ibrahim Zaki", age: 47, condition: "Lower back pain", status: "Follow-up", last: "Dec 7, 2026", photo: "https://randomuser.me/api/portraits/men/32.jpg" },
  { name: "Mona Ragab", age: 41, condition: "Thyroid disorder", status: "Stable", last: "Nov 30, 2026", photo: "https://randomuser.me/api/portraits/women/23.jpg" },
  { name: "Ahmed Fawzy", age: 33, condition: "Sports injury", status: "Recovering", last: "Dec 6, 2026", photo: "https://randomuser.me/api/portraits/men/33.jpg" },
  { name: "Dalia Kamel", age: 56, condition: "Hypertension", status: "Critical", last: "Dec 8, 2026", photo: "https://randomuser.me/api/portraits/women/24.jpg" },
  { name: "Waleed Soliman", age: 60, condition: "Cardiac follow-up", status: "Critical", last: "Dec 8, 2026", photo: "https://randomuser.me/api/portraits/men/34.jpg" },
  { name: "Esraa Mahrous", age: 27, condition: "Iron-deficiency anemia", status: "Recovering", last: "Dec 3, 2026", photo: "https://randomuser.me/api/portraits/women/25.jpg" },
  { name: "Hossam Bakr", age: 44, condition: "Sleep apnea", status: "Stable", last: "Nov 25, 2026", photo: "https://randomuser.me/api/portraits/men/35.jpg" },
  { name: "Reham Younes", age: 36, condition: "Seasonal allergy", status: "Stable", last: "Dec 4, 2026", photo: "https://randomuser.me/api/portraits/women/26.jpg" },
  { name: "Adel Sayed", age: 67, condition: "Prostate check-up", status: "Follow-up", last: "Nov 19, 2026", photo: "https://randomuser.me/api/portraits/men/36.jpg" },
];

/* round initials avatar – used when a photo can't be loaded */
window.initialsAvatar = function (name) {
  var parts = name.replace(/^Dr\.\s*/, "").split(" ");
  var ini = (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#100db1"/><stop offset="1" stop-color="#f80d38"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><text x="60" y="76" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">' + ini + "</text></svg>";
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};
